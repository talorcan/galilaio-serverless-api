import { Company } from '../entities/company';

export default class CompanyService {

  static getCompanyEntity = (companyDB: any): Company => {
    return {
      id: CompanyService.getString(companyDB.Id),    
      name: CompanyService.getString(companyDB.Name),
      address: CompanyService.getString(companyDB.address), 
      city: CompanyService.getString(companyDB.city), 
      state: CompanyService.getString(companyDB.state), 
      zipCode: CompanyService.getString(companyDB.zipCode), 
      nmlsId: CompanyService.getNumber(companyDB.NMLSId), 
      createdDate: CompanyService.getNumber(companyDB.CreatedDate)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

}