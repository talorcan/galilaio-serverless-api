export enum TeamType {
  team,
  branch
}

export interface Team {
  id: string;
  name: string;
  description: string;
  type: string;
  createdDate: number;
}

export interface TeamUser {
  id: string;
  teamId: string;
  userId: string;
  teamName: string;
  name: string;
  email: string;
  createdDate: number;
}