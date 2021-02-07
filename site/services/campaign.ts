import * as async from 'async';
import * as AWS from 'aws-sdk';
import axios from 'axios';
import { findIndex } from 'lodash';
import { v1 as uuid } from 'uuid';
// entities
import { Campaign, CampaignContact, PhoneScrubResponse, CampaignContactStatus, CampaignCollaborator, CampaignCollaboratorPost } from '../entities/campaign';
import { Collaborator, TeamUser } from '../entities/team';
import TeamService from './team';
// services
import UtilsService, { SQSNames, DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

const sqs = new AWS.SQS({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class CampaignService {
  static getCampaignEntity = (db: any): Campaign => {
    return {
      id: CampaignService.getString(db.Id),
      name: CampaignService.getString(db.Name),
      type: CampaignService.getString(db.Type),
      client: CampaignService.getString(db.Client),
      status: CampaignService.getString(db.Status),
      templateId: CampaignService.getString(db.TemplateId),
      redirectUrl: CampaignService.getString(db.RedirectUrl),
      contactName: CampaignService.getString(db.ContactName),
      startDate: CampaignService.getString(db.StartDate),
      endDate: CampaignService.getString(db.EndDate),
      daysOfWeek: CampaignService.getString(db.DaysOfWeek),
      messagesPerDay: CampaignService.getNumber(db.MessagesPerDay),
      createdDate: CampaignService.getNumber(db.CreatedDate),
      totalContacts: CampaignService.getNumber(db.TotalContacts),
      totalSent: CampaignService.getNumber(db.TotalSent),
      totalDoNotCall: CampaignService.getNumber(db.TotalDoNotCall),
      totalClicks: CampaignService.getNumber(db.TotalClicks),
      totalActive: CampaignService.getNumber(db.TotalActive),
      totalOptOuts: CampaignService.getNumber(db.TotalOptOuts),
      totalNonResponsive: CampaignService.getNumber(db.TotalNonResponsive),
      paymentId: CampaignService.getString(db.PaymentId)
    }
  }

  static getCampaignContactEntity = (db: any): CampaignContact => {
    return {
      id: CampaignService.getString(db.Id),
      campaignId: CampaignService.getString(db.CampaignId),
      campaignName: CampaignService.getString(db.campaignName),
      fubId: CampaignService.getNumber(db.FubId),
      refId: CampaignService.getString(db.RefId),
      firstName: CampaignService.getString(db.FirstName),
      middleName: CampaignService.getString(db.MiddleName),
      lastName: CampaignService.getString(db.LastName),
      phoneNumber: CampaignService.getString(db.PhoneNumber),
      email: CampaignService.getString(db.Email),
      address: CampaignService.getString(db.Address),
      city: CampaignService.getString(db.City),
      state: CampaignService.getString(db.State),
      zip: CampaignService.getString(db.Zip),
      agent: CampaignService.getString(db.Agent),
      lender: CampaignService.getString(db.Lender),
      loanAmount: CampaignService.getNumber(db.LoanAmount),
      loanType: CampaignService.getString(db.LoanType),
      homeValue: CampaignService.getNumber(db.HomeValue),
      status: CampaignService.getString(db.Status),
      createdDate: CampaignService.getNumber(db.CreatedDate)
    }
  }

  static getCampaignCollaboratorEntity = (db: any): CampaignCollaborator => {
    return {
      id: CampaignService.getString(db.Id),
      campaignId: CampaignService.getString(db.CampaignId),
      userId: CampaignService.getString(db.UserId),
      createdDate: CampaignService.getNumber(db.CreatedDate)
    }
  }

  static getCampaignById = (campaignId: string): Promise<Campaign> => {

    return new Promise((resolve, reject) => {

      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
        Key: { 'Id': { S: campaignId } }
      };

      dynamoDB.getItem(params, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.Item ? CampaignService.getCampaignEntity(result.Item) : null);
        }
      });

    });

  }

  static updateCampaignStat = async (campaignId: string, statName: string, value: number) => {

    try {

      console.log('stat', statName, value);

      // get campaign
      const campaign = await CampaignService.getCampaignById(campaignId);

      // update stat value
      campaign[statName] = campaign[statName] + value;

      return await CampaignService.updateCampaign(campaign);

    } catch (error) {
      return error;
    }

  }

  static updateAllCampaigns = (campaigns: Campaign[], newStatus: string) => {

    return new Promise((resolve, reject) => {

      async.map(campaigns, (campaign: Campaign, cb) => {

        const updateCampaign = campaign;
        updateCampaign.status = newStatus;
        CampaignService.updateCampaign(updateCampaign).then((res) => {
          cb(null, res);
        }).catch((error) => {
          cb(error, null);
        })

      }, (errorAsync, results: any) => {

        if (errorAsync) {
          reject(errorAsync);
        } else {
          resolve(results);
        }

      });

    });

  }

  static updateCampaign = (campaign: Campaign) => {

    return new Promise((resolve, reject) => {

      const paramsUpdate = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
        Key: {
          "Id": { S: campaign.id }
        },
        UpdateExpression: "set #Name = :n, #Type = :t, Client = :c, #Status = :s, TotalContacts = :tc, TotalSent = :ts, TotalDoNotCall = :tdnc, TotalClicks = :tcl, TotalActive = :ta, TotalOptOuts = :too, TotalNonResponsive = :tnr, PaymentId = :p",
        ExpressionAttributeNames: {
          "#Name": "Name",
          "#Type": "Type",
          "#Status": "Status"
        },
        ExpressionAttributeValues: {
          ":n": { S: campaign.name },
          ":t": { S: campaign.type },
          ":c": { S: campaign.client },
          ":s": { S: campaign.status },
          ":tc": { N: campaign.totalContacts.toString() },
          ":ts": { N: campaign.totalSent.toString() },
          ":tdnc": { N: campaign.totalDoNotCall.toString() },
          ":tcl": { N: campaign.totalClicks.toString() },
          ":ta": { N: campaign.totalActive ? campaign.totalActive.toString() : "0" },
          ":too": { N: campaign.totalOptOuts.toString() },
          ":tnr": { N: campaign.totalNonResponsive.toString() },
          ":p": { S: campaign.paymentId }
        },
        ReturnValues: "UPDATED_NEW"
      }

      dynamoDB.updateItem(paramsUpdate, (error, res) => {
        if (error) {
          reject(error);
        } else {
          resolve(res);
        }
      });

    });

  }

  static updateCampaignContactStatus = (campaignContactId: string, status: string) => {

    return new Promise((resolve, reject) => {

      const paramsUpdate = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
        Key: {
          "Id": { S: campaignContactId }
        },
        UpdateExpression: "set #Status = :s",
        ExpressionAttributeNames: {
          "#Status": "Status"
        },
        ExpressionAttributeValues: {
          ":s": { S: status }
        },
        ReturnValues: "UPDATED_NEW"
      }

      dynamoDB.updateItem(paramsUpdate, (error, res) => {
        if (error) {
          reject(error);
        } else {
          resolve(res);
        }
      });

    });

  }

  static getCampaignsByUserId = (userId: string, status: string) => {

    return new Promise((resolve, reject) => {

      // get all campaign ids
      const paramsImages = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
        IndexName: 'UserId-index',
        ExpressionAttributeValues: { ":u": { S: userId } },
        KeyConditionExpression: "UserId = :u"
      };
      dynamoDB.query(paramsImages, (error: any, result: any) => {
        if (error) {

          reject(error);

        } else {

          let collaborators: CampaignCollaborator[] = [];
          result.Items.forEach((c) => {
            collaborators.push(CampaignService.getCampaignCollaboratorEntity(c));
          });

          // get all campaigns
          async.map(collaborators, (collaborator, cb) => {

            CampaignService.getCampaignById(collaborator.campaignId).then((campaignRes) => {
              cb(null, campaignRes);
            }).catch((campaignError) => {
              cb(campaignError, null);
            });

          }, (error, results: Campaign[]) => {

            if (error) {
              reject(error);
            } else {

              let filtered = results.filter(f => f !== null);

              if (status) {
                filtered = filtered.filter(f => f.status === status);
                resolve({
                  results: filtered,
                  lastKey: null
                });
              } else {
                resolve({
                  results: filtered,
                  lastKey: null
                });
              }
            }

          });
        }

      });

    });

  }

  static getCampaigns = (status: string, limit?: number) => {

    return new Promise((resolve, reject) => {

      if (status) {

        const params: any = {
          TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
          IndexName: 'Status-index',
          ExpressionAttributeValues: { ":s": { S: status } },
          KeyConditionExpression: "#Status = :s",
          ExpressionAttributeNames: {
            "#Status": "Status"
          },
          Limit: limit ? limit : 50
        };
        dynamoDB.query(params, (error, result) => {
          if (error) {
            reject(error);
          } else {
            let campaigns: Campaign[] = [];
            result.Items.forEach((c) => {
              campaigns.push(CampaignService.getCampaignEntity(c))
            })
            resolve({
              results: campaigns,
              lastKey: (result.LastEvaluatedKey ? {
                keyId: result.LastEvaluatedKey.Id.S,
                keyStatus: result.LastEvaluatedKey.Status.S
              } : null)
            });
          }
        });

      } else {

        const params = {
          TableName: UtilsService.getDBName(DBNames.GalilaioCampaign)
        };
        dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
          if (error) {
            reject(error);
          } else {
            let campaigns: Campaign[] = [];
            result.Items.forEach((c) => {
              campaigns.push(CampaignService.getCampaignEntity(c))
            })
            resolve({
              results: campaigns,
              lastKey: (result.LastEvaluatedKey ? {
                keyId: result.LastEvaluatedKey.Id.S,
                keyStatus: result.LastEvaluatedKey.Status.S
              } : null)
            });
          }
        });

      }

    });

  }


  static parseContactImport = (cols: any, output: any, headers: string[]) => {

    try {
      const errors = [];
      const res = [];
      for (let i = 0; i < output.length; i++) {
        const row = output[i];

        const result: any = {};
        for (const col of cols) {
          if (col.supportedColumn === 'phoneNumber') {
            let numberFomatted = row[col.index].trim();

            if (!numberFomatted) {
              result.status = 'error';
              result.errors = !result.errors ? [] : result.errors;
              result.errors.push('Empty phone number');
            } else {
              if (numberFomatted.indexOf('+') === -1) {
                numberFomatted = '+' + numberFomatted;
              }
              if (numberFomatted.indexOf('+1') === -1) {
                numberFomatted = numberFomatted.replace('+', '+1');
              }
            }
            result[col.supportedColumn] = numberFomatted;
          } else if (col.supportedColumn === 'firstName') {
            let firstName = row[col.index].trim();

            if (!firstName) {
              result.status = 'error';
              result.errors = !result.errors ? [] : result.errors;
              result.errors.push('Empty first name');
            }
            result[col.supportedColumn] = firstName;
          } else if (col.supportedColumn === 'lastName') {
            let lastName = row[col.index].trim();

            if (!lastName) {
              result.status = 'error';
              result.errors = !result.errors ? [] : result.errors;
              result.errors.push('Empty last name');
            }
            result[col.supportedColumn] = lastName;
          } else if (col.index !== -1) {
            result[col.supportedColumn] = row[col.index].trim();
          }
        }

        if (result.status === 'error') {
          errors.push(result);
        } else {
          result.status = 'new';
          res.push(result);
        }

      }

      return {
        results: res,
        errors: errors
      }

    } catch (error) {
      return {
        results: [],
        errors: ['Unable to parse upload']
      }
    }
  }

  static getCollaboratorUsers = (campaignId, collaborators: CampaignCollaboratorPost[]): Promise<Collaborator[]> => {

    return new Promise((resolve, reject) => {

      async.map(collaborators, (collaborator: Collaborator, cb) => {

        if (collaborator.type === 'individual') {
          cb(null, [{
            id: collaborator.id,
            name: collaborator.name,
            type: collaborator.type
          }]);
        } else if (collaborator.type === 'team' || collaborator.type === 'branch') {
          // get all users on team
          TeamService.getUsersByTeamId(campaignId).then((res: TeamUser[]) => {

            const collaboratorsFromTeams: Collaborator[] = [];
            res.forEach((teamUser: TeamUser) => {
              collaboratorsFromTeams.push({
                id: teamUser.id,
                name: teamUser.name,
                type: 'individual'
              });
            })

            cb(null, collaboratorsFromTeams);
          }).catch((err) => {
            cb(err, []);
          });

        } else {
          cb(null, null);
        }

      }, (err, results) => {

        if (err) {
          reject(err);
        } else {

          // flatten arrays
          let allCollaborators = [];
          results.forEach((res) => {
            allCollaborators = allCollaborators.concat(res);
          })

          resolve(allCollaborators);
        }
      });

    });


  }

  static sendCollaboratorMessage = (campaignId: string, collaborators: Collaborator[]) => {

    return new Promise((resolve, reject) => {

      CampaignService.getCollaboratorUsers(campaignId, collaborators).then((collaboratorsExpanded: Collaborator[]) => {

        async.map(collaboratorsExpanded, (collaborator, cb) => {

          const data = {
            id: campaignId,
            data: collaborator
          };

          const params = {
            MessageBody: JSON.stringify(data),
            QueueUrl: `${process.env.M_SQS_URL}/${UtilsService.getSqsName(SQSNames.GalilaioCampaign)}`,
            DelaySeconds: 0,
            MessageAttributes: {
              msgStr: {
                DataType: 'String',
                StringValue: 'AddCollaborator'
              }
            }
          };

          sqs.sendMessage(params, function (err, res) {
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

      }).catch((error) => {
        reject(error);
      });

    });

  }

  static createCampaignCollaborator = (campaignId: string, collaborator: Collaborator) => {

    return new Promise((resolve, reject) => {

      const newId = uuid();
      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
        Item: {
          'Id': { S: newId },
          'CampaignId': { S: campaignId },
          'UserId': { S: collaborator.id },
          'CreatedDate': { N: new Date().getTime().toString() }
        }
      };
      dynamoDB.putItem(params, (error, res) => {
        if (error) {
          reject(error);
        } else {
          resolve({ id: newId });
        }
      });

    });

  }

  static sendContactMessages = (campaignId, campaignName, chunks) => {

    console.log('sendContactMessages: chunks - ', chunks.length);

    let counter = 0;  
    return new Promise((resolve, reject) => {

      async.map(chunks, (chunk, cb) => {

        const data = {
          campaignId,
          campaignName,
          data: chunk
        };

        const params = {
          MessageBody: JSON.stringify(data),
          QueueUrl: `${process.env.M_SQS_URL}/${UtilsService.getSqsName(SQSNames.GalilaioCampaignContact)}`,
          DelaySeconds: 0,
          MessageAttributes: {
            msgStr: {
              DataType: 'String',
              StringValue: 'ImportCampaignContacts'
            }
          }
        };

        console.log('sendContactMessages: message - ', params);

        sqs.sendMessage(params, (err, res) => {
          if (err) {
            cb(err, null);
          } else {
            counter++;
            console.log('sendContactMessages: chunk sent - ', counter);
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

  static scrubNumbers = (contacts): Promise<{ error: any, contacts: CampaignContact[], totalDoNotCall: number }> => {
    // https://www.dncscrub.com/app/main/rpc/scrub?loginId=$APIKEY&phoneList=$PHONENUMBER&version=$APIOUTPUTVERSION

    return new Promise((resolve, reject) => {

      const updatedContacts: CampaignContact[] = [];
      let phoneNumbers = '';
      // build list
      contacts.map((contact) => {
        const parsedNumber = contact.phoneNumber ? contact.phoneNumber.trim() : null;
        if (parsedNumber && parsedNumber.length >= 10) {
          phoneNumbers += `${parsedNumber},`;
        }
      });

      // check for valid phone numbers
      contacts.forEach((contact: CampaignContact) => {
        contact.status = CampaignContactStatus[CampaignContactStatus.new];
        if (contact.phoneNumber.length < 10) {
          contact.status = CampaignContactStatus[CampaignContactStatus.error]
        }
        updatedContacts.push(contact);
      });

      axios.post(`https://www.dncscrub.com/app/main/rpc/scrub?loginId=${process.env.DNC_KEY}&phoneList=${phoneNumbers}&version=5&output=json`).then((res) => {

        // check for do not call status
        let totalDoNotCall = 0;
        res.data.forEach((number: PhoneScrubResponse) => {
          const contactIndex = findIndex(updatedContacts, { phoneNumber: number.Phone });
          if (number.ResultCode === 'D') {
            totalDoNotCall++;
            updatedContacts[contactIndex].status = CampaignContactStatus[CampaignContactStatus.doNotCall];
          }
        });

        resolve({
          error: null,
          contacts: updatedContacts,
          totalDoNotCall
        });

      }).catch((error) => {
        resolve({
          error,
          contacts: updatedContacts,
          totalDoNotCall: 0
        });
      });

    });

  }

  static getNumber = (value): number => {
    return (value ? parseFloat(value.N) : 0);
  }

  static getString = (value): string => {
    return (value && value.S !== "null" ? value.S : '');
  }

  static isNumeric = (str: any): boolean => {
    return /^-?\d+$/.test(str);
  }

}

/*

X = Industry eXemption applied to an otherwise Do Not Call number – number can be called
C = Clean, number can be called O = ebr Override was applied to an otherwise Do Not Call number (including an explicit EBR overriding a number in Project DNC) – number can be called
E = Ebr – currently valid, not on a Do Not Call list – number can be called R = expiRed ebr - number used to be a valid EBR, not on a Do Not Call list – number can be called (this ResultCode will be available in the near future)
W = US Wireless number – number is not in any DNC database (or it is but has been overridden by an industry exemption) but it cannot be called from a predictive dialer. (Note: in version 1, WY, NJ, TX, LA and AZ wireless numbers are always reported as D as long as you choose to scrub against Wireless as these states don’t allow any wireless telemarketing calls regardless of Aggressive vs. Conservative settings in Scrub Options.)
G = Valid EBR and US Wireless Number or VoIP Number, not on any DNC database (version 2+) – still cannot be called from a predictive dialer as EBRs do not constitute an exemption to those rules.
H = US Wireless Number or VoIP Number that is also a Valid EBR overriding an otherwise DNC number (version 2+) – still cannot be called from a predictive dialer as EBRs do not constitute an exemption to those rules.
L = Wireless number in a US state that does not allow telemarketing to wireless numbers even if manually dialed (see W for more details); not on any DNC list; not an EBR. (version 2+)
F = Valid EBR and Wireless number in a US state that does not allow telemarketing to wireless numbers even if manually dialed (see W for more details); not on any DNC list. (version 2+)
V = Valid EBR overriding otherwise DNC number that is also a Wireless number in a US state that does not allow telemarketing to wireless numbers even if manually dialed (These states are WY, NJ, TX, LA, and AZ.) (version 2+)
I = Invalid (area code not active or reserved/special use phone number pattern (i.e. 555-5555))
 M = Malformed (number is not 10 digits, etc.) – this actually never shows up in scrub results from the DNC Compliance Network™ Enterprise Edition – instead an error response will be returned B = Blocked (number is in an area code not covered by the National Subscription on this project or is in a configured no-call area code or no exemption was available in a pre-recorded call campaign)
 P = Project DNC or DNF database match (No further checks are performed. The choice to scrub against DNC vs. DNF (Do Not Fax) needs to be made previously at the Campaign level.)
 D = Do not call database match; Reason field provides additional details.
Y = VoIP number not in any DNC databases (or it has been overridden by an industry exemption). Note: This result code will only be returned if version=3 and the project has

*/