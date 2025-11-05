import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export enum SQSNames {
  GalilaioCampaignContact = "qalilaio-campaign-contact",
  GalilaioCampaign = "qalilaio-campaign",
  GalilaioTeam = "qalilaio-team"
}

export enum DBNames {
  GalilaioCampaign = "GalilaioCampaign",
  GalilaioCampaignContact = "GalilaioCampaignContact",
  GalilaioCampaignCollaborator = "GalilaioCampaignCollaborator",
  GalilaioTeam = "GalilaioTeam",
  GalilaioTeamUser = "GalilaioTeamUser",
  GalilaioStat = "GalilaioStat",
  GalilaioContactFavorite = "GalilaioCampaignContactFavorite",
  GalilaioCampaignContactNote = "GalilaioCampaignContactNote",
  GalilaioLog = "GalilaioLog",
  GalilaioUser = "GalilaioUser",
  GalilaioReport = "GalilaioReport",
  GalilaioLead = "GalilaioLead",
  GalilaioDispositionHistory = "GalilaioDispositionHistory",
  GalilaioOrder = "GalilaioOrder",
  GalilaioMessageTemplate = "GalilaioMessageTemplate",
}

export enum LogTypes {
  CampaignContactUpdate = "campaignContactUpdate",
  CampaignContactStatus = "campaignContactStatus",
  CampaignContactMessage = "campaignContactMessage",
  CampaignStatus = "campaignStatus"
}

export default class UtilsService {

  static logger = (type: string, typeId: string, body: any): Promise<any> => {

    return new Promise((resolve, reject) => {

      const id = uuid();
      const params: any = {
        TableName: DBNames.GalilaioLog,
        Item: {
          'Id': { S: id },
          'Type': { S: type },
          'TypeId': { S: typeId },
          'CreatedDate': { N: new Date().getTime().toString() },
          'Body': { S: JSON.stringify(body) }
        }
      };

      dynamoDB.putItem(params, (error, res) => {
        if (error) {
          reject(error);
        } else {
          resolve(id);
        }
      });

    });

  }

  static getSqsName = (url: SQSNames) => {

    const env = process.env.ENVIRONMENT;

    console.log('queue env', env);

    if (env === 'dev') {
      return url + '-dev';
    }

    return url;

  }

  static getDBName = (name: DBNames) => {

    const env = process.env.ENVIRONMENT;

    console.log('db env', env);

    if (env === 'dev') {
      return name + 'Dev';
    }

    return name;

  }

  static cleanPhoneNumber = (number: string) => {
    let cleaned = number;
    cleaned = cleaned.replace('-', '');
    cleaned = cleaned.replace('(', '');
    cleaned = cleaned.replace(')', '');
    cleaned = cleaned.replace(' ', '');
    return `+1${cleaned}`;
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

  static getJson = (value): string => {
    return (value ? JSON.parse(value.S) : '');
  }

  static getKeyFromAddress = (address: string) => {
    address = address.replace(new RegExp("\\bCt\\b"), "Court");
    address = address.replace(new RegExp("\\bDr\\b"), "Drive");
    address = address.replace(new RegExp("\\bSt\\b"), "Street");
    address = address.replace(new RegExp("\\bAve\\b"), "Avenue");
    address = address.replace(new RegExp("\\bW\\b"), "West");
    address = address.replace(new RegExp("\\bN\\b"), "North");
    address = address.replace(new RegExp("\\bE\\b"), "East");
    address = address.replace(new RegExp("\\bS\\b"), "South");
    address = address.replace(new RegExp("\\bBlvd\\b"), "Boulevard");
    address = address.replace(/[, ]+/g, '-');
    address = address.replace(/\s/g, '-');
    // const addressParts = address.split(',');
    // key = addressParts.join('-');
    return address;
  }

  static getSlackMessageBody = (orderId: string, propertyUrl: string) => {
    return {
      "blocks": [
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": "Automation - started!"
          }
        },
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": `*OrderId:*\n${orderId}`
          }
        },
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": `*PropertyUrl:*\n${propertyUrl}`
          }
        },
      ]
    }
  }

  static camelToSnake = (str: string) => {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }

}