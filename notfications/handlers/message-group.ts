import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// services
import MessageService from '../services/message';
import { stringify } from 'querystring';

const tableMessageGroup = 'GalilaioMessageGroup';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});


export const getMessageGroups = (event, context, callback) => {



}

export const getMessageGroupById = (event, context, callback) => {

    const groupId = event.path.id;
    if (!groupId) {
        callback('Group ID required', null);
    }

    MessageService.getMessageGroup(groupId).then((res) => {
        callback(null, res);
    }).catch((error) => {
        callback(error, null);
    });

}

export const createMessageGroup = (event, context, callback) => {

    callback(null, null);

    const data = event.body;

    if (!data) {
        callback('Group data required', null);
    }   
    /*
    id: string;
    toPhone: string;
    fromPhone: string;
    status: string;
    fubId: number;
    count: number;
    createdDate: number;
    */

    const id = (data.userId ? data.userId : uuid());
    const params = {
        TableName: tableMessageGroup,
        Item: {
            'Id': { S: id },
            'ToPhone': { S: data.toPhone },
            'FromPhone': { S: data.fromPhone },
            'Status': { S: data.status ? data.status : 'new' },
            'FubId': { N: (data.fubId ? data.fubId : '0') },
            'Count': { N: (data.count ? data.count : '0') },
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

export const updateMessageGroup = (event, context, callback) => {

    callback(null, null);

}

export const deleteMessageGroup = (event, context, callback) => {

    callback(null, null);

}