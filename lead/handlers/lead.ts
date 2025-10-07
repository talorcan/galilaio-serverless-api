import { DynamoDB } from '@aws-sdk/client-dynamodb';
import { v1 as uuid } from 'uuid';
// entities
import { Lead } from '../entities/lead';
// services
import LeadService from '../services/lead';
import UtilsService, { SQSNames, DBNames } from '../services/utils';
import { map as AsyncMap } from 'async';
import CommonUtilsService from '../../common/utils';

const dynamoDB = new DynamoDB({ 
  credentials: { 
    accessKeyId: process.env.M_AWS_KEY, 
    secretAccessKey: process.env.M_AWS_SECRET 
  }, 
  region: "us-west-2" 
});

export const getLeads = (event, context, callback) => {

  const query = event.query;
  const action = query.action ?? "followUp";
  const limit = query.limit ?? 100;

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

  AsyncMap(data.campaigns, (id, cb) => {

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

export const getLeadsByContactId = (event, context, callback) => {

  const id = event.path.id;
  const query = event.query;
  const limit = query.limit ? query.limit : 100;

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    IndexName: 'ContactId-UpdatedDate-index',
    ExpressionAttributeValues: { ":c": { S: id } },
    KeyConditionExpression: "ContactId = :c",
    ScanIndexForward: false,
    Limit: limit ? limit : 250
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      ContactId: { S: query.keyContactId },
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
          keyContactId: result.LastEvaluatedKey.ContactId.S,
        } : null)
      });
    }
  });

}

export const getLeadsByParentId = (event, context, callback) => {

  const id = event.path.id;
  const query = event.query;
  const limit = query.limit ? query.limit : 250;

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    IndexName: 'ParentId-UpdatedDate-index',
    ExpressionAttributeValues: { ":p": { S: id } },
    KeyConditionExpression: "ParentId = :p",
    ScanIndexForward: false,
    Limit: limit
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      ParentId: { S: query.keyParentId },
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
          keyParentId: result.LastEvaluatedKey.ParentId.S,
        } : null)
      });
    }
  });

}

export const getLeadsByParentIdAndTouch = (event, context, callback) => {

  const parentId = event.path.id;
  const touch = event.path.touch;
  const query = event.query;
  const limit = query.limit ? query.limit : 250;

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    IndexName: 'ParentId-Touches-index',
    ExpressionAttributeValues: { 
      ":t": { N: touch },
      ":p": { S: parentId  }
    },
    KeyConditionExpression: "Touches = :t and ParentId = :p",
    Limit: limit
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      Touches: { N: query.keyTouches },
      ParentId: { N: query.keyParentId},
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
          keyParentId: result.LastEvaluatedKey.ParentId.N,
          keyTouches: result.LastEvaluatedKey.Touches.N,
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

  /*
  export interface Lead {
    id: string;
    client: string; // galilaio | pricehubble
    refId?: string; // optional external id
    type?: string; // click | message | contactRequest | cashOfferRequested | temptMePriceDefined | otherValuationRequested
    value?: number; // house value | price change value 
    campaignId: string; // index
    campaignName: string;
    contactId: string; // index
    name: string;
    phoneNumber: string;
    email: string;
    landingPageUrl: string // kaydoh | price hubble url
    shortLink: string; // link to the proofs page
    disposition: string; // lead action
    newTouch: boolean; // updated by the cron
    newMessage: boolean; // updated when a new message is posted
    nextAction: string; // followUp | followedUp index
    nextActionType: string; // text | call
    status: string;
    touches: number; // any action on the frontend will bump this number // index
    parentId: string; // get all leads by the manager ids // index
    userId?: string; // the user id set on the campaign
    updatedDate: number;
    createdDate: number;
  }
  */

  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Item: {
      'Id': { S: uuid() },
      'RefId': { S: data.refId || 'null' },
      'Client': { S: data.client || 'galilaio' },
      'Type': { S: data.type || 'null' },
      'Value': { N: data.value ?? '0' },
      'LandingPageUrl': { S: data.landingPageUrl || 'null' },
      'CampaignId': { S: data.campaignId },
      'CampaignName': { S: data.campaignName },
      'ContactId': { S: data.contactId },
      'Name': { S: data.name },
      'PhoneNumber': { S: data.phoneNumber },
      'Email': { S: data.email || 'null' },
      'ShortLink': { S: data.shortLink || 'null' },
      'Disposition': { S: data.disposition || 'null' },
      'NewMessage': { BOOL: data.newMessage ?? false },
      'NextAction': { S: data.nextAction || 'followUp' },
      'NextActionType': { S: data.disposition || 'text' },
      'Touches': { N: '0'},
      'Status': { S: 'active' },
      'ParentId': { S: data.parentId || CommonUtilsService.getLeadParentId() },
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

export const createLeadGenerate = (event, context, callback) => {
  // requires a auth token
  // used to generate leads from external websites
  // waiting on final payload
  /*
    {
      name (string),
      email (string),
      phone (string),
      type (string),
      customer ( object || string ),
      externalId (string),
    }
  */
  callback("comming soon", null);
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
  UtilsService.sendQueueMessage(`${UtilsService.getSqsName(SQSNames.GalilaioLead)}`, 'ContactLead', data.campaignId, leadBody, '').then((res) => {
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

  const paramsUpdateInvoice: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Key: {
      "Id": { S: id }
    },
    UpdateExpression: "set Disposition = :d, NewMessage = :nm, NewTouch = :nt, UpdatedDate = :ud, NextAction = :na, Touches = :t",
    ExpressionAttributeValues: {
      ":d": { S: (data.disposition ? data.disposition : 'null') },
      ":nm": { S: (data.newMessage ? data.newMessage : false) },
      ":nt": { S: (data.newTouch ? data.newTouch : false) },
      ":na": { S: (data.nextAction ? data.nextAction : 'followedUp') }, // followUp, followedUp, dead
      ":t": { N: (data.touches ? data.touches.toString() : '0') },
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

  const paramsUpdate: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioLead),
    Key: {
      "Id": { S: id }
    },
    UpdateExpression: "set Disposition = :d, NewMessage = :nm, UpdatedDate = :ud, NextAction = :na, Touches = :t",
    ExpressionAttributeValues: {
      ":d": { S: (data.disposition ? data.disposition : 'null') },
      ":nm": { BOOL: (data.newMessage ? data.newMessage : false) },
      ":na": { S: (data.nextAction ? data.nextAction : 'followedUp') }, // followUp, followedUp, dead
      ":t": { N: (data.touches ? data.touches.toString() : '0') },
      ":ud": { N: new Date().getTime().toString() },
    },
    ReturnValues: "UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdate, (error, res) => {
    if (error) {
      callback(error, null);
    } else {

      const paramsUpdateContact: any = {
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
          LeadService.updateCampaignLeads(data.campaignId).then(() => {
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
  LeadService.updateCampaignLeads(id).then(() => {
    callback(null, id);
  }).catch((error) => {
    callback(error, null);
  });
} 
