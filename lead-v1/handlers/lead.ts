import { DynamoDB } from '@aws-sdk/client-dynamodb';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
// entities
import { Lead } from '../entities/lead';
// services
import LeadService from '../services/lead';
import UtilsService, { DBNames } from '../services/utils';
import CommonUtilsService from '../../common/utils';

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
  const checkForCampaign = false;

  console.log('New external lead - body', data);

  /*
  price hubble payload
  { 
    "url": { "type": "string" }, // mircosite url
    "dossierId": { "type": "string" }, // PH id for the property object behind the microsite
    "leadId": { "type": "string" }, // pricehubble leadId
    "firstName": { "type": "string" }, 
    "lastName": { "type": "string" }, 
    "title": { "type": ["string", "null"] },
    "type": { "type": ["string", "null"] }, // hot lead, price update.....
    "phoneNumber": { "type": "string" }, 
    "email": { "type": "string", "format": "email" }, 
  }
  
  {
    "url": "",
    "contact": {
      "type": "contactRealtor",
      "email": "charles.alzon@pricehubble.com",
      "phone": "0033668706066",
      "value": "",
      "leadId": "",
      "lastName": "Alzon",
      "firstName": "cashoffer"
    },
    "realtor": {
      "email": "jake.sales@pricehubble.com",
      "phone": "(559) 271-4655",
      "lastName": "Brown",
      "firstName": "Sabrina"
    },
    "dossierId": "88438cd4-6313-4ae4-a126-64b63ae11832"
    }

  types
  contactRequest -> hot lead, could come from property page (owner) or another property page (buyer)
  cashOfferRequested -> cash offer quote request
  temptMePriceDefined -> anchor price where I can start discussing
  otherValuationRequested -> don't agree with the valuation displayed
  */

  if (!data) {
    callback('Lead data required', null);
  }

  if (data.dossierId && checkForCampaign) {

    // get campaign by data.dossierId
    // ref id on campaign
    // create new lead

  } else {

    const newId = uuid();
    const params = {
      TableName: UtilsService.getDBName(DBNames.GalilaioLead),
      Item: {
        'Id': { S: newId },
        'RefId': { S: data.dossierId || 'null' }, // optional extra id of site e.g. dossierId
        'ExternalLeadId': { S: data?.contact.leadId || 'null' }, // optional extra external id
        'Client': { S: data.client || 'pricehubble' },
        'Type': { S: data?.contact.type || 'null' },
        'Value': { N: data?.contact.value || '0' },
        'LandingPageUrl': { S: data.url || 'null' },
        'CampaignId': { S: data.campaignId || 'null' },
        'CampaignName': { S: data.campaignName || 'null' },
        'ContactId': { S: data?.contact.leadId || 'null' },
        'Name': { S: `${data?.contact.firstName} ${data?.contact.lastName}` },
        'PhoneNumber': { S: data?.contact.phone || 'null' },
        'Email': { S: data?.contact.email || 'null' },
        'ShortLink': { S: data.shortLink || 'null' },
        'Disposition': { S: data.disposition || 'null' },
        'NewMessage': { BOOL: true },
        'NextAction': { S: data.nextAction || 'followUp' },
        'NextActionType': { S: data.nextActionType || 'text' },
        'Touches': { N: '0' },
        'Status': { S: 'active' },
        'ParentId': { S: data.parentId || CommonUtilsService.getLeadParentId() },
        'UpdatedDate': { N: new Date().getTime().toString() },
        'CreatedDate': { N: new Date().getTime().toString() }
      }
    };
    console.log('params', params);
    dynamoDB.putItem(params, (error, res) => {
      if (error) {
        callback(error, null);
      } else {

        const msgTempBody: any = {
          "blocks": [
            {
              "type": "section",
              "text": {
                "type": "mrkdwn",
                "text": "External Lead Alert!"
              }
            },
            {
              "type": "section",
              "text": {
                "type": "mrkdwn",
                "text": `*Client:*\n${data.client || 'Pricehubble'}`
              }
            },
            {
              "type": "section",
              "text": {
                "type": "mrkdwn",
                "text": `*Lead Id:*\n${newId}`
              }
            },
            {
              "type": "section",
              "text": {
                "type": "mrkdwn",
                "text": `*External Lead Id:*\n${data.dossierId}`
              }
            },
            {
              "type": "section",
              "fields": [
                {
                  "type": "mrkdwn",
                  "text": `*Landing Page*\n${data.url || 'n/a'}`
                },
                {
                  "type": "mrkdwn",
                  "text": `*Type*\n${data?.contact.type || 'n/a'}`
                },
                {
                  "type": "mrkdwn",
                  "text": `*Name*\n${data?.contact.firstName} ${data?.contact.lastName}`
                },
                {
                  "type": "mrkdwn",
                  "text": `*Phone*\n${data?.contact.phone}`
                },
                {
                  "type": "mrkdwn",
                  "text": `*Email*\n${data?.contact.email}`
                },
              ]
            }
          ]
        };
        axios.post('SLACK_WEBHOOK_URL_REDACTED', msgTempBody).then(() => {
          callback(null, {
            "message": "Lead created successfully",
            "id": newId,
            "status": "created"
          });
        }).catch((error) => {
          callback(error, null);
        });

      }
    });
  }

}