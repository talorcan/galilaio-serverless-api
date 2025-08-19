import { DynamoDB } from '@aws-sdk/client-dynamodb';
// entities
import { Campaign } from '../entities/campaign';
// services
import UtilsService, { DBNames, SQSNames } from '../services/utils';
import CampaignService from '../services/campaign';

const dynamoDB = new DynamoDB({ 
  credentials: { 
    accessKeyId: process.env.M_AWS_KEY, 
    secretAccessKey: process.env.M_AWS_SECRET 
  }, 
  region: "us-west-2" 
});

export const leadScheduler = (event, context, callback) => {

  console.log('leadScheduler - cron ran');

  // get recent campaigns and add to queue 
  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
    IndexName: 'Status-CreatedDate-index',
    ExpressionAttributeValues: { ":s": { S: "active" } },
    KeyConditionExpression: "#Status = :s",
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    ScanIndexForward: false,
    Limit: 100 // for testing, bump this
  };

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let campaigns: Campaign[] = [];
      result.Items.forEach((c) => {
        campaigns.push(CampaignService.getCampaignEntity(c))
      });

      // only add active campaigns that have not hit the end date
      // only add campaigns that are not basic
      campaigns = campaigns.filter((c) => new Date(c.endDate) > new Date() && c.orderType !== 'basic' && c.id === '6a49c880-7488-11f0-83ae-b785d0ceb2fa')
      
      console.log('leadScheduler - campaigns', campaigns);
      campaigns = [campaigns[0]];
      
      // put camapigns in queues
      const campaignMessages = [];
      campaigns.forEach((c) => {
        campaignMessages.push(UtilsService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioLead), 'LeadCampaign', c.id, c));
      });

      Promise.all(campaignMessages).then((res) => {
        callback(null, `Sent ${campaigns.length} messages`);
      });

    }
  });

}