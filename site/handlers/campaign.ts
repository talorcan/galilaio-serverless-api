import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entities
import { Campaign, CampaignOrderType } from '../entities/campaign';
// serives
import CampaignService from '../services/campaign';
import QueueService from '../services/queue';
import AuthService from '../../common/auth';
import UtilsService, { SQSNames, DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const updateAllCampaigns = (event, context, callback) => {

  const query = event.query;
  const status = query.status ? query.status : 'active';
  const newStatus = query.newStatus ? query.newStatus : 'archived';

  CampaignService.getCampaigns(status, 100).then((campaignRes: any) => {

    CampaignService.updateAllCampaigns(campaignRes.results, newStatus).then((results) => {
      callback(null, results);
    }).catch((error) => {
      callback(error, null);
    });

  }).catch((getError) => {
    callback(getError, null);
  });

}

export const getCampaigns = (event, context, callback) => {

  // check role
  if (AuthService.hasRole(event, ['user', 'admin', 'superadmin']) === null || !event.principalId) {
    callback('Unauthorized');
  }

  const query = event.query;
  const principalId = event.principalId;

  // filters
  const status = query.status ? query.status : '';
  const limit = query.limit ? query.limit : 100;
  const keyId = query.keyId ?? '';
  const keyStatus = query.keyStatus ?? '';
  const keyCreatedDate = query.keyCreatedDate ?? '';

  // get campaigns by userid
  if (AuthService.hasRole(event, ['admin', 'superadmin'])) {
    CampaignService.getCampaigns(status, limit, keyId, keyStatus, keyCreatedDate).then((results) => {
      callback(null, results);
    }).catch((error) => {
      callback(error, null);
    });
  } else {
    CampaignService.getCampaignsByUserId(principalId, status, keyId, principalId, limit).then((results) => {
      callback(null, results);
    }).catch((error) => {
      callback(error, null);
    });
  }

}
export const getCampaignsByUserId = (event, context, callback) => {

  const id = event.path.id;
  const query = event.query;
  const limit = query.limit ? query.limit : 100;

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
    IndexName: 'UserId-CreatedDate-index',
    ExpressionAttributeValues: { ":u": { S: id } },
    KeyConditionExpression: "UserId = :u",
    ScanIndexForward: false,
    Limit: limit ? limit : 250
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      UserId: { S: query.keyUserId },
      CreatedDate: { N: query.keyCreatedDate },
    }
  }

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let campaigns: Campaign[] = [];
      result.Items.forEach((c) => {
        campaigns.push(CampaignService.getCampaignEntity(c))
      })

      callback(null, {
        results: campaigns,
        lastKey: (result.LastEvaluatedKey ? {
          keyId: result.LastEvaluatedKey.Id.S,
          keyCreatedDate: result.LastEvaluatedKey.CreatedDate.N,
          keyUserId: result.LastEvaluatedKey.UserId.S,
        } : null)
      });
    }
  });

}

export const getCampaignById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Campaign ID required');
  }

  CampaignService.getCampaignById(id).then((campaign) => {
    callback(null, campaign);
  }).catch((error) => {
    callback(error, null);
  });

}

export const getCampaignStats = (event, context, callback) => {

  const id = event.path.id;

  if (!id) {
    callback('Campaign ID required');
  }

  const statusParams: AWS.DynamoDB.Types.QueryInput = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
    IndexName: 'CampaignId-Status-index',
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    KeyConditionExpression: "#Status = :s and CampaignId = :i",
    Select: "COUNT"
  };

  const promises = [
    new Promise((resolve, reject) => {
      // total
      const campaignTotalParams: AWS.DynamoDB.Types.QueryInput = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
        IndexName: 'CampaignId-index',
        ExpressionAttributeValues: { ":i": { S: id } },
        KeyConditionExpression: "CampaignId = :i",
        Select: "COUNT",
      };
      dynamoDB.query(campaignTotalParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ total: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalNew
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'new' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalNew: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalSent
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'sent' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalSent: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalActive
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'active' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalActive: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalDoNotCalls
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'doNotCall' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalDoNotCalls: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalOptOuts
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'optOut' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalOptOuts: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalClickThroughs
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'clickThrough' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalClickThroughs: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalNonResponsive
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'nonResponsive' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalNonResponsive: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalNonResponsive
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'error' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalErrors: result });
        }
      });

    }),
    new Promise((resolve, reject) => {
      // totalApplications
      statusParams['ExpressionAttributeValues'] = {
        ":s": { S: 'application' },
        ":i": { S: id }
      }
      dynamoDB.query(statusParams, (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({ totalApplications: result });
        }
      });

    })
  ];

  Promise.all(promises).then((res: any) => {

    callback(null, {
      total: res[0].total.Count,
      totalNew: res[1].totalNew.Count,
      totalSent: res[2].totalSent.Count,
      totalActive: res[3].totalActive.Count,
      totalDoNotCalls: res[4].totalDoNotCalls.Count,
      totalOptOuts: res[5].totalOptOuts.Count,
      totalClickThroughs: res[6].totalClickThroughs.Count,
      totalNonResponsive: res[7].totalNonResponsive.Count,
      totalErrors: res[8].totalErrors.Count,
      totalApplications: res[9].totalApplications.Count
    })

  })

}

export const createCampaign = (event, context, callback) => {

  const data = event.body;
  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
    Item: {
      'Id': { S: newId },
      'Name': { S: data.name },
      'Type': { S: data.type },
      'Client': { S: data.client },
      'Status': { S: data.status },
      'TemplateId': { S: data.templateId },
      'RedirectUrl': { S: data.redirectUrl },
      'ContactName': { S: data.contactName },
      'StartDate': { S: data.startDate },
      'EndDate': { S: data.endDate },
      'DaysOfWeek': { S: data.daysOfWeek },
      'MessagesPerDay': { N: data.messagesPerDay.toString() },
      'CreatedDate': { N: new Date().getTime().toString() },
      'TotalContacts': { N: data.totalContacts.toString() },
      'TotalSent': { N: "0" },
      'TotalDoNotCall': { N: "0" },
      'TotalClicks': { N: "0" },
      'TotalActive': { N: "0" },
      'TotalOptOuts': { N: "0" },
      'TotalNonResponsive': { N: "0" },
      'TotalApplications': { N: "0" },
      'PaymentId': { S: data.paymentId ? data.paymentId : 'null' },
      'OrderId': { S: data.orderId ? data.orderId : 'null' },
      'OrderType': { S: data.orderType ? data.orderType : CampaignOrderType.Basic },
      'UserId': { S: data.userId ? data.userId : 'null'},
      'ParentId': { S: data.parentId ? data.parentId : 'null'}
    }
  };
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: newId });
    }
  });

}

export const updateCampaign = (event, context, callback) => {

  const data = event.body;

  CampaignService.updateCampaign(data).then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const deleteCampaign = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message Campaign ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } },
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaign)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}

export const updateCampaignStat = (event, context, callback) => {

  const id = event.path.id;
  console.log('id', id);
  if (!id) {
    callback('Campaign ID required', null);
  }

  if (!event.body.type) {
    callback('Message name required', null);
  }

  if (!event.body.data) {
    callback('Message body required', null);
  }

  QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaign), event.body.type, event.path.id, event.body.data, '').then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const sendCampaignResponse = (event, context, callback) => {

  console.log('event.body', event.body);

  if (!event.body.campaignId) {
    callback('Campign ID required', null);
  }

  const campaignId = event.body.campaignId;
  const responseBody = {
    positiveResponse: true,
    contactId: event.body.contactId
  }

  const leadBody = {
    contactId: event.body.contactId,
    campaignId: campaignId,
    status: 'followUp'
  };
  console.log('sendCampaignResponse - send lead', leadBody);
  QueueService.sendQueueMessage(`${UtilsService.getSqsName(SQSNames.GalilaioCampaignContact)}`, 'ContactLead', campaignId, leadBody, '').then((res) => {
    
    CampaignService.sendResponses(campaignId, responseBody).then((res) => {
      console.log('CampaignResponse - res', res);
      callback(null, res);
    }).catch((error) => {
      console.log('CampaignResponse - error', error);
      callback(error, null);
    });

  }).catch((error) => {
    callback(error, null);
  });

}
