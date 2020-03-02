import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
// entites
import { MessageTemplate } from '../entities/message';
// services
import MessageService from '../services/message';

const tableMessageTemplate = 'GalilaioMessageTemplate';
const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getMessageTemplates = (event, context, callback) => {

  const params = {
    TableName: tableMessageTemplate
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messageTemplates: MessageTemplate[] = [];
      result.Items.map((company) => {
        messageTemplates.push(MessageService.getMessageTemplateEntity(company))
      })
      callback(null, messageTemplates);
    }
  });

}

export const getMessageTemplateById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message Template ID Required');
  }

  const params = {
    TableName: tableMessageTemplate,
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, res.Item);
    }
  });

}

export const createMessageTemplate = (event, context, callback) => {

}

export const updateMessageTemplate = (event, context, callback) => {

}

export const deleteMessageTemplate = (event, context, callback) => {

}