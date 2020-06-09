import * as AWS from 'aws-sdk';
const stripe = require("stripe")(
  (process.env.ENV === 'prod' ? process.env.STRIPE_SECRET : process.env.STRIPE_TESTSECRET)
);

import { Payment } from '../entities/payment';
import PaymentService from '../services/payment';

const table = 'GalilaioPayment';
const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const createCharge = (event, context, callback) => {
  const data = event.body;

  if (!data) {
    callback("POST data required", null);
  }

  if (!data.invoiceId) {
    callback("Invoice id required", null);
  }

  if (!data.expMonth) {
    callback("Exp month required", null);
  }

  if (!data.expYear) {
    callback("Exp year required", null);
  }

  if (!data.number) {
    callback("CC number required", null);
  }

  if (!data.cvc) {
    callback("CVC required", null);
  }

  if (!data.email) {
    callback("Email required", null);
  }

  /*

  //build credit card object
  const creditCard = {
    exp_month: parseInt(data.expMonth),
    exp_year: parseInt(data.expYear),
    number: parseInt(data.number),
    object: 'card',
    cvc: parseInt(data.cvc)
  };

  //charge
  stripe.charges.create({
    amount: invoice.amount, //cents
    currency: "usd",
    description: "Charge for " + customer.name,
    source: creditCard,
    metadata: {
      invoice_id: invoice.id,
      customer_id: invoice.customerId
    },
    receipt_email: data.email
  }, (err, charge) => {

    if (err) {
      callback(err, null);
    } else {

      // update invoice
      const paramsUpdateInvoice = {
        TableName: TABLE_INVOICE,
        Key: {
          "Id": { S: invoice.id }
        },
        UpdateExpression: "set ChargeId = :c, Paid = :p, UpdatedAt = :u",
        ExpressionAttributeValues: {
          ":c": { S: charge.id },
          ":p": { N: "1" },
          ":u": { N: moment().unix().toString() }
        },
        ReturnValues: "UPDATED_NEW"
      }

      dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
        if (error) {
          callback(error, null);
        } else {
          callback(null, charge);
        }
      });
    }

  });
  */

}

export const refundCharge = (event, context, callback) => {
  callback(null, 'Not Implemented');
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

  callback(null, 'Not Implemented');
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