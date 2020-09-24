import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';

import UserService from '../services/user'

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

const table = 'GalilaioUserSetting';

export const getUserSettingById = (event, context, callback) => {
  try {

    const userId = event.path.id;
    if (!userId) {
      callback('User ID required');
    }

    const params = {
      TableName: table,
      Key: { 'UserId': { S: userId } }
    };

    dynamoDB.getItem(params, (error, result) => {
      if (error) {
        callback(error, null);
      } else {
        if (result.Item) {
          callback(null, UserService.getUserSettingEntity(result.Item));
        } else {
          callback('No user found', null);
        }
      }
    });

  } catch (error) {
    callback(error, null);
  }
}

export const createUserSetting = (event, context, callback) => {

  try {

    let data = event.body;

    if (!data) {
      callback('Data required', null);
    }

    if (!data.userId) {
      callback('User ID required', null);
    }


    const newId = uuid();
    const params = {
      TableName: table,
      Item: {
        'UserId': { S: data.userId },
        'Rate': { N: data.rate },
        'Notifications': { S: data.notifications },
        'NotificationType': { S: data.notificationType },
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

export const updateUserSetting = (event, context, callback) => {

  try {

    const userId = event.path.id;
    const data = event.body;

    if (!userId) {
      callback('User ID required');
    }

    if (!data) {
      callback('User setting data required', null);
    }

    const paramsUpdate = {
      TableName: table,
      Key: {
        "UserId": { S: userId }
      },
      UpdateExpression: "set Rate = :r, Notifications = :n, NotificationType = :nt, UpdatedDate = :u",
      ExpressionAttributeValues: {
        ":r": { S: data.rate },
        ":n": { BOOL: data.notifications },
        ":nt": { N: data.notificationType },
        ":u": { N: new Date().getTime().toString() }
      },
      ReturnValues: "UPDATED_NEW"
    }

    dynamoDB.updateItem(paramsUpdate, (error, res) => {
      if (error) {
        callback(error, null);
      } else {
        callback(null, res);
      }
    });

  } catch (error) {
    callback(error, null);
  }

}

export const deleteUserSetting = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message User ID Required');
  }

  const params = {
    Key: { 'UserId': { S: id } }, 
    TableName: table
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}