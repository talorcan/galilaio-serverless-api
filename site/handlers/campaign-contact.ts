import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import * as parse from 'csv-parse';
import * as moment from 'moment';
// entities
import { CampaignContact, CampaignContactStatus } from '../entities/campaign';
// serives
import CampaignService from '../services/campaign';
import CampaignContactService from '../services/campaign-contact';
import QueueService from '../services/queue';
import UtilsService, { SQSNames, DBNames, LogTypes } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getCampaignContacts = (event, context, callback) => {

  const id = event.path.id;
  const query = event.query;
  let createdDate = moment().subtract(1, 'month').valueOf();
  if (!id) {
    callback('Campaign ID required');
  }

  console.log('query', query);

  if (query.status) {

    const params: any = {
      TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
      IndexName: 'CampaignId-Status-index',
      ExpressionAttributeNames: {
        "#Status": "Status"
      },
      ExpressionAttributeValues: { 
        ":s": { S: query.status },
        ":c": { S: id  }
      },
      KeyConditionExpression: "#Status = :s and CampaignId = :c",
    };

    if (query.limit) {
      params.Limit = query.limit;
    }

    if (query.id) {
      params.ExclusiveStartKey = {
        Id: { S: query.id },
        CampaignId: { S: query.campaignId },
        Status: { S: query.status }
      }
    }

    console.log('params', params);

    dynamoDB.query(params, (error, result) => {
      console.log('result', result);
      if (error) {
        callback(error, null);
      } else {
        let contacts: CampaignContact[] = [];
        result.Items.forEach((c) => {
          contacts.push(CampaignContactService.getCampaignContactEntity(c))
        })
        callback(null, { 
          results: contacts, 
          lastKey: (result.LastEvaluatedKey ? { 
            id: result.LastEvaluatedKey.Id.S,
            campaignId: result.LastEvaluatedKey.CampaignId.S,
            status: result.LastEvaluatedKey.Status.S,
          } : null) 
        });
      }
    });

  } else {

    const params: AWS.DynamoDB.Types.QueryInput = {
      TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
      IndexName: 'CampaignId-index',
      ExpressionAttributeValues: { ":i": { S: id } },
      KeyConditionExpression: "CampaignId = :i"
    };

    if (query.limit) {
      params.Limit = query.limit;
    }

    if (query.id && query.campaignId) {
      params.ExclusiveStartKey = {
        Id: { S: query.id },
        CampaignId: { S: query.campaignId }
      }
    }

    dynamoDB.query(params, (error, result) => {
      if (error) {
        callback(error, null);
      } else {
        let contacts: CampaignContact[] = [];
        result.Items.forEach((c) => {
          contacts.push(CampaignContactService.getCampaignContactEntity(c))
        })
        callback(null, { results: contacts, lastKey: (result.LastEvaluatedKey ? { id: result.LastEvaluatedKey.Id.S, campaignId: result.LastEvaluatedKey.CampaignId.S } : null) });
      }
    });

  }

}

export const queryCampaignContacts = (event, context, callback) => {
  
  const query = event.query;
  let createdDate = moment().subtract(1, 'month').valueOf();

  if (!query.status) {
    callback('Status required');
  }

  if (query.startDate) {
    createdDate = query.startDate;
  }

  const params: AWS.DynamoDB.Types.QueryInput = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
    IndexName: 'Status-CreatedDate-index',
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    ExpressionAttributeValues: { 
      ":s": { S: query.status },
      ":cd": { N: createdDate.toString() } 
    },
    KeyConditionExpression: "#Status = :s and CreatedDate >= :cd"
  };

  if (query.limit) {
    params.Limit = query.limit;
  }

  if (query.keyId && query.keyCreatedDate && query.keyStatus) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      CreatedDate: { N: query.keyCreatedDate },
      Status: { S: query.keyStatus }
    }
  }
  
  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let contacts: CampaignContact[] = [];
      result.Items.forEach((c) => {
        contacts.push(CampaignContactService.getCampaignContactEntity(c))
      })
      callback(null, { 
        results: contacts, 
        lastKey: (result.LastEvaluatedKey ? { 
          keyId: result.LastEvaluatedKey.Id.S, 
          keyStatus: result.LastEvaluatedKey.Status.S,
          keyCreatedDate: result.LastEvaluatedKey.CreatedDate.N 
        } : null) 
      });
    }
  });

}

export const getCampaignContactById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Team ID required');
  }

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, CampaignContactService.getCampaignContactEntity(result.Item));
    }
  });

}

export const updateCampaignContact = (event, context, callback) => {

  const id = event.path.id;
  const data = event.body;
  if (!id) {
    callback('Campaign Contact ID required');
  }
  if (!data) {
    callback('Campaign data required');
  }

  const paramsUpdateInvoice = {
    TableName: UtilsService.getDBName(DBNames.GalilaioCampaignContact),
    Key: {
      "Id": { S: id }
    },
    UpdateExpression: "set #Status = :s, FavoriteId = :fi, Disposition = :d, UpdatedDate = :ud",
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    ExpressionAttributeValues: {
      ":s": { S: data.status },
      ":fi": { S: (data.favoriteId ? data.favoriteId : 'null') },
      ":d": { S: (data.disposition ? data.disposition : 'null') },
      ":ud": { N: new Date().getTime().toString() },
    },
    ReturnValues: "UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      if (data.status !== CampaignContactStatus.optOut && data.campaignId) {
        // send off lead 
        const leadBody = {
          contactId: id,
          campaignId: data.campaignId,
          status: data.status
        };
        QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaignContact), 'ContactLead', id, leadBody, '').then((leadRes) => {
          callback(null, id);
        }).catch((error) => {
          callback(error, null);
        });
      } else {
        callback(null, id);
      }
    }
  });

}

export const parseCampaignContacts = (event, context, callback) => {

  try {

    const maxPerChunk = 25;

    const cols = event.body.cols;
    const parts = event.body.file.file.split(',');
    const data = new Buffer(parts[1], 'base64').toString();

    console.log('start parsing');

    parse(data, (err, output) => {

      if (!output) {
        callback('No data to parse', null);
      }

      let parsed = [];
      let chunks = [];

      // remove headers
      let headers = output.splice(0, 1);
      headers = headers[0];

      const parsedRes = CampaignContactService.parseContactImport(cols, output, headers);
      const total = parsedRes.results.length;

      parsed = parsedRes.results;

      while (parsed.length > 0) {

        let cur25 = parsed.splice(0, maxPerChunk);
        chunks.push(cur25);

      }

      const res = {
        headers: headers,
        chunks: chunks,
        total: chunks.length,
        rows: total,
        errors: parsedRes.errors
      };

      callback(null, res);

    });

  } catch (error) {
    console.log('parse error', error);
    callback(error, null)
  }

}

export const parseHeadersCampaignContacts = (event, context, callback) => {

  try {

    const parts = event.body.file.file.split(',');
    const data = new Buffer(parts[1], 'base64').toString();

    parse(data, (err, output) => {

      if (!output) {
        callback('No data to parse', null);
      }

      // remove headers
      let headers = output.splice(0, 1);
      headers = headers[0];

      if (!headers.length) {
        callback('No headers found', null);
      }

      callback(null, headers);

    });

  } catch (error) {
    console.log('parse error', error);
    callback(error, null)
  }

}

export const importCampaignContacts = (event, context, callback) => {

  // loop chucks and fire off sqs message
  if (!event.body.campaignId) {
    callback('Campaign ID required', null);
  }

  if (!event.body.chucks) {
    callback('Import data required', null);
  }

  const campaignName = event.body.campaignName || 'null';

  CampaignService.sendContactMessages(event.body.campaignId, campaignName, event.body.chucks).then((res) => {
    callback(null, true);
  }).catch((error) => {
    callback(error, null);
  });

}

export const importCampaignContactsAddresses = (event, context, callback) => {

  if (!event.body.chucks) {
    callback('Import data required', null);
  }
  
  CampaignService.sendContactAddressMessages(event.body.chucks).then((res) => {
    callback(null, true);
  }).catch((error) => {
    callback(error, null);
  });

}

export const sendCampaignContacts = (event, context, callback) => {
  
  if (!event.body.data.campaignId) {
    callback('Campign ID required', null);
  }

  if (!event.body.data.campaignContact) {
    callback('Campign Contact required', null);
  }

  QueueService.sendQueueMessage(UtilsService.getSqsName(SQSNames.GalilaioCampaignContact), event.body.type, event.body.data.campaignId, event.body.data, '').then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const scrubPhoneNumbers = (event, context, callback) => {

  const contacts = event.body;

  if (!contacts) {
    callback('Contacts required', null);
  }

  if (contacts.length > 50) {
    callback('Too many numbers to scrub (50 max)', null);
  }

  CampaignService.scrubNumbers(contacts).then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}