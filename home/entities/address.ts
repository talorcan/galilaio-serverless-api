export interface Address {
  id: string;
  propertyId: string;
  address: string;
  stateCode: string;
  xCoord: string;
  yCoord: string;
  beds: number;
  baths: number;
  sqft: number;
  saleDate: string;
  salePrice: number;
  taxAmount: number;
  taxValue: number;
  loanAmount: number;
  loanType: string;
  loanDate: string;
  estimate: number;
  loanBalance: number;
  createdDate: number;
  updatedDate?: number;
}

export interface UserAddress {
  id: string;
  userId: string;
  addressId: string;
  createdDate: number;
}

export interface AddressSetting {
  id: string;
  userId: string;
  addressId: string;
  removeMortgageInsurance: boolean;
  propertyIncraese: number;
  propertyCash: number;
  propertyEquity: number;
  createdDate: number;
  updatedDate?: number;
}