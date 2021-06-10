export enum TeamType {
  team,
  branch,
  organization
}

export enum TeamUserRole {
  manager,
  loanofficer,
  member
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
  parentId: string;
  createdDate: number;
}

export interface TeamUser {
  id: string;
  teamId: string;
  userId: string;
  parentId: string;
  teamName: string;
  teamType: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  canText: boolean;
  meta: string;
  createdDate: number;
}

export interface TeamReportBody {
  replies: number;
  clicks: number;
  applications: number;
  optOuts: number;
}

export interface TeamReport {
  id: string;
  type: string;
  typeId: string;
  body: TeamReportBody;
  updatedDate: number;
  createdDate: number;
}

export interface Collaborator {
  id: string;
  name: string;
  type: string;
  notify?: boolean;
}

export enum CollaboratorType {
  individual,
  team,
  branch
}