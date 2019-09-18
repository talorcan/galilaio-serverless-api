import { User } from '../entities/user';

export default class UserService {
  static getUserEntity = (userDB: any): User => {
    return {
      id: userDB.id.S,    
      firstName: userDB.firstName.S, 
      lastName: userDB.lastName.S,
      email: userDB.email.S,  
      address: userDB.address.S
    }
  }
}