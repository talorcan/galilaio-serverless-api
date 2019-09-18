import { Option } from './option';

export interface Home {
  id: string;
  importId: string;
  apxSqFtPrimaryRes: number;
  acres: number; 
  bedrooms: number; 
  fullBathrooms: number; 
  halfBathrooms: number; 
  city: string;
  county: string;
  lastModifiedDateTime: string;
  listingAgentFirstName: string;
  listingAgentLastName: string;
  listingAgentMLSID: string;
  listingAgentNumber: number;
  listingOfficeMLSID: string;
  listingOfficeName: string;
  listingOfficeNumber: number;
  listingPrice: number;
  listingRid: number;
  lotSquareFootage: number;
  mLNumber: number;
  pictureCount: number;
  propertyDescription: string;
  propertySubtype1: string;
  sellingAgentMLSID: string;
  sellingAgentNumber: number;
  sellingCoAgentMLSID: string;
  sellingCoAgentNumber: number;
  sellingCoOfficeMLSID: string;
  sellingCoOfficeName: string;
  sellingCoOfficeNumber: number;
  sellingOfficeMLSID: string
  sellingOfficeName: string;
  sellingOfficeNumber: number;
  sellingPrice: number;
  state: string;
  statusDateIDX: string;
  streetName: string;
  streetNumber: number;
  streetNumberModifier: string;
  streetSuffix: string;
  subdivision: string;
  unit: string;
  valueRangePrice: number;
  virtualTourURL: string;
  yearBuilt: number;
  yearBuiltException: string;
  zipCode: number;
  zipPlus4: number;
  statusIDX: string;
  images?: Image[];
  coverImage?: any;
  userHomeId?: string;
  option?: Option;
  payment?: number;
}

export interface Image {
  id: string;
  createdDate: number;
  key: string;
  listingId: number;
  url: string;
}