import { Address, AddressSetting } from '../entities/address';

export default class AddressService {
  
  static getAddressEntity = (addressDb: any): Address => {
    return {
      id: AddressService.getString(addressDb.Id),
      propertyId: AddressService.getString(addressDb.PropertyId),
      address: AddressService.getString(addressDb.Address),
      stateCode: AddressService.getString(addressDb.StateCode),
      xCoord: AddressService.getString(addressDb.XCoord),
      yCoord: AddressService.getString(addressDb.YCoord),
      beds: AddressService.getNumber(addressDb.Beds),
      baths: AddressService.getNumber(addressDb.Baths),
      sqft: AddressService.getNumber(addressDb.Sqft),
      saleDate: AddressService.getString(addressDb.SaleDate),
      salePrice: AddressService.getNumber(addressDb.SalePrice),
      taxAmount: AddressService.getNumber(addressDb.TaxAmount),
      taxValue: AddressService.getNumber(addressDb.TaxValue),
      loanAmount: AddressService.getNumber(addressDb.LoanAmount),
      loanType: AddressService.getString(addressDb.LoanType),
      loanDate: AddressService.getString(addressDb.LoanDate),
      estimate: AddressService.getNumber(addressDb.Estimate),
      loanBalance: AddressService.getNumber(addressDb.LoanBalance),
      rentEstimate: AddressService.getString(addressDb.rentEstimate),
      createdDate: AddressService.getNumber(addressDb.CreatedDate),
      updatedDate: AddressService.getNumber(addressDb.UpdatedDate)
    }
  }

  static getAddressSettingEntity = (addressDb: any): AddressSetting => {
    return {
      id: AddressService.getString(addressDb.Id),
      userId: AddressService.getString(addressDb.UserId),
      addressId: AddressService.getString(addressDb.AddressId),
      removeMortgageInsurance: AddressService.getBool(addressDb.RemoveMortgageInsurance),
      propertyIncraese: AddressService.getNumber(addressDb.PropertyIncraese),
      propertyCash: AddressService.getNumber(addressDb.PropertyCash),
      propertyEquity: AddressService.getNumber(addressDb.PropertyEquity),
      createdDate: AddressService.getNumber(addressDb.CreatedDate),
      updatedDate: AddressService.getNumber(addressDb.UpdatedDate),
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

  static getBool = (value): boolean => {
    return (value && value.BOOL !== "null" ? value.BOOL : false);
  }

}