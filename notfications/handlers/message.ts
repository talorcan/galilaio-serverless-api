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
    return callback('Message data required', null);
  }
  if (!data.toPhoneNumber) {
    return callback('To phone number required', null);
  }
  if (!data.fromPhoneNumber) {
    return callback('From phone number required', null);
  }
  if (!data.message) {
    return callback('Message required', null);
  }
  if (!data.user) {
    return callback('Auth user required', null);
  }

  TokenService.getMessageToken().then((tokenRes) => {

    console.log('getMessageToken - tokenRes', tokenRes);

    const messageData = {
      from: data.fromPhoneNumber,
      to: data.toPhoneNumber,
      text: data.message,
      metadata: {
        "campaignId": "57f3fce0-ccec-11ee-b312-a7dbaeb7bb6b",
        "contactId": "63b75104-53ce-11ed-8bbe-df68e9d5bfa8"
      }
    };

    axios.post(`${process.env.YTEL_API}/sms/`, messageData, TokenService.getMessageHeaders(tokenRes)).then((res) => {

      console.log('getMessageToken - res', res.data);

      if (!res.data.status) {
        if (res.data.error.length) {
          return callback(res.data.error[0].message, null);
        }
        return callback('Failed sending message', null);
      }

      const messageRes = res.data.payload[0];
      const messageReturn = {
        id: messageRes.messageSid,
        fromPhoneNumber: messageRes.from,
        toPhoneNumber: messageRes.to,
        dateSent: messageRes.scheduledTm,
        status: res.data.status
      };

      // log message
      UtilsService.logger(`Message-Sent-${messageRes.messageSid}`, messageRes.messageSid, { message: messageReturn, user: data.user });

      callback(null, messageReturn);
    }).catch((error) => {
      callback(error, null);
    });

  });

}

export const getMessageByIdIntegration = (event, context, callback) => {

  // https://api.ytel.com/api/v4/logs/sms/details/:smsSid/:date/
  // date in YYYYMMDD format

  console.log('event.path', event.path);

  const messageId = event.path.id;
  const date = event.path.date;
  if (!messageId) {
    return callback('Message ID Required');
  }
  if (!date) {
    return callback('Message Sent Date Required');
  }

  TokenService.getMessageToken().then((tokenRes) => {

    axios.get(`${process.env.YTEL_API}/logs/sms/details/${messageId}/${date}`, TokenService.getMessageHeaders(tokenRes)).then((res) => {
      callback(null, res.data);
    }).catch((error) => {
      callback(error, null);
    });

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
  // old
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
    console.log('hookIncomingMessage', replyBody);
    if (isEmpty(replyBody)) {
      callback('No POST body');
    }

    MessageService.getMessageGroupsByPhone(replyBody.From, replyBody.To).then((messageGroups) => {

      console.log('hookIncomingMessage - messageGroups', messageGroups);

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
          console.log('hookIncomingMessage - newStatus', newStatus);
          const campaignStat = MessageService.getCampaignStatFromMessageResponse(newStatus);
          console.log('hookIncomingMessage - campaignStat', campaignStat);
          const campaignContactStatus = MessageService.getCampaignContactStatusFromMessageResponse(newStatus, groupRes.campaignId);
          console.log('hookIncomingMessage - campaignContactStatus', campaignContactStatus);
          const responseBody = MessageService.getResponseBody(groupRes.campaignId, groupRes.contactId, replyBody.Text);
          console.log('hookIncomingMessage - responseBody', responseBody);
          MessageService.updateMessageGroupStatus(groupRes.id, newStatus).then((statusRes) => {
            // send campaign message updates
            QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaignContact), 'UpdateCampaignContact', groupRes.contactId, campaignContactStatus).then((res) => {
              QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignStat', groupRes.campaignId, campaignStat).then((res) => {
                QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignResponse', groupRes.campaignId, responseBody).then((res) => {

                  // success return tracing data
                  cb(null, {
                    contactId: groupRes.contactId,
                    campaignId: groupRes.campaignId,
                    messageId: messageRes.id,
                    newStatus,
                    campaignStat,
                    campaignContactStatus,
                    responseBody
                  });

                }).catch((error) => {
                  console.log('hookIncomingMessage - error - CampaignResponse', error);
                  cb(error, null);
                });
              }).catch((error) => {
                console.log('hookIncomingMessage - error - CampaignStat', error);
                cb(error, null);
              });
            }).catch((error) => {
              console.log('hookIncomingMessage - error - UpdateCampaignContact', error);
              cb(error, null);
            });
          }).catch((error) => {
            console.log('hookIncomingMessage - error - updateMessageGroupStatus', error);
            cb(error, null);
          });
        }).catch((error) => {
          console.log('hookIncomingMessage - error - createMessage', error);
          cb(error, null);
        });

      }, (error: any, results: any) => {
        if (error) {
          console.log('hookIncomingMessage - error - async', error);
          callback(error, null);
        } else {
          callback(null, results);
        }

      });

    }).catch((error) => {
      console.log('hookIncomingMessage - error - getMessageGroupsByPhone', error);
      callback(error, null);
    });


  } catch (error) {
    console.log('hookIncomingMessage - error', error);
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
