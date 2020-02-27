import { Contact } from '../entities/contact';

export default class UserService {
  
  static getContactEntity = (contactDB: any): Contact => {
    return {
      id: UserService.getString(contactDB.Id),  
      firstName: UserService.getString(contactDB.FirstName),  
      lastName: UserService.getString(contactDB.LastName), 
      phone: UserService.getString(contactDB.Phone),
      address: UserService.getString(contactDB.Address),  
      city: UserService.getString(contactDB.City),  
      recentTouch: UserService.getString(contactDB.RecentTouch),  
      pKey: UserService.getNumber(contactDB.PKey),  
      tag: UserService.getString(contactDB.Tag),
      email: UserService.getString(contactDB.Email),
      interestRate: UserService.getNumber(contactDB.InterestRate),
      dateClosed: UserService.getString(contactDB.DateClosed),
      loanType: UserService.getString(contactDB.LoanType)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

}