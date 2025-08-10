import UtilsService, { DBNames } from './utils';
import { DynamoDB } from '@aws-sdk/client-dynamodb';
import { Campaign, CampaignContact } from '../entities/campaign';

const dynamoDB = new DynamoDB({ 
  credentials: { 
    accessKeyId: process.env.M_AWS_KEY, 
    secretAccessKey: process.env.M_AWS_SECRET 
  }, 
  region: "us-west-2" 
});

export interface CampaignData {
  campaign: Campaign;
  campaignContact: CampaignContact;
  parentId: string;
}

export default class CampaignService {

  static getCampaignEntity = (db: any): Campaign => {
    return {
      id: UtilsService.getString(db.Id),
      name: UtilsService.getString(db.Name),
      type: UtilsService.getString(db.Type),
      orderType: UtilsService.getString(db.OrderType),
      client: UtilsService.getString(db.Client),
      status: UtilsService.getString(db.Status),
      templateId: UtilsService.getString(db.TemplateId),
      redirectUrl: UtilsService.getString(db.RedirectUrl),
      contactName: UtilsService.getString(db.ContactName),
      startDate: UtilsService.getString(db.StartDate),
      endDate: UtilsService.getString(db.EndDate),
      daysOfWeek: UtilsService.getString(db.DaysOfWeek),
      messagesPerDay: UtilsService.getNumber(db.MessagesPerDay),
      createdDate: UtilsService.getNumber(db.CreatedDate),
      totalContacts: UtilsService.getNumber(db.TotalContacts),
      totalSent: UtilsService.getNumber(db.TotalSent),
      totalDoNotCall: UtilsService.getNumber(db.TotalDoNotCall),
      totalClicks: UtilsService.getNumber(db.TotalClicks),
      totalActive: UtilsService.getNumber(db.TotalActive),
      totalOptOuts: UtilsService.getNumber(db.TotalOptOuts),
      totalNonResponsive: UtilsService.getNumber(db.TotalNonResponsive),
      totalApplications: UtilsService.getNumber(db.TotalApplications),
      totalLeads: UtilsService.getNumber(db.TotalLeads),
      paymentId: UtilsService.getString(db.PaymentId),
      newMessage: UtilsService.getBool(db.NewMessage),
      orderId: UtilsService.getString(db.OrderId),
      userId: UtilsService.getString(db.UserId),
    }
  }

  static getCampaignContactEntity = (db: any): CampaignContact => {
    return {
      id: UtilsService.getString(db.Id),
      campaignId: UtilsService.getString(db.CampaignId),
      campaignName: UtilsService.getString(db.campaignName),
      fubId: UtilsService.getNumber(db.FubId),
      refId: UtilsService.getString(db.RefId),
      firstName: UtilsService.getString(db.FirstName),
      middleName: UtilsService.getString(db.MiddleName),
      lastName: UtilsService.getString(db.LastName),
      phoneNumber: UtilsService.getString(db.PhoneNumber),
      email: UtilsService.getString(db.Email),
      address: UtilsService.getString(db.Address),
      city: UtilsService.getString(db.City),
      state: UtilsService.getString(db.State),
      zip: UtilsService.getString(db.Zip),
      agent: UtilsService.getString(db.Agent),
      lender: UtilsService.getString(db.Lender),
      loanAmount: UtilsService.getNumber(db.LoanAmount),
      loanType: UtilsService.getString(db.LoanType),
      homeValue: UtilsService.getNumber(db.HomeValue),
      status: UtilsService.getString(db.Status),
      sentDate: UtilsService.getString(db.SentDate),
      newMessage: UtilsService.getBool(db.NewMessage),
      favoriteId: UtilsService.getString(db.FavoriteId),
      shortLink: UtilsService.getString(db.ShortLink),
      disposition: UtilsService.getString(db.Disposition),
      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate)
    }
  }

  static getCampaignById = (campaignId: string): Promise<Campaign> => {

    return new Promise((resolve, reject) => {

      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
        Key: { 'Id': { S: campaignId } }
      };

      dynamoDB.getItem(params, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.Item ? CampaignService.getCampaignEntity(result.Item) : null);
        }
      });

    });

  }

  static getCampaignContactById = (contactId: string): Promise<CampaignContact> => {

    return new Promise((resolve, reject) => {

      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
        Key: { 'Id': { S: contactId } }
      };

      dynamoDB.getItem(params, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.Item ? CampaignService.getCampaignContactEntity(result.Item) : null);
        }
      });

    });

  }

  static getCampaignData = (campaignId: string, contactId: string): Promise<CampaignData> => {

    return new Promise((resolve, reject) => {

      let parentId = '';

      const paramsCampaign = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
        Key: { 'Id': { S: campaignId } }
      };

      dynamoDB.getItem(paramsCampaign, (error, result) => {
        if (error) {
          reject(error);
        } else {

          const campaign = result.Item ? CampaignService.getCampaignEntity(result.Item) : null;

          const paramsContact = {
            TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
            Key: { 'Id': { S: contactId } }
          };

          dynamoDB.getItem(paramsContact, (error, result) => {
            if (error) {
              reject(error);
            } else {

              const campaignContact = result.Item ? CampaignService.getCampaignContactEntity(result.Item) : null;

              if (campaign && campaign.userId) {

                const paramsUser = {
                  TableName: UtilsService.getDBName(DBNames.GalilaioUser),
                  Key: { 'UserId': { S: campaign.userId } }
                };

                dynamoDB.getItem(paramsUser, (error, result) => {
                  if (error) {
                    reject(error);
                  } else {

                    parentId = result.Item ? UtilsService.getString(result.Item.ParentId) : null;

                    resolve({
                      campaign,
                      campaignContact,
                      parentId
                    });
                  }
                });

              } else {
                resolve({
                  campaign,
                  campaignContact,
                  parentId
                });
              }
            }
          });
        }

      });

    });

  }

}