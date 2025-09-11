import { DynamoDB } from '@aws-sdk/client-dynamodb';
import { v1 as uuid } from 'uuid';
// entities
import { Lead } from '../entities/lead';
// services
import LeadService from '../services/lead';
import UtilsService, { DBNames } from '../services/utils';

const dynamoDB = new DynamoDB({ 
  credentials: { 
    accessKeyId: process.env.M_AWS_KEY, 
    secretAccessKey: process.env.M_AWS_SECRET 
  }, 
  region: "us-west-2" 
});

export const getLeadById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Lead ID required');
  }

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, LeadService.getLeadEntity(result.Item));
    }
  });

}

export const createLead = (event, context, callback) => {

  const data = event.body;

  /*
  price hubble payload
  { 
    "id": { "type": "string", "format": "uuid" }, 
    "firstName": { "type": "string" }, 
    "lastName": { "type": "string" }, 
    "title": { "type": ["string", "null"] }, 
    "phoneNumber": { "type": "string" }, 
    "email": { "type": "string", "format": "email" }, 
    "createdAt": { "type": "string", "format": "date-time" }, 
    "modifiedAt": { "type": "string", "format": "date-time" } 
  }

  */

  if (!data) {
    callback('Lead data required', null);
  }

  if (!data.campaignId) {
    callback('Campaign Id required', null);
  }

  if (!data.campaignName) {
    callback('Campaign Name required', null);
  }

  if (!data.name) {
    callback('Name required', null);
  }

  if (!data.contactId) {
    callback('Contact ID required', null);
  }

  if (!data.phone) {
    callback('Phone required', null);
  }

  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Item: {
      'Id': { S: uuid() },
      'RefId': { S: data.refId ? data.refId : '' },
      'CampaignId': { S: data.campaignId },
      'CampaignName': { S: data.campaignName },
      'ContactId': { S: data.contactId },
      'Name': { S: data.name },
      'PhoneNumber': { S: data.phoneNumber },
      'Email': { S: (data.email ? data.email : 'null') },
      'ShortLink': { S: (data.shortLink ? data.shortLink : 'null') },
      'Disposition': { S: (data.disposition ? data.disposition : 'null') },
      'NewMessage': { BOOL: (data.NewMessage ? data.NewMessage : false) },
      'Touches': { N: '0'},
      'UpdatedDate': { N: new Date().getTime().toString() },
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