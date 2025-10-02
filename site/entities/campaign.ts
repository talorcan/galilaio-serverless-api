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

export enum CampaignOrderType {
  Basic = "basic",
  Premium = "premium",
  ReferralPlus = "referralPlus"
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
  newMessage: boolean;
  orderId?: string;
  orderType: string;
  userId?: string;
  parentId?: string;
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
  refId: string; // external id for lookups (e.g. microsite id)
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
  landingPageUrl?: string; // optional landingpage/microsite
  leadId?: string; // optional external lead id 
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

export enum CampaignOrderStatus {
  new="new",
  sent="sent",
  created="created",
  paid="paid",
  archived="archived"
}

export interface CampaignOrder {
  id: string;
  contactFirstName: string;
  contactLastName: string;
  contactEmail: string;
  contactPhone: string;
  campaignOrderType: string;
  campaignType: string;
  campaignAddress: string;
  campaignAddress2: string;
  campaignCity: string;
  campaignState: string;
  campaignZip: string;
  campaignSendDate: string;
  propertyUrl: string;  // redfin/zillow url
  landingPageUrl: string; // kaydoh/price hubble url
  landingPageImageFolder: string; // {property-hash}-{timestamp}
  shortLink: string;
  templateShortLink: string;
  templateId: string;
  status: string;
  tags: string;
  attributes: string;
  userId: string; // owner of campaigns
  parentId?: string; // account manager
  paidReceipt: string;
  paidDate: number;
  createdByUserId: string;
  automationStatus: string; // running || done || error
  automationDate: number; // finish date
  updatedDate: number;
  createdDate: number;
}
