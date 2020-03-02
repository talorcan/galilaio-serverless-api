
export interface MessageGroup {
    id: string;
    phone: string;
    status: string;
    fubId: number;
    count: number;
    createdDate: number;
}

export interface Message {
    id: string;
    groupId: string;
    messageId: string;
    fromPhone: string;
    toPhone: string;
    message: string;
    createdDate: number;
}

export interface MessageNote {
    id: string;
    messageGroupId: string;
    note: string;
    createdDate: number;
}

export interface MessageTemplate {
    id: string;
    name: string;
    description: string;
    rate: number;
    createdDate: number;
}