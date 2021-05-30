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
  notifcations: boolean;
  notifcationType: string;
  createdDate: number;
  updatedDate?: number;
}