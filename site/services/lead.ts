import * as async from 'async';
import * as AWS from 'aws-sdk';
import { uniqBy } from 'lodash';
// entities
import { Lead } from '../entities/lead';
// services 
import UtilsService, { SQSNames, DBNames } from './utils';

export default class LeadService {

  static getLeadEntity = (db: any): Lead => {
    return {
      id: UtilsService.getString(db.Id),
      type: UtilsService.getString(db.Type),
      name: UtilsService.getString(db.Name),
      email: UtilsService.getString(db.Email),
      phone: UtilsService.getString(db.Phone),
      message: UtilsService.getString(db.Message),
      addressId: UtilsService.getString(db.AddressId),
      address: UtilsService.getString(db.Address),
      estimatedValue: UtilsService.getNumber(db.EstimatedValue),
      loanBalance: UtilsService.getNumber(db.LoanBalance),
      dreamRate: UtilsService.getNumber(db.DreamRate),
      createdDate: UtilsService.getNumber(db.CreatedDate)
    }
  }

}