import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { filter } from 'lodash';
// services
import UtilsService from './utils';
// models
import { MessageGroup, Message, MessageTemplate, MessageBody, MessageGroupStatus } from '../entities/message';


const tableMessageGroup = 'GalilaioMessageGroup';
const tableMessage = 'GalilaioMessage';
const tableLog = 'GalilaioLog';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

interface CreateUpdateRes {
  id: string;
}

export enum LogTypes {

}

export default class MessageService {

  static getMessageGroupEntity = (db: any): MessageGroup => {
    return {
      id: UtilsService.getString(db.Id),
      campaignId: UtilsService.getString(db.CampaignId),
      contactId: UtilsService.getString(db.ContactId),
      toPhoneNumber: UtilsService.getString(db.ToPhoneNumber),
      fromPhoneNumber: UtilsService.getString(db.FromPhoneNumber),
      groupStatus: UtilsService.getString(db.GroupStatus),
      count: UtilsService.getNumber(db.Count),
      createdDate: UtilsService.getNumber(db.CreatedDate)
    }
  }

  static getMessageEntity = (messageDB: any): Message => {
    return {
      id: UtilsService.getString(messageDB.Id),
      groupId: UtilsService.getString(messageDB.GroupId),
      messageId: UtilsService.getString(messageDB.MessageId),
      message: UtilsService.getString(messageDB.Message),
      fromPhoneNumber: UtilsService.getString(messageDB.FromPhoneNumber),
      toPhoneNumber: UtilsService.getString(messageDB.ToPhoneNumber),
      createdDate: UtilsService.getNumber(messageDB.CreatedDate)
    }
  }

  static getMessageTemplateEntity = (messageDB: any): MessageTemplate => {
    return {
      id: UtilsService.getString(messageDB.Id),
      name: UtilsService.getString(messageDB.Name),
      description: UtilsService.getString(messageDB.Description),
      rate: UtilsService.getNumber(messageDB.Rate),
      client: UtilsService.getString(messageDB.Client),
      type: UtilsService.getString(messageDB.Type),
      category: UtilsService.getString(messageDB.Category),
      userId: UtilsService.getString(messageDB.UserId),
      campaignId: UtilsService.getString(messageDB.CampaignId),
      orderId: UtilsService.getString(messageDB.OrderId),
      createdDate: UtilsService.getNumber(messageDB.CreatedDate)
    }
  }

  static getMessageGroups = (groupId): Promise<MessageGroup[]> => {

    /*
        going to be a lot of data
        probably query by status
        will query in chunks
        frontend will hit this endpoint again, if a LastKey is returned
    */

    return new Promise((resolve, reject) => {

      resolve([]);

    });


  }

  static getMessageGroup = (groupId): Promise<MessageGroup> => {

    return new Promise((resolve, reject) => {

      const params = {
        TableName: tableMessageGroup,
        Key: { 'Id': { S: groupId } }
      };

      dynamoDB.getItem(params, (error, res) => {

        if (error) {
          reject(error);
        } else {
          resolve(MessageService.getMessageGroupEntity(res.Item));
        }

      });

    });

  }

  static updateMessageGroupStatus = (groupId, status: MessageGroupStatus): Promise<MessageGroup> => {

    return new Promise((resolve, reject) => {

      const paramsUpdateInvoice = {
        TableName: tableMessageGroup,
        Key: {
          "Id": { S: groupId }
        },
        UpdateExpression: "set GroupStatus = :s",
        ExpressionAttributeValues: {
          ":s": { S: MessageGroupStatus[status] }
        },
        ReturnValues: "UPDATED_NEW"
      }

      dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
        if (error) {
          reject(error);
        } else {

          // send message to update 

          resolve(groupId);
        }
      });

    });

  }

  static getMessageGroupsByPhone = (toPhoneNumber: string, fromPhoneNumber: string): Promise<MessageGroup[]> => {

    return new Promise((resolve, reject) => {

      const parmasGroups = {
        TableName: tableMessageGroup,
        IndexName: 'ToPhoneNumber-index',
        ExpressionAttributeValues: { ":p": { S: toPhoneNumber } },
        KeyConditionExpression: "ToPhoneNumber = :p"
      };
      dynamoDB.query(parmasGroups, (error: any, res: any) => {
        const cleaned = [];
        res.Items.forEach(item => {
          cleaned.push(MessageService.getMessageGroupEntity(item))
        });

        console.log('all groupd', cleaned);

        // might be muiltple message groups
        // filter them down
        // if there are dups, we will have to update both
        const findRes = filter(cleaned, { fromPhoneNumber: fromPhoneNumber });
        if (error) {
          reject(error);
        } else {
          resolve(findRes);
        }
      });

    });

  }

  static getMessageGroupByContactId = (contactId: string): Promise<MessageGroup> => {

    return new Promise((resolve, reject) => {

      const paramsImages = {
        TableName: tableMessageGroup,
        IndexName: 'ContactId-index',
        ExpressionAttributeValues: { ":c": { S: contactId } },
        KeyConditionExpression: "ContactId = :c"
      };
      dynamoDB.query(paramsImages, (error: any, res: any) => {
        if (error || !res.Items.length) {
          reject('Error getting message group');
        } else {
          resolve(MessageService.getMessageGroupEntity(res.Items[0]));
        }
      });

    });

  }

  static getGroupMessages = (groupId): Promise<Message[]> => {

    return new Promise((resolve, reject) => {

      const paramsImages = {
        TableName: tableMessage,
        IndexName: 'GroupId-index',
        ExpressionAttributeValues: { ":i": { S: groupId } },
        KeyConditionExpression: "GroupId = :i"
      };
      dynamoDB.query(paramsImages, (error: any, res: any) => {
        if (error) {
          reject(error);
        } else {
          let messages: Message[] = [];
          res.Items.map((message) => {
            messages.push(MessageService.getMessageEntity(message));
          });
          resolve(messages);
        }
      });

    });

  }

  static parseResponseStatus = (replyMessage: string): MessageGroupStatus => {
    //
    // check reponse for stop messages
    // or swear words
    //
    let message = replyMessage.toLowerCase();

    if (message === 'unstop') {
      return MessageGroupStatus.active;
    }

    if (message.indexOf('stop') !== -1 || message.indexOf('no') !== -1 || message.indexOf('fuck you') !== -1 || message.indexOf('fuck off') !== -1) {
      return MessageGroupStatus.stop;
    }
    // if (message.indexOf('yes') !== -1) {
    //   return MessageGroupStatus.clicked;
    // }
    return MessageGroupStatus.active;
  }

  static getResponseBody = (campaignId: string, contactId: string, replyMessage: string) => {
    let message = replyMessage.toLowerCase();
    let positiveResponse = false;
    if (message.indexOf('yes') !== -1 || message.indexOf('interested') !== -1 || message.indexOf('tell me more') !== -1) {
      positiveResponse = true;
    }
    return {
      campaignId,
      contactId,
      messageText: replyMessage,
      positiveResponse
    };
  }

  static getCampaignStatFromMessageResponse = (status: MessageGroupStatus) => {
    if (status === MessageGroupStatus.stop) {
      return { name: 'totalOptOuts', value: 1 };
    }
    if (status === MessageGroupStatus.active) {
      return { name: 'totalActive', value: 1 };
    }
    return { name: 'totalClicks', value: 1 };
  }

  static getCampaignContactStatusFromMessageResponse = (status: MessageGroupStatus, campaignId: string) => {
    if (status === MessageGroupStatus.stop) {
      return { status: 'optOut', campaignId };
    }
    if (status === MessageGroupStatus.clicked) {
      return { status: 'clickThrough', campaignId };
    }
    return { status: 'active', campaignId };
  }

  static createMessage = (data: MessageBody): Promise<CreateUpdateRes> => {

    return new Promise((resolve, reject) => {

      const id = uuid();
      const params = {
        TableName: tableMessage,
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
          reject(error);
        } else {
          resolve({ id: id });
        }
      });

    });

  }





}