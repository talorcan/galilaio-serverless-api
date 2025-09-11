import { DynamoDB } from '@aws-sdk/client-dynamodb';
import { v1 as uuid } from 'uuid';
// entities
import { Lead } from '../entities/lead';
// services 
import UtilsService from './utils';

interface LeadTouch {
  description: string;
  needsTouch: boolean;
  followupTime: number;
  type: 'text' | 'call'
}

const dynamoDB = new DynamoDB({
  credentials: {
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  },
  region: "us-west-2"
});

export default class LeadService {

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
      newTouch: UtilsService.getBool(db.NewMessage),
      newMessage: UtilsService.getBool(db.NewMessage),
      nextAction: UtilsService.getString(db.NextAction),
      nextActionType: UtilsService.getString(db.NextActionType),
      status: UtilsService.getString(db.Status),
      touches: UtilsService.getNumber(db.Touches),
      parentId: UtilsService.getString(db.ParentId),
      userId: UtilsService.getString(db.UserId),
      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate),
    }
  }
}