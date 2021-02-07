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

export const queueCampaignContact = (event, context, callback) => {

  if (event.Records && event.Records.length) {

    // import
    // importing one message at a time right now
    const message = event.Records[0];
    const messageName = message.messageAttributes.msgStr.stringValue;
    const messageBody = JSON.parse(message.body);
    const data = messageBody.data;

    console.log('queueCampaignContact: messageName - ', messageName);

    if (messageName === 'ImportCampaignContacts') { 

      const campaignId = messageBody.campaignId;
      const campaignName = messageBody.campaignName || 'null';

      // run through dncscrub
      CampaignService.scrubNumbers(data).then((scrubRes) => {

        // bulk import of 25 max
        const importItems = [];

        scrubRes.contacts.forEach((row) => {

          const item = {
            PutRequest: {
              Item: {
                'Id': { S : uuid() },
                'CampaignId': { S: campaignId },
                'CampaignName': { S: campaignName },
                'FubId': { N: (CampaignService.isNumeric(row.fubId) ? row.fubId : '0') },
                'RefId': { S: (row.refId ? row.refId : 'null') },
                'FirstName': { S: row.firstName },
                'MiddleName': { S: (row.middleName ? row.middleName : 'null') },
                'LastName': { S: row.lastName },
                'PhoneNumber': { S: row.phoneNumber },
                'Email': { S: (row.email ? row.email : 'null') },
                'Address': { S: (row.address ? row.address : 'null') },
                'City': { S: (row.city ? row.city : 'null') },
                'State': { S: (row.state ? row.state : 'null') },
                'Zip': { S: (row.zip ? row.zip : 'null') },
                'Agent': { S: (row.agent ? row.agent : 'null') },
                'Lender': { S: (row.lender ? row.lender : 'null') },
                'LoanAmount': { N: (CampaignService.isNumeric(row.loanAmount) ? row.loanAmount : '0') },
                'LoanType': { S: (row.loanType ? row.loanType : 'null') },
                'HomeValue': { N: (CampaignService.isNumeric(row.homeValue) ? row.homeValue : '0') },
                'Status': { S: (row.status ? row.status : CampaignContactStatus[CampaignContactStatus.new]) },
                'CreatedDate': { N: new Date().getTime().toString() }
              }
            }
          };

          importItems.push(item);

        });

        const params = {
          RequestItems: {}
        };
        params.RequestItems[UtilsService.getDBName(DBNames.GalilaioCampaignContact)] = importItems;

        dynamoDB.batchWriteItem(params, (err, res) => {

          if (err) {
            console.log('batch err', err);
            callback(err, null);
          } else {

            // get current campaign
            CampaignService.getCampaignById(campaignId).then((campaign) => {

              // update counters on campaign
              campaign.totalDoNotCall = (campaign.totalDoNotCall + scrubRes.totalDoNotCall);

              CampaignService.updateCampaign(campaign).then((updatedRes) => {
                // all done return batch res
                callback(null, res);
              }).catch((err) => {
                console.log('update campaign error', err);
                callback(err, null);
              });

            }).catch((err) => {
              console.log('get campaign error', err);
              callback(err, null);
            });

          }
            
        });

      }).catch((err) => {
        console.log('err scrubbing', err);
        callback(err, null);
      });

    }

    if (messageName === 'UpdateCampaignContact') {
      const campaignContactId = messageBody.id;

      CampaignService.updateCampaignContactStatus(campaignContactId, data.status).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });
    }

  }

}


export const queueCampaign = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageName = message.messageAttributes.msgStr.stringValue;
    const messageBody = JSON.parse(message.body);
    const campaignId = messageBody.id;
    const data = messageBody.data;

    if (messageName === 'AddCollaborator') {

      CampaignService.createCampaignCollaborator(campaignId, data).then((res) => {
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

  }

}


export const queueTeam = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageBody = JSON.parse(message.body);
    const campaignId = messageBody.id;
    const data = messageBody.data;


  }

}