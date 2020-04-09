import * as async from 'async';
import * as AWS from 'aws-sdk';
// entities
import { Team, TeamUser } from '../entities/team';

/*
id: string;
  userId: string;
  name: string;
  email: string;
  createdDate: number;
*/

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class TeamService {

  static getTeamEntity = (db: any): Team => {
    return {
      id: TeamService.getString(db.Id),
      name: TeamService.getString(db.Name),
      description: TeamService.getString(db.Description),
      type: TeamService.getString(db.Type),
      createdDate: TeamService.getNumber(db.CreatedDate)
    }
  }

  static getTeamUserEntity = (db: any): TeamUser => {
    return {
      id: TeamService.getString(db.Id),
      teamId: TeamService.getString(db.TeamId),
      userId: TeamService.getString(db.UserId),
      teamName: TeamService.getString(db.TeamName),
      name: TeamService.getString(db.Name),
      email: TeamService.getString(db.Email),
      createdDate: TeamService.getNumber(db.CreatedDate)
    }
  }

  static getUsersByTeams = (teamUsers: TeamUser[]): Promise<TeamUser[]> => {

    return new Promise((resolve, reject) => {
      
      async.map(teamUsers, (team, cb) => {

        const paramsImages = {
          TableName: 'GalilaioTeamUser',
          IndexName: 'TeamId-index',
          ExpressionAttributeValues: { ":t": { S: team.teamId }}, 
          KeyConditionExpression: "TeamId = :t"
        };
        dynamoDB.query(paramsImages, (error: any, res: any) => {
          if (error) {
            cb(error, null);
          } else {
            cb(null, res.Items);
          }
        });

      }, (error, res) => {

        if (error) {
          reject(error);
        } else {

          const teamUsersRes = [];
          res.forEach((team: TeamUser[]) => {
            team.forEach((teamUser) => {
              teamUsersRes.push(TeamService.getTeamUserEntity(teamUser));
            });
          });

          resolve(teamUsersRes);

        }
        
      });

    });
    

  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

}