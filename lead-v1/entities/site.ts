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