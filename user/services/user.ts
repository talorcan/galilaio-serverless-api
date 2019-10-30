import { User, UserMortgage, UserRate, Company } from '../entities/user';

export default class UserService {
  
  static getUserEntity = (userDB: any): User => {
    return {
      id: UserService.getString(userDB.UserId),  
      authId: UserService.getString(userDB.AuthId),  
      firstName: UserService.getString(userDB.FirstName), 
      lastName: UserService.getString(userDB.LastName.S),
      email: UserService.getString(userDB.Email),
      phone: UserService.getString(userDB.Phone),  
      role: UserService.getString(userDB.Role),  
      externalId: UserService.getString(userDB.ExternalId),  
      image: UserService.getImage(userDB.Image),  
      createdDate: UserService.getNumber(userDB.CreatedDate)
    }
  }

  static convertToUserMortgageEntity = (userMortgageDb: any): UserMortgage => {
    return {
      id: UserService.getString(userMortgageDb.Id),
      userId: UserService.getString(userMortgageDb.UserId),
      reportTitle: UserService.getString(userMortgageDb.ReportTitle),
      address: UserService.getString(userMortgageDb.Address), 
      city: UserService.getString(userMortgageDb.City), 
      state: UserService.getString(userMortgageDb.State), 
      zipCode: UserService.getString(userMortgageDb.ZipCode), 
      originalLoanBalance: UserService.getNumber(userMortgageDb.OriginalLoanBalance),
      loanBalance: UserService.getNumber(userMortgageDb.LoanBalance),
      interestRate: UserService.getNumber(userMortgageDb.InterestRate),
      mortgageInsurance: UserService.getNumber(userMortgageDb.MortgageInsurance),
      escrow: UserService.getNumber(userMortgageDb.Escrow),
      createdDate: UserService.getNumber(userMortgageDb.CreatedDate)
    }
  }

  static getUserRateEntity = (userRateDB: any): UserRate => {
    return {
      id: UserService.getString(userRateDB.Id),    
      userId: UserService.getString(userRateDB.UserId),
      rate: UserService.getNumber(userRateDB.Rate), 
      createdDate: UserService.getNumber(userRateDB.CreatedDate)
    }
  }

  static getCompanyEntity = (companyDB: any): Company => {
    return {
      id: UserService.getString(companyDB.Id),    
      name: UserService.getString(companyDB.Name),
      address: UserService.getString(companyDB.address), 
      city: UserService.getString(companyDB.city), 
      state: UserService.getString(companyDB.state), 
      zipCode: UserService.getString(companyDB.zipCode), 
      nmlsId: UserService.getNumber(companyDB.NMLSId), 
      createdDate: UserService.getNumber(companyDB.CreatedDate)
    }
  }


  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

  static getImage = (value): string => {
    return (value ? 'https://galilaio-data.s3-us-west-2.amazonaws.com/images/profile/' + value.S : '');
  }

}