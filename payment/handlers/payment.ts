import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';

import { Payment } from '../entities/payment';
import PaymentService from '../services/payment';

const table = 'GalilaioPayment';
const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const createPayment = (event, context, callback) => {

  const data = event.body;
  const newId = uuid();
  const params = {
    TableName: table,
    Item: {
      'Id': { S: newId },
      'Amount': { N: data.amount.toString() },
      'Description': { S: data.description },
      'Type': { S: data.type },
      'TypeId': { S: data.typeId },
      'ChargeId': { S: data.chargeId },
      'UserId': { S: data.userId },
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

export const getPayments = (event, context, callback) => {

  const params = {
    TableName: table
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let payments: Payment[] = [];
      result.Items.forEach((payment) => {
        payments.push(PaymentService.getPaymentEntity(payment))
      })
      callback(null, payments);
    }
  });

}

export const getPaymentsByUserId = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Campaign ID required');
  }

  const paramsImages = {
    TableName: table,
    IndexName: 'UserId-index',
    ExpressionAttributeValues: { ":u": { S: id } },
    KeyConditionExpression: "UserId = :u"
  };
  dynamoDB.query(paramsImages, (error: any, result: any) => {

    if (error) {
      callback(error, null);
    } else {
      let payments: Payment[] = [];
      result.Items.forEach((payment) => {
        payments.push(PaymentService.getPaymentEntity(payment))
      })
      callback(null, payments);
    }

  });

}




export const getPaymentById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('ID required');
  }

  const params = {
    TableName: table,
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      if (result.Item) {
        callback(null, PaymentService.getPaymentEntity(result.Item));
      } else {
        callback('No user found', null);
      }
    }
  });

  callback(null, 'Not Implemented');
}