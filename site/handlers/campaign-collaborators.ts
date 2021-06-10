import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { CampaignCollaborator } from '../entities/campaign';
// serives
import CampaignCollaboratorService from '../services/campaign-collaborator';
import UtilsService, { SQSNames, DBNames } from '../services/utils';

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
        collaborators.push(CampaignCollaboratorService.getCampaignCollaboratorEntity(c))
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

  CampaignCollaboratorService.sendCollaboratorMessage(event.body.campaignId, event.body.collaborators).then((res) => {
    callback(null, true);
  }).catch((error) => {
    callback(error, null);
  });

}

export const importCampaignCollaboratorTest = (event, context, callback) => {
  const body = event.body;
  // TESTING
  const data = {
    id: body.campaignId,
    data: {
      campaignId: body.campaignId, 
      contactId: body.contactId,
      messageText: body.messageText,
      positiveResponse: body.positiveResponse
    }
  };

  const params = {
    MessageBody: JSON.stringify(data),
    QueueUrl: `${process.env.M_SQS_URL}/${UtilsService.getSqsName(SQSNames.GalilaioCampaign)}`,
    DelaySeconds: 0,
    MessageAttributes: {
      msgStr: {
        DataType: 'String',
        StringValue: 'CampaignResponse'
      }
    }
  };

  console.log('importCampaignCollaboratorTest - params', params);

  const sqs = new AWS.SQS({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });

  sqs.sendMessage(params, function (err, res) {
    if (err) {
      callback(err, null);
    } else {
      callback(null, res);
    }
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