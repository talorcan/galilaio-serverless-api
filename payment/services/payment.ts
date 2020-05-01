import { Payment } from '../entities/payment';

export default class PaymentService {

  static getPaymentEntity = (userDB: any): Payment => {
    return {
      id: PaymentService.getString(userDB.Id),
      amount: PaymentService.getNumber(userDB.Amount),
      description: PaymentService.getString(userDB.Description),
      type: PaymentService.getString(userDB.Type),
      typeId: PaymentService.getString(userDB.TypeId),
      chargeId: PaymentService.getString(userDB.ChargeId),
      customerId: PaymentService.getString(userDB.CustomerId),
      createdDate: PaymentService.getNumber(userDB.CreatedDate)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

}