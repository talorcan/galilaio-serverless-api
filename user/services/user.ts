import { User, Company, UserSetting, Address, UserAddress } from '../entities/user';

export default class UserService {
  
  static getUserEntity = (userDB: any): User => {
    return {
      id: UserService.getString(userDB.UserId),
      userId: UserService.getString(userDB.UserId),  
      authId: UserService.getString(userDB.AuthId),  
      name: UserService.getString(userDB.Name), 
      email: UserService.getString(userDB.Email),
      phone: UserService.getString(userDB.Phone),  
      role: UserService.getString(userDB.Role),  
      externalId: UserService.getString(userDB.ExternalId),  
      image: UserService.getImage(userDB.Image),
      status: UserService.getString(userDB.Status),  
      canText: UserService.getBool(userDB.CanText),
      type: UserService.getString(userDB.Type),
      parentId: UserService.getString(userDB.ParentId),
      createdDate: UserService.getNumber(userDB.CreatedDate)
    }
  }

  static getUserEntityES = (userDB: any): User => {
    const newUser = userDB;
    newUser.userId = userDB.id;
    return newUser;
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

  static getUserSettingEntity = (userSettingDB: any): UserSetting => {
    return {
      userId: UserService.getString(userSettingDB.UserId),    
      rate: UserService.getNumber(userSettingDB.Rate),
      rateNotificationActive: UserService.getBool(userSettingDB.RateNotificationActive),
      updatedDate: UserService.getNumber(userSettingDB.UpdatedDate),
      createdDate: UserService.getNumber(userSettingDB.CreatedDate)
    }
  }

  static getAddressEntity = (addressDb: any): Address => {
    return {
      id: UserService.getString(addressDb.Id),
      propertyId: UserService.getString(addressDb.PropertyId),
      address: UserService.getString(addressDb.Address),
      stateCode: UserService.getString(addressDb.StateCode),
      xCoord: UserService.getString(addressDb.XCoord),
      yCoord: UserService.getString(addressDb.YCoord),
      beds: UserService.getNumber(addressDb.Beds),
      baths: UserService.getNumber(addressDb.Baths),
      sqft: UserService.getNumber(addressDb.Sqft),
      saleDate: UserService.getString(addressDb.SaleDate),
      salePrice: UserService.getNumber(addressDb.SalePrice),
      taxAmount: UserService.getNumber(addressDb.TaxAmount),
      taxValue: UserService.getNumber(addressDb.TaxValue),
      loanAmount: UserService.getNumber(addressDb.LoanAmount),
      loanType: UserService.getString(addressDb.LoanType),
      loanDate: UserService.getString(addressDb.LoanDate),
      estimate: UserService.getNumber(addressDb.Estimate),
      loanBalance: UserService.getNumber(addressDb.LoanBalance),
      rentEstimate: UserService.getString(addressDb.rentEstimate),
      createdDate: UserService.getNumber(addressDb.CreatedDate),
      updatedDate: UserService.getNumber(addressDb.UpdatedDate)
    }
  }

  static getUesAddressesEntity = (addressDb: any): UserAddress => {
    console.log()
    return {
      id: UserService.getString(addressDb.Id),
      userId: UserService.getString(addressDb.UserId),
      addressId: UserService.getString(addressDb.AddressId),
      loanAmount: UserService.getNumber(addressDb.LoanAmount),
      loanBalance: UserService.getNumber(addressDb.LoanBalance),
      loanType: UserService.getString(addressDb.LoanType),
      loanDate: UserService.getString(addressDb.LoanDate),
      removeMortgageInsurance: UserService.getBool(addressDb.RemoveMortgageInsurance),
      propertyIncrease: UserService.getNumber(addressDb.PropertyIncrease),
      propertyIncreaseActive: UserService.getBool(addressDb.PropertyIncreaseActive),
      propertyCash: UserService.getNumber(addressDb.PropertyCash),
      propertyCashActive: UserService.getBool(addressDb.PropertyCashActive),
      propertyEquity: UserService.getNumber(addressDb.PropertyEquity),
      propertyEquityActive: UserService.getBool(addressDb.PropertyEquityActive),
      createdDate: UserService.getNumber(addressDb.CreatedDate),
      updatedDate: UserService.getNumber(addressDb.UpdatedDate),
    }
  }


  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

  static getImage = (value): string => {
    return (value ? 'https://galilaio-data.s3-us-west-2.amazonaws.com/images/profile/' + value.S : '');
  }

  static getBool = (value): boolean => {
    return (value && value.BOOL !== "null" ? value.BOOL : false);
  }

}