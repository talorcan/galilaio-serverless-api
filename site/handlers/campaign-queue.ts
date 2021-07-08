import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// services
import CampaignService from '../services/campaign';
import CampaignCollaboratorService from '../services/campaign-collaborator';
import UtilsService, { DBNames } from '../services/utils'
// entities
import { CampaignContactStatus } from '../entities/campaign';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const queueCampaign = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageName = message.messageAttributes.msgStr.stringValue;
    const messageBody = JSON.parse(message.body);
    const campaignId = messageBody.id;
    const data = messageBody.data;

    console.log('queueCampaign - messageName: ', messageName);
    console.log('queueCampaign - messageBody: ', messageBody);

    if (messageName === 'AddCollaborator') {

      CampaignCollaboratorService.createCampaignCollaborator(campaignId, data).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

    if (messageName === 'UpdateCampaign') {

      CampaignService.updateCampaign(data).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

    if (messageName === 'CampaignStat') {

      CampaignService.updateCampaignStat(campaignId, messageBody.data.name, messageBody.data.value).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

    if (messageName === 'CampaignResponse') {

      CampaignService.sendResponses(campaignId, messageBody.data).then((res) => {
        console.log('CampaignResponse - res', res);
        callback(null, res);
      }).catch((error) => {
        console.log('CampaignResponse - error', error);
        callback(error, null);
      });

    }

    if (messageName === 'CampaignResponseMessage') {

      CampaignService.sendResponseMessags(campaignId, messageBody.data).then((res) => {
        console.log('CampaignResponseMessage - res', res);
        callback(null, res);
      }).catch((error) => {
        console.log('CampaignResponseMessage - error', error);
        callback(error, null);
      });

    }

  }

}