import * as async from 'async';
import * as AWS from 'aws-sdk';
import axios from 'axios';
import * as moment from 'moment';
import { v1 as uuid } from 'uuid';
import { find } from 'lodash';
// entities
import { CampaignCollaborator } from '../entities/campaign';
import { Collaborator, TeamUser } from '../entities/team';
// services
import UtilsService, { SQSNames, DBNames } from './utils';
import CampaignService from './campaign';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

const sqs = new AWS.SQS({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export default class CampaignCollaboratorService {

    static getCampaignCollaboratorEntity = (db: any): CampaignCollaborator => {
        return {
            id: UtilsService.getString(db.Id),
            campaignId: UtilsService.getString(db.CampaignId),
            userId: UtilsService.getString(db.UserId),
            name: UtilsService.getString(db.Name),
            notify: UtilsService.getBool(db.Notify),
            createdDate: UtilsService.getNumber(db.CreatedDate)
        }
    }

    static sendCollaboratorMessage = (campaignId: string, collaborators: Collaborator[]) => {

        return new Promise((resolve, reject) => {

            CampaignService.getCollaboratorUsers(campaignId, collaborators).then((collaboratorsExpanded: Collaborator[]) => {

                async.map(collaboratorsExpanded, (collaborator, cb) => {

                    const data = {
                        id: campaignId,
                        data: collaborator
                    };

                    const params = {
                        MessageBody: JSON.stringify(data),
                        QueueUrl: `${process.env.M_SQS_URL}/${UtilsService.getSqsName(SQSNames.GalilaioCampaign)}`,
                        DelaySeconds: 0,
                        MessageAttributes: {
                            msgStr: {
                                DataType: 'String',
                                StringValue: 'AddCollaborator'
                            }
                        }
                    };

                    console.log('sendCollaboratorMessage', params);

                    sqs.sendMessage(params, function (err, res) {
                        if (err) {
                            cb(err, null);
                        } else {
                            cb(null, res);
                        }
                    });

                }, (err, results) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(results);
                    }
                });

            }).catch((error) => {
                reject(error);
            });

        });

    }

    static createCampaignCollaborator = (campaignId: string, collaborator: Collaborator) => {

        console.log('campaignId', campaignId);
        console.log('collaborator', collaborator);

        return new Promise((resolve, reject) => {

            const newId = uuid();
            const params: any = {
                TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
                Item: {
                    'Id': { S: newId },
                    'CampaignId': { S: campaignId },
                    'UserId': { S: collaborator.id },
                    'Name': { S: (collaborator.name ? collaborator.name : 'null') },
                    'Notify': { BOOL: (collaborator.notify ? collaborator.notify : false) },
                    'CreatedDate': { N: new Date().getTime().toString() }
                }
            };
            dynamoDB.putItem(params, (error, res) => {
                if (error) {
                    reject(error);
                } else {
                    resolve({ id: newId });
                }
            });

        });

    }

    static getCollaboratorsByTeamUsers = (teamUsers: TeamUser[]) => {

        return new Promise((resolve, reject) => {

            async.map(teamUsers, (teamUser: TeamUser, cb) => {

                const pramas = {
                    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
                    IndexName: 'UserId-index',
                    ExpressionAttributeValues: { ":u": { S: teamUser.userId } },
                    KeyConditionExpression: "UserId = :u"
                };
                dynamoDB.query(pramas, (error: any, result: any) => {
                    if (error) {
                        cb(error, null);
                    } else {
                        let collaborators: CampaignCollaborator[] = [];
                        result.Items.forEach((c) => {
                            collaborators.push(CampaignCollaboratorService.getCampaignCollaboratorEntity(c));
                        });
                        cb(null, collaborators)
                    }
                });

            }, (err, results) => {

                let allCollaborators = [];
                let uniqueCollaborators = [];
                results.forEach((collaborators: CampaignCollaborator[]) => {
                    allCollaborators = allCollaborators.concat(collaborators);
                });
                allCollaborators.forEach((collaborator: CampaignCollaborator) => {
                    const search = find(uniqueCollaborators, { id: collaborator.id });
                    if (!search) {
                        uniqueCollaborators.push(collaborator);
                    }
                })
                
                if (err) {
                    reject(err);
                } else {
                    resolve(allCollaborators);
                }
            });

        });

    }

}