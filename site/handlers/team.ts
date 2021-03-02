import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { Team, TeamUser } from '../entities/team';
// services
import TeamService from '../services/team';
import UtilsService, { SQSNames, DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getTeams = (event, context, callback) => {
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeam)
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
  
  const id = event.path.id;
  if (!id) {
    callback('Team ID required');
  }

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeam),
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

export const getChildrenTeamsById = (event, context, callback) => {

  const teamId = event.path.id;
  if (!teamId) {
    callback('Team ID required');
  }

  // get all teams user is in
  const paramsImages = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeam),
    IndexName: 'ParentId-index',
    ExpressionAttributeValues: { ":p": { S: teamId }}, 
    KeyConditionExpression: "ParentId = :p"
  };
  dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.QueryOutput) => {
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

export const createTeam = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Team data required', null);
  }

  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeam),
    Item: {
      'Id': { S: newId },
      'Name': { S: data.name },
      'Description': { S: (data.description ? data.description : 'null')},
      'Type': { S: data.type },
      'Address': { S: data.address },
      'City': { S: data.city },
      'State': { S: data.state },
      'ZipCode': { S: data.zipCode },
      'ExternalId': { S: (data.externalId ? data.externalId : 'null')},
      'ParentId': { S: (data.parentId ? data.parentId : 'null') },
      'CreatedDate': { N: new Date().getTime().toString() }
    }
  };
  console.log('params', params);
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: newId });
    }
  });

}

export const updateTeam = (event, context, callback) => {

  const teamId = event.path.id;
  const team = event.body;

  if (!teamId) {
    callback('Team ID required');
  }

  if (!team) {
    callback('Team data required', null);
  }

  const paramsUpdate = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeam),
    Key: {
      "Id": { S: teamId }
    },
    UpdateExpression: "set #Name = :n, Description = :d, #Type = :t, Address = :a, City = :c, #State = :s, ZipCode = :zc",
    ExpressionAttributeNames: {
      "#Name": "Name",
      "#Type": "Type",
      "#State": "State"
    },
    ExpressionAttributeValues: {
      ":n": { S: team.name },
      ":d": { S: team.description },
      ":t": { S: team.type },
      ":a": { S: team.address },
      ":c": { S: team.city },
      ":s": { S: team.state },
      ":zc": { S: team.zipCode }
    },
    ReturnValues: "UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdate, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, paramsUpdate);
    }
  });

}

export const deleteTeam = (event, context, callback) => {
  
  const id = event.path.id;
  if (!id) {
    callback('Message Team ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } }, 
    TableName: UtilsService.getDBName(DBNames.GalilaioTeam)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}

export const createTeamUser = (event, context, callback) => {
  
  const data = event.body;

  if (!data) {
    callback('Team User data required', null);
  }

  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
    Item: {
      'Id': { S: newId },
      'TeamId': { S: (data.teamId ? data.teamId : 'null')},
      'UserId': { S: (data.userId ? data.userId : 'null')},
      'ParentId': { S: (data.parentId ? data.parentId : 'null')},
      'TeamName': { S: (data.teamName ? data.teamName : 'null')},
      'TeamType': { S: (data.teamType ? data.teamType : 'null')},
      'Name': { S: data.name },
      'Email': { S: data.email },
      'Phone': { S: (data.phone ? data.phone : 'null')},
      'Role': { S: (data.role ? data.role : 'member')},
      'CanText': { BOOL: (data.canText ? data.canText : false)},
      'Meta': { S: (data.meta ? data.meta : 'null')},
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

export const updateTeamUser = (event, context, callback) => {
  
  const teamUser = event.body;

  if (!teamUser) {
    callback('Team User data required', null);
  }

  const paramsUpdate = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
    Key: {
      "Id": { S: teamUser.id }
    },
    UpdateExpression: "set #Name = :n, Email = :e, Phone = :p, CanText = :ct, Meta = :m",
    ExpressionAttributeNames: {
      "#Name": "Name"
    },
    ExpressionAttributeValues: {
      ":n": { S: teamUser.name },
      ":e": { S: teamUser.email },
      ":p": { S: teamUser.phone },
      ":ct": { BOOL: teamUser.canText },
      ":m": { S: teamUser.meta }
    },
    ReturnValues: "UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdate, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, paramsUpdate);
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
    TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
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
        teamUsers.push(TeamService.getTeamUserEntity(teamUser));
      });

      TeamService.getUsersByTeamUsers(teamUsers).then((teamUsersRes) => {
        callback(null, teamUsersRes);
      }).catch((error) => {
        callback(error, null);
      });

    }
  });

}

export const getTeamsByUserId = (event, context, callback) => {

  const userId = event.path.id;
  if (!userId) {
    callback('User ID required');
  }

  // get all teams user is in
  const paramsImages = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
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

      console.log('teamUsers', teamUsers);

      TeamService.getTeamsByTeamUsers(teamUsers).then((teamsRes) => {
        callback(null, teamsRes);
      }).catch((error) => {
        callback(error, null);
      });

    }
  });

}

export const getTeamUserById = (event, context, callback) => {
  
  const id = event.path.id;
  if (!id) {
    callback('Team User ID required');
  }

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
    Key: { 'Id': { S: id } }
  };
  
  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(error, TeamService.getTeamUserEntity(result.Item));
    }
  });

}

export const getTeamUserUsers = (event, context, callback) => {

  const userId = event.path.id;
  if (!userId) {
    callback('User ID required');
  }

  const paramsImages = {
    TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
    IndexName: 'ParentId-index',
    ExpressionAttributeValues: { ":p": { S: userId }}, 
    KeyConditionExpression: "ParentId = :p"
  };
  dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.QueryOutput) => {
    if (error) {
      callback(error, null);
    } else {

      let teamUsers: TeamUser[] = [];
      result.Items.forEach((teamUser) => {
        teamUsers.push(TeamService.getTeamUserEntity(teamUser))
      });

      callback(null, teamUsers);

    }

  });

}

export const getTeamUsersByTeamId = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Team ID required');
  }

  TeamService.getUsersByTeamId(id).then((teamUsersRes) => {
    callback(null, teamUsersRes);
  }).catch((error) => {
    callback(error, null);
  });

}

export const deleteTeamUser = (event, context, callback) => {
  
  const id = event.path.id;
  if (!id) {
    callback('Message Team User ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } }, 
    TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}