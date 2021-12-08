import * as AWS from 'aws-sdk';
import * as async from 'async';
import { v1 as uuid } from 'uuid';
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
        addresses.push(AddressService.getAddressEntity(address));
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
    console.log('res', res);
    if (!error && !isEmpty(res.Item)) {
      callback(null, AddressService.getAddressEntity(res.Item));
    } else {
      callback(error, null);
    }
  });

}

export const createAddress = (event, context, callback) => {

  const createdData = new Date().getTime().toString();
  const params: any = {
    TableName: tableName,
    Item: {
      'Id': { S: event.body.id },
      'PropertyId': { S: event.body.propertyId.toString() },
      'AddressUrl': { S: (event.body.addressUrl ? event.body.addressUrl : "null") },
      'Address': { S: event.body.address.toString() },
      'StateCode': { S: (event.body.stateCode ? event.body.stateCode : "null") },
      'XCoord': { S: (event.body.xCoord ? event.body.xCoord : "null") },
      'YCoord': { S: (event.body.yCoord ? event.body.yCoord : "null") },
      'Beds': { N: event.body.beds.toString() },
      'Baths': { N: event.body.baths.toString() },
      'Sqft': { N: event.body.sqft.toString() },
      'SaleDate': { S: (event.body.saleDate ? event.body.saleDate : "null") },
      'SalePrice': { N: event.body.salePrice.toString() },
      'TaxAmount': { N: (event.body.taxAmount ? event.body.taxAmount.toString() : "0") },
      'TaxValue': { N: (event.body.taxValue ? event.body.taxValue.toString() : "0") },
      'LoanAmount': { N: (event.body.loanAmount ? event.body.loanAmount.toString() : "0") },
      'LoanType': { S: (event.body.loanType ? event.body.loanType : "null") },
      'LoanDate': { S: (event.body.loanDate ? event.body.loanDate : "null") },
      'Estimate': { N: (event.body.estimate ? event.body.estimate.toString() : "0") },
      'LoanBalance': { N: (event.body.loanBalance ? event.body.loanBalance.toString() : "0") },
      'RentEstimate': { S: (event.body.rentEstimate ? event.body.rentEstimate : "") },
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