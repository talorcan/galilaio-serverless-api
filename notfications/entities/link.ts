export enum LinkType {
  campaign,
  marketing
}

export interface Link {
  id: string;
  domain: string;
  redirect: string;
  title: string;
  typeId: string;
  type: string;
  contactId: string;
  shortLink: string;
  createdDate: number;
}