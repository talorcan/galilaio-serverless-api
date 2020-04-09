import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { Company } from '../entities/company';
import CompanyService from '../services/company';

const table = 'GalilaioCompany';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export const createCompany = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Company data required', null);
  }

  if (!data.name) {
    callback('Name required', null);
  }

  if (!data.address) {
    callback('Address required', null);
  }

  if (!data.city) {
    callback('City required', null);
  }

  if (!data.state) {
    callback('State required', null);
  }

  if (!data.zipCode) {
    callback('Zip code required', null);
  }

  const newId = uuid();
  const params = {
    TableName: table,
    Item: {
      'Id': { S: newId },
      'Name': { S: data.name },
      'Address': { S: data.address },
      'City': { S: data.city },
      'State': { S: data.state },
      'ZipCode': { S: data.zipCode },
      'NMLSId': { N: (data.nmlsId ? data.nmlsId.toString() : "0") },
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

export const getCompanies = (event, context, callback) => {
  const params = {
    TableName: table
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let companies: Company[] = [];
      result.Items.forEach((company) => {
        companies.push(CompanyService.getCompanyEntity(company))
      })
      callback(null, companies);
    }
  });
}

export const getCompanyById = (event, context, callback) => {
  const companyId = event.path.id;
  if (!companyId) {
    callback('Company ID required');
  }

  const params = {
    TableName: table,
    Key: { 'Id': { S: companyId } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, result);
    }
  });
}

export const updateCompany = (event, context, callback) => {
    callback(null, 'Update Not Implemented');
}

export const deleteCompany = (event, context, callback) => {
  callback(null, 'Update Not Implemented');
}