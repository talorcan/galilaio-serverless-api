import * as AWS from 'aws-sdk';
// models
import { MessageGroup, Message, MessageTemplate } from '../entities/message';


const tableMessageGroup = 'GalilaioMessageGroup';
const tableMessage = 'GalilaioMessage';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export default class MessageService {

    static getMessageGroupEntity = (groupDB: any): MessageGroup => {
        return {
            id: MessageService.getString(groupDB.Id),
            phone: MessageService.getString(groupDB.Phone),
            status: MessageService.getString(groupDB.Status),
            fubId: MessageService.getNumber(groupDB.FubId),
            count: MessageService.getNumber(groupDB.Count),
            createdDate: MessageService.getNumber(groupDB.CreatedDate)
        }
    }

    static getMessageEntity = (messageDB: any): Message => {
        return {
            id: MessageService.getString(messageDB.Id),
            groupId: MessageService.getString(messageDB.GroupId),
            messageId: MessageService.getString(messageDB.MessageId),
            message: MessageService.getString(messageDB.Message),
            fromPhone: MessageService.getString(messageDB.FromPhone),
            toPhone: MessageService.getString(messageDB.ToPhone),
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



}