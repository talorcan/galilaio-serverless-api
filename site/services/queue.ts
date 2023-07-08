import * as AWS from 'aws-sdk';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class CampaignService {

  static sendQueueMessage = (queueName, messageName, id, body, token = '') => {

    return new Promise((resolve, reject) => {

      const sqs = new AWS.SQS({
        accessKeyId: process.env.M_AWS_KEY,
        secretAccessKey: process.env.M_AWS_SECRET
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