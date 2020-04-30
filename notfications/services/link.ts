import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// services
import UtilsService from './utils';
// entities
import { Link } from '../entities/link';

const tableLink = 'GalilaioLink';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class LinkService {
  
  static getLinkEntity = (db: any): Link => {
    return {
      id: UtilsService.getString(db.Id),
      domain: UtilsService.getString(db.Domain),
      redirect: UtilsService.getString(db.Redirect),
      title: UtilsService.getString(db.Title),
      typeId: UtilsService.getString(db.TypeId),
      type: UtilsService.getString(db.Type),
      shortLink: UtilsService.getString(db.ShortLink),
      contactId: UtilsService.getString(db.ContactId),
      createdDate: UtilsService.getNumber(db.CreatedDate)
    }
  }

  static createShortLink = (): string => {
    return Math.random().toString(36).substring(2, 7) + Math.random().toString(36).substring(2, 7);
  }

}