
export interface MessageGroup {
    id: string;
    phone: string;
    status: string;
    fubId: number;
    createdDate: number;
}

export interface Message {
    id: string;
    messageGroupId: string;
    messageSid: string;
    from: string;
    to: string;
    message: string;
    createdDate: number;
}

export interface MessageNote {
    id: string;
    messageGroupId: string;
    note: string;
    createdDate: number;
}