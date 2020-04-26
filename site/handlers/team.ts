import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { Team, TeamUser } from '../entities/team';
// services
import TeamService from '../services/team';

const table = 'GalilaioTeam';
const tableTeamUser = 'GalilaioTeamUser';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getTeams = (event, context, callback) => {
  const params = {
    TableName: table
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

export const getTeamById = (event, context, callback) => {
  callback(null, 'todo');
}

export const createTeam = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Team data required', null);
  }

  const newId = uuid();
  const params = {
    TableName: table,
    Item: {
      'Id': { S: newId },
      'Name': { S: data.name },
      'Description': { S: data.description },
      'Type': { S: data.type },
      'Address': { S: data.address },
      'City': { S: data.city },
      'State': { S: data.state },
      'ZipCode': { S: data.zipCode },
      'ExternalId': { S: data.externalId },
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

export const updateTeam = (event, context, callback) => {
  callback(null, 'todo');
}

export const deleteTeam = (event, context, callback) => {
  callback(null, 'todo');
}

export const createTeamUser = (event, context, callback) => {
  
  const data = event.body;

  if (!data) {
    callback('Team data required', null);
  }

  const newId = uuid();
  const params = {
    TableName: tableTeamUser,
    Item: {
      'Id': { S: newId },
      'TeamId': { S: data.teamId },
      'UserId': { S: data.userId },
      'TeamName': { S: data.teamName },
      'TeamType': { S: data.teamType },
      'Name': { S: data.name },
      'Email': { S: data.email },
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

export const getTeamUsersByUserId = (event, context, callback) => {
  
  const userId = event.path.id;
  if (!userId) {
    callback('User ID required');
  }

  // get all teams user is in
  const paramsImages = {
    TableName: tableTeamUser,
    IndexName: 'UserId-index',
    ExpressionAttributeValues: { ":u": { S: userId }}, 
    KeyConditionExpression: "UserId = :u"
  };
  dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.QueryOutput) => {
    if (error) {
      callback(error, null);
    } else {

      let teamUsers: TeamUser[] = [];
      result.Items.forEach((teamUser) => {
        teamUsers.push(TeamService.getTeamUserEntity(teamUser))
      });

      TeamService.getUsersByTeams(teamUsers).then((teamUsersRes) => {
        callback(null, teamUsersRes);
      }).catch((error) => {
        callback(error, null);
      });

    }
  });

}

export const getTeamsByUserId = (event, context, callback) => {

  // get all teams that the user has access to


  callback(null, 'todo');
}