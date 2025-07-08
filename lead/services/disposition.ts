
import { DispositionHistory } from '../entities/disposition';
import UtilsService, { SQSNames, DBNames } from './utils';

export default class DispositionService {
    static getDispositionHistoryEntity = (db: any): DispositionHistory => {
      return {
        id: UtilsService.getString(db.Id),
        userEmail: UtilsService.getString(db.UserEmail),
        userId: UtilsService.getString(db.UserId),
        userName: UtilsService.getString(db.UserName),
        leadId: UtilsService.getString(db.LeadId),
        leadName: UtilsService.getString(db.LeadName),
        campaignId: UtilsService.getString(db.CampaignId),
        campaignName: UtilsService.getString(db.CampaignName),
        disposition: UtilsService.getString(db.Disposition),
        createdDate: UtilsService.getNumber(db.CreatedDate),
      }
    }
}