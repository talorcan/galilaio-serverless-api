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
    nextAction: string;
    nextActionType: string;
    status: string;
    userId: string;
    updatedDate: number;
    createdDate: number;
}

/*
NextAction
- followUp
- followedUp
- none
NextActionType
- 
- call 
- text
*/

export enum LeadTypes {
    pmiRemoval="pmiRemoval",
    welcomePackage="welcomePackage",
    solarSunScore="solarSunScore",
    dreamRate="dreamRate",
    contact="contact",
    incomplete="incomplete",
    campaign="campaign"
  }