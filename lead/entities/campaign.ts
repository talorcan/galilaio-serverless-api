export interface Campaign {
  id: string;
  name: string;
  type: string; // refinance.....
  orderType: string;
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
  userId?: string;
  parentId?: string;
}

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