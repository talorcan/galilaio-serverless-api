import axios from 'axios';
import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { isEmpty } from 'lodash';
import * as async from 'async';

//entities
import { Message, MessageBody } from '../entities/message';
// services
import TokenService from '../services/token';
import MessageService from '../services/message';
import QueueService from '../services/queue';
import UtilsService, { SQSNames, LogTypes } from '../services/utils';

const tableMessages = 'GalilaioMessage';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

//
//
// Message integration endpoints
//
//
export const sendMessage = (event, context, callback) => {
  // https://api.ytel.com/api/v3/sms/sendsms.json

  const data = event.body;

  if (!data) {
    callback('Message data required', null);
  }
  if (!data.toPhoneNumber) {
    callback('To phone number required', null);
  }
  if (!data.fromPhoneNumber) {
    callback('From phone number required', null);
  }
  if (!data.message) {
    callback('Message required', null);
  }
  if (!data.user) {
    callback('Auth user required', null);
  }

  const config = {
    auth: TokenService.getMessageBasicAuth()
  };

  const messageData = {
    From: data.fromPhoneNumber,
    To: data.toPhoneNumber,
    Body: data.message
  };

  axios.post('https://api.ytel.com/api/v3/sms/sendsms.json', messageData, config).then((res) => {

    if (!res.data.Message360 || !res.data.Message360.ResponseStatus) {
      if (res.data.Message360.Errors.Error.length) {
        callback(res.data.Message360.Errors.Error[0].Code, null);
      }
      console.log('sendMessage - Error', res.data.Message360.Errors);
      callback('Failed sending message', null);
    }

    const messageRes = res.data.Message360.Message;
    const messageReturn = {
      id: messageRes.MessageSid,
      fromPhoneNumber: messageRes.From,
      toPhoneNumber: messageRes.To,
      dateSent: messageRes.DateSent,
      status: messageRes.Status
    };

    // log message
    // UtilsService.logger(`Message-Sent-${messageRes.MessageSid}`, { message: messageReturn, user: data.user });

    callback(null, messageReturn);
  }).catch((error) => {
    callback(error, null);
  });

}

export const getMessageByIdIntegration = (event, context, callback) => {
  // https://api.ytel.com/api/v3/sms/viewsms.json
  // details
  // https://api.ytel.com/api/v3/sms/viewdetailsms.json

  const messageId = event.path.id;
  if (!messageId) {
    callback('Message ID Required');
  }

  const config = {
    auth: TokenService.getMessageBasicAuth()
  };

  axios.post('https://api.ytel.com/api/v3/sms/viewsms.json', {
    MessageSid: messageId
  }, config).then((res) => {
    callback(null, res.data);
  }).catch((error) => {
    callback(error, null);
  });

}

export const getMessagesIntegration = (event, context, callback) => {
  //https://api.ytel.com/api/v3/sms/listsms.json

  const config = {
    auth: TokenService.getMessageBasicAuth()
  };

  axios.post('https://api.ytel.com/api/v3/sms/listsms.json', {
    Page: '',
    PageSize: '',
    From: '',
    To: '',
    DateSent: ''
  }, config).then((res) => {
    callback(null, res.data);
  }).catch((error) => {
    callback(error, null);
  });

}

export const getIncomingMessagesIntegration = (event, context, callback) => {
  // https://api.ytel.com/api/v3/sms/getinboundsms.json

  const config = {
    auth: TokenService.getMessageBasicAuth()
  };

  axios.post('https://api.ytel.com/api/v3/sms/getinboundsms.json', {
    Page: '',
    PageSize: '',
    From: '',
    To: '',
    DateSent: ''
  }, config).then((res) => {
    callback(null, res.data);
  }).catch((error) => {
    callback(error, null);
  });

}


export const hookIncomingMessage = (event, context, callback) => {

  try {
    /*
        To: +19793302841
        Price: 0.0075
        Time: 2018-08-28 21:23:32
        Method: POST
        DateSent: 2018-08-28 21:23:32
        MessageSid: 9d3ed970-a08-11e8-9936-413fe38766e4
        From: +19498423767
        Text: Testing Inbound
        Action: <http://requestbin.com/1nlbm2h1>
        Status: succes
    */
    // get message group by fromPhoneNumber
    const replyBody = event.body;
    if (isEmpty(replyBody)) {
      callback('No POST body');
    }

    MessageService.getMessageGroupsByPhone(replyBody.From, replyBody.To).then((messageGroups) => {

      async.map(messageGroups, (groupRes, cb) => {

        // add message to group
        const messageBody: MessageBody = {
          groupId: groupRes.id,
          toPhoneNumber: replyBody.To,
          fromPhoneNumber: replyBody.From,
          message: replyBody.Text,
          messageId: replyBody.MessageSid
        }
        MessageService.createMessage(messageBody).then((messageRes) => {
          // update message group status
          const newStatus = MessageService.parseResponseStatus(replyBody.Text);
          const campaignStat = MessageService.getCampaignStatFromMessageResponse(newStatus);
          const campaignContactStatus = MessageService.getCampaignContactStatusFromMessageResponse(newStatus);
          const responseBody = MessageService.getResponseBody(groupRes.campaignId, groupRes.contactId, replyBody.Text);
          MessageService.updateMessageGroupStatus(groupRes.id, newStatus).then((statusRes) => {
            // send campaign message updates
            QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaignContact), 'UpdateCampaignContact', groupRes.contactId, campaignContactStatus).then((res) => {
              QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignStat', groupRes.campaignId, campaignStat).then((res) => {
                QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignResponse', groupRes.campaignId, responseBody).then((res) => {
                  //log
                  UtilsService.logger(LogTypes.MessageReply, groupRes.contactId, messageBody).then(() => {
                    // all done
                    cb(null, messageRes);
                  }).catch(() => {
                    cb(null, messageRes);
                  });
                }).catch((error) => {
                  UtilsService.logger(LogTypes.MessageError, replyBody.messageId, error);
                  cb(error, null);
                });
              }).catch((error) => {
                UtilsService.logger(LogTypes.MessageError, replyBody.messageId, error);
                cb(error, null);
              });
            }).catch((error) => {
              UtilsService.logger(LogTypes.MessageError, replyBody.messageId, error);
              cb(error, null);
            });
          }).catch((error) => {
            UtilsService.logger(LogTypes.MessageError, replyBody.messageId, error);
            cb(error, null);
          });
        }).catch((error) => {
          UtilsService.logger(LogTypes.MessageError, replyBody.messageId, error);
          cb(error, null);
        });

      }, (error: any, results: any) => {

        if (error) {
          callback(error, null);
        } else {
          callback(null, results);
        }

      });

    }).catch((error) => {
      // log
      UtilsService.logger(LogTypes.MessageError, replyBody.messageId, error);
      callback(error, null);
    });


  } catch (error) {
    UtilsService.logger(LogTypes.MessageError, event.body.messageId, error);
    callback('webhook error', null);
  }

}

//
//
// Message DB integration endpoints
//
//
export const getMessages = (event, context, callback) => {

  const params = {
    TableName: tableMessages
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messages: Message[] = [];
      result.Items.forEach((m) => {
        messages.push(MessageService.getMessageEntity(m))
      })
      callback(null, messages);
    }
  });

}

export const getMessageById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message ID required', null);
  }

  const params = {
    TableName: tableMessages,
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, res) => {

    if (error) {
      callback(error, null);
    } else {
      callback(null, MessageService.getMessageEntity(res.Item));
    }

  });

}

export const getMessagesByGroupdId = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Group ID required', null);
  }

  const paramsImages = {
    TableName: tableMessages,
    IndexName: 'GroupId-index',
    ExpressionAttributeValues: { ":g": { S: id } },
    KeyConditionExpression: "GroupId = :g"
  };
  dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messages: Message[] = [];
      result.Items.forEach((m) => {
        messages.push(MessageService.getMessageEntity(m))
      })
      callback(null, messages);
    }
  });
}

export const createMessage = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Message data required', null);
  }

  const id = uuid();
  const params = {
    TableName: tableMessages,
    Item: {
      'Id': { S: id },
      'GroupId': { S: data.groupId },
      'MessageId': { S: data.messageId },
      'FromPhoneNumber': { S: data.fromPhoneNumber },
      'ToPhoneNumber': { S: data.toPhoneNumber },
      'Message': { S: data.message },
      'CreatedDate': { N: new Date().getTime().toString() }
    }
  };
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: id });
    }
  });

}
