import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { CampignContactFavorite } from '../entities/campaign';
// serives
import CampaignContactService from '../services/campaign-contact';
import UtilsService, { DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export const getCampaignContactFavoritesByCampaignIdUserId = (event, context, callback) => {

    const userId = event.path.userId;
    const campaignId = event.path.campaignId;

    if (!userId) {
        callback('User ID required');
    }

    if (!campaignId) {
        callback('Campaign ID required');
    }

    const params: AWS.DynamoDB.Types.QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioContactFavorite),
        IndexName: 'CampaignId-UserId-index',
        ExpressionAttributeValues: { 
            ":c": { S: campaignId },
            ":u": { S: userId } 
        },
        KeyConditionExpression: "CampaignId = :c and UserId = :u"
    };

    dynamoDB.query(params, (error, result) => {
        if (error) {
            callback(error, null);
        } else {
            let contactFavorites: CampignContactFavorite[] = [];
            result.Items.forEach((c) => {
                contactFavorites.push(CampaignContactService.getCampaignContactFavoriteEntity(c))
            })
            callback(null, { results: contactFavorites, lastKey: (result.LastEvaluatedKey ? { id: result.LastEvaluatedKey.Id.S, userId: result.LastEvaluatedKey.UserId.S } : null) });
        }
    });

}

export const getCampaignContactFavoritesByUserId = (event, context, callback) => {

    const userId = event.path.id;

    if (!userId) {
        callback('User ID required');
    }

    const params: AWS.DynamoDB.Types.QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioContactFavorite),
        IndexName: 'UserId-UpdatedDate-index',
        ExpressionAttributeValues: { ":u": { S: userId } },
        KeyConditionExpression: "UserId = :u",
        ScanIndexForward: false
    };

    dynamoDB.query(params, (error, result) => {
        if (error) {
            callback(error, null);
        } else {
            let contactFavorites: CampignContactFavorite[] = [];
            result.Items.forEach((c) => {
                contactFavorites.push(CampaignContactService.getCampaignContactFavoriteEntity(c))
            })
            callback(null, { results: contactFavorites, lastKey: (result.LastEvaluatedKey ? { id: result.LastEvaluatedKey.Id.S, userId: result.LastEvaluatedKey.UserId.S } : null) });
        }
    });

}

export const createCampaignContactFavorite = (event, context, callback) => {

    const data = event.body;
    const newId = uuid();
    const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioContactFavorite),
        Item: {
            'Id': { S: newId },
            'UserId': { S: data.userId },
            'CampaignId': { S: data.campaignId },
            'CampaignName': { S: data.campaignName },
            'ContactId': { S: data.contactId },
            'ContactFirstName': { S: data.contactFirstName },
            'ContactLastName': { S: data.contactLastName },
            'ContactEmail': { S: data.contactEmail ? data.contactEmail : 'null' },
            'ContactPhone': { S: data.contactPhone },
            'NewMessage': { BOOL: data.newMessage ? data.newMessage : false },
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

export const updateCampaignContactFavorite = (event, context, callback) => {

    const contactId = event.path.id;
    const contact = event.body;

    if (!contactId) {
        callback('Contact ID required');
    }

    if (!contact) {
        callback('Contact data required', null);
    }

    const paramsUpdate = {
        TableName: UtilsService.getDBName(DBNames.GalilaioContactFavorite),
        Key: {
            "Id": { S: contactId }
        },
        UpdateExpression: "set UpdatedDate = :ud",
        ExpressionAttributeValues: {
            ":ud": { S: contact.updatedDate }
        },
        ReturnValues: "UPDATED_NEW"
    }

    dynamoDB.updateItem(paramsUpdate, (error, res) => {
        if (error) {
            callback(error, null);
        } else {
            callback(null, paramsUpdate);
        }
    });

}

export const deleteCampaignContactFavorite = (event, context, callback) => {

    const id = event.path.id;
    if (!id) {
        callback('Message Campaign Favorite Required');
    }

    const params = {
        Key: { 'Id': { S: id } },
        TableName: UtilsService.getDBName(DBNames.GalilaioContactFavorite)
    };
    dynamoDB.deleteItem(params, (err, data) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, data);
        }
    });

}