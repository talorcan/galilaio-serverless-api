export interface Payment {
  id: string;
  amount: number;
  description: string;
  type: string;
  typeId: string;
  chargeId: string;
  userId: string;
  createdDate: number;
}