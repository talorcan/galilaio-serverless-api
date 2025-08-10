import { DynamoDB } from '@aws-sdk/client-dynamodb';
import { v1 as uuid } from 'uuid';
// entities
import { DispositionHistory } from '../entities/disposition';
// services
import UtilsService, { DBNames } from '../services/utils';
import DispositionService from '../services/disposition';

const dynamoDB = new DynamoDB({ 
    credentials: { 
      accessKeyId: process.env.M_AWS_KEY, 
      secretAccessKey: process.env.M_AWS_SECRET 
    }, 
    region: "us-west-2" 
  });

export const getDispositionHistoryByLeadId = (event, context, callback) => {

    const query = event.query;
    const limit = query.limit ?? 100;
    const leadId = event.path.id;

    const params: any = {
        TableName: UtilsService.getDBName(DBNames.GalilaioDispositionHistory),
        IndexName: 'LeadId-CreatedDate-index',
        ExpressionAttributeValues: { ":l": { S: leadId } },
        KeyConditionExpression: "LeadId = :l",
        ScanIndexForward: false,
        Limit: limit
    };

    if (query.keyId) {
        params.ExclusiveStartKey = {
            Id: { S: query.keyId },
            LeadId: { S: query.keyLeadId },
            CreatedDate: { N: query.keyCreatedDate },
        }
    }

    dynamoDB.query(params, (error, result) => {
        if (error) {
            callback(error, null);
        } else {
            let dispositionHistory: DispositionHistory[] = [];
            result.Items.forEach((c) => {
                dispositionHistory.push(DispositionService.getDispositionHistoryEntity(c))
            })
            callback(null, {
                results: dispositionHistory,
                lastKey: (result.LastEvaluatedKey ? {
                    keyId: result.LastEvaluatedKey.Id.S,
                    keyLeadId: result.LastEvaluatedKey.LeadId.S,
                    keyCreatedDate: result.LastEvaluatedKey.CreatedDate.N
                } : null)
            });
        }
    });

}

export const createDispositionHistory = (event, context, callback) => {

    const data = event.body;

    if (!data) {
        callback('Disposition history data required', null);
    }

    if (!data.leadId) {
        callback('Lead ID required', null);
    }

    if (!data.leadName) {
        callback('Lead Name required', null);
    }

    if (!data.campaignId) {
        callback('Campaign ID required', null);
    }

    if (!data.campaignName) {
        callback('Campaign Name required', null);
    }

    if (!data.disposition) {
        callback('Disposition required', null);
    }

    const newId = uuid();
    const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioDispositionHistory),
        Item: {
            'Id': { S: uuid() },
            'UserEmail': { S: data.userEmail || '' },
            'UserId': { S: data.userId || '' },
            'UserName': { S: data.userName || '' },
            'LeadId': { S: data.leadId },
            'LeadName': { S: data.leadName },
            'CampaignId': { S: data.campaignId },
            'CampaignName': { S: data.campaignName },
            'Disposition': { S: data.disposition },
            'CreatedDate': { N: new Date().getTime().toString() }
        }
    };
    dynamoDB.putItem(params, (error, res) => {
        if (error) {
            callback(error, null);
        } else {
            callback(null, { id: newId });
        }
    });

}