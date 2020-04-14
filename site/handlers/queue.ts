import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// services
import CampaignService from '../services/campaign';
// entities
import { CampaignContactStatus } from '../entities/campaign';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const queueImportContacts = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageBody = JSON.parse(message.body);
    const campaignId = messageBody.campaignId;
    const data = messageBody.data;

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
              'FubId': { S: (row.fubId ? row.fubId : '0') },
              'FirstName': { S: row.firstName },
              'MiddleName': { S: (row.middleName ? row.middleName : 'null') },
              'LastName': { S: row.firstName },
              'PhoneNumber': { S: row.phoneNumber },
              'Email': { S: (row.email ? row.email : 'null') },
              'Address': { S: (row.address ? row.address : 'null') },
              'City': { S: (row.city ? row.city : 'null') },
              'State': { S: (row.state ? row.state : 'null') },
              'Zip': { S: (row.zip ? row.zip : 'null') },
              'Agent': { S: (row.agent ? row.agent : 'null') },
              'Lender': { S: (row.lender ? row.lender : 'null') },
              'LoanAmount': { N: (row.loanAmount ? row.loanAmount : '0') },
              'LoanType': { S: (row.loanType ? row.loanType : 'null') },
              'HomeValue': { S: (row.homeValue ? row.homeValue : '0') },
              'Status': { S: (row.status ? row.status : CampaignContactStatus[CampaignContactStatus.new]) },
              'CreatedDate': { N: new Date().getTime().toString() }
            }
          }
        };

        importItems.push(item);

      });

      const params = {
        RequestItems: {
          'GalilaioCampaignContact' : importItems
        }
      };
      dynamoDB.batchWriteItem(params, (err, res) => {

        if (err) {
          callback(err, null);
        } else {

          // get current campaign
          CampaignService.getCampaignById(campaignId).then((campaign) => {

            // update counters on campaign
            campaign.totalContacts = (campaign.totalContacts + data.length);
            campaign.totalDoNotCall = (campaign.totalContacts + scrubRes.totalDoNotCall);

            CampaignService.updateCampaign(campaign).then((updatedRes) => {
              // all done return batch res
              callback(res);
            }).catch((err) => {
              callback(err, null);
            });

          }).catch(() => {
            callback(err, null);
          });

        }
          
      });

    }).catch((err) => {
      callback(err, null);
    });

  }

}

export const queueUpdateCampaignContact = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageBody = JSON.parse(message.body);
    const campaignContactId = messageBody.id;
    const data = messageBody.data;
    

  }

  callback(null, null);
}

export const queueUpdateCampaign = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageBody = JSON.parse(message.body);
    const campaignId = messageBody.id;
    const data = messageBody.data;

    console.log('message', message);
    

  }

  callback(null, null);
}