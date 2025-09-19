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
      result.Items.forEach((template) => {
        messageTemplates.push(MessageService.getMessageTemplateEntity(template))
      })
      callback(null, messageTemplates);
    }
  });

}

export const getMessageTemplatesByUserId = (event, context, callback) => {

  const userId = event.path.id;
  if (!userId) {
    callback('User ID required');
  }

  const params = {
    TableName: tableMessageTemplate,
    IndexName: 'UserId-CreatedDate-index',
    ExpressionAttributeValues: { ":u": { S: userId } },
    KeyConditionExpression: "UserId = :u",
    ScanIndexForward: false
  };
  dynamoDB.query(params, (error: any, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messageTemplates: MessageTemplate[] = [];
      result.Items.forEach((template) => {
        messageTemplates.push(MessageService.getMessageTemplateEntity(template))
      })
      callback(null, messageTemplates);
    }
  });

}

export const getMessageTemplatesByCampaignId = (event, context, callback) => {

  const campaignId = event.path.id;
  if (!campaignId) {
    callback('Campaign ID required');
  }

  const params = {
    TableName: tableMessageTemplate,
    IndexName: 'CampaignId-index',
    ExpressionAttributeValues: { ":c": { S: campaignId } },
    KeyConditionExpression: "CampaignId = :c"
  };
  dynamoDB.query(params, (error: any, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messageTemplates: MessageTemplate[] = [];
      result.Items.forEach((template) => {
        messageTemplates.push(MessageService.getMessageTemplateEntity(template))
      })
      callback(null, messageTemplates);
    }
  });

}

export const getMessageTemplatesByOrderId = (event, context, callback) => {

  const orderId = event.path.id;
  if (!orderId) {
    callback('Order ID required');
  }

  const params = {
    TableName: tableMessageTemplate,
    IndexName: 'OrderId-index',
    ExpressionAttributeValues: { ":c": { S: orderId } },
    KeyConditionExpression: "OrderId = :c"
  };
  dynamoDB.query(params, (error: any, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messageTemplates: MessageTemplate[] = [];
      result.Items.forEach((template) => {
        messageTemplates.push(MessageService.getMessageTemplateEntity(template))
      })
      callback(null, messageTemplates);
    }
  });

}

export const getMessageTemplatesByCategory = (event, context, callback) => {

  const category = event.path.id;
  if (!category) {
    callback('Category Name required');
  }

  const params = {
    TableName: tableMessageTemplate,
    IndexName: 'Category-index',
    ExpressionAttributeValues: { ":c": { S: category } },
    KeyConditionExpression: "Category = :c"
  };
  dynamoDB.query(params, (error: any, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let messageTemplates: MessageTemplate[] = [];
      result.Items.forEach((template) => {
        messageTemplates.push(MessageService.getMessageTemplateEntity(template))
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
      callback(null, MessageService.getMessageTemplateEntity(res.Item));
    }
  });

}

export const createMessageTemplate = (event, context, callback) => {
  
  const data = event.body;

  if (!data) {
      callback('Template data required', null);
  }

  const id = uuid();
  const params = {
      TableName: tableMessageTemplate,
      Item: {
          'Id': { S: id },
          'Name': { S: data.name },
          'Description': { S: data.description },
          'Rate': { S: (data.rate ? data.rate : '0') },
          'Client': { S: (data.client ? data.client : 'null') },
          'Type': { S: (data.type ? data.type : 'null') },
          'Category': { S: (data.category ? data.category : 'null') },
          'UserId': { S: (data.userId ? data.userId : 'null') },
          'CampaignId': { S: (data.campaignId ? data.campaignId : 'null') },
          'OrderId': { S: (data.orderId ? data.orderId : 'null') },
          'CreatedDate': { N: new Date().getTime().toString() }
      }
  };
  dynamoDB.putItem(params, (error, res) => {
      if (error) {
          callback(error, null);
      } else {
          callback(null, { id: id });
      }
  });

}

export const updateMessageTemplate = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Message Template ID Required');
  }

  const data = event.body;
  if (!data) {
    callback('Message Data Required');
  }

  const paramsUpdate = {
    TableName: tableMessageTemplate,
    Key:{
      "Id": { S: id }
    },
    UpdateExpression: "set #Name = :n, Description = :d, Rate = :r, Client = :c, #Type = :t, Category = :cc, UserId = :ui, CampaignId = :ci",
    ExpressionAttributeNames: {
      "#Name": "Name",
      "#Type": "Type"
    },
    ExpressionAttributeValues: {
        ":n" : { S: data.name },
        ":d" : { S: data.description },
        ":r" : { N: (data.rate ? data.rate : "0") },
        ":c" : { S: data.client },
        ":t" : { S: (data.type ? data.type : "null") },
        ":cc" : { S: (data.category ? data.category : "null") },
        ":ui" : { S: (data.userId ? data.userId : "null") },
        ":ci" : { S: (data.campaignId ? data.campaignId : "null") },
    },
    ReturnValues:"UPDATED_NEW"
  };
  dynamoDB.updateItem(paramsUpdate, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, id);
    }
  });

}

export const deleteMessageTemplate = (event, context, callback) => {
  
  const id = event.path.id;
  if (!id) {
    callback('Message Template ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } }, 
    TableName: tableMessageTemplate
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}