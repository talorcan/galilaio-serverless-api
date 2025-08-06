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
    newTouch: boolean;
    newMessage: boolean;
    nextAction: string;
    nextActionType: string;
    status: string;
    touches: number; // any action on the frontend will bump this number
    parentId: string; // get all leads by the manager ids
    userId?: string; // the user id set on the campaign
    updatedDate: number;
    createdDate: number;
}

/*
NextAction
- followUp
- followedUp
- done
- none
NextActionType
- call 
- text
- textIceBreaker
*/

export enum LeadTypes {
    pmiRemoval = "pmiRemoval",
    welcomePackage = "welcomePackage",
    solarSunScore = "solarSunScore",
    dreamRate = "dreamRate",
    contact = "contact",
    incomplete = "incomplete",
    campaign = "campaign"
}