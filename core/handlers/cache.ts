import * as AWS from 'aws-sdk';
import { isEmpty } from 'lodash';

const tableName = 'GalilaioCache';

export const getCache = (event, context, callback) => {
  
  const id = event.path.id;
  if (!id) {
    callback('ID required');
  }

  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });

  const params = { 
    TableName: tableName,
    Key: { 'Id': { S: id } }
  };
  
  dynamoDB.getItem(params, (error, res) => {  
    if (!error && !isEmpty(res)) {
      const parsed = {
        id: res.Item.Id.S,    
        body: res.Item.Body.S, 
        createdDate: parseInt(res.Item.CreatedDate.N)
      }
      callback(null, parsed);
    } else {
      callback(null, {});
    }
  });

}

export const setCache = (event, context, callback) => {

  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });
  
  const params: any = {
    TableName: tableName,
    Item: {
      'Id': { S: event.body.id },
      'CreatedDate': { N: new Date().getTime().toString() },
      'Body': { S: JSON.stringify(event.body.data) }
    }
  };
  
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: event.body.id });
    }
  });

}