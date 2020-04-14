import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import * as parse from 'csv-parse';
// entities
import { CampaignContact } from '../entities/campaign';
// serives
import CampaignService from '../services/campaign';

const tableCampaignContact = 'GalilaioCampaignContact';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getCampaignContacts = (event, context, callback) => {

  const id = event.path.id;
  const query = event.query;
  if (!id) {
    callback('Campaign ID required');
  }

  const params: any = {
    TableName: tableCampaignContact,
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
        contacts.push(CampaignService.getCampaignContactEntity(c))
      })
      callback(null, { results: contacts, lastKey: ( result.LastEvaluatedKey ? { id : result.LastEvaluatedKey.Id.S, campaignId: result.LastEvaluatedKey.CampaignId.S } : null ) });
    }
  });

}

export const updateCampaignContacts = (event, context, callback) => {
  
  const id = event.path.id;
  const data = event.body;
  if (!id) {
    callback('Campaign ID required');
  }
  if (!data) {
    callback('Campaign data required');
  }

  const paramsUpdateInvoice = {
    TableName: tableCampaignContact,
    Key:{
      "Id": { S: id }
    },
    UpdateExpression: "set Status = :s",
    ExpressionAttributeValues:{
        ":s" : { S: data.status }
    },
    ReturnValues:"UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, id);
    }
  });

}

export const parseCampaignContacts = (event, context, callback) => {

  try {

    const maxPerChunk = 25;

    const cols = event.body.cols;
    const parts = event.body.file.file.split(',');
    const data = new Buffer(parts[1], 'base64').toString();
    
    parse(data, (err, output) => {

      if (!output) {
        callback('No data to parse', null);
      }

      let parsed = [];
      let chunks = [];

      // remove headers
      let headers = output.splice(0, 1);
      headers = headers[0];

      parsed = CampaignService.parseContactInport(cols, output);

      while (parsed.length > 0) {

        let cur25 = parsed.splice(0, maxPerChunk);
        chunks.push(cur25);
        
      }

      const res = {
        headers: headers, 
        chunks: chunks,
        total: chunks.length,
        rows: (output.length ? output.length + 1 : 0)
      };

      callback(null, res);

    });

  } catch (error) {
    callback(error, null)
  }

}

export const importCampaignContacts = (event, context, callback) => {

  console.log('event.body', event.body);

  // loop chucks and fire off sqs message
  if (!event.body.campaignId) {
    callback('Campaign ID required', null);
  }

  if (!event.body.chucks) {
    callback('Import data required', null);
  }

  CampaignService.sendContactMessages(event.body.campaignId, event.body.chucks).then((res) => {
    callback(null, true);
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