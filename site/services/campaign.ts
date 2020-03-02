// entities
import { Campaign } from '../entities/campaign';


export default class CompanyService {

  static getCampaignEntity = (db: any): Campaign => {
    return {
      id: CompanyService.getString(db.Id),    
      name: CompanyService.getString(db.Name),
      type: CompanyService.getString(db.Type), 
      collaborator: CompanyService.getString(db.Collaborator), 
      status: CompanyService.getString(db.Status),
      templateId: CompanyService.getString(db.TemplateId),
      startDate: CompanyService.getString(db.StartDate),
      endDate: CompanyService.getString(db.EndDate),
      sent: CompanyService.getNumber(db.Sent),
      total: CompanyService.getNumber(db.Total),
      createdDate: CompanyService.getNumber(db.CreatedDate)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

}