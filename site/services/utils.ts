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
  GalilaioLog = "GalilaioLog"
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

}