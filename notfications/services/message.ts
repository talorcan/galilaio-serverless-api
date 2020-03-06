import * as AWS from 'aws-sdk';
// models
import { MessageGroup, Message, MessageTemplate } from '../entities/message';


const tableMessageGroup = 'GalilaioMessageGroup';
const tableMessage = 'GalilaioMessage';
const tableLogs = 'GalilaioLogs';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});


export default class MessageService {

    static getMessageGroupEntity = (db: any): MessageGroup => {
        return {
            id: MessageService.getString(db.Id),
            campaignId: MessageService.getString(db.CampaignId),
            contactId: MessageService.getString(db.ContactId),
            toPhoneNumber: MessageService.getString(db.ToPhoneNumber),
            fromPhoneNumber: MessageService.getString(db.FromPhoneNumber),
            status: MessageService.getString(db.Status),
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