import * as async from 'async';
import * as AWS from 'aws-sdk';
import axios from 'axios';
import * as moment from 'moment';
import { v1 as uuid } from 'uuid';
// entities
import { Campaign, CampaignContact, MessageTemplate, CampignContactFavorite, CampignContactNote, CampaignContactStatus } from '../entities/campaign';
import { Lead } from '../entities/lead';
// services
import UtilsService, { SQSNames, DBNames } from './utils';
import CampaignService, { CampaignData } from './campaign';
import LeadService from './lead';
import QueueService from './queue';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

const sqs = new AWS.SQS({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class CampaignContactService {

  static getCampaignContactEntity = (db: any): CampaignContact => {
    return {
      id: CampaignContactService.getString(db.Id),
      campaignId: CampaignContactService.getString(db.CampaignId),
      campaignName: CampaignContactService.getString(db.campaignName),
      fubId: CampaignContactService.getNumber(db.FubId),
      refId: CampaignContactService.getString(db.RefId),
      firstName: CampaignContactService.getString(db.FirstName),
      middleName: CampaignContactService.getString(db.MiddleName),
      lastName: CampaignContactService.getString(db.LastName),
      phoneNumber: CampaignContactService.getString(db.PhoneNumber),
      email: CampaignContactService.getString(db.Email),
      address: CampaignContactService.getString(db.Address),
      city: CampaignContactService.getString(db.City),
      state: CampaignContactService.getString(db.State),
      zip: CampaignContactService.getString(db.Zip),
      agent: CampaignContactService.getString(db.Agent),
      lender: CampaignContactService.getString(db.Lender),
      loanAmount: CampaignContactService.getNumber(db.LoanAmount),
      loanType: CampaignContactService.getString(db.LoanType),
      homeValue: CampaignContactService.getNumber(db.HomeValue),
      status: CampaignContactService.getString(db.Status),
      sentDate: CampaignContactService.getString(db.SentDate),
      newMessage: CampaignContactService.getBool(db.NewMessage),
      favoriteId: CampaignContactService.getString(db.FavoriteId),
      shortLink: CampaignContactService.getString(db.ShortLink),
      disposition: CampaignContactService.getString(db.Disposition),
      landingPageUrl: CampaignContactService.getString(db.LandingPageUrl),
      leadId: CampaignContactService.getString(db.LeadId),
      updatedDate: CampaignContactService.getNumber(db.UpdatedDate),
      createdDate: CampaignContactService.getNumber(db.CreatedDate)
    }
  }

  static getCampaignContactFavoriteEntity = (db: any): CampignContactFavorite => {
    return {
      id: CampaignContactService.getString(db.Id),
      userId: CampaignContactService.getString(db.UserId),
      campaignId: CampaignContactService.getString(db.CampaignId),
      campaignName: CampaignContactService.getString(db.CampaignName),
      contactId: CampaignContactService.getString(db.ContactId),
      contactFirstName: CampaignContactService.getString(db.ContactFirstName),
      contactLastName: CampaignContactService.getString(db.ContactLastName),
      contactEmail: CampaignContactService.getString(db.ContactEmail),
      contactPhone: CampaignContactService.getString(db.ContactPhone),
      newMessage: CampaignContactService.getBool(db.NewMessage),
      updatedDate: CampaignContactService.getNumber(db.UpdatedDate),
      createdDate: CampaignContactService.getNumber(db.CreatedDate)
    }
  }

  static getCampaignContactNoteEntity = (db: any): CampignContactNote => {
    return {
      id: CampaignContactService.getString(db.Id),
      userId: CampaignContactService.getString(db.UserId),
      userName: CampaignContactService.getString(db.UserName),
      campaignId: CampaignContactService.getString(db.CampaignId),
      campaignName: CampaignContactService.getString(db.CampaignName),
      contactId: CampaignContactService.getString(db.ContactId),
      contactFirstName: CampaignContactService.getString(db.ContactFirstName),
      contactLastName: CampaignContactService.getString(db.ContactLastName),
      contactEmail: CampaignContactService.getString(db.ContactEmail),
      contactPhone: CampaignContactService.getString(db.ContactPhone),
      note: CampaignContactService.getString(db.Note),
      updatedDate: CampaignContactService.getNumber(db.UpdatedDate),
      createdDate: CampaignContactService.getNumber(db.CreatedDate)
    }
  }

  static updateCampaignContactStatus = (campaignContactId: string, status: string) => {

    return new Promise((resolve, reject) => {

      const sentDate = moment().format('MM-DD-YYYY');
      const paramsUpdate = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
        Key: {
          "Id": { S: campaignContactId }
        },
        UpdateExpression: "set #Status = :s, SentDate = :sd, NewMessage = :nm, UpdatedDate = :ud",
        ExpressionAttributeNames: {
          "#Status": "Status"
        },
        ExpressionAttributeValues: {
          ":s": { S: status },
          ":sd": { S: sentDate },
          ":nm": { BOOL: (status === 'active' ? true : false) },
          ':ud': { N: new Date().getTime().toString() }
        },
        ReturnValues: "UPDATED_NEW"
      }

      dynamoDB.updateItem(paramsUpdate, (error, res) => {
        if (error) {
          reject(error);
        } else {
          resolve(res);
        }
      });

    });

  }

  static generateCampaignContactShortLink = (campaignContact: CampaignContact) => {

    return new Promise((resolve, reject) => {

      const notificationApiUrl = `${process.env.API_NOTIFICATION}/${process.env.STAGE}`;

      axios.post(`${notificationApiUrl}/shortlink`, {
        domain: 'dev.galilaio.com',
        redirect: `https://dev.galilaio.com/campaign/${campaignContact.campaignId}/contact/${campaignContact.id}`,
        title: campaignContact.campaignName,
        typeId: campaignContact.campaignId,
        type: 'redirect',
        contactId: campaignContact.id
      }).then((res) => {

        const paramsUpdateContact = {
          TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
          Key: {
            "Id": { S: campaignContact.id }
          },
          UpdateExpression: "set ShortLink = :sl",
          ExpressionAttributeValues: {
            ":sl": { S: res.data.shortLink ? res.data.shortLink : 'null' },
          },
          ReturnValues: "UPDATED_NEW"
        }

        dynamoDB.updateItem(paramsUpdateContact, (error, res) => {
          if (error) {
            reject(error);
          } else {
            resolve(res);
          }
        });

      }).catch((error) => {
        reject(error);
      });

    });

  }

  static getCampaignContactById = (contactId: string): Promise<CampaignContact> => {

    return new Promise((resolve, reject) => {

      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
        Key: { 'Id': { S: contactId } }
      };

      dynamoDB.getItem(params, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.Item ? CampaignContactService.getCampaignContactEntity(result.Item) : null);
        }
      });

    });

  }

  static parseContactImport = (cols: any, output: any, headers: string[]) => {

    try {
      const errors = [];
      const res = [];
      for (let i = 0; i < output.length; i++) {
        const row = output[i];

        const result: any = {};
        for (const col of cols) {
          if (col.supportedColumn === 'phoneNumber') {
            let numberFomatted = row[col.index].trim();

            if (!numberFomatted) {
              result.status = 'error';
              result.errors = !result.errors ? [] : result.errors;
              result.errors.push('Empty phone number');
            } else {
              if (numberFomatted.indexOf('+') === -1) {
                numberFomatted = '+' + numberFomatted;
              }
              if (numberFomatted.indexOf('+1') === -1) {
                numberFomatted = numberFomatted.replace('+', '+1');
              }
            }
            result[col.supportedColumn] = numberFomatted;
          } else if (col.supportedColumn === 'firstName') {
            let firstName = row[col.index].trim();

            if (!firstName) {
              result.status = 'error';
              result.errors = !result.errors ? [] : result.errors;
              result.errors.push('Empty first name');
            }
            result[col.supportedColumn] = firstName;
          } else if (col.supportedColumn === 'lastName') {
            let lastName = row[col.index].trim();

            if (!lastName) {
              result.status = 'error';
              result.errors = !result.errors ? [] : result.errors;
              result.errors.push('Empty last name');
            }
            result[col.supportedColumn] = lastName;
          } else if (col.index !== -1) {
            result[col.supportedColumn] = row[col.index].trim();
          }
        }

        if (result.status === 'error') {
          errors.push(result);
        } else {
          result.status = 'new';
          res.push(result);
        }

      }

      return {
        results: res,
        errors: errors
      }

    } catch (error) {
      return {
        results: [],
        errors: ['Unable to parse upload']
      }
    }
  }

  static sendContactMessages = (campaignId, campaignName, chunks) => {

    console.log('sendContactMessages: chunks - ', chunks.length);

    let counter = 0;
    return new Promise((resolve, reject) => {

      async.map(chunks, (chunk, cb) => {

        const data = {
          campaignId,
          campaignName,
          data: chunk
        };

        const params = {
          MessageBody: JSON.stringify(data),
          QueueUrl: `${process.env.M_SQS_URL}/${UtilsService.getSqsName(SQSNames.GalilaioCampaignContact)}`,
          DelaySeconds: 0,
          MessageAttributes: {
            msgStr: {
              DataType: 'String',
              StringValue: 'ImportCampaignContacts'
            }
          }
        };

        console.log('sendContactMessages: message - ', params);

        sqs.sendMessage(params, (err, res) => {
          if (err) {
            cb(err, null);
          } else {
            counter++;
            console.log('sendContactMessages: chunk sent - ', counter);
            cb(null, res);
          }
        });

      }, (err, results) => {
        if (err) {
          reject(err);
        } else {
          resolve(results);
        }
      });

    });

  }

  static sendContactTextMessage = async (campaignId, campaignContact, messageTemplate, user, token) => {


    /*
    TODO: add token to requests
    */

    let campaign: Campaign = null;

    try {

      const notificationApiUrl = `${process.env.API_NOTIFICATION}/${process.env.STAGE}`;

      // check if already sent
      const campaignContactRes = await CampaignContactService.getCampaignContactById(campaignContact.id);

      if (campaignContactRes.status === 'sent') {
        return {
          error: "message already sent",
          messageReceipt: null
        }
      }


      // get campaign
      campaign = await CampaignService.getCampaignById(campaignId);

      // get random number
      const randomRes = await axios.get(`${notificationApiUrl}/number/random`);
      const fromNumber = randomRes.data.phoneNumber;
      console.log('randomRes', randomRes);

      // build message
      const message = await CampaignContactService.buildMessage(messageTemplate, campaign, campaignContact);
      console.log('message', message);
      if (!message) {
        throw new Error("Error building message");
      }

      // send message
      const messageBody = {
        toPhoneNumber: campaignContact.phoneNumber,
        fromPhoneNumber: fromNumber,
        message,
        user
      };
      const messageSendRes = await axios.post(`${notificationApiUrl}/message/send`, messageBody);
      console.log('messageRes', messageSendRes.data);
      if (!messageSendRes.data || messageSendRes.data.errorMessage) {
        throw messageSendRes.data;
      }

      // create message group
      const messageGroupData = {
        campaignId: campaign.id,
        contactId: campaignContact.id,
        toPhoneNumber: campaignContact.phoneNumber,
        fromPhoneNumber: fromNumber,
        status: 'new',
        count: 1
      };
      console.log('messageGroupData', messageGroupData);
      const messageGroupRes = await axios.post(`${notificationApiUrl}/message/group`, messageGroupData);
      console.log('messageGroupRes', messageGroupRes.data);
      if (!messageSendRes.data || messageGroupRes.data.errorMessage) {
        throw messageGroupRes.data;
      }

      // add first message
      const messageData = {
        groupId: messageGroupRes.data.id,
        messageId: messageSendRes.data.id,
        fromPhoneNumber: messageSendRes.data.fromPhoneNumber,
        toPhoneNumber: messageSendRes.data.toPhoneNumber,
        message
      };

      console.log('messageData', messageData);
      const messageRes = await axios.post(`${notificationApiUrl}/message`, messageData);
      console.log('messageRes', messageRes.data);
      if (!messageSendRes.data || messageRes.data.errorMessage) {
        throw messageRes.data;
      }

      // update contact status
      await CampaignContactService.updateCampaignContactStatus(campaignContact.id, 'sent');

      // update campaign counter
      campaign.totalSent = campaign.totalSent + 1;
      await CampaignService.updateCampaign(campaign);

      return {
        error: null,
        messageReceipt: messageRes.data
      }

    } catch (errorResponse) {

      console.log('catch', errorResponse);
      // check for error codes
      // ytel has there own DNC list
      if (errorResponse.errorMessage && errorResponse.errorMessage === 'ER-M360-SHC-110') {
        // update contact status
        await CampaignContactService.updateCampaignContactStatus(campaignContact.id, 'optOut');
        // update opt out stat 
        campaign.totalOptOuts = campaign.totalOptOuts + 1;
        await CampaignService.updateCampaign(campaign);
      } else {
        // log as error
        await CampaignContactService.updateCampaignContactStatus(campaignContact.id, 'error');
      }

      return {
        error: errorResponse,
        messageReceipt: null
      };
    }


  }

  static buildMessage(messageTemplate: MessageTemplate, campaign: Campaign, contact: CampaignContact): Promise<string | null> {

    return new Promise((resolve, reject) => {
      // base
      let message = messageTemplate.description;
      let redirectUrl = campaign.redirectUrl;

      // look for replacement values
      if (contact && contact.firstName) {
        message = message.replace('%contact_first_name%', contact.firstName);
        message = message.replace('%first_name%', contact.firstName);
      }

      if (contact && contact.address) {
        message = message.replace('%street_address%', contact.address);
        message = message.replace('%inquiry_address%', contact.address);
      }

      if (contact && contact.refId) {
        message = message.replace('%ref_id%', contact.refId);
      }

      if (contact && contact.city) {
        message = message.replace('%city%', contact.city);
      }

      if (contact && campaign.contactName) {
        message = message.replace('%agent_first_name%', campaign.contactName);
      }

      if (contact.landingPageUrl) {
        redirectUrl = contact.landingPageUrl;
      }

      // create short link
      const notificationApiUrl = `${process.env.API_NOTIFICATION}/${process.env.STAGE}`;
      axios.post(`${notificationApiUrl}/shortlink`, {
        domain: CampaignContactService.getDomain(campaign),
        redirect: campaign.redirectUrl,
        title: campaign.name,
        typeId: campaign.id,
        type: 'campaign',
        contactId: contact.id
      }).then((res) => {

        if (message.indexOf('%short_link%') !== -1) {
          message = message.replace('%short_link%', res.data.shortLink);
        } else {
          message += ' ' + res.data.shortLink;
        }

        resolve(message);

      }).catch((error) => {
        console.log('buildMessage - error', error);
        reject(null);
      });

    });

  }

  static createCmampaignContactLead = (campaignId: string, contactId: string, status: string) => {

    return new Promise((resolve, reject) => {

      CampaignService.getCampaignData(campaignId, contactId).then((campaignData: CampaignData) => {

        console.log('lead - campaignData', campaignData)

        const campaign = campaignData.campaign;
        const contact = campaignData.campaignContact;

        // check if lead exists
        LeadService.getCampaignLead(campaignId, contactId).then((leadRes: Lead | null) => {
          if (leadRes) {  
            console.log('lead - exists', leadRes)
            // update new message flag
            // maybe check the status here
            const paramsUpdateLead = {
              TableName: UtilsService.getDBName(DBNames.GalilaioLead),
              Key: { "Id": { S: leadRes.id } },
              UpdateExpression: "set NewMessage = :nm, NextAction = :na, UpdatedDate = :ud",
              ExpressionAttributeValues: {
                ":nm": { BOOL: true },
                ":na": { S: 'followUp'},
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
                QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignStat', campaignId, { name: 'totalLeads', value: 1 }).then((sqsLeadRes) => {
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
                'CampaignName': { S: campaign && campaign.name ? campaign.name : 'null' },
                'ContactId': { S: contactId },
                'Name': { S: contact.firstName + ' ' + contact.lastName },
                'PhoneNumber': { S: contact.phoneNumber },
                'Email': { S: (contact.email ? contact.email : 'null') },
                'ShortLink': { S: (contact.shortLink ? contact.shortLink : 'null') },
                'Disposition': { S: (contact.disposition ? contact.disposition : 'null') },
                'NewMessage': { BOOL: true },
                'NextAction': { S: 'followUp' },
                'Status': { S: status || ''  },
                'Touches': { N: '0' },
                'ParentId': { S: campaignData.parentId ? campaignData.parentId : 'null' },
                'UserId': { S: campaign && campaign.userId ? campaign.userId : 'null'},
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
                QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), 'CampaignStat', campaignId, { name: 'totalLeads', value: 1 }).then((sqsLeadRes) => {
                  resolve({ id: newId });
                }).catch((sqsLeadError) => {
                  reject(sqsLeadError);
                });
              }
            });
          }
        }).catch((leadError) => {
          reject(leadError);
        });

      }).catch((error) => {
        reject(error);
      });

    });

  }



  static getDomain(campaign: Campaign) {
    let domain = 'galilaio.com';
    switch (campaign.client) {
      case 'homewize':
        domain = 'www.homewize.io';
        break;
    }
    return domain;
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

  static isNumeric = (str: any): boolean => {
    return /^-?\d+$/.test(str);
  }

  static getBool = (value): boolean => {
    return (value && value.BOOL !== "null" ? value.BOOL : false);
  }

}