import * as async from 'async';
import * as AWS from 'aws-sdk';
import { uniqBy } from 'lodash';
// entities
import { Lead } from '../entities/lead';
// services 
import UtilsService, { SQSNames, DBNames } from './utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class LeadService {
s
  static getLeadEntity = (db: any): Lead => {
    return {
      id: UtilsService.getString(db.Id),
      type: UtilsService.getString(db.Type),
      refId: UtilsService.getString(db.RefId),
      campaignId: UtilsService.getString(db.CampaignId),
      campaignName: UtilsService.getString(db.CampaignName),
      contactId: UtilsService.getString(db.ContactId),
      name: UtilsService.getString(db.Name),
      phoneNumber: UtilsService.getString(db.PhoneNumber),
      email: UtilsService.getString(db.Email),
      shortLink: UtilsService.getString(db.ShortLink),
      disposition: UtilsService.getString(db.Disposition),
      newTouch: UtilsService.getBool(db.NewTouch),
      newMessage: UtilsService.getBool(db.NewMessage),
      nextAction: UtilsService.getString(db.NextAction),
      nextActionType: UtilsService.getString(db.NextActionType),
      touches: UtilsService.getNumber(db.Touches),
      status: UtilsService.getString(db.Status),
      parentId: UtilsService.getString(db.ParentId),
      userId: UtilsService.getString(db.UserId),
      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate),
    }
  }

  static getCampaignLead = (campaignId: string, contactId: string): Promise<Lead | null> => {

    return new Promise((resolve, reject) => {

      const params: AWS.DynamoDB.Types.QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioLead),
        IndexName: 'CampaignId-ContactId-index',
        ExpressionAttributeValues: {
          ":c": { S: campaignId },
          ":ci": { S: contactId }
        },
        KeyConditionExpression: "CampaignId = :c and ContactId = :ci"
      };

      console.log('params', params);

      dynamoDB.query(params, (error, result) => {
        console.log('result', result)
        if (error) {
          reject(error);
        } else {
          if (result.Count !== 0) {
            resolve(LeadService.getLeadEntity(result.Items[0]))
          } else {
            resolve(null);
          }
        }
      });

    });

  }

}