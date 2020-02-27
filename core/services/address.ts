import { Address } from '../entities/address';

export default class AddressService {
  
  static convertToEntity = (addressDb: any): Address => {
    return {
      id: AddressService.getString(addressDb.Id),
      address: AddressService.getString(addressDb.Address),
      estimate: AddressService.getNumber(addressDb.Estimate),
      loanBalance: AddressService.getNumber(addressDb.LoanBalance),
      createdDate: AddressService.getNumber(addressDb.CreatedDate),
      updatedDate: AddressService.getNumber(addressDb.UpdatedDate)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

}