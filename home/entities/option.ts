import { Home } from '../entities/home';

export interface Option {
  homeCount: number;
  downPayment: number;
  maxPurchase: number;
  loanType: number;
  loanTypeLabel: string;
  loanAmount: number;
  taxes: number;
  mortgageInsurance: number;
  hazardInsurance: number;
  principalInterest: number;
  homes?: Home[];
  counties?: string[];
}