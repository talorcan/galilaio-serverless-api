import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
// services
import CampaignService from '../services/campaign';
import CampaignContactService from '../services/campaign-contact';
import UtilsService, { DBNames, LogTypes } from '../services/utils'
// entities
import { CampaignContactStatus } from '../entities/campaign';
// services
import QueueService from '../services/queue';
import { SQSNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const queueCampaignContact = (event, context, callback) => {

  console.log('queueCampaignContact: records - ', event.Records);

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
                'Id': { S: uuid() },
                'CampaignId': { S: campaignId },
                'CampaignName': { S: campaignName },
                'FubId': { N: (UtilsService.isNumeric(row.fubId) ? row.fubId : '0') },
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
                'LoanAmount': { N: (UtilsService.isNumeric(row.loanAmount) ? row.loanAmount : '0') },
                'LoanType': { S: (row.loanType ? row.loanType : 'null') },
                'HomeValue': { N: (UtilsService.isNumeric(row.homeValue) ? row.homeValue : '0') },
                'Status': { S: (row.status ? row.status : CampaignContactStatus[CampaignContactStatus.new]) },
                'SentDate': { S: (row.sentDate ? row.sentDate : 'null') },
                'ShortLink': { S: (row.shortLink ? row.shortLink : 'null') },
                'LandingPageUrl': { S: (row.landingPageUrl ? row.landingPageUrl : 'null') },
                'LeadId': { S: (row.leadId ? row.leadId : 'null') },
                'UpdatedDate': { N: new Date().getTime().toString() },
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

            QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaignContact), 'UpdateCampaignContactLinks', campaignId, importItems, '').then((res) => {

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

            }).catch((error) => {
              callback(error, null);
            });

          }

        });

      }).catch((err) => {
        console.log('err scrubbing', err);
        callback(err, null);
      });

    }

    if (messageName === 'ImportCampaignContactsAddresses') {

      console.log('ImportCampaignContactsAddresses - data', data);

      const address = `${data.address}, ${data.city}, ${data.state}`;
      const addressId = UtilsService.getKeyFromAddress(address);

      axios.get(`https://elsvt1aoxa.execute-api.us-west-2.amazonaws.com/dev/address/${addressId}`).then((addressRes) => {

        console.log('addressRes', addressRes.data);

        if (addressRes.data) {
          callback(null, addressRes.data);
        } else {

          const url = `?address=${data.address}&city=${data.city}&state=${data.state}&zip=${data.zip}`;
          axios.get(`http://localhost:4006/dev/property/calculate/local${url}`).then((addressRes) => {
            console.log('addressRes', addressRes.data);

            const addressData = addressRes.data;
            addressData.id = addressId;

            axios.post('https://elsvt1aoxa.execute-api.us-west-2.amazonaws.com/dev/address', addressData).then((addressPostRes) => {

              console.log('addressPostRes', addressPostRes.data);

              console.log('address added - ', addressId);
              callback(null, addressPostRes.data);

            });

          });

        }

      });

    }

    if (messageName === 'UpdateCampaignContact') {
      const campaignContactId = messageBody.id;

      console.log('UpdateCampaignContact - status', data.status);
      CampaignContactService.updateCampaignContactStatus(campaignContactId, data.status).then((res) => {
        if (data.status !== 'optOut') {
          const leadBody = {
            contactId: campaignContactId,
            campaignId: data.campaignId,
            status: data.status
          };
          console.log('UpdateCampaignContact - lead', leadBody);
          QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaignContact), 'ContactLead', campaignContactId, leadBody, '').then((leadRes) => {
            callback(null, res);
          }).catch((error) => {
            callback(error, null);
          });
        } else {
          callback(null, res);
        }
      }).catch((error) => {
        callback(error, null);
      });
    }

    if (messageName === 'UpdateCampaignContactLinks') {

      // loop through batch of contacts
      const contactMessages = [];
      data.forEach((batchContact) => {
        const contact = {
          id: batchContact.PutRequest.Item.Id.S,
          firstName: batchContact.PutRequest.Item.FirstName.S,
          lastName: batchContact.PutRequest.Item.LastName.S,
          campaignId: batchContact.PutRequest.Item.CampaignId.S,
          campaignName: batchContact.PutRequest.Item.CampaignName.S
        };
        contactMessages.push(QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaignContact), 'UpdateCampaignContactLink', contact.campaignId, contact, ''));
      });

      Promise.all(contactMessages).then((res) => {
        callback(null, res);
      });

    }

    if (messageName === 'UpdateCampaignContactLink') {

      CampaignContactService.generateCampaignContactShortLink(data).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

    if (messageName === 'CampaignContactMessage') {

      const campaignId = data.campaignId;
      const campaignContact = data.campaignContact;
      const token = data.token;
      const messageTemplate = data.messageTemplate;
      const user = data.user;

      CampaignContactService.sendContactTextMessage(campaignId, campaignContact, messageTemplate, user, token).then((res) => {
        callback(null, res);
      });

    }

    if (messageName === 'ContactLead') {
      // 
      console.log('ContactLead - data', data);
      CampaignContactService.createCmampaignContactLead(data.campaignId, data.contactId, data.status).then((res) => {
        callback(null, res);
      }).catch((error) => {
        callback(error, null);
      });

    }

  }

}