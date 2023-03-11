import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';

import { CampignContactNote } from '../entities/campaign';
import CampaignContactService from '../services/campaign-contact';
import UtilsService, { DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export const getCampaignContactNotesByCampaignIdContactId = (event, context, callback) => {
    
    const contactId = event.path.contactId;
    const campaignId = event.path.campaignId;

    if (!contactId) {
        callback('Contact ID required');
    }

    if (!campaignId) {
        callback('Campaign ID required');
    }

    const params: AWS.DynamoDB.Types.QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContactNote),
        IndexName: 'CampaignId-ContactId-index',
        ExpressionAttributeValues: { 
            ":c": { S: campaignId },
            ":ci": { S: contactId } 
        },
        KeyConditionExpression: "CampaignId = :c and ContactId = :ci"
    };

    console.log('params', params);

    dynamoDB.query(params, (error, result) => {
        console.log('result', result)
        if (error) {
            callback(error, null);
        } else {
            let contactNotes: CampignContactNote[] = [];
            result.Items.forEach((c) => {
                contactNotes.push(CampaignContactService.getCampaignContactNoteEntity(c))
            })
            console.log('result.LastEvaluatedKey', result.LastEvaluatedKey)
            callback(null, { results: contactNotes, lastKey: (result.LastEvaluatedKey ? { id: result.LastEvaluatedKey.Id.S, contactId: result.LastEvaluatedKey.ContactId.S } : null) });
        }
    });

}

export const getCampaignContactNotesByContactId = (event, context, callback) => {

    const contactId = event.path.id;

    if (!contactId) {
        callback('Contact ID required');
    }

    const params: AWS.DynamoDB.Types.QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContactNote),
        IndexName: 'ContactId-UpdatedDate-index',
        ExpressionAttributeValues: { ":c": { S: contactId } },
        KeyConditionExpression: "ContactId = :u",
        ScanIndexForward: false
    };

    dynamoDB.query(params, (error, result) => {
        if (error) {
            callback(error, null);
        } else {
            let contactNotes: CampignContactNote[] = [];
            result.Items.forEach((c) => {
                contactNotes.push(CampaignContactService.getCampaignContactNoteEntity(c))
            })
            callback(null, { results: contactNotes, lastKey: (result.LastEvaluatedKey ? { id: result.LastEvaluatedKey.Id.S, contactId: result.LastEvaluatedKey.ContactId.S } : null) });
        }
    });

}

export const createCampaignContactNote = (event, context, callback) => {

    const data = event.body;

    if (!data) {
        callback('Note Data Required');
    }

    if (!data.note) {
        callback('Note Required');
    }

    const newId = uuid();
    const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContactNote),
        Item: {
            'Id': { S: newId },
            'UserId': { S: data.userId },
            'UserName': { S: data.userName },
            'CampaignId': { S: data.campaignId },
            'CampaignName': { S: data.campaignName },
            'ContactId': { S: data.contactId },
            'ContactFirstName': { S: data.contactFirstName },
            'ContactLastName': { S: data.contactLastName },
            'ContactEmail': { S: data.contactEmail ? data.contactEmail : 'null' },
            'ContactPhone': { S: data.contactPhone ? data.contactPhone : 'null' },
            'Note': { S: data.note },
            'UpdatedDate': { N: new Date().getTime().toString() },
            'CreatedDate': { N: new Date().getTime().toString() },
        }
    };

    console.log('params', params);

    dynamoDB.putItem(params, (error, res) => {
        if (error) {
            callback(error, null);
        } else {
            callback(null, { id: newId });
        }
    });

}

export const deleteCampaignContactNote = (event, context, callback) => {

    const id = event.path.id;
    if (!id) {
        callback('Message Campaign Note Required');
    }

    const params = {
        Key: { 'Id': { S: id } },
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContactNote)
    };
    dynamoDB.deleteItem(params, (err, data) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, data);
        }
    });

}