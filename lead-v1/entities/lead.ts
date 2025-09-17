export interface Lead {
    id: string;
    type: string;
    refId: string; // price hubble url
    externalLeadId: string;
    name: string;
    phoneNumber: string;
    email: string;
    landingPageUrl: string // kaydoh | price hubble url
    status: string;
    touches: number; // any action on the frontend will bump this number // index
    updatedDate: number;
    createdDate: number;
}