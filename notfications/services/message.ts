import * as AWS from 'aws-sdk';
// models
import { MessageGroup } from '../entities/message';


const tableMessageGroup = 'GalilaioMessageGroup';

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
            createdDate: MessageService.getNumber(groupDB.CreatedDate)
        }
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

    static getNumber = (value): number => {
        return (value ? parseFloat(value.N) : 0);
    }

    static getString = (value): string => {
        return (value && value.S !== "null" ? value.S : '');
    }



}