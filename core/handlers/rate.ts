const csv = require('csv-parser');
const fs = require('fs');

import * as async from 'async';
import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { sortBy } from 'lodash';

import RateService from '../services/rate';
import { Rate } from '../entities/rate';

export const getRates = (event, context, callback) => {

  const term = event.query.term || 30;

  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });

  const paramsImages = {
    TableName: 'GalilaioRatesDev',
    IndexName: 'Term-index',
    ExpressionAttributeValues: { ":l": { N: term.toString() }}, 
    KeyConditionExpression: "Term = :l"
  };

  dynamoDB.query(paramsImages, (error: any, res: any) => {
    if (error) {
      callback(error, null);
    } else {
      // attach images
      let rates: Rate[] = [];
      res.Items.map((rateDb) => {
        rates.push(RateService.convertToEntity(rateDb));
      });
      rates = sortBy(rates, ['rate']);

      callback(null, rates);
    }
  });

}

export const importRates = (event, context, callback) => {
  
  const rows = [];

  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });

  try {

    fs.createReadStream('./data/flat_file_test.csv')
    .pipe(csv({headers: false}))
    .on('data', (row) => {
      rows.push(row);
    })
    .on('end', () => {

      async.map(rows, (row, cb) => {

        if (row[0] && row[1] && row[2] && row[3]) {
          const newId = uuid();
          const params = {
            TableName: 'GalilaioRatesDev',
            Item: {
              'Id': { S: newId },
              'Type': { S: row[0] },
              'Rate': { N: row[1] },
              'Amount': { N: row[2] },
              'Term': { N: row[3] },
              'CreatedDate': { S: new Date().getTime().toString() }
            }
          };
          dynamoDB.putItem(params, (error, res) => {
            if (error) {
              cb(error, null);
            } else {
              cb(null, { id: newId });
            }
          });
        } else {
          cb(null, { });
        }

      }, (error, res) => {

        if (error) {
          callback(error, null);
        } else {
          callback(null, rows);
        }

      });

    });

  } catch (error) {
    callback(error, null);
  }

  // callback(null, true);

}