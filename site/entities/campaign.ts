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
  sent: number;
  total: number;
  createdDate: number;
}

export enum CampaignContactStatus {
  new,
  active,
  clickThrough,
  optOut,
  nonResponsizve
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