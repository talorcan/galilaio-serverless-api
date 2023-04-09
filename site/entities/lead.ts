export interface Lead {
    id: string;
    type: string;
    refId: string;
    campaignId: string;
    campaignName: string;
    contactId: string;
    name: string;
    phoneNumber: string;
    email: string;
    shortLink: string;
    disposition: string;
    newMessage: boolean;
    updatedDate: number;
    createdDate: number;
}

export enum LeadTypes {
    pmiRemoval="pmiRemoval",
    welcomePackage="welcomePackage",
    solarSunScore="solarSunScore",
    dreamRate="dreamRate",
    contact="contact",
    incomplete="incomplete",
    campaign="campaign"
  }