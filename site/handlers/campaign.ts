import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { Campaign } from '../entities/campaign';
// serives
import CampaignService from '../services/campaign';
import QueueService from '../services/queue';
import AuthService from '../../common/auth';
import UtilsService, { SQSNames, DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getCampaigns = (event, context, callback) => {

  // check role
  if (AuthService.hasRole(event, ['user', 'admin', 'super-admin']) === null || !event.principalId) {
    callback('Unauthorized');
  }

  const query = event.query;
  const principalId = event.principalId;

  // filters
  const status = query.status ? query.status : '';
  
  console.log('principalId', principalId);

  // get campaigns by userid
  if (AuthService.hasRole(event, ['admin', 'superadmin'])) {
    CampaignService.getCampaigns(status).then((campaigns) => {
      callback(null, campaigns);
    }).catch((error) => {
      callback(error, null);
    });
  } else {
    CampaignService.getCampaignsByUserId(principalId, status).then((campaigns) => {
      callback(null, campaigns);
    }).catch((error) => {
      callback(error, null);
    });
  }
  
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

export const getCampaignStats = (event, context, callback) => {

  callback(null, {
    contactSent: 0,
    ontactClicks: 0,
    favorites: 0,
    templates: 0
  })

}


export const createCampaign = (event, context, callback) => {

  const data = event.body;
  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
    Item: {
      'Id': { S: newId },
      'Name': { S: data.name },
      'Type': { S: data.type },
      'Client': { S: data.client },
      'Status': { S: data.status },
      'TemplateId': { S: data.templateId },
      'RedirectUrl': { S: data.redirectUrl },
      'ContactName': { S: data.contactName },
      'StartDate': { S: data.startDate },
      'EndDate': { S: data.endDate },
      'DaysOfWeek': { S: data.daysOfWeek },
      'MessagesPerDay': { N: data.messagesPerDay.toString() },
      'CreatedDate': { N: new Date().getTime().toString() },
      'TotalContacts': { N: data.totalContacts.toString() },
      'TotalSent': { N: "0" },
      'TotalDoNotCall': { N: "0" },
      'TotalClicks': { N: "0" },
      'TotalOptOuts': { N: "0" },
      'TotalNonResponsive': { N: "0" },
      'PaymentId': { S: data.paymentId ? data.paymentId : 'null' }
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

  const data = event.body;

  CampaignService.updateCampaign(data).then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const deleteCampaign = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message Template ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } }, 
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaign)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}

export const updateCampaignStat = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Campaign ID required', null);
  }

  if (!event.body.type) {
    callback('Message name required', null);
  }

  if (!event.body.data) {
    callback('Message body required', null);
  }

  QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), event.body.type, event.path.id, event.body.data).then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}
