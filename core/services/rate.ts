import { Rate } from '../entities/rate';

export default class RateService {
  
  static convertToEntity = (rateDb: any): Rate => {
    return {
      id: RateService.getString(rateDb.Id),
      amount: RateService.getNumber(rateDb.Amount),
      createdDate: RateService.getNumber(rateDb.CreatedDate),
      rate: RateService.getNumber(rateDb.Rate), 
      term: RateService.getNumber(rateDb.Term), 
      type: RateService.getString(rateDb.Type)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

}