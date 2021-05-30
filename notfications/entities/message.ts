

export enum MessageGroupStatus {
  new,
  active,
  clicked,
  stop,
  timeout
}

export interface MessageGroup {
  id: string;
  campaignId: string;
  contactId: string;
  toPhoneNumber: string;
  fromPhoneNumber: string;
  groupStatus: string; // new, clicked, stop, timeout
  count: number;
  createdDate: number;
}

export interface Message {
  id: string;
  groupId: string;
  messageId: string;
  fromPhoneNumber: string;
  toPhoneNumber: string;
  message: string;
  createdDate: number;
}

export interface MessageBody {
  groupId: string;
  messageId: string;
  fromPhoneNumber: string;
  toPhoneNumber: string;
  message: string;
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
  client: string; // homewise
  type: string; // response | campaign
  category: string; // restaurant 
  userId: string;
  campaignId: string;
  createdDate: number;
}