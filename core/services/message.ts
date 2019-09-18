import * as AWS from 'aws-sdk';

export default class MessageService {
  
  static createMessage = (data, type) => {
    const msg = {
      data: data,
      type: type
    };
    const msgStr = 'micazza' + type;
    const params = {
      MessageBody: JSON.stringify(msg),
      QueueUrl: process.env.M_SQS_URL,
      DelaySeconds: 0,
      MessageAttributes: {
        msgStr : {
          DataType: 'String',
          StringValue: msgStr
        }
      }
    };
    return params;
  }

  static sendMessage = (data, type) => {

    AWS.config.update({ 
      region: process.env.M_AWS_REGION,
      accessKeyId: process.env.M_AWS_KEY, 
      secretAccessKey: process.env.M_AWS_SECRET 
    });

    return new Promise((resolve, reject) => {
      try {
        const params = MessageService.createMessage(data, type);
        const sqs = new AWS.SQS();
        sqs.sendMessage(params, (error, data) => {
          if (error) {
            reject(error);
          } else {
            resolve(data);
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

}