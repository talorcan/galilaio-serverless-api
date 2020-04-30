import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// services
import MessageService from '../services/message';
// entities
import { MessageGroup } from '../entities/message';

const tableMessageGroup = 'GalilaioMessageGroup';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getMessageGroups = (event, context, callback) => {

  const params = {
    TableName: tableMessageGroup
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messageGroups: MessageGroup[] = [];
      result.Items.forEach((m) => {
        messageGroups.push(MessageService.getMessageGroupEntity(m))
      })
      callback(null, messageGroups);
    }
  });

}

export const getMessageGroupById = (event, context, callback) => {

  const groupId = event.path.id;
  if (!groupId) {
    callback('Group ID required', null);
  }

  MessageService.getMessageGroup(groupId).then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const getMessageGroupByContactId = (event, context, callback) => {

  const contactId = event.path.id;
  if (!contactId) {
    callback('Contact ID required', null);
  }

  MessageService.getMessageGroupByContactId(contactId).then((res) => {
    callback(null, res);
  }).catch((error) => {
    callback(error, null);
  });

}

export const createMessageGroup = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Group data required', null);
  }
  /*
  id: string;
  campaignId: string;
  contactId: string;
  toPhone: string;
  fromPhone: string;
  status: string;
  count: number;
  createdDate: number;
  */
 
  console.log('data', data);

  const id = uuid();
  const params = {
    TableName: tableMessageGroup,
    Item: {
      'Id': { S: id },
      'CampaignId': { S: data.campaignId },
      'ContactId': { S: data.contactId },
      'ToPhoneNumber': { S: data.toPhoneNumber },
      'FromPhoneNumber': { S: data.fromPhoneNumber },
      'GroupStatus': { S: data.status ? data.status : 'new' },
      'Count': { N: (data.count ? data.count.toString() : '0') },
      'CreatedDate': { N: new Date().getTime().toString() }
    }
  };
  console.log('params', params);
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: id });
    }
  });

}

export const updateMessageGroup = (event, context, callback) => {
  callback(null, 'not implemented');
}

export const deleteMessageGroup = (event, context, callback) => {
  callback(null, 'not implemented');
}

export const getMessageGroupNotes = (event, context, callback) => {
  callback(null, 'not implemented');
}

export const createMessageGroupNote = (event, context, callback) => {
  callback(null, 'not implemented');
}