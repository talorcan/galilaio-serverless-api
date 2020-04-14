import * as AWS from 'aws-sdk';

const tableLogs = 'GalilaioLogs';

export default class UtilsService {
  
  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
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
        TableName: tableLogs,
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

}