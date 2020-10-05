import * as AWS from 'aws-sdk';

export enum SQSNames {
  GalilaioCampaignContact = "qalilaio-campaign-contact",
  GalilaioCampaign = "qalilaio-campaign",
  GalilaioTeam = "qalilaio-team"
}

export enum DBNames {
  GalilaioMessage = "GalilaioMessage",
  GalilaioMessageGroup = "GalilaioMessageGroup",
  GalilaioMessageTemplate = "GalilaioMessageTemplate",
  GalilaioLogs = "GalilaioLogs"
}

export default class UtilsService {
  
  static getNumber = (value): number => {
    return (value && value.N !== "null" ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

  static logger = (id, body): Promise<any> => {

    return new Promise((resolve, reject) => {

      const dynamoDB = new AWS.DynamoDB({
        accessKeyId: process.env.M_AWS_KEY,
        secretAccessKey: process.env.M_AWS_SECRET
      });

      const params: any = {
        TableName: DBNames.GalilaioLogs,
        Item: {
          'Id': { S: id },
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

    if (env === 'dev') {
      return url + '-dev';
    }

    return url;

  }

  static getDBName = (name: DBNames) => {
    
    const env = process.env.ENVIRONMENT;

    if (env === 'dev') {
      return env + 'Dev';
    }

    return name;

  }

}