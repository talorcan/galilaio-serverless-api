import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { UserRate } from '../entities/user';
import UserService from '../services/user';


const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

const table = 'GalilaioUserRate';

export const createUserRate = (event, context, callback) => {
  try {

    let data = event.body;
    
    if (!data) {
      callback('Rate data required', null);
    }

    if (!data.userId) {
      callback('User required', null);
    }

    if (!data.rate) {
      callback('Rate required', null);
    }

    const newId = uuid();
    const params = {
      TableName: table,
      Item: {
        'Id': { S: newId },
        'UserId': { S: data.userId },
        'Rate': { N: data.rate },
        'CreatedDate': { N: new Date().getTime().toString() }
      }
    };

    dynamoDB.putItem(params, (error, res) => {
      if (error) {
        callback(error, null);
      } else {
        callback(null, { id: newId });
      }
    });

  } catch (error) {
    callback(error, null);
  }
}

export const getUserRateById = (event, context, callback) => {
  try {

    const userId = event.path.id;
    if (!userId) {
      callback('User ID required');
    }

    const paramsImages = {
      TableName: table,
      IndexName: 'UserId-index',
      ExpressionAttributeValues: { ":i": { S: userId.toString() }}, 
      KeyConditionExpression: "UserId = :i"
    };
    dynamoDB.query(paramsImages, (error: any, res: any) => {
      if (error) {
        callback(error, null);
      } else {
        let rates: UserRate[] = [];
        res.Items.map((userRateDb) => {
          rates.push(UserService.getUserRateEntity(userRateDb));
        });
        callback(null, rates);
      }
    });

  } catch (error) { 
    callback(error, null);
  }
}