import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { User } from '../entities/user';
import UserService from '../services/user';
import Auth from '@aws-amplify/auth';
import Amplify from '@aws-amplify/core';
import { CognitoIdentityServiceProvider } from 'aws-sdk';

Amplify.configure({
  Auth: {
    region: process.env.M_AWS_REGION,
    userPoolId: process.env.M_USER_POOL_ID,
    userPoolWebClientId: process.env.M_USER_POOL_CLIENT_ID
  }
});

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

const cognito = new AWS.CognitoIdentityServiceProvider({
  region: process.env.M_AWS_REGION,
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

const table = 'GalilaioUser';

export const preSignup = (event, context, callback) => {

  // log.options.meta.event = event;
  // log.info('Pre signup hook');

  const metaData = event.request;
  if (metaData.clientMetadata && metaData.clientMetadata.autoConfirmUser && metaData.clientMetadata.autoConfirmUser === 'true') {
    event.response.autoConfirmUser = true;

  }
  if (metaData.clientMetadata && metaData.clientMetadata.autoVerifyEmail && metaData.clientMetadata.autoVerifyEmail === 'true') {
    event.response.autoVerifyEmail = true;

  }

  callback(null, event);

}

export const fixUserConfirm = (event, context, callback) => {

  const data = event.body;

  if (!data.username) {
    callback('username required', null);
  }

  const params = {
    UserAttributes: [ /* required */
      {
        Name: 'email_verified', /* required */
        Value: 'true'
      }
    ],
    UserPoolId: process.env.M_USER_POOL_ID, /* required */
    Username: data.username
  };
  cognito.adminUpdateUserAttributes(params, (err, data) => {
    if (err) {
      console.log(err, err.stack);
      callback(err, null);
    } else {
      console.log(data);
      callback(null, data);
    }

  });

}

export const userPasswordReset = (event, context, callback) => {

  const data = event.body;

  if (!data.username) {
    callback('username required', null);
  }

  const params = {
    Password: data.password || 'Password1,',
    UserPoolId: process.env.M_USER_POOL_ID, /* required */
    Username: data.username,
    Permanent: true
  };
  cognito.adminSetUserPassword(params, (err, data) => {
    if (err) {
      console.log(err, err.stack);
      callback(err, null);
    } else {
      console.log(data);
      callback(null, data);
    }

  });

}


export const getUsers = (event, context, callback) => {


  if (event.query.email) {

    const email = event.query.email.replace(' ', '+');

    const paramsUsers = {
      TableName: table,
      IndexName: 'Email-index',
      ExpressionAttributeValues: { ":e": { S: email } },
      KeyConditionExpression: "Email = :e"
    };
    dynamoDB.query(paramsUsers, (error: any, res: any) => {
      if (error) {
        callback(error, null);
      } else {
        let users: User[] = [];
        res.Items.map((user) => {
          users.push(UserService.getUserEntity(user));
        });
        callback(null, {
          results: users,
          lastKey: (res.LastEvaluatedKey ? {
            keyId: res.LastEvaluatedKey.UserId.S,
          } : null)
        });
      }
    });

  } else {

    const limit = event.query.limit ? event.query.limit : 100;
    const lastKey = event.query.lastKey || '';

    const params: any = {
      TableName: table,
      Limit: limit ? limit : 100
    };
    if (lastKey) {
      params.ExclusiveStartKey = {
        UserId: { S: lastKey }
      }
    }
    dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
      if (error) {
        callback(error, null);
      } else {
        let users: User[] = [];
        result.Items.forEach((user) => {
          users.push(UserService.getUserEntity(user))
        });
        callback(null, {
          results: users,
          lastKey: (result.LastEvaluatedKey ? {
            keyId: result.LastEvaluatedKey.UserId.S,
          } : null)
        });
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

export const getUserByType = (event, context, callback) => {
  
  const userType = event.path.id;
  const query = event.query;
  const limit = query.limit ? query.limit : 100;

  const params: any = {
    TableName: table,
    IndexName: 'Type-index',
    ExpressionAttributeNames: {
      "#Type": "Type"
    },
    ExpressionAttributeValues: { ":t": { S: userType } },
    KeyConditionExpression: "#Type = :t",
    Limit: limit
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      UserId: { S: query.keyId },
      Type: { S: query.keyType }
    }
  }

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let users: User[] = [];
        result.Items.forEach((user) => {
          users.push(UserService.getUserEntity(user))
        });

      callback(null, {
        results: users,
        lastKey: (result.LastEvaluatedKey ? {
          keyId: result.LastEvaluatedKey.UserId.S,
          keyType: result.LastEvaluatedKey.Type.S,
        } : null)
      });
    }
  });
}

export const getUserByParentId = (event, context, callback) => {
  
  const parentId = event.path.id;
  const query = event.query;
  const limit = query.limit ? query.limit : 100;

  const params: any = {
    TableName: table,
    IndexName: 'ParentId-index',
    ExpressionAttributeValues: { ":pi": { S: parentId } },
    KeyConditionExpression: "ParentId = :pi",
    Limit: limit
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      UserId: { S: query.keyId },
      ParentId: { S: query.keyParentId }
    }
  }

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let users: User[] = [];
        result.Items.forEach((user) => {
          users.push(UserService.getUserEntity(user))
        });

      callback(null, {
        results: users,
        lastKey: (result.LastEvaluatedKey ? {
          keyId: result.LastEvaluatedKey.UserId.S,
          keyParentId: result.LastEvaluatedKey.ParentId.S,
        } : null)
      });
    }
  });
}

export const createUser = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('User data required', null);
  }

  if (!data.name) {
    callback('Name required', null);
  }

  if (!data.email) {
    callback('Email required', null);
  }
  const id = (data.userId ? data.userId : uuid());
  const params = {
    TableName: table,
    Item: {
      'UserId': { S: id },
      'AuthId': { S: (data.authId ? data.authId : 'null') },
      'Name': { S: data.name },
      'Email': { S: data.email },
      'Phone': { S: (data.phone ? data.phone : '0') },
      'Role': { S: (data.role ? data.role : 'user') },
      'ExternalId': { S: (data.externalId ? data.externalId : 'null') },
      'Image': { S: (data.image ? data.image : 'null') },
      'Status': { S: (data.status ? data.status : 'active') },
      'CanText': { BOOL: (data.canText ? data.canText : false) },
      'Type': { S: (data.type ? data.type : 'user') },
      'ParentId': { S: (data.parentId ? data.parentId : 'null') },
      'CreatedDate': { N: new Date().getTime().toString() }
    }
  };
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: id });
    }
  });

}

export const createAuthUser = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('User data required', null);
  }

  const authData = {
    username: data.email,
    password: data.password,
    attributes: {
      name: data.name
    }
  }

  // create cognito user
  Auth.signUp(authData)
    .then((res: any) => {

      const params = {
        TableName: table,
        Item: {
          'UserId': { S: res.userSub },
          'AuthId': { S: 'null' },
          'Name': { S: data.name },
          'Email': { S: data.email },
          'Phone': { S: (data.phone ? data.phone : '0') },
          'Role': { S: (data.role ? data.role : 'user') },
          'ExternalId': { S: (data.externalId ? data.externalId : 'null') },
          'Image': { S: (data.image ? data.image : 'null') },
          'CanText': { BOOL: (data.canText ? data.canText : false) },
          'Type': { S: (data.type ? data.type : 'user') },
          'ParentId': { S: (data.parentId ? data.parentId : 'null') },
          'CreatedDate': { N: new Date().getTime().toString() }
        }
      };
      dynamoDB.putItem(params, (error, resDb) => {
        if (error) {
          callback(error, null);
        } else {
          callback(null, {
            id: res.userSub,
            email: data.email
          });
        }
      });

    })
    .catch((error) => {
      callback(error, null);
    });

}

export const updateUser = (event, context, callback) => {

  const userId = event.path.id;
  const data = event.body;

  if (!userId) {
    callback('User ID required');
  }

  if (!data) {
    callback('User data required', null);
  }

  const paramsUpdate = {
    TableName: table,
    Key: {
      "UserId": { S: userId }
    },
    UpdateExpression: "set AuthId = :a, #Name = :n, Email = :e, Phone = :p, #Role = :r, ExternalId = :ei, Image = :i, CanText = :ct, #Status = :s, #Type = :t, ParentId = :pi",
    ExpressionAttributeNames: {
      "#Status": "Status",
      "#Name": "Name",
      "#Role": "Role",
      "#Type": "Type"
    },
    ExpressionAttributeValues: {
      ":a": { S: (data.authId ? data.authId : 'null') },
      ":n": { S: data.name },
      ":e": { S: data.email },
      ":p": { S: data.phone },
      ":r": { S: data.role },
      ":ei": { S: (data.externalId ? data.externalId : 'null') },
      ":i": { S: data.image ? data.image : 'null' },
      ':ct': { BOOL: (data.canText ? data.canText : false) },
      ":s": { S: (data.status ? data.status : 'active') },
      ":t": { S: (data.type ? data.type : 'user') },
      ":pi": { S: (data.parentId ? data.parentId : 'null') },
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

}

export const deleteUser = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message User ID Required');
  }

  // const params: CognitoIdentityServiceProvider.Types.DeleteUserRequest = {

  //   Password: data.password || 'Password1,',
  //   UserPoolId: process.env.M_USER_POOL_ID, /* required */
  //   Username: data.username,
  //   Permanent: true
  // };
  // cognito.deleteUser(params, (err, data) => {
  //   if (err) {
  //     console.log(err, err.stack);
  //     callback(err, null);
  //   } else {
  //     console.log(data);
  //     callback(null, data);
  //   }

  // });

  const params = {
    Key: { 'Id': { S: id } },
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