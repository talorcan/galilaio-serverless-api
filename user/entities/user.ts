export interface User {
  id: string;
  authId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  externalId: string;
  image: string;
  createdDate: number;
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

export enum UserProps {
  id = 'id',
  firstName = 'firstName',
  lastName = 'lastName',
  email = 'email',
  address = 'address'
}

export interface UserMortgage {
  id: string;
  userId: string;
  reportTitle: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  originalLoanBalance: number;
  loanBalance: number;
  interestRate: number;
  mortgageInsurance: number;
  escrow: number;
  createdDate: number;
}

export interface UserRate {
  id: string;
  userId: string;
  rate: number;
  createdDate: number;
}