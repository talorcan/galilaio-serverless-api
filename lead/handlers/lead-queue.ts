import { DynamoDB } from '@aws-sdk/client-dynamodb';
// services
import LeadService from '../services/lead';

const dynamoDB = new DynamoDB({ 
  credentials: { 
    accessKeyId: process.env.M_AWS_KEY, 
    secretAccessKey: process.env.M_AWS_SECRET 
  }, 
  region: "us-west-2" 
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