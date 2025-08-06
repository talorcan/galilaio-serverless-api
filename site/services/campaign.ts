import * as async from 'async';
import * as AWS from 'aws-sdk';
import axios from 'axios';
import { findIndex } from 'lodash';
import { v1 as uuid } from 'uuid';
// entities
import { Campaign, CampaignContact, PhoneScrubResponse, CampaignContactStatus, CampaignCollaborator, CampaignCollaboratorPost } from '../entities/campaign';
import { Collaborator, TeamUser } from '../entities/team';
import TeamService from './team';
import CampaignCollaboratorService from './campaign-collaborator';
import { Lead } from '../entities/lead';
// services
import UtilsService, { SQSNames, DBNames } from './utils';
import LeadsService from './lead';
import CampaignContactService from './campaign-contact';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

const sqs = new AWS.SQS({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export interface CampaignData {
  campaign: Campaign;
  campaignContact: CampaignContact;
  parentId: string;
}

export default class CampaignService {
  static getCampaignEntity = (db: any): Campaign => {
    return {
      id: UtilsService.getString(db.Id),
      name: UtilsService.getString(db.Name),
      type: UtilsService.getString(db.Type),
      client: UtilsService.getString(db.Client),
      status: UtilsService.getString(db.Status),
      templateId: UtilsService.getString(db.TemplateId),
      redirectUrl: UtilsService.getString(db.RedirectUrl),
      contactName: UtilsService.getString(db.ContactName),
      startDate: UtilsService.getString(db.StartDate),
      endDate: UtilsService.getString(db.EndDate),
      daysOfWeek: UtilsService.getString(db.DaysOfWeek),
      messagesPerDay: UtilsService.getNumber(db.MessagesPerDay),
      createdDate: UtilsService.getNumber(db.CreatedDate),
      totalContacts: UtilsService.getNumber(db.TotalContacts),
      totalSent: UtilsService.getNumber(db.TotalSent),
      totalDoNotCall: UtilsService.getNumber(db.TotalDoNotCall),
      totalClicks: UtilsService.getNumber(db.TotalClicks),
      totalActive: UtilsService.getNumber(db.TotalActive),
      totalOptOuts: UtilsService.getNumber(db.TotalOptOuts),
      totalNonResponsive: UtilsService.getNumber(db.TotalNonResponsive),
      totalApplications: UtilsService.getNumber(db.TotalApplications),
      totalLeads: UtilsService.getNumber(db.TotalLeads),
      paymentId: UtilsService.getString(db.PaymentId),
      newMessage: UtilsService.getBool(db.NewMessage),
      orderId: UtilsService.getString(db.OrderId),
      orderType: UtilsService.getString(db.OrderType),
      userId: UtilsService.getString(db.UserId),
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

      if (statName === 'totalLeads') {
        return await CampaignService.updateCampaignLeads(campaignId);
      } else {
        // get campaign
        const campaign = await CampaignService.getCampaignById(campaignId);

        // update stat value
        campaign[statName] = campaign[statName] + value;

        return await CampaignService.updateCampaign(campaign);
      }

    } catch (error) {
      return error;
    }

  }

  static updateCampaignLeads = (campaignId: string) => {

    return new Promise((resolve, reject) => {

      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioLead),
        IndexName: 'CampaignId-UpdatedDate-index',
        ExpressionAttributeValues: { ":c": { S: campaignId } },
        KeyConditionExpression: "CampaignId = :c",
        ScanIndexForward: false,
        Limit: 500
      };

      dynamoDB.query(params, (error, result) => {
        if (error) {
          reject(error);
        } else {

          let leads: Lead[] = [];
          result.Items.forEach((c) => {
            leads.push(LeadsService.getLeadEntity(c))
          })

          const followUpLeads = leads.filter((l) => l.nextAction === 'followUp');
          const activeLeads = leads.filter((l) => l.status === 'active');
          const clickLeads = leads.filter((l) => l.status === 'clickThrough');

          console.log('counts', {
            ":tcl": { N: clickLeads.length.toString() },
            ":ta": { N: activeLeads.length.toString() },
            ":tl": { N: leads.length.toString() },
            ":nm": { BOOL: followUpLeads.length > 0 ? true : false },
          })

          const paramsUpdateCampaign: any = {
            TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
            Key: {
              "Id": { S: campaignId }
            },
            UpdateExpression: "set TotalClicks = :tcl, TotalActive = :ta, TotalLeads = :tl, NewMessage = :nm",
            ExpressionAttributeValues: {
              ":tcl": { N: clickLeads.length.toString() },
              ":ta": { N: activeLeads.length.toString() },
              ":tl": { N: leads.length.toString() },
              ":nm": { BOOL: followUpLeads.length > 0 ? true : false },
            },
            ReturnValues: "UPDATED_NEW"
          }

          dynamoDB.updateItem(paramsUpdateCampaign, (error, res) => {
            if (error) {
              reject(error);
            } else {
              resolve(campaignId);
            }
          });

        }

      });

    });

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
        UpdateExpression: "set #Name = :n, #Type = :t, Client = :c, #Status = :s, TotalContacts = :tc, TotalSent = :ts, TotalDoNotCall = :tdnc, TotalClicks = :tcl, TotalActive = :ta, TotalOptOuts = :too, TotalNonResponsive = :tnr, TotalApplications = :tap, PaymentId = :p, NewMessage = :nm, OrderType = :ot",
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
          ":tap": { N: campaign.totalApplications ? campaign.totalApplications.toString() : "0" },
          ":p": { S: campaign.paymentId },
          ":nm": { BOOL: campaign.newMessage ? true : false },
          ":ot": { S: campaign.orderType },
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

  static getCampaignsByUserId = (userId: string, status: string, keyId?: string, keyUserId?: string, limit?: number) => {

    return new Promise((resolve, reject) => {

      // get all campaign ids
      const params: AWS.DynamoDB.Types.QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
        IndexName: 'UserId-index',
        ExpressionAttributeValues: { ":u": { S: userId } },
        KeyConditionExpression: "UserId = :u",
      };

      if (keyId && keyUserId) {
        params.ExclusiveStartKey = {
          Id: { S: keyId },
          UserId: { S: keyUserId }
        }
      }

      if (limit) {
        params.Limit = limit;
      }

      dynamoDB.query(params, (error: any, result: any) => {
        if (error) {

          reject(error);

        } else {

          let collaborators: CampaignCollaborator[] = [];
          result.Items.forEach((c) => {
            collaborators.push(CampaignCollaboratorService.getCampaignCollaboratorEntity(c));
          });

          // get all campaigns
          async.map(collaborators, (collaborator, cb) => {

            CampaignService.getCampaignById(collaborator.campaignId).then((campaignRes) => {
              cb(null, campaignRes);
            }).catch((campaignError) => {
              cb(campaignError, null);
            });

          }, (errorMap, results: Campaign[]) => {

            if (errorMap) {
              reject(errorMap);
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

  static getCampaignsByCollaborators = (collaborators: CampaignCollaborator[]) => {

    return new Promise((resolve, reject) => {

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
          resolve(results);
        }

      });

    });

  }

  static getCampaigns = (status: string, limit?: number, keyId?: string, keyStatus?: string, keyCreatedDate?: number) => {

    return new Promise((resolve, reject) => {

      if (status) {

        const params: any = {
          TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
          IndexName: 'Status-CreatedDate-index',
          ExpressionAttributeValues: { ":s": { S: status } },
          KeyConditionExpression: "#Status = :s",
          ExpressionAttributeNames: {
            "#Status": "Status"
          },
          ScanIndexForward: false,
          Limit: limit ? limit : 100
        };

        if (keyId && keyStatus && keyCreatedDate) {
          params.ExclusiveStartKey = {
            Id: { S: keyId },
            Status: { S: keyStatus },
            CreatedDate: { N: keyCreatedDate }
          }
        }

        // const params: any = {
        //   TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
        //   IndexName: 'Status-index',
        //   ExpressionAttributeValues: { ":s": { S: status } },
        //   KeyConditionExpression: "#Status = :s",
        //   ExpressionAttributeNames: {
        //     "#Status": "Status"
        //   },
        //   Limit: limit ? limit : 100
        // };
        dynamoDB.query(params, (error, result) => {
          if (error) {
            reject(error);
          } else {
            let campaigns: Campaign[] = [];
            result.Items.forEach((c) => {
              campaigns.push(CampaignService.getCampaignEntity(c))
            })
            console.log('result.LastEvaluatedKey', result.LastEvaluatedKey)
            resolve({
              results: campaigns,
              lastKey: (result.LastEvaluatedKey ? {
                keyId: result.LastEvaluatedKey.Id.S,
                keyStatus: result.LastEvaluatedKey.Status.S,
                keyCreatedDate: result.LastEvaluatedKey.CreatedDate.N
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

  static getCollaboratorUsers = (campaignId, collaborators: CampaignCollaboratorPost[]): Promise<Collaborator[]> => {

    return new Promise((resolve, reject) => {

      async.map(collaborators, (collaborator: Collaborator, cb) => {

        if (collaborator.type === 'individual') {
          cb(null, [{
            id: collaborator.id,
            name: collaborator.name,
            type: collaborator.type,
            notify: collaborator.notify || false
          }]);
        } else if (collaborator.type === 'team' || collaborator.type === 'branch') {
          // get all users on team
          TeamService.getUsersByTeamId(campaignId).then((res: TeamUser[]) => {

            const collaboratorsFromTeams: Collaborator[] = [];
            res.forEach((teamUser: TeamUser) => {
              collaboratorsFromTeams.push({
                id: teamUser.id,
                name: teamUser.name,
                type: 'individual',
                notify: false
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

  static sendContactAddressMessages = (chunks) => {

    console.log('sendContactAddressMessages: chunks - ', chunks.length);

    let counter = 0;
    return new Promise((resolve, reject) => {


      // flatten chunks
      const flattenContacts = [].concat.apply([], chunks);

      async.map(flattenContacts, (contact, cb) => {

        const data = {
          data: contact
        };

        const params = {
          MessageBody: JSON.stringify(data),
          QueueUrl: `${process.env.M_SQS_URL}/${UtilsService.getSqsName(SQSNames.GalilaioCampaignContact)}`,
          DelaySeconds: 0,
          MessageAttributes: {
            msgStr: {
              DataType: 'String',
              StringValue: 'ImportCampaignContactsAddresses'
            }
          }
        };

        console.log('sendContactAddressMessages: message - ', params);

        sqs.sendMessage(params, (err, res) => {
          if (err) {
            cb(err, null);
          } else {
            counter++;
            console.log('sendContactAddressMessages: chunk sent - ', counter);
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

  static sendResponseMessags = async (campaignId, messageBody) => {

    try {

      const notificationApiUrl = `${process.env.API_NOTIFICATION}/${process.env.STAGE}`;
      const campaignName: string = messageBody.campaignName;
      const contactId: string = messageBody.contactId;
      const contactName: string = messageBody.contactName;
      const userId: string = messageBody.userId;
      const userPhone: string = UtilsService.cleanPhoneNumber(messageBody.userPhone);

      // get from phone number
      const randomRes = await axios.get(`${notificationApiUrl}/number/response`);
      const fromNumber = randomRes.data.phoneNumber;

      // build message
      const message = await CampaignService.buildResponseMessage(campaignId, campaignName, contactId, contactName);
      console.log('sendResponseMessags - message', message);
      if (!message) {
        throw new Error("Error building message");
      }

      // send text message
      const messageDataBody = {
        toPhoneNumber: userPhone,
        fromPhoneNumber: fromNumber,
        message,
        user: {
          userId,
          phone: userPhone
        }
      };
      const messageSendRes = await axios.post(`${notificationApiUrl}/message/send`, messageDataBody);

      console.log('sendResponseMessags - messageSendRes', messageSendRes);

      return messageDataBody;

    } catch (error) {
      throw new Error(error);
    }

  }

  static buildResponseMessage = (campaignId, campaignName, contactId, contactName) => {

    return new Promise((resolve, reject) => {

      let message = `Galilaio Lead Alert! - ${contactName} has replied or clicked through your campaign. Click here to engage.`;

      if (message.length > 140) {
        message = message.substring(0, 140);
      }

      // create short link
      const notificationApiUrl = `${process.env.API_NOTIFICATION}/${process.env.STAGE}`;
      axios.post(`${notificationApiUrl}/shortlink`, {
        domain: 'dev.galilaio.com',
        redirect: `https://dev.galilaio.com/campaign/${campaignId}/contact/${contactId}`,
        title: campaignName,
        typeId: campaignId,
        type: 'redirect',
        contactId: contactId
      }).then((res) => {

        message += ' ' + res.data.shortLink;
        resolve(message);

      }).catch((error) => {
        console.log('buildMessage - error', error);
        reject(null);
      });

    });

  }

  static sendResponses = (campaignId, messageBody) => {

    return new Promise((resolve, reject) => {

      // only notify for positive responses
      if (!messageBody.positiveResponse) {
        return resolve([]);
      }

      // get all campaign ids
      const paramsCollaborators = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignCollaborator),
        IndexName: 'CampaignId-index',
        ExpressionAttributeValues: { ":u": { S: campaignId } },
        KeyConditionExpression: "CampaignId = :u"
      };

      dynamoDB.query(paramsCollaborators, (error: any, result: any) => {

        if (error) {
          return reject(error);
        } else {

          let collaborators: CampaignCollaborator[] = [];
          result.Items.forEach((c) => {
            collaborators.push(CampaignCollaboratorService.getCampaignCollaboratorEntity(c));
          });

          const collaboratorsNotify: CampaignCollaborator[] = collaborators.filter(c => c.notify === true);

          if (!collaboratorsNotify.length) {
            return resolve([]);
          }

          console.log('sendResponses - collaboratorsNotify', collaboratorsNotify)

          // get campaign
          CampaignService.getCampaignById(campaignId).then((campaign) => {

            if (campaign.status !== 'new' && campaign.status !== 'started' && campaign.status !== 'active') {
              return resolve([]);
            }

            console.log('sendResponses - campaign', campaign)

            // get campaign contact
            CampaignContactService.getCampaignContactById(messageBody.contactId).then((campaignContact) => {

              // get user phone number
              async.map(collaboratorsNotify, (collaborator, cb) => {

                // get user
                const params = {
                  TableName: DBNames.GalilaioUser,
                  Key: { 'UserId': { S: collaborator.userId } }
                };

                dynamoDB.getItem(params, (userError: any, userResult: any) => {

                  console.log('sendResponses - userResult', userResult);

                  if (userError || !userResult.Item) {
                    cb(null, {
                      userId: collaborator.userId,
                      message: 'User not found'
                    });
                  } else {

                    // send SQS message
                    const sqsData = {
                      id: campaign.id,
                      data: {
                        campaignId: campaign.id,
                        campaignName: campaign.name,
                        userId: userResult.Item.UserId.S,
                        userPhone: userResult.Item.Phone.S,
                        contactId: messageBody.contactId,
                        contactName: `${campaignContact.firstName} ${campaignContact.lastName}`,
                        messageText: messageBody.messageText
                      }
                    }

                    console.log('sendResponses - sqsData', sqsData);

                    const sqsParams = {
                      MessageBody: JSON.stringify(sqsData),
                      QueueUrl: `${process.env.M_SQS_URL}/${UtilsService.getSqsName(SQSNames.GalilaioCampaign)}`,
                      DelaySeconds: 0,
                      MessageAttributes: {
                        msgStr: {
                          DataType: 'String',
                          StringValue: 'CampaignResponseMessage'
                        }
                      }
                    };
                    sqs.sendMessage(sqsParams, (sqsError, resSqs) => {
                      if (sqsError) {
                        cb(sqsError, null);
                      } else {
                        cb(null, sqsData);
                      }
                    });

                  }
                });

              }, (mapError: any, mapResults: any) => {

                if (mapError) {
                  reject(mapError);
                } else {
                  resolve({
                    campaign,
                    users: mapResults
                  });
                }

              });

            }).catch((campaignContactError) => {
              // campaign contact error
              reject(campaignContactError);
            });

          }).catch((campaignError) => {
            // campaign error
            reject(campaignError);
          });

        }

      });

    });

  }

  static getCampaignData = (campaignId: string, contactId: string): Promise<CampaignData> => {

    return new Promise((resolve, reject) => {

      let parentId = '';

      const paramsCampaign = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
        Key: { 'Id': { S: campaignId } }
      };

      dynamoDB.getItem(paramsCampaign, (error, result) => {
        if (error) {
          reject(error);
        } else {

          const campaign = result.Item ? CampaignService.getCampaignEntity(result.Item) : null;

          console.log('campaign', campaign);

          const paramsContact = {
            TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
            Key: { 'Id': { S: contactId } }
          };

          dynamoDB.getItem(paramsContact, (error, result) => {
            if (error) {
              reject(error);
            } else {

              const campaignContact = result.Item ? CampaignContactService.getCampaignContactEntity(result.Item) : null;

              console.log('campaignContact', campaignContact);

              if (campaign && campaign.userId) {

                const paramsUser = {
                  TableName: UtilsService.getDBName(DBNames.GalilaioUser),
                  Key: { 'UserId': { S: campaign.userId } }
                };

                dynamoDB.getItem(paramsUser, (error, result) => {
                  if (error) {
                    reject(error);
                  } else {

                    parentId = result.Item ? UtilsService.getString(result.Item.ParentId) : null;

                    resolve({
                      campaign,
                      campaignContact,
                      parentId
                    });
                  }
                });

              } else {
                resolve({
                  campaign,
                  campaignContact,
                  parentId
                });
              }
            }
          });
        }

      });

    });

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