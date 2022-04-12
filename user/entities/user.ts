export interface User {
    id: string;
    userId?: string;
    authId: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    externalId: string;
    image: string;
    status: string;
    canText: boolean;
    createdDate: number;
}

export enum UserStatus {
    active = 'active',
    deleted = 'deleted',
    reset = 'reset'
}

export enum UserProps {
    id = 'id',
    firstName = 'firstName',
    lastName = 'lastName',
    email = 'email',
    address = 'address'
}

export interface Company {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    nmlsId: number;
    createdDate: number;
}

export interface UserSetting {
    userId: string;
    rate: number;
    rateNotificationActive: boolean;
    createdDate: number;
    updatedDate?: number;
}

export interface UserNotification {
    id: string;
    userId: string;
    authorizeText: boolean;
    campaignStartText: boolean;
    campaignStartEmail: boolean;
    campaignEndText: boolean;
    campaignEndEmail: boolean;
    createdDate: number;
    updatedDate?: number;
}

export interface Address {
    id: string;
    propertyId: string;
    address: string;
    stateCode: string;
    xCoord: string;
    yCoord: string;
    beds: number;
    baths: number;
    sqft: number;
    saleDate: string;
    salePrice: number;
    taxAmount: number;
    taxValue: number;
    loanAmount: number;
    loanType: string;
    loanDate: string;
    estimate: number;
    loanBalance: number;
    rentEstimate: string;
    createdDate: number;
    updatedDate?: number;
}

export interface UserAddress {
    id: string;
    userId: string;
    addressId: string;
    address?: Address;
    loanAmount: number;
    loanBalance: number;
    loanType: string;
    loanDate: string;
    removeMortgageInsurance: boolean;
    propertyIncrease: number;
    propertyIncreaseActive: boolean;
    propertyCash: number;
    propertyCashActive: boolean;
    propertyEquity: number;
    propertyEquityActive: boolean;
    createdDate: number;
    updatedDate?: number;
}
