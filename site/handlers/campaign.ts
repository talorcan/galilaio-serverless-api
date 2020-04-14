import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { Campaign } from '../entities/campaign';
// serives
import CampaignService from '../services/campaign';
import QueueService from '../services/queue';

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

  CampaignService.getCampaignById(id).then((campaign) => {
    callback(null, campaign);
  }).catch((error) => {
    callback(error, null);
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
      'CollaboratorType': { S: data.collaboratorType },
      'CollaboratorId': { S: data.collaboratorId },
      'Status': { S: data.status },
      'TemplateId': { S: data.templateId },
      'StartDate': { S: data.startDate },
      'EndDate': { S: data.endDate },
      'DaysOfWeek': { S: data.daysOfWeek },
      'MessagesPerDay': { N: data.messagesPerDay.toString() },
      'CreatedDate': { N: new Date().getTime().toString() },
      'TotalContacts': { N: data.messagesPerDay.toString() },
      'TotalSent': { N: "0" },
      'TotalDoNotCall': { N: "0" },
      'TotalClicks': { N: "0" },
      'TotalOptOuts': { N: "0" },
      'TotalNonResponsive': { N: "0" }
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

  /*
  {
    type: TotalSentUpdate,
    data: {total: 1}
  }
  */

  const id = event.path.id;
  if (!id) {
    callback('Campaign ID required');
  }

  if (!event.body.type) {
    callback('Message name required');
  }

  if (!event.body.data) {
    callback('Message body required');
  }

  QueueService.sendQueueMessage('qalilaio-campaign', event.body.type, event.path.id, event.body.data).then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const deleteCampaign = (event, context, callback) => {
}
