export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  address: string;
}

export enum UserProps {
  id = 'id',
  firstName = 'firstName',
  lastName = 'lastName',
  email = 'email',
  address = 'address'
}