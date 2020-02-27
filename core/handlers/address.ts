import * as AWS from 'aws-sdk';
import { isEmpty } from 'lodash';
import { Address } from '../entities/address';
import AddressService from '../services/address';

const tableName = 'GalilaioAddress';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getAllAddresses = (event, context, callback) => {
  
  const params = { 
    TableName: tableName
  };
  
  dynamoDB.scan(params, (error, res) => {  
    if (error) {
      callback(error, null);
    } else {
      let addresses: Address[] = [];
      res.Items.map((address) => {
        addresses.push(AddressService.convertToEntity(address));
      });
      callback(null, addresses);
    }
  });

}

export const getAddress = (event, context, callback) => {
  
  const id = event.path.id;
  if (!id) {
    callback('ID required');
  }

  const params = { 
    TableName: tableName,
    Key: { 'Id': { S: id } }
  };
  
  dynamoDB.getItem(params, (error, res) => {  
    if (!error && !isEmpty(res.Item)) {
      callback(null, {
        id: res.Item.Id.S,    
        estimate: parseInt(res.Item.Estimate.N),
        loanBalance: parseInt(res.Item.LoanBalance.N), 
        address: res.Item.Address.S, 
        createdDate: parseInt(res.Item.CreatedDate.N)
      });
    } else {
      callback(null, null);
    }
  });

}

export const setAddress = (event, context, callback) => {

  const createdData = new Date().getTime().toString();
  const params: any = {
    TableName: tableName,
    Item: {
      'Id': { S: event.body.id },
      'Estimate': { N: event.body.estimate.toString() },
      'LoanBalance': { N: event.body.loanBalance.toString() },
      'Address': { S: event.body.address },
      'CreatedDate': { N: createdData },
    }
  };
  
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { 
        id: event.body.id,
        estimate: event.body.estimate,
        loanBalance: event.body.loanBalance,
        address: event.body.address,
        createdDate: createdData
      });
    }
  });

}

export const updateAddress = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('ID required');
  }

  const paramsUpdateInvoice = {
    TableName: tableName,
    Key:{
      "Id": { S: id }
    },
    UpdateExpression: "set Estimate = :e, LoanBalance = :b, Address = :a, UpdatedDate = :u",
    ExpressionAttributeValues:{
        ":e" : { N: event.body.estimate.toString() },
        ":b" : { N: event.body.loanBalance.toString() },
        ":a" : { S: event.body.address },
        ":u" : { N: new Date().getTime().toString() }
    },
    ReturnValues:"UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, id);
    }
  });
}
