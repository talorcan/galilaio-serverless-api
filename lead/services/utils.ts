import { SQS } from '@aws-sdk/client-sqs';

export enum SQSNames {
  GalilaioLead = "qalilaio-lead",
  GalilaioCampaign = "qalilaio-campaign"
}

export enum SQSMessageNames {
  ContactLead = "ContactLead",
  LeadCampaign = "LeadCampaign",
  LeadTouch = "LeadTouch"
}

// TODO: move to common folder for all services
export enum DBNames {
  GalilaioLead = "GalilaioLead",
  GalilaioDispositionHistory = "GalilaioDispositionHistory",
  GalilaioCampaign = "GalilaioCampaign",
  GalilaioCampaignContact = "GalilaioCampaignContact",
  GalilaioMessage = "GalilaioMessage",
  GalilaioMessageGroup = "GalilaioMessageGroup",
  GalilaioUser = "GalilaioUser",
}


export default class UtilsService {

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

  static sendQueueMessage = (queueName, messageName, id, body, token = '') => {

    return new Promise((resolve, reject) => {

      const sqs = new SQS({
        credentials: {
          accessKeyId: process.env.M_AWS_KEY,
          secretAccessKey: process.env.M_AWS_SECRET
        }
      });

        const data = {
          id,
          token,
          data: body
        };

        const params = {
          MessageBody: JSON.stringify(data),
          QueueUrl: `${process.env.M_SQS_URL}/${queueName}`,
          DelaySeconds: 0,
          MessageAttributes: {
            msgStr: {
              DataType: 'String',
              StringValue: messageName 
            }
          }
        };

        sqs.sendMessage(params, function (err, res) {
          if (err) {
            reject(err);
          } else {
            resolve(res);
          }
        });

    });

  }

}