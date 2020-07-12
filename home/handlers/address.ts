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
      res.Items.forEach((address) => {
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
      callback(null, AddressService.convertToEntity(res.Item));
    } else {
      callback(null, null);
    }
  });

}

export const createAddress = (event, context, callback) => {

  const createdData = new Date().getTime().toString();
  const params: any = {
    TableName: tableName,
    Item: {
      'Id': { S: event.body.id },
      'PropertyId': { S: event.body.propertyId },
      'Address': { S: event.body.address.toString() },
      'StateCode': { S: event.body.stateCode },
      'XCoord': { S: event.body.xCoord },
      'YCoord': { S: event.body.yCoord },
      'Beds': { N: event.body.beds.toString() },
      'Baths': { N: event.body.baths.toString() },
      'Sqft': { N: event.body.sqft.toString() },
      'SaleDate': { S: event.body.saleDate },
      'SalePrice': { N: event.body.salePrice.toString() },
      'TaxAmount': { N: event.body.taxAmount.toString() },
      'TaxValue': { N: event.body.taxValue.toString() },
      'LoanAmount': { N: event.body.loanAmount.toString() },
      'LoanType': { S: event.body.loanType },
      'LoanDate': { S: event.body.loanDate },
      'Estimate': { N: event.body.estimate.toString() },
      'LoanBalance': { N: event.body.loanBalance.toString() },
      'CreatedDate': { N: createdData }
    }
  };

  console.log('params', params);
  
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: event.body.id });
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
