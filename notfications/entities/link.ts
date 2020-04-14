/*
    {
        id: '',
        shortLink: '',
        title: '',
        typeId: campaignId,
        type: 'campaign',
        createdDate: 234234234
    }
    */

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
  createdDate: number;
}