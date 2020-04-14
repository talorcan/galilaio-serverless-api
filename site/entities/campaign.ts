export enum CampaignStatus {
  new,
  active,
  archived
}

export enum CampaignCollaboratorType {
  individual,
  team,
  branch 
}

export interface Campaign {
  id: string; 
  name: string; 
  type: string; // refinance.....
  collaboratorType: string; // individual, team, branch
  collaboratorId: string; // id to get individual, team, branch
  status: string; // new, active, archived
  templateId: string;
  startDate: string;
  endDate: string;
  daysOfWeek: string;
  messagesPerDay: number;
  createdDate: number;
  totalContacts: number;
  totalSent: number;
  totalDoNotCall: number;
  totalClicks: number;
  totalOptOuts: number;
  totalNonResponsive: number;
}

export enum CampaignContactStatus {
  new,
  active,
  clickThrough,
  optOut,
  nonResponsizve,
  doNotCall
}

export interface CampaignContact {
  id: string; 
  campaignId: string;
  fubId: number;
  firstName: string; 
  middleName: string; 
  lastName: string;
  phoneNumber: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  agent: string;
  lender: string;
  loanAmount: number;
  loanType: string;
  homeValue: number;
  status: string;
  createdDate: number;
}

export interface PhoneScrubResponse {
  Phone: string;
  ResultCode: string;
  Reserved: string;
  Reason: string;
  RegionAbbrev: string;
  Country: string;
  Locale: string;
  CarrierInfo: string;
  NewReassignedAreaCode: string;
  TZCode: string;
  CallingWindow: string;
  UTCOffset: string;
  DoNotCallToday: string;
  CallingTimeRestrictions: string;
  EBRType: string;
  IsWirelessOrVoIP: string;
  LineType: string;
}