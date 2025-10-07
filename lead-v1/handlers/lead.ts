import { DynamoDB } from '@aws-sdk/client-dynamodb';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
// entities
import { Lead } from '../entities/lead';
// services
import LeadService from '../services/lead';
import UtilsService, { DBNames } from '../services/utils';
import CommonUtilsService from '../../common/utils';
import { CampaignContact } from '../entities/site';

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
  const notificationApiUrl = `${process.env.API_NOTIFICATION}/${process.env.STAGE}`;

  console.log('New external lead - body', data);

  /*
  price hubble payload
    {
      "contact": {
        "type": "cashOfferRequested",
        "email": "",
        "phone": "",
        "value": "",
        "lastName": "",
        "firstName": ""
      },
      "dossier": {
        "property": {
          "buildingYear": 2017,
          "livingArea": 1502,
          "location": {
            "address": {
              "city": "AURORA",
              "houseNumber": "4905",
              "postCode": "80016",
              "state": "CO",
              "street": "S ALGONQUIAN WAY"
            },
            "coordinates": {
              "latitude": 39.627228,
              "longitude": -104.715972
            }
          },
          "numberOfBathrooms": 3,
          "numberOfBedrooms": 2,
          "propertyType": {
            "code": "house"
          }
        },
        "dossierId": "a5fcbaa6-e1a6-4d0a-bce5-c67b8a77baad",
        "micrositeLink": "a5fcbaa6-e1a6-4d0a-bce5-c67b8a77baad"
      },
      "realtor": {
        "email": "",
        "phone": "",
        "lastName": "",
        "firstName": ""
      }
    }
  

    dossier attributes
     dossierId -> the key to match with leads and realtors in your systems
      micrositeLink -> link to the webpage shared with user
      property -> all property attributes we have stored to help identify further
    contact
      contact.type > working properly for all those listed:
      * contactRealtor -> hot lead, could come from property page generic CTAs as owner or as potential buyer AND/OR from a new property to check (Check out another home)
      * contactLoanManager -> hot lead, request load manager to callback about financing options (mixes HELOC, cash-out, new loan, refinance)
      * cashOfferRequested -> cash offer quote request
      * temptMePriceDefined -> anchor price where I can start discussing
      * revaluation -> don’t agree with the valuation displayed
      * targetInterestRate -> target rate the user has defined as a goal before refinancing
      contact.value: either stores the user valuation or interest rate targeted

  types
  contactRequest -> hot lead, could come from property page (owner) or another property page (buyer)
  cashOfferRequested -> cash offer quote request
  temptMePriceDefined -> anchor price where I can start discussing
  otherValuationRequested -> don't agree with the valuation displayed
  */

  if (!data) {
    callback('Lead data required', null);
  }

  const refId = data?.dossier.dossierId;
  const landingPageUrl = data?.dossier.micrositeLink;

  if (!refId) {
    callback('Dossier ID required', null);
  }

  if (!landingPageUrl) {
    callback('Microsite Link required', null);
  }

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
    IndexName: 'RefId-index',
    ExpressionAttributeValues: { ":ri": { S: refId } },
    KeyConditionExpression: "RefId = :ri"
  };

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let contacts: CampaignContact[] = [];
      result.Items.forEach((c) => {
        contacts.push(LeadService.getCampaignContactEntity(c))
      })
      // in this case there should only be one refid to contact
      const leadContact = contacts[0];

      console.log('leadContact', leadContact);

      // try to use contact data
      const name = leadContact.firstName
        ? `${leadContact.firstName} ${leadContact.lastName}`
        : `${data?.contact.firstName} ${data?.contact.lastName}`;
      const phone = leadContact.phoneNumber || data?.contact.phone;
      const email = leadContact.email || data?.contact.email;

      // if no contact, create generic lead
      if (!leadContact) {

        axios.post(`https://yihr62ec2d.execute-api.us-west-2.amazonaws.com/dev/shortlink`, {
          domain: 'galilaio.com',
          redirect: landingPageUrl,
          title: refId,
          typeId: refId,
          type: 'redirect',
          contactId: refId
        }).then((shortLinkRes) => {

          const newId = uuid();
          const params = {
            TableName: UtilsService.getDBName(DBNames.GalilaioLead),
            Item: {
              'Id': { S: newId },
              'RefId': { S: refId || 'null' }, // optional extra id of site e.g. dossierId
              'Client': { S: data.client || 'pricehubble' },
              'Type': { S: data?.contact.type || 'null' },
              'Value': { N: data?.contact.value || '0' },
              'LandingPageUrl': { S: landingPageUrl || 'null' },
              'CampaignId': { S: data.campaignId || 'null' },
              'CampaignName': { S: data.campaignName || 'null' },
              'ContactId': { S: data?.contact.leadId || 'null' },
              'Name': { S: `${data?.contact.firstName} ${data?.contact.lastName}` },
              'PhoneNumber': { S: data?.contact.phone || 'null' },
              'Email': { S: data?.contact.email || 'null' },
              'ShortLink': { S: shortLinkRes.data.shortLink || 'null' },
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
                      "text": `*External Lead Id:*\n${refId}`
                    }
                  },
                  {
                    "type": "section",
                    "fields": [
                      {
                        "type": "mrkdwn",
                        "text": `*Landing Page*\n${landingPageUrl}`
                      },
                      {
                        "type": "mrkdwn",
                        "text": `*Shortlink*\n${shortLinkRes.data.shortLink || 'n/a'}`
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

        }).catch((error) => {
          callback(error, null);
        });

      } else {
        // create lead
        const newId = uuid();
        const params = {
          TableName: UtilsService.getDBName(DBNames.GalilaioLead),
          Item: {
            'Id': { S: newId },
            'RefId': { S: refId || 'null' }, // optional extra id of site e.g. dossierId
            'Client': { S: data.client || 'pricehubble' },
            'Type': { S: data?.contact.type || 'null' },
            'Value': { N: data?.contact.value || '0' },
            'LandingPageUrl': { S: landingPageUrl || 'null' },
            'CampaignId': { S: leadContact.campaignId || 'null' },
            'CampaignName': { S: leadContact.campaignName || 'null' },
            'ContactId': { S: leadContact.id || 'null' },
            'Name': { S: name },
            'PhoneNumber': { S: phone || 'null' },
            'Email': { S: email || 'null' },
            'ShortLink': { S: leadContact.shortLink || 'null' },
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
                    "text": `*External Lead Id:*\n${refId}`
                  }
                },
                {
                  "type": "section",
                  "fields": [
                    {
                      "type": "mrkdwn",
                      "text": `*Landing Page*\n${landingPageUrl}`
                    },
                    {
                      "type": "mrkdwn",
                      "text": `*Shortlink*\n${leadContact.shortLink || 'n/a'}`
                    },
                    {
                      "type": "mrkdwn",
                      "text": `*Type*\n${data?.contact.type || 'n/a'}`
                    },
                    {
                      "type": "mrkdwn",
                      "text": `*Name*\n${name}`
                    },
                    {
                      "type": "mrkdwn",
                      "text": `*Phone*\n${phone}`
                    },
                    {
                      "type": "mrkdwn",
                      "text": `*Email*\n${email}`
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

  });

}