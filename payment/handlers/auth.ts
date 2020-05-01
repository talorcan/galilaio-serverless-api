import axios from 'axios';
import * as AWS from 'aws-sdk';
const jwk = require('jsonwebtoken');
const jwkToPem = require('jwk-to-pem');

import * as AWS from 'aws-sdk';

import AuthService from '../../common/auth';

const dynamoDB = new AWS.DynamoDB({
  region: process.env.M_AWS_REGION,
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});
const table = 'GalilaioUser';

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