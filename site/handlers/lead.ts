import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
// entities
import { Lead } from '../entities/lead';
// services
import LeadService from '../services/lead';
import UtilsService, { SQSNames, DBNames } from '../services/utils';
import QueueService from '../services/queue';
import CampaignContactService from '../services/campaign-contact';
import { stubTrue } from 'lodash';
import CampaignService from '../services/campaign';
import * as async from 'async';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getLeads = (event, context, callback) => {

  const query = event.query;
  const action = query.action ?? "followUp";
  const limit = query.limit ?? 100;

  console.log('query', query.limit)

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    IndexName: 'NextAction-UpdatedDate-index',
    ExpressionAttributeValues: { ":na": { S: action } },
    KeyConditionExpression: "NextAction = :na",
    ScanIndexForward: false,
    Limit: limit
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      NextAction: { S: query.keyNextAction },
      UpdatedDate: { N: query.keyUpdatedDate },
    }
  }

  console.log('params', params)

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let leads: Lead[] = [];
      result.Items.forEach((c) => {
        leads.push(LeadService.getLeadEntity(c))
      })

      callback(null, {
        results: leads,
        lastKey: (result.LastEvaluatedKey ? {
          keyId: result.LastEvaluatedKey.Id.S,
          keyNextAction: result.LastEvaluatedKey.NextAction.S,
          keyUpdatedDate: result.LastEvaluatedKey.UpdatedDate.N
        } : null)
      });
    }
  });

  /*
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead)
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let leads: Lead[] = [];
      result.Items.forEach((lead) => {
        leads.push(LeadService.getLeadEntity(lead))
      })
      callback(null, {
        results: leads,
        lastKey: (result.LastEvaluatedKey ? {
          keyId: result.LastEvaluatedKey.Id.S
        } : null)
      });
    }
  });
  */

}

export const getLeadById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Lead ID required');
  }

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, LeadService.getLeadEntity(result.Item));
    }
  });

}

export const getLeadCounts = (event, context, callback) => {
  /*
  const statusParams: AWS.DynamoDB.Types.QueryInput = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
    IndexName: 'CampaignId-Status-index',
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    KeyConditionExpression: "#Status = :s and CampaignId = :i",
    Select: "COUNT"
  };
  */

}

export const getLeadsByCampaignIds = (event, context, callback) => {

  const data = event.body;

  // get list of ids from body
  console.log('data', data.campaigns);

  const promises = [];

  async.map(data.campaigns, (id, cb) => {

    const params: any = {
      TableName: UtilsService.getDBName(DBNames.GalilaioLead),
      IndexName: 'CampaignId-UpdatedDate-index',
      ExpressionAttributeValues: { ":c": { S: id } },
      KeyConditionExpression: "CampaignId = :c",
      ScanIndexForward: false,
      Limit: 250
    };

    dynamoDB.query(params, (error, result) => {
      if (error) {
        cb(error, null);
      } else {
        let leads: Lead[] = [];
        result.Items.forEach((c) => {
          leads.push(LeadService.getLeadEntity(c))
        })
        cb(null, leads);
      }
    });

  }, (errorMap, results) => {

    if (errorMap) {
      callback(errorMap, null)
    } else {
      const flattened = [].concat.apply([], results);
      callback(null, { 
        leads: flattened.filter((f) => f.nextAction === 'followUp'),
        clicks: flattened.filter((f) => f.status === 'clickThrough'),
        replies: flattened.filter((f) => f.status === 'active'),
      })
    }

  });

}

export const getLeadsByCampaignId = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Lead ID required');
  }

  const query = event.query;
  const limit = query.limit ? query.limit : 100;

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    IndexName: 'CampaignId-UpdatedDate-index',
    ExpressionAttributeValues: { ":c": { S: id } },
    KeyConditionExpression: "CampaignId = :c",
    ScanIndexForward: false,
    Limit: limit ? limit : 250
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      CampaignId: { S: query.keyCampaignId },
      UpdatedDate: { N: query.keyUpdatedDate },
    }
  }

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let leads: Lead[] = [];
      result.Items.forEach((c) => {
        leads.push(LeadService.getLeadEntity(c))
      })

      callback(null, {
        results: leads,
        lastKey: (result.LastEvaluatedKey ? {
          keyId: result.LastEvaluatedKey.Id.S,
          keyUpdatedDate: result.LastEvaluatedKey.UpdatedDate.N,
          keyCampaignId: result.LastEvaluatedKey.CampaignId.S,
        } : null)
      });
    }
  });

}

export const createLead = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Lead data required', null);
  }

  if (!data.campaignId) {
    callback('Campaign Id required', null);
  }

  if (!data.campaignName) {
    callback('Campaign Name required', null);
  }

  if (!data.name) {
    callback('Name required', null);
  }

  if (!data.contactId) {
    callback('Contact ID required', null);
  }

  if (!data.phone) {
    callback('Phone required', null);
  }

  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Item: {
      'Id': { S: uuid() },
      'RefId': { S: data.refId ? data.refId : '' },
      'CampaignId': { S: data.campaignId },
      'CampaignName': { S: data.campaignName },
      'ContactId': { S: data.contactId },
      'Name': { S: data.name },
      'PhoneNumber': { S: data.phoneNumber },
      'Email': { S: (data.email ? data.email : 'null') },
      'ShortLink': { S: (data.shortLink ? data.shortLink : 'null') },
      'Disposition': { S: (data.disposition ? data.disposition : 'null') },
      'NewMessage': { BOOL: (data.NewMessage ? data.NewMessage : false) },
      'UpdatedDate': { N: new Date().getTime().toString() },
      'CreatedDate': { N: new Date().getTime().toString() }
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

export const createCampaignLead = (event, context, callback) => {
  
  const data = event.body;

  if (!data) {
    callback('Lead data required', null);
  }

  if (!data.campaignId) {
    callback('Campaign Id required', null);
  }

  if (!data.contactId) {
    callback('Contact Id required', null);
  }

  const leadBody = {
    contactId: data.contactId,
    campaignId: data.campaignId,
    status: data.status
  };
  QueueService.sendQueueMessage(`${UtilsService.getSqsName(SQSNames.GalilaioCampaignContact)}`, 'ContactLead', data.campaignId, leadBody, '').then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const updateLead = (event, context, callback) => {

  const id = event.path.id;
  const data = event.body;
  if (!id) {
    callback('Lead ID required');
  }
  if (!data) {
    callback('Lead data required');
  }

  const paramsUpdateInvoice = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Key: {
      "Id": { S: id }
    },
    UpdateExpression: "set Disposition = :d, NewMessage = :nm, UpdatedDate = :ud, NextAction = :na",
    ExpressionAttributeValues: {
      ":d": { S: (data.disposition ? data.disposition : 'null') },
      ":nm": { S: (data.newMessage ? data.newMessage : false) },
      ":na": { S: (data.nextAction ? data.nextAction : 'followedUp') }, // followUp, followedUp, dead
      ":ud": { N: new Date().getTime().toString() },
    },
    ReturnValues: "UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, id);
    }
  });

}

export const updateContactLead = (event, context, callback) => {

  const id = event.path.id;
  const contactId = event.path.contactId;
  const data = event.body;
  if (!id || !contactId) {
    callback('Lead ID and Contact ID required');
  }
  if (!data) {
    callback('Lead data required');
  }

  const paramsUpdate = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Key: {
      "Id": { S: id }
    },
    UpdateExpression: "set Disposition = :d, NewMessage = :nm, UpdatedDate = :ud, NextAction = :na",
    ExpressionAttributeValues: {
      ":d": { S: (data.disposition ? data.disposition : 'null') },
      ":nm": { BOOL: (data.newMessage ? data.newMessage : false) },
      ":na": { S: (data.nextAction ? data.nextAction : 'followedUp') }, // followUp, followedUp, dead
      ":ud": { N: new Date().getTime().toString() },
    },
    ReturnValues: "UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdate, (error, res) => {
    if (error) {
      callback(error, null);
    } else {

      const paramsUpdateContact = {
        TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
        Key: {
          "Id": { S: contactId }
        },
        UpdateExpression: "set Disposition = :d, NewMessage = :nm, UpdatedDate = :ud",
        ExpressionAttributeValues: {
          ":d": { S: (data.disposition ? data.disposition : 'null') },
          ":nm": { BOOL: (data.newMessage ? data.newMessage : false) },
          ":ud": { N: new Date().getTime().toString() },
        },
        ReturnValues: "UPDATED_NEW"
      }

      dynamoDB.updateItem(paramsUpdateContact, (error, res) => {
        if (error) {
          callback(error, null);
        } else {

          // update campaign totals for leads
          CampaignService.updateCampaignLeads(data.campaignId).then(() => {
            callback(null, { id, contactId });
          }).catch((error) => {
            callback(error, null);
          })
          
        }
      });

    }
  });

}

export const deleteLead = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Lead ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } },
    TableName: UtilsService.getDBName(DBNames.GalilaioLead)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}

export const fixLeads = (event, context, callback) => {
  
  const id = event.path.id;

  CampaignService.updateCampaignLeads(id).then(() => {
    callback(null, id);
  }).catch((error) => {
    callback(error, null);
  });

  /*

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    IndexName: 'CampaignId-UpdatedDate-index',
    ExpressionAttributeValues: { ":c": { S: id } },
    KeyConditionExpression: "CampaignId = :c",
    ScanIndexForward: false,
    Limit: 500
  };

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let leads: Lead[] = [];
      result.Items.forEach((c) => {
        leads.push(LeadService.getLeadEntity(c))
      })

      const totalLeads = leads.filter((l) => l.newMessage);

      console.log('campaign id', id);
      console.log('totalLeads', totalLeads.length);

      if (totalLeads.length) {
        
        const paramsUpdateCampaign = {
          TableName: UtilsService.getDBName(DBNames.GalilaioCampaign),
          Key: {
            "Id": { S: id }
          },
          UpdateExpression: "set TotalLeads = :tl, UpdatedDate = :ud",
          ExpressionAttributeValues: {
            ":tl": { N: totalLeads.length.toString() },
            ":ud": { N: new Date().getTime().toString() },
          },
          ReturnValues: "UPDATED_NEW"
        }
      
        dynamoDB.updateItem(paramsUpdateCampaign, (error, res) => {
          if (error) {
            callback(error, null);
          } else {
            callback(null, id);
          }
        });
      }
      
    }
  });
  
  // get all campaign leads
  
  // loops leads and post to queue

  // loop leads and get correct counter

  */



} 