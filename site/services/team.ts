import * as async from 'async';
import * as AWS from 'aws-sdk';
import { uniqBy } from 'lodash';
// entities
import { Team, TeamUser, TeamReport, TeamReportBody } from '../entities/team';
// services 
import UtilsService, { DBNames } from '../services/utils';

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
      address: TeamService.getString(db.Address),
      city: TeamService.getString(db.City),
      state: TeamService.getString(db.State),
      zipCode: TeamService.getString(db.ZipCode),
      externalId: TeamService.getString(db.ExternalId),
      parentId: TeamService.getString(db.ParentId),
      createdDate: TeamService.getNumber(db.CreatedDate)
    }
  }

  static getTeamUserEntity = (db: any): TeamUser => {
    return {
      id: TeamService.getString(db.Id),
      teamId: TeamService.getString(db.TeamId),
      userId: TeamService.getString(db.UserId),
      parentId: TeamService.getString(db.ParentId),
      teamName: TeamService.getString(db.TeamName),
      teamType: TeamService.getString(db.TeamType),
      name: TeamService.getString(db.Name),
      email: TeamService.getString(db.Email),
      phone: TeamService.getString(db.Phone),
      role: TeamService.getString(db.Role),
      canText: TeamService.getBool(db.CanText),
      meta: TeamService.getString(db.Meta),
      createdDate: TeamService.getNumber(db.CreatedDate)
    }
  }

  static getTeamReportEntity = (db: any): TeamReport => {
    return {
      id: UtilsService.getString(db.Id),
      type: UtilsService.getString(db.Type),
      typeId: UtilsService.getString(db.TypeId),
      body: TeamService.getTeamReportBodyEntity(db.Body),
      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate)
    }

  }

  static getTeamReportBodyEntity = (bodyStr: string): TeamReportBody => {
    const body: any = UtilsService.getJson(bodyStr)
    return {
      replies: body.replies,
      clicks: body.clicks,
      applications: body.applications,
      optOuts: body.optOuts
    }

  }

  static getUsersByTeamId = (teamId: string): Promise<TeamUser[]> => {

    return new Promise((resolve, reject) => {

      const paramsImages = {
        TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
        IndexName: 'TeamId-index',
        ExpressionAttributeValues: { ":t": { S: teamId } },
        KeyConditionExpression: "TeamId = :t"
      };
      dynamoDB.query(paramsImages, (error: any, res: any) => {
        if (error) {
          reject(error);
        } else {
          const teamUsersRes = [];
          res.Items.forEach((dbTeamUser: any) => {
            teamUsersRes.push(TeamService.getTeamUserEntity(dbTeamUser));
          });
          resolve(teamUsersRes);
        }
      });

    });

  }

  static getUsersByTeamUsers = (teamUsers: TeamUser[]): Promise<TeamUser[]> => {

    return new Promise((resolve, reject) => {

      async.map(teamUsers, (team, cb) => {

        const paramsTeamUser = {
          TableName: UtilsService.getDBName(DBNames.GalilaioTeamUser),
          IndexName: 'TeamId-index',
          ExpressionAttributeValues: { ":t": { S: team.teamId } },
          KeyConditionExpression: "TeamId = :t"
        };
        dynamoDB.query(paramsTeamUser, (error: any, res: any) => {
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
            team.forEach((teamUser: any) => {
              teamUsersRes.push(TeamService.getTeamUserEntity(teamUser));
            });
          });

          resolve(uniqBy(teamUsersRes, 'userId'));

        }

      });

    });

  }

  static getTeamsByTeamUsers = (teamUsers: TeamUser[]): Promise<Team[]> => {

    return new Promise((resolve, reject) => {

      async.map(teamUsers, (team: TeamUser, cb) => {

        const params = {
          TableName: UtilsService.getDBName(DBNames.GalilaioTeam),
          Key: { 'Id': { S: team.teamId } }
        };
        dynamoDB.getItem(params, (error, result) => {
          if (error) {
            cb(error, null);
          } else {
            if (!result.Item) {
              cb(null, null);
            } else {
              cb(null, TeamService.getTeamEntity(result.Item));
            }
          }
        });

      }, (error, res: Team[]) => {

        if (error) {
          reject(error);
        } else {
          resolve(uniqBy(res, 'id'));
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

  static getBool = (value): boolean => {
    return (value && value.BOOL !== "null" ? value.BOOL : false);
  }

}