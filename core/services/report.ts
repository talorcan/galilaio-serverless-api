import { Report } from '../entities/report';

export default class ReportService {
  
  static convertToEntity = (db: any): Report => {
    return {
      id: ReportService.getString(db.Id),
      type: ReportService.getString(db.Type),
      typeId: ReportService.getString(db.TypeId),
      body: ReportService.getJson(db.Body),
      updatedDate: ReportService.getNumber(db.UpdatedDate),
      createdDate: ReportService.getNumber(db.CreatedDate)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

  static getJson = (value): string => {
    return (value ? JSON.parse(value.S) : '');
  }

}