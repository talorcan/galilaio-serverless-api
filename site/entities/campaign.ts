export enum CampaignStatus {
  new,
  started,
  active,
  archived,
  deleted,
  unpaid,
  error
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
  client: string;
  status: string; // new, active, archived
  templateId: string;
  redirectUrl: string;
  contactName: string;
  startDate: string;
  endDate: string;
  daysOfWeek: string;
  messagesPerDay: number;
  createdDate: number;
  totalContacts: number;
  totalSent: number;
  totalDoNotCall: number;
  totalClicks: number;
  totalActive: number;
  totalOptOuts: number;
  totalNonResponsive: number;
  totalApplications: number;
  totalLeads: number;
  paymentId?: string;
  newMessage?: boolean;
}

export enum CampaignContactStatus {
  new,
  sent,
  active,
  clickThrough,
  optOut,
  nonResponsive,
  doNotCall,
  newMessage,
  error,
  application
}

// npx create-react-app np-web --template typescript

export interface CampaignContact {
  id: string; 
  campaignId: string;
  campaignName: string;
  fubId: number;
  refId: string;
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
  sentDate?: string;
  newMessage?: boolean;
  favoriteId?: string;
  shortLink?: string;
  disposition?: string;
  updatedDate: number;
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

export interface CampaignCollaborator{
  id: string; 
  campaignId: string;
  userId: string;
  name: string;
  notify: boolean;
  createdDate: number;
}

export interface CampaignCollaboratorPost{
  id: string;
  type: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  description: string;
  rate: number;
  client: string;
  createdDate: number;
}

export interface CampignContactFavorite {
  id: string;
  userId: string;
  campaignId: string;
  campaignName: string;
  contactId: string;
  contactFirstName: string;
  contactLastName: string;
  contactEmail: string;
  contactPhone: string;
  newMessage?: boolean;
  updatedDate: number;
  createdDate: number;
}

export interface CampignContactNote {
  id: string;
  userId: string;
  userName: string;
  campaignId: string;
  campaignName: string;
  contactId: string;
  contactFirstName: string;
  contactLastName: string;
  contactEmail: string;
  contactPhone: string;
  note: string;
  updatedDate: number;
  createdDate: number;
}

/*

if user
look for campaigns with userId

if team
look

Collaborator

- id
- campaignId
- userId
- typeId
- type (team, branch, individual)


- get userId from token

option 1:
- check permission type on campaign (individual, team, branch)
- get team
- get team indiviual


- save campaign
- 

- get campaigns
- lookup user and campaign in collaborator table




*/