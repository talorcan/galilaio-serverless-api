export interface Lead {
    id: string;
    type: string;
    refId: string; // price hubble url
    campaignId: string; // index
    campaignName: string;
    contactId: string; // index
    name: string;
    phoneNumber: string;
    email: string;
    shortLink: string;
    disposition: string;
    newTouch: boolean;
    newMessage: boolean;
    nextAction: string; // index
    nextActionType: string;
    status: string;
    touches: number; // any action on the frontend will bump this number // index
    parentId: string; // get all leads by the manager ids // index
    userId?: string; // the user id set on the campaign
    updatedDate: number;
    createdDate: number;
}

/*
NextAction - index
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