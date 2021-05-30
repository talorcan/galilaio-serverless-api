import { User, Company, UserSetting } from '../entities/user';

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
      userId: UserService.getString(userSettingDB.Id),    
      rate: UserService.getNumber(userSettingDB.Rate),
      notifcations: UserService.getBool(userSettingDB.Notifications),
      notifcationType: UserService.getString(userSettingDB.NotificationType), 
      createdDate: UserService.getNumber(userSettingDB.CreatedDate)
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