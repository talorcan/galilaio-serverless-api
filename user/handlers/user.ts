import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { User, UserProps, UserMortgage, UserRate } from '../entities/user';
import UserService from '../services/user';


const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

const table = 'GalilaioUser';

export const getUsers = (event, context, callback) => {

  if (event.query.email) {

    const paramsImages = {
      TableName: table,
      IndexName: 'Email-index',
      ExpressionAttributeValues: { ":e": { S: event.query.email }}, 
      KeyConditionExpression: "Email = :e"
    };
    dynamoDB.query(paramsImages, (error: any, res: any) => {
      if (error) {
        callback(error, null);
      } else {
        let users: User[] = [];
        res.Items.map((user) => {
          users.push(UserService.getUserEntity(user));
        });
        callback(null, users);
      }
    });

  } else {

    const params = {
      TableName: table
    };
    dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
      if (error) {
        callback(error, null);
      } else {
        let users: User[] = [];
        result.Items.map((user) => {
          users.push(UserService.getUserEntity(user))
        })
        callback(null, users);
      }
    });

  }
	
}

export const getUserById = (event, context, callback) => {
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
        callback(null, UserService.getUserEntity(result.Item));
      } else {
        callback('No user found', null);
      }
    }
  });
}

export const createUser = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('User data required', null);
  }

  if (!data.firstName) {
    callback('First name required', null);
  }

  if (!data.lastName) {
    callback('Last name required', null);
  }

  if (!data.email) {
    callback('Email required', null);
  }

  const newId = uuid();
  const params = {
    TableName: table,
    Item: {
      'UserId': { S: newId },
      'AuthId': { S: (data.authId ? data.authId : 'null') },
      'Name': { S: data.name },
      'Email': { S: data.email },
      'Phone': { S: (data.phone ? data.phone : '0') },
      'Role': { S: (data.role ? data.role : 'user') },
      'ExternalId': { S: (data.externalId ? data.externalId : 'null') },
      'Image': { S: (data.image ? data.image : 'null') },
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
}

export const updateUser = (event, context, callback) => {

}