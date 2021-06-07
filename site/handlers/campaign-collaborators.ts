import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { CampaignCollaborator } from '../entities/campaign';
// serives
import CampaignService from '../services/campaign';
import UtilsService, { DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getCampaignCollaborators = (event, context, callback) => {

  const id = event.path.id;
  const query = event.query;
  if (!id) {
    callback('Campaign ID required');
  }

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
    IndexName: 'CampaignId-index',
    ExpressionAttributeValues: { ":i": { S: id } },
    KeyConditionExpression: "CampaignId = :i"
  };

  if (query.limit) {
    params.Limit = query.limit;
  }

  if (query.id && query.campaignId) {
    params.ExclusiveStartKey = {
      Id: { S: query.id },
      CampaignId: { S: query.campaignId }
    }
  }

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let collaborators: CampaignCollaborator[] = [];
      result.Items.forEach((c) => {
        collaborators.push(CampaignService.getCampaignCollaboratorEntity(c))
      })
      callback(null, { results: collaborators, lastKey: (result.LastEvaluatedKey ? { id: result.LastEvaluatedKey.Id.S, campaignId: result.LastEvaluatedKey.CampaignId.S } : null) });
    }
  });

}

export const createCampaignCollaborator = (event, context, callback) => {

  const data = event.body;
  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
    Item: {
      'Id': { S: newId },
      'CampaignId': { S: data.campaignId },
      'UserId': { S: data.userId },
      'Name': { S: data.name },
      'Notify': { BOOL: (data.notify ? data.notify : false)},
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

export const importCampaignCollaborators = (event, context, callback) => {

  // loop chucks and fire off sqs message
  if (!event.body.campaignId) {
    callback('Campaign ID required', null);
  }

  if (!event.body.collaborators) {
    callback('Collaborator data required', null);
  }

  CampaignService.sendCollaboratorMessage(event.body.campaignId, event.body.collaborators).then((res) => {
    callback(null, true);
  }).catch((error) => {
    callback(error, null);
  });

}

export const deleteCampaignCollaborator = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message Campaign Collaborator ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } },
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}