import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
// services
import UtilsService, { DBNames } from '../services/utils'
// services
import LeadService from '../services/lead';
import { SQSNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const queueLead = (event, context, callback) => {

  console.log('queueLead: records - ', event.Records);

  if (event.Records && event.Records.length) {

    // import
    // importing one message at a time right now
    const message = event.Records[0];
    const messageName = message.messageAttributes.msgStr.stringValue;
    const messageBody = JSON.parse(message.body);
    const data = messageBody.data;

    console.log('queueLead: messageName - ', messageName);

    if (messageName === 'ContactLead') {

      LeadService.createCampaignContactLead(data.campaignId, data.contactId, data.status).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

    // get all leads by campaign and queue
    if (messageName === 'LeadCampaign') {

      LeadService.getCampaignLeadsAndQueue(data).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

    // check lead for follow up
    if (messageName === 'LeadTouch') {

      LeadService.checkLead(data.campaign, data.lead).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

  }

}