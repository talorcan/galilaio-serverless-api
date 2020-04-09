import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { Campaign } from '../entities/campaign';
// serives
import CampaignService from '../services/campaign';

const tableCampaign = 'GalilaioCampaign';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getCampaigns = (event, context, callback) => {
  const params = {
    TableName: tableCampaign
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let campaigns: Campaign[] = [];
      result.Items.forEach((c) => {
        campaigns.push(CampaignService.getCampaignEntity(c))
      })
      callback(null, campaigns);
    }
  });
}

export const getCampaignById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Campaign ID required');
  }

  const params = {
    TableName: tableCampaign,
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, CampaignService.getCampaignEntity(result.Item));
    }
  });

}

export const createCampaign = (event, context, callback) => {

  const data = event.body;

  const newId = uuid();
  const params = {
    TableName: tableCampaign,
    Item: {
      'Id': { S: newId },
      'Name': { S: data.name },
      'Type': { S: data.type },
      'Collaborator': { S: data.collaborator },
      'Status': { S: data.status },
      'TemplateId': { S: data.templateId },
      'StartDate': { S: data.startDate },
      'EndDate': { S: data.endDate },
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

export const updateCampaign = (event, context, callback) => {
}

export const deleteCampaign = (event, context, callback) => {
}
