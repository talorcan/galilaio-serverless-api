import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
// entities
import { Team, TeamUser, TeamReport } from '../entities/team';
import { Campaign, CampaignCollaborator } from '../entities/campaign';
// services
import TeamService from '../services/team';
import CampaignCollaboratorService from '../services/campaign-collaborator';
import UtilsService, { SQSNames, DBNames } from '../services/utils';
import CampaignService from '../services/campaign';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getLeads = (event, context, callback) => {
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead)
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let teams: Team[] = [];
      result.Items.forEach((team) => {
        teams.push(TeamService.getTeamEntity(team))
      })
      callback(null, teams);
    }
  });
}

export const getLeadById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Lead ID required');
  }

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, TeamService.getTeamEntity(result.Item));
    }
  });

}

export const createLead = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Lead data required', null);
  }

  if (!data.type) {
    callback('Type required', null);
  }

  if (!data.name) {
    callback('Name required', null);
  }

  if (!data.email && !data.phone) {
    callback('Email or Phone required', null);
  }

  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Item: {
      'Id': { S: newId },
      'Type': { S: data.type },
      'Name': { S: data.name },
      'Email': { S: (data.email ? data.email : 'null') },
      'Phone': { S: (data.phone ? data.phone : 'null')  },
      'Message': { S: (data.message ? data.message : 'null')  },
      'AddressId': { S: (data.addressId ? data.addressId : 'null') },
      'Address': { S: (data.address ? data.address : 'null') },
      'EstimatedValue': { N: (data.estimatedValue ? data.estimatedValue.toString() : '0') },
      'LoanBalance': { N: (data.loanBalance ? data.loanBalance.toString() : '0') },
      'DreamRate': { N: (data.dreamRate ? data.dreamRate.toString() : '0') },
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

export const deleteLead = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Lead ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } },
    TableName: UtilsService.getDBName(DBNames.GalilaioLead)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}