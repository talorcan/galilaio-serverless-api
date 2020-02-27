import { Log } from '../entities/log';

export default class LogService {
  
  static convertToEntity = (logDb: any): Log => {
    return {
      id: LogService.getString(logDb.Id),
      body: LogService.getString(logDb.Body),
      createdDate: LogService.getNumber(logDb.CreatedDate)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

}