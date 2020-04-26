export enum TeamType {
  team,
  branch,
  compnay
}

export interface Team {
  id: string;
  name: string;
  description: string;
  type: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  externalId: string;
  createdDate: number;
}

export interface TeamUser {
  id: string;
  teamId: string;
  userId: string;
  teamName: string;
  teamType: string;
  name: string;
  email: string;
  createdDate: number;
}