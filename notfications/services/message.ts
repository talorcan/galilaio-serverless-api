import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// models
import { MessageGroup, Message, MessageTemplate, MessageBody, MessageGroupStatus } from '../entities/message';


const tableMessageGroup = 'GalilaioMessageGroup';
const tableMessage = 'GalilaioMessage';
const tableLogs = 'GalilaioLogs';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

interface CreateUpdateRes {
  id: string;
}

export default class MessageService {

  static getMessageGroupEntity = (db: any): MessageGroup => {
    return {
      id: MessageService.getString(db.Id),
      campaignId: MessageService.getString(db.CampaignId),
      contactId: MessageService.getString(db.ContactId),
      toPhoneNumber: MessageService.getString(db.ToPhoneNumber),
      fromPhoneNumber: MessageService.getString(db.FromPhoneNumber),
      groupStatus: MessageService.getString(db.GroupStatus),
      count: MessageService.getNumber(db.Count),
      createdDate: MessageService.getNumber(db.CreatedDate)
    }
  }

  static getMessageEntity = (messageDB: any): Message => {
    return {
      id: MessageService.getString(messageDB.Id),
      groupId: MessageService.getString(messageDB.GroupId),
      messageId: MessageService.getString(messageDB.MessageId),
      message: MessageService.getString(messageDB.Message),
      fromPhoneNumber: MessageService.getString(messageDB.FromPhoneNumber),
      toPhoneNumber: MessageService.getString(messageDB.ToPhoneNumber),
      createdDate: MessageService.getNumber(messageDB.CreatedDate)
    }
  }

  static getMessageTemplateEntity = (messageDB: any): MessageTemplate => {
    return {
      id: MessageService.getString(messageDB.Id),
      name: MessageService.getString(messageDB.Name),
      description: MessageService.getString(messageDB.Description),
      rate: MessageService.getNumber(messageDB.Rate),
      createdDate: MessageService.getNumber(messageDB.CreatedDate)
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
        Key:{
          "Id": { S: groupId }
        },
        UpdateExpression: "set GroupStatus = :s",
        ExpressionAttributeValues:{
            ":s" : { S: MessageGroupStatus[status] }
        },
        ReturnValues:"UPDATED_NEW"
      }
    
      dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
        if (error) {
          reject(error);
        } else {
          resolve(groupId);
        }
      });

    });

  }

  static getMessageGroupByPhone = (toPhoneNumber: string): Promise<MessageGroup> => {

    return new Promise((resolve, reject) => {

      const paramsImages = {
        TableName: tableMessageGroup,
        IndexName: 'ToPhoneNumber-index',
        ExpressionAttributeValues: { ":p": { S: toPhoneNumber } },
        KeyConditionExpression: "ToPhoneNumber = :p"
      };
      dynamoDB.query(paramsImages, (error: any, res: any) => {
        if (error) {
          reject(error);
        } else {
          resolve(MessageService.getMessageGroupEntity(res.Items[0]));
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
    if (message.indexOf('stop') !== -1) {
      return MessageGroupStatus.stop;
    }
    return MessageGroupStatus.active;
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

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

  static logger = (id, body): Promise<any> => {

    return new Promise((resolve, reject) => {

      const dynamoDB = new AWS.DynamoDB({
        accessKeyId: process.env.M_AWS_KEY,
        secretAccessKey: process.env.M_AWS_SECRET
      });

      const params: any = {
        TableName: tableLogs,
        Item: {
          'Id': { S: id },
          'CreatedDate': { N: new Date().getTime().toString() },
          'Body': { S: JSON.stringify(body) }
        }
      };

      dynamoDB.putItem(params, (error, res) => {
        if (error) {
          reject(error);
        } else {
          resolve(id);
        }
      });

    });

  }



}