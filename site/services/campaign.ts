import * as async from 'async';
import * as AWS from 'aws-sdk';
// entities
import { Campaign, CampaignContact } from '../entities/campaign';



export default class CompanyService {

  static getCampaignEntity = (db: any): Campaign => {
    return {
      id: CompanyService.getString(db.Id),    
      name: CompanyService.getString(db.Name),
      type: CompanyService.getString(db.Type),
      collaboratorType: CompanyService.getString(db.CollaboratorType),
      collaboratorId: CompanyService.getString(db.CollaboratorId), 
      status: CompanyService.getString(db.Status),
      templateId: CompanyService.getString(db.TemplateId),
      startDate: CompanyService.getString(db.StartDate),
      endDate: CompanyService.getString(db.EndDate),
      sent: CompanyService.getNumber(db.Sent),
      total: CompanyService.getNumber(db.Total),
      createdDate: CompanyService.getNumber(db.CreatedDate)
    }
  }

  static getCampaignContactEntity = (db: any): CampaignContact => {
    return {
      id: CompanyService.getString(db.Id),    
      campaignId: CompanyService.getString(db.CampaignId),
      fubId: CompanyService.getNumber(db.FubId), 
      firstName: CompanyService.getString(db.FirstName),
      middleName: CompanyService.getString(db.MiddleName), 
      lastName: CompanyService.getString(db.LastName),
      phoneNumber: CompanyService.getString(db.PhoneNumber),
      email: CompanyService.getString(db.Email),
      address: CompanyService.getString(db.Address),
      city: CompanyService.getString(db.Address),
      state: CompanyService.getString(db.Address),
      zip: CompanyService.getString(db.Address),
      agent: CompanyService.getString(db.Agent),
      lender: CompanyService.getString(db.Lender),
      loanAmount: CompanyService.getNumber(db.LoanAmount),
      loanType: CompanyService.getString(db.LoanType),
      homeValue: CompanyService.getNumber(db.HomeValue),
      status: CompanyService.getString(db.Status),
      createdDate: CompanyService.getNumber(db.CreatedDate)
    }
  }

  static parseContactInport = (cols: any, output: any) => {
    const res = [];
    for (let i = 0; i<output.length; i++) {
      const row = output[i];

      const result = {};
      for (const col of cols) {
        result[col.name] = row[col.index].trim();
      }
      res.push(result)
    }
    return res;
  }

  static sendContactMessages = (campaignId, chunks) => {

    return new Promise((resolve, reject) => {

      const sqs = new AWS.SQS({
        accessKeyId: process.env.M_AWS_KEY,
        secretAccessKey: process.env.M_AWS_SECRET
      });

      async.map(chunks, (chunk, cb) => {

        const data = {
          campaignId,
          data: chunk
        };

        const params = {
          MessageBody: JSON.stringify(data),
          QueueUrl: process.env.M_SQS_URL,
          DelaySeconds: 0,
          MessageAttributes: {
            msgStr : {
              DataType: 'String',
              StringValue: 'ContactImport'
            }
          }
        };

        sqs.sendMessage(params, function(err, res) {
          if (err) {
            cb(err, null);
          } else {
            cb(null, res);
          }
        });

      }, (err, results) => {
        if (err) {
          reject(err);
        } else {
          resolve(results);
        }
      });
    
    });

  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

}