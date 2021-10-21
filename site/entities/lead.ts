export interface Lead {
    id: string;
    type: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    addressId: string;
    address: string;
    estimatedValue: number;
    loanBalance: number;
    dreamRate: number;
    createdDate: number;
}

export enum LeadTypes {
    pmiRemoval="pmiRemoval",
    welcomePackage="welcomePackage",
    solarSunScore="solarSunScore",
    dreamRate="dreamRate",
    contact="contact",
    incomplete="incomplete"
}