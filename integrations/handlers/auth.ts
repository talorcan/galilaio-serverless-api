import axios from 'axios';
import * as AWS from 'aws-sdk';
const jwk = require('jsonwebtoken');
const jwkToPem = require('jwk-to-pem');

import AuthService from '../../common/auth';
const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});
const table = 'GalilaioUser';

export const authTitleToolBox = (event, context, callback) => {

  const loginData = {
    "TbUser": {
      "username": process.env.TITLE_TOOLBOX_USERNAME,
      "password": process.env.TITLE_TOOLBOX_PASSWORD
    }
  }

  axios.post(`${process.env.TITLE_TOOLBOX_API}/login.json`, loginData)
  .then((res: any) => {
    console.log('res', res);
    callback(null, res.data);
    if (res.data.response.status === 'OK') {
      callback(null, res.response.data);
    } else {
      callback("Error logging in", null);
    }
  }).catch((error) => {
    callback(error, null);
  });

}

export const auth = (event, context, callback) => {

  const token = event.authorizationToken;
  const iss = AuthService.getKeyUrl();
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