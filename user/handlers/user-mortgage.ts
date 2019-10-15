import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { UserMortgage } from '../entities/user';
import UserService from '../services/user';


const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

const table = 'GalilaioUserMortgage';

export const getUserMortgageByUserId = (event, context, callback) => {  
  const userId = event.path.id;
  if (!userId) {
    callback('User ID required');
  }

  const paramsImages = {
    TableName: table,
    IndexName: 'UserId-index',
    ExpressionAttributeValues: { ":i": { S: userId.toString() }}, 
    KeyConditionExpression: "UserId = :i"
  };
  dynamoDB.query(paramsImages, (error: any, res: any) => {
    if (error) {
      callback(error, null);
    } else {
      let mortgages: UserMortgage[] = [];
      res.Items.map((userMortgageDb) => {
        mortgages.push(UserService.convertToUserMortgageEntity(userMortgageDb));
      });
      callback(null, mortgages);
    }
  });

}

export const createUserMortgage = (event, context, callback) => {
  
  try {

    let data = event.body;
    
    if (!data) {
      callback('Status data required', null);
    }

    if (!data.userId) {
      callback('User required', null);
    }

    if (!data.address || !data.city || !data.state || !data.zipCode) {
      callback('Address required', null);
    }

    if (!data.loanBalance) {
      callback('Loan balance required', null);
    }

    if (!data.interestRate) {
      callback('Interest rate required', null);
    }

    if (!data.mortgageInsurance) {
      callback('Mortgage insurance required', null);
    }

    if (!data.escrow) {
      callback('Escrow required', null);
    }

    const newId = uuid();
    const params = {
      TableName: table,
      Item: {
        'Id': { S: newId },
        'UserId': { S: data.userId },
        'ReportTitle': { S: data.reportTitle },
        'Address': { S: data.address },
        'City': { S: data.city },
        'State': { S: data.state },
        'ZipCode': { S: data.zipCode },
        'LoanBalance': { N: data.loanBalance.toString() },
        'InterestRate': { N: data.interestRate.toString() },
        'MortgageInsurance': { N: data.mortgageInsurance.toString() },
        'Escrow': { N: data.escrow.toString() },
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
  } catch (error) {
    callback(error, null);
  }
}

export const updateUserMortgage = (event, context, callback) => {
  callback(null, 'updateUserMortgage');
}