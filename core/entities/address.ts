export interface Address {
    id: string;
    address: string;
    estimate: number;
    loanBalance: number;
    createdDate: number;
    updatedDate?: number;
}