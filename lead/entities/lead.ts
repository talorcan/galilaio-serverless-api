export interface Lead {
    id: string;
    client: string; // galilaio | pricehubble
    refId?: string; // optional external id / landing page id
    type?: string; // click | message | contactRequest | cashOfferRequested | temptMePriceDefined | otherValuationRequested
    value?: number; // house value | price change value 
    campaignId: string; // index
    campaignName: string;
    contactId: string; // index
    name: string;
    phoneNumber: string;
    email: string;
    landingPageUrl: string // kaydoh | price hubble url
    shortLink: string; // shortlink to the landingPageUrl
    disposition: string; // lead action
    newTouch: boolean; // updated by the cron
    newMessage: boolean; // updated when a new message is posted
    nextAction: string; // followUp | followedUp index
    nextActionType: string; // text | call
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