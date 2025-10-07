// entities
import { Lead } from '../entities/lead';
import { CampaignContact } from '../entities/site';
// services 
import UtilsService from './utils';

export default class LeadService {
  static getLeadEntity = (db: any): Lead => {
    return {
      id: UtilsService.getString(db.Id),
      type: UtilsService.getString(db.Type),
      refId: UtilsService.getString(db.RefId),
      externalLeadId: UtilsService.getString(db.ExternalLeadId),
      name: UtilsService.getString(db.Name),
      phoneNumber: UtilsService.getString(db.PhoneNumber),
      email: UtilsService.getString(db.Email),
      landingPageUrl: UtilsService.getString(db.LandingPageUrl),
      status: UtilsService.getString(db.Status),
      touches: UtilsService.getNumber(db.Touches),
      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate),
    }
  }
  static getCampaignContactEntity = (db: any): CampaignContact => {
    return {
      id: UtilsService.getString(db.Id),
      campaignId: UtilsService.getString(db.CampaignId),
      campaignName: UtilsService.getString(db.CampaignName),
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
      landingPageUrl: UtilsService.getString(db.LandingPageUrl),
      leadId: UtilsService.getString(db.LeadId),
      updatedDate: UtilsService.getNumber(db.UpdatedDate),
      createdDate: UtilsService.getNumber(db.CreatedDate)
    }
  }
}