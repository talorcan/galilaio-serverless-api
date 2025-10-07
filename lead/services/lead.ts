import { DynamoDB, QueryInput } from '@aws-sdk/client-dynamodb';
import { v1 as uuid } from 'uuid';
// entities
import { Lead } from '../entities/lead';
import { Campaign, CampaignContact } from '../entities/campaign';
// services 
import UtilsService, { SQSNames, DBNames } from './utils';
import CampaignService, { CampaignData } from './campaign';

interface LeadTouch {
  description: string;
  needsTouch: boolean;
  followupTime: number;
  type: 'text' | 'call'
}

const dynamoDB = new DynamoDB({
  credentials: {
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  },
  region: "us-west-2"
});

export default class LeadService {

  static getLeadEntity = (db: any): Lead => {
    return {
      id: UtilsService.getString(db.Id),
      client: UtilsService.getString(db.Client),
      type: UtilsService.getString(db.Type),
      refId: UtilsService.getString(db.RefId),
      value: UtilsService.getNumber(db.Value),
      campaignId: UtilsService.getString(db.CampaignId),
      campaignName: UtilsService.getString(db.CampaignName),
      contactId: UtilsService.getString(db.ContactId),
      name: UtilsService.getString(db.Name),
      phoneNumber: UtilsService.getString(db.PhoneNumber),
      email: UtilsService.getString(db.Email),
      landingPageUrl: UtilsService.getString(db.LandingPageUrl),
      shortLink: UtilsService.getString(db.ShortLink),
      disposition: UtilsService.getString(db.Disposition),
      newTouch: UtilsService.getBool(db.NewMessage),
      newMessage: UtilsService.getBool(db.NewMessage),
      nextAction: UtilsService.getString(db.NextAction),
      nextActionType: UtilsService.getString(db.NextActionType),
      status: UtilsService.getString(db.Status),
      touches: UtilsService.getNumber(db.Touches),
      parentId: UtilsService.getString(db.ParentId),
      userId: UtilsService.getString(db.UserId),
      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate),
    }
  }

  static getCampaignLead = (campaignId: string, contactId: string): Promise<Lead | null> => {

    return new Promise((resolve, reject) => {

      const params: QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioLead),
        IndexName: 'CampaignId-ContactId-index',
        ExpressionAttributeValues: {
          ":c": { S: campaignId },
          ":ci": { S: contactId }
        },
        KeyConditionExpression: "CampaignId = :c and ContactId = :ci"
      };

      console.log('params', params);

      dynamoDB.query(params, (error, result) => {
        console.log('result', result)
        if (error) {
          reject(error);
        } else {
          if (result.Count !== 0) {
            resolve(LeadService.getLeadEntity(result.Items[0]))
          } else {
            resolve(null);
          }
        }
      });

    });

  }

  static updateCampaignLeads = (campaignId: string) => {

    return new Promise((resolve, reject) => {

      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioLead),
        IndexName: 'CampaignId-UpdatedDate-index',
        ExpressionAttributeValues: { ":c": { S: campaignId } },
        KeyConditionExpression: "CampaignId = :c",
        ScanIndexForward: false,
        Limit: 500
      };

      dynamoDB.query(params, (error, result) => {
        if (error) {
          reject(error);
        } else {

          let leads: Lead[] = [];
          result.Items.forEach((c) => {
            leads.push(LeadService.getLeadEntity(c))
          })

          const followUpLeads = leads.filter((l) => l.nextAction === 'followUp');
          const activeLeads = leads.filter((l) => l.status === 'active');
          const clickLeads = leads.filter((l) => l.status === 'clickThrough');

          console.log('counts', {
            ":tcl": { N: clickLeads.length.toString() },
            ":ta": { N: activeLeads.length.toString() },
            ":tl": { N: leads.length.toString() },
            ":nm": { BOOL: followUpLeads.length > 0 ? true : false },
          })

          const paramsUpdateCampaign: any = {
            TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
            Key: {
              "Id": { S: campaignId }
            },
            UpdateExpression: "set TotalClicks = :tcl, TotalActive = :ta, TotalLeads = :tl, NewMessage = :nm",
            ExpressionAttributeValues: {
              ":tcl": { N: clickLeads.length.toString() },
              ":ta": { N: activeLeads.length.toString() },
              ":tl": { N: leads.length.toString() },
              ":nm": { BOOL: followUpLeads.length > 0 ? true : false },
            },
            ReturnValues: "UPDATED_NEW"
          }

          dynamoDB.updateItem(paramsUpdateCampaign, (error, res) => {
            if (error) {
              reject(error);
            } else {
              resolve(campaignId);
            }
          });

        }

      });

    });

  }

  static createCampaignContactLead = (campaignId: string, contactId: string, status: string) => {

    return new Promise((resolve, reject) => {

      CampaignService.getCampaignData(campaignId, contactId).then((campaignData: CampaignData) => {

        console.log('lead - campaign data', campaignData);
        const campaign = campaignData.campaign;
        const contact = campaignData.campaignContact;

        // check if lead exists
        LeadService.getCampaignLead(campaignId, contactId).then((leadRes: Lead | null) => {
          if (leadRes) {
            console.log('lead - exists', leadRes)
            // update new message flag
            // maybe check the status here
            const paramsUpdateLead: any = {
              TableName: UtilsService.getDBName(DBNames.GalilaioLead),
              Key: { "Id": { S: leadRes.id } },
              UpdateExpression: "set NewMessage = :nm, NextAction = :na, UpdatedDate = :ud",
              ExpressionAttributeValues: {
                ":nm": { BOOL: true },
                ":na": { S: 'followUp' },
                ":ud": { N: new Date().getTime().toString() },
              },
              ReturnValues: "UPDATED_NEW"
            }

            console.log('lead - exists - params', paramsUpdateLead)

            dynamoDB.updateItem(paramsUpdateLead, (updateLeadError, resUpdateLead) => {
              if (updateLeadError) {
                reject(updateLeadError);
              } else {
                // update campaign lead counter
                UtilsService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignStat', campaignId, { name: 'totalLeads', value: 1 }).then((sqsLeadRes) => {
                  resolve({ id: leadRes.id });
                }).catch((sqsLeadError) => {
                  reject(sqsLeadError);
                });
              }
            });

          } else {

            const newId = uuid();
            const params = {
              TableName: UtilsService.getDBName(DBNames.GalilaioLead),
              Item: {
                'Id': { S: uuid() },
                'RefId': { S: 'null' },
                'CampaignId': { S: campaignId },
                'CampaignName': { S: campaign ? campaign.name : 'null' },
                'ContactId': { S: contactId },
                'Name': { S: contact.firstName + ' ' + contact.lastName },
                'PhoneNumber': { S: contact.phoneNumber },
                'Email': { S: (contact.email ? contact.email : 'null') },
                'ShortLink': { S: (contact.shortLink ? contact.shortLink : 'null') },
                'Disposition': { S: (contact.disposition ? contact.disposition : 'null') },
                'NewMessage': { BOOL: true },
                'NextAction': { S: 'followUp' },
                'NextActionType': { S: 'text' },
                'Status': { S: status || '' },
                'Touches': { N: '0' },
                'ParentId': { S: campaignData.parentId ? campaignData.parentId : 'null' },
                'UserId': { S: campaign.userId ? campaign.userId : 'null' },
                'UpdatedDate': { N: new Date().getTime().toString() },
                'CreatedDate': { N: new Date().getTime().toString() }
              }
            };
            dynamoDB.putItem(params, (error, res) => {
              console.log('lead - new', res)
              if (error) {
                reject(error);
              } else {
                // update campaign lead counter
                UtilsService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignStat', campaignId, { name: 'totalLeads', value: 1 }).then((sqsLeadRes) => {
                  resolve({ id: newId });
                }).catch((sqsLeadError) => {
                  reject(sqsLeadError);
                });
              }
            });
          }

        }).catch((leadError) => {
          reject(leadError);
        })

        // get campaign
        CampaignService.getCampaignById(campaignId).then((campaign: Campaign) => {



          // get contact
          CampaignService.getCampaignContactById(contactId).then((contact: CampaignContact) => {

            console.log('lead - contact', contact)


          }).catch((leadError) => {
            reject(leadError);
          })

        }).catch((contactError) => {
          reject(contactError);
        });

      }).catch((campaignError) => {
        reject(campaignError);
      });

    });

  }

  static getCampaignLeadsAndQueue = async (campaign: Campaign) => {

    return new Promise((resolve, reject) => {

      console.log('getCampaignLeadsAndQueue - campaign', campaign);

      // get all campaign leads
      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioLead),
        IndexName: 'CampaignId-UpdatedDate-index',
        ExpressionAttributeValues: { ":c": { S: campaign.id } },
        KeyConditionExpression: "CampaignId = :c",
        ScanIndexForward: false,
        Limit: 500 // should never hit this, but update in future
      };

      dynamoDB.query(params, (error, result) => {

        if (error) {
          console.log('getCampaignLeadsAndQueue - error', error);
          reject(error);
        } else {
          let leads: Lead[] = [];
          result.Items.forEach((l) => {
            // add all leads with newMessage and newTouch false
            const leadEntity = LeadService.getLeadEntity(l);
            if (!leadEntity.newMessage && !leadEntity.newTouch) {
              leads.push(leadEntity);
            }
          });

          console.log('getCampaignLeadsAndQueue - leads found', leads.length);

          // add all leads to queue
          const leadsPromises = [];
          leads.forEach((lead) => {
            const queueData = {
              campaign,
              lead
            }
            leadsPromises.push(UtilsService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioLead), 'LeadTouch', campaign.id, queueData));
          });

          Promise.all(leadsPromises).then(() => {
            resolve(campaign.id);
          }).catch((error) => {
            console.log('getCampaignLeadsAndQueue - error', error);
            reject(error);
          });

        }

      });

    });

  }

  static checkLead = async (campaign: Campaign, lead: Lead) => {

    /*
      Basic = "basic",
      Premium = "premium",
      ReferralPlus = "referralPlus"
      */

      // all db dates are in unix time (milliseconds)
      const threeDays = 60 * 60 * 72 * 1000;
      const sevenDays = 60 * 60 * 168 * 1000;
      const thirtyDays = 60 * 60 * 720 * 1000;
      const maxDays = 60 * 60 * 4464 * 1000;

      // 6 touches
      // 8 total texts/calls
      // max length 1 month
      const premiumTouches: LeadTouch[] = [
        {
          description: 'touch 0: ice breaker',
          needsTouch: false,
          followupTime: 0,
          type: 'text'
        },
        {
          description: 'touch 1: first followup',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 2: call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
        {
          description: 'touch 3: another followup text',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 4: another followup call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
        {
          description: 'touch 5: another followup text',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 6: final followup call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        }
      ];

      // 186 days (4464 hours)
      const referralPlusTouches: LeadTouch[] = [
        {
          description: 'touch 0: ice breaker',
          needsTouch: false,
          followupTime: 0,
          type: 'text'
        },
        {
          description: 'touch 1: first followup',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 2: call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
        {
          description: 'touch 3: another followup text',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 4: another followup call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
        {
          description: 'touch 5: another followup text',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 6: final followup call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
        {
          description: 'touch 7: another followup text',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 8: final followup call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
        {
          description: 'touch 9: another followup text',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 10: final followup call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
        {
          description: 'touch 11: another followup text',
          needsTouch: true,
          followupTime: threeDays,
          type: 'text'
        },
        {
          description: 'touch 12: final followup call',
          needsTouch: true,
          followupTime: threeDays,
          type: 'call'
        },
      ];

    return new Promise((resolve, reject) => {

      console.log('checkLead - lead', lead);

      const currentTime = new Date().getTime();
      const updatedDiff = currentTime - lead.updatedDate;

      let touch: LeadTouch | null = null;
      let isDone = false;

      if (campaign.orderType === 'premium') {
        // get touch type from premium array
        touch = premiumTouches[lead.touches];
        if ((lead.nextAction === 'followedUp' || lead.nextAction === 'followUp') &&
          updatedDiff >= thirtyDays
        ) {
          isDone = true;
        }
      }

      if (campaign.orderType === 'referralPlus') {
        if (lead.touches < 13) {
          touch = referralPlusTouches[lead.touches];
        } else if (lead.touches >= 13 && lead.touches < 33) {
          // 1 touch a week for the next 5 months.  one week a text then next a call.
          // even touches will be a call
          // odd touches will be a text
          touch = {
            description: 'touch > 13: 5 month touch',
            needsTouch: true,
            followupTime: sevenDays,
            type: lead.touches % 2 == 0 ? 'call' : 'text'
          };
        }
        if ((lead.nextAction === 'followedUp' || lead.nextAction === 'followUp') &&
          updatedDiff >= maxDays
        ) {
          isDone = true;
        }
      }
      const needsTouch = touch && touch.needsTouch && !isDone ? updatedDiff >= touch.followupTime : false;


      if (needsTouch) {
        console.log('checkLead - needsTouch', touch);

        // check we need to add a manager id
        let parentId = "null";
        const paramsUser = {
          TableName: UtilsService.getDBName(DBNames.GalilaioUser),
          Key: { 'UserId': { S: lead.userId } }
        };

        dynamoDB.getItem(paramsUser, (error, result) => {

          if (result.Item.ParentId) {
            parentId = UtilsService.getString(result.Item.ParentId);
            console.log('checkLead - parentId', parentId);
          }

          const paramsUpdate: any = {
            TableName: UtilsService.getDBName(DBNames.GalilaioLead),
            Key: {
              "Id": { S: lead.id }
            },
            UpdateExpression: "set NewTouch = :nt, UpdatedDate = :ud, NextAction = :na, NextActionType = :nat, ParentId = :pi",
            ExpressionAttributeValues: {
              ":nt": { BOOL: true },
              ":na": { S: 'followUp' },
              ":nat": { S: touch.type },
              ":pi": { S: parentId },
              ":ud": { N: new Date().getTime().toString() },
            },
            ReturnValues: "UPDATED_NEW"
          }

          dynamoDB.updateItem(paramsUpdate, (error, res) => {
            if (error) {
              reject(error);
            } else {
              resolve(lead.id);
            }
          });

        });

      } else if (isDone) {
        const paramsUpdate: any = {
          TableName: UtilsService.getDBName(DBNames.GalilaioLead),
          Key: {
            "Id": { S: lead.id }
          },
          UpdateExpression: "set NewTouch = :nt, NewMessage = :nm, UpdatedDate = :ud, NextAction = :na, NextActionType = :nat",
          ExpressionAttributeValues: {
            ":nt": { BOOL: false },
            ":nm": { BOOL: false },
            ":na": { S: 'done' },
            ":nat": { S: 'none' },
            ":ud": { N: new Date().getTime().toString() },
          },
          ReturnValues: "UPDATED_NEW"
        }

        dynamoDB.updateItem(paramsUpdate, (error, res) => {
          if (error) {
            reject(error);
          } else {
            resolve(lead.id);
          }
        });

      } else {
        resolve(null);
      }

    });

  }

}