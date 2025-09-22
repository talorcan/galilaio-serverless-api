import * as AWS from 'aws-sdk';
// entities
import { CampaignOrder } from '../entities/campaign';
// services
import UtilsService from './utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class CampaignOrderService {

  static getCampaignOrderEntity = (db: any): CampaignOrder => {
    return {
      id: UtilsService.getString(db.Id),
      contactFirstName: UtilsService.getString(db.ContactFirstName),
      contactLastName: UtilsService.getString(db.ContactLastName),
      contactEmail: UtilsService.getString(db.ContactEmail),
      contactPhone: UtilsService.getString(db.ContactPhone),
      campaignOrderType: UtilsService.getString(db.CampaignOrderType),
      campaignType: UtilsService.getString(db.CampaignType),
      campaignAddress: UtilsService.getString(db.CampaignAddress),
      campaignAddress2: UtilsService.getString(db.CampaignAddress2),
      campaignCity: UtilsService.getString(db.CampaignCity),
      campaignState: UtilsService.getString(db.CampaignState),
      campaignZip: UtilsService.getString(db.CampaignZip),
      campaignSendDate: UtilsService.getString(db.CampaignSendDate),
      
      propertyUrl: UtilsService.getString(db.PropertyUrl),
      landingPageUrl: UtilsService.getString(db.LandingPageUrl),
      landingPageImageFolder: UtilsService.getString(db.LandingPageImageFolder),
      shortLink: UtilsService.getString(db.ShortLink),
      templateShortLink: UtilsService.getString(db.TemplateShortLink),

      status: UtilsService.getString(db.Status),
      templateId: UtilsService.getString(db.TemplateId),
      tags: UtilsService.getJson(db.Tags),
      attributes: UtilsService.getJson(db.Attributes),
      userId: UtilsService.getString(db.UserId), // campaign owner
      parentId: UtilsService.getString(db.ParentId), // account manager
      paidReceipt: UtilsService.getString(db.PaidReceipt),
      paidDate: UtilsService.getNumber(db.PaidDate),
      createdByUserId: UtilsService.getString(db.CreatedByUserId),

      automationStatus: UtilsService.getString(db.AutomationStatus),
      automationDate: UtilsService.getNumber(db.AutomationDate), 

      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate),
    }
  }
}