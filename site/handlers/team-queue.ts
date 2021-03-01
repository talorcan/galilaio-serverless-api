import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// services
import CampaignService from '../services/campaign';
import UtilsService, { DBNames } from '../services/utils'
// entities
import { CampaignContactStatus } from '../entities/campaign';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const queueTeam = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageBody = JSON.parse(message.body);
    const campaignId = messageBody.id;
    const data = messageBody.data;

  }

}