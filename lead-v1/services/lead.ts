// entities
import { Lead } from '../entities/lead';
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
}