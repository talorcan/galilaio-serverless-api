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
  rentEstimate: string;
  createdDate: number;
  updatedDate?: number;
}