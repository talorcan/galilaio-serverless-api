import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { User, UserProps } from '../entities/user';
import UserService from '../services/user';


const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export const getUsers = (event, context, callback) => {
	const params = {
    TableName: 'micazza-user',
    AttributesToGet: [
      UserProps.id, 
      UserProps.firstName, 
      UserProps.lastName, 
      UserProps.email,
      UserProps.address
    ]
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let users: Array<User> = [];
      result.Items.map((user) => {
        users.push(UserService.getUserEntity(user))
      })
      callback(null, users);
    }
  });
}

export const getUserById = (event, context, callback) => {
	const params = {
    TableName: 'micazza-user',
    AttributesToGet: [
      UserProps.id, 
      UserProps.firstName, 
      UserProps.lastName, 
      UserProps.email,
      UserProps.address
    ]
  };
  dynamoDB.scan(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, result);
    }
  });
}

export const createUser = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Status data required', null);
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

  if (!data.address) {
    callback('Address required', null);
  }

  const newId = uuid();
  const params = {
    TableName: 'micazza-user',
    Item: {
      'id': { S: newId },
      'firstName': { S: data.firstName },
      'lastName': { S: data.lastName },
      'email': { S: data.email },
      'address': { S: data.address },
      'dt': { S: new Date().getTime().toString() }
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