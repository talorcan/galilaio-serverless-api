import axios from 'axios';
import { DynamoDB } from '@aws-sdk/client-dynamodb';
import Auth from '@aws-amplify/auth';
import Amplify from '@aws-amplify/core';
const jwk = require('jsonwebtoken');
const jwkToPem = require('jwk-to-pem');

import AuthService from '../../common/auth';

const dynamoDB = new DynamoDB({
  credentials: {
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  },
  region: "us-west-2"
});

Amplify.configure({
  Auth: {
    region: 'us-west-2',
    userPoolId: 'us-west-2_Isb1niR4R',
    userPoolWebClientId: '5rpkghpe01lpaifpl93noc6u0b'
  }
});

const table = 'GalilaioUser';

export const auth = (event, context, callback) => {

  const authHeader = event.authorizationToken;
  const iss = AuthService.getKeyUrl();
  const token = authHeader.replace(/^Bearer\s+/, '');

  axios(`${iss}/.well-known/jwks.json`).then((res) => {

    const keys = res.data.keys;
    const jwkArray = AuthService.createKeyArray(keys);
    const pem = jwkToPem(jwkArray);

    // Verify the token:
    jwk.verify(token, pem, { issuer: iss, algorithms: ['RS256'] }, (err, decoded) => {

      if (err) {
        callback('Unauthorized');
      } else {

        const params = { TableName: table, Key: { 'UserId': { S: decoded.sub } } };
        dynamoDB.getItem(params, (error, result) => {
          if (error) {
            callback(error, null);
          } else {
            const context = AuthService.getUserContext(result.Item);
            callback(null, AuthService.generatePolicy(decoded.sub, 'Allow', event.methodArn, context));
          }
        });

      }
    });

  })

}

export const token = (event, context, callback) => {

  try {

    const data = event.body;

    console.log('data', data)

    if (!data.username) {
      callback('Username required', null);
    }

    if (!data.password) {
      callback('Password required', null);
    }

    Auth.signIn({ username: data.username, password: data.password }).then((user: any) => {
      callback(null, { jwtToken: user?.signInUserSession?.accessToken?.jwtToken });
    }).catch((error) => {
      callback(null, 'Error getting auth token');
    });

  } catch (error) {
    callback(JSON.stringify(error), null);
  }

}