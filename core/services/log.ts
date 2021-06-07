import { Log } from '../entities/log';

export default class LogService {
  
  static convertToEntity = (logDb: any): Log => {
    return {
      id: LogService.getString(logDb.Id),
      type: LogService.getString(logDb.Type),
      typeId: LogService.getString(logDb.TypeId),
      body: LogService.getJson(logDb.Body),
      createdDate: LogService.getNumber(logDb.CreatedDate)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

  static getJson = (value): string => {
    return (value ? JSON.parse(value.S) : '');
  }

}