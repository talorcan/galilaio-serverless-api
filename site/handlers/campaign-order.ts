import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
// entities
import { CampaignOrder } from '../entities/campaign';
// serives
import CampaignOrderService from '../services/campaign-order';
import UtilsService, { DBNames } from '../services/utils';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET,
});

export const getCampaignOrderById = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Campaign Order ID required');
  }

  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, CampaignOrderService.getCampaignOrderEntity(result.Item));
    }
  });

}


export const getCampaignOrdersByStatus = (event, context, callback) => {
  const query = event.query;
  const action = query.status ?? "new";
  const limit = query.limit ?? 100;

  console.log('query', query)

  const params: any = {
    TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
    IndexName: 'Status-CreatedDate-index',
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    ExpressionAttributeValues: { ":s": { S: action } },
    KeyConditionExpression: "#Status = :s",
    ScanIndexForward: false,
    Limit: limit
  };

  if (query.keyId) {
    params.ExclusiveStartKey = {
      Id: { S: query.keyId },
      NextAction: { S: query.keyNextAction },
      CreatedDate: { N: query.keyCreatedDate },
    }
  }

  dynamoDB.query(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      let campaignOrders: CampaignOrder[] = [];
      result.Items.forEach((c) => {
        campaignOrders.push(CampaignOrderService.getCampaignOrderEntity(c))
      })

      callback(null, {
        results: campaignOrders,
        lastKey: (result.LastEvaluatedKey ? {
          keyId: result.LastEvaluatedKey.Id.S,
          keyStatus: result.LastEvaluatedKey.Status.S,
          keyCreatedDate: result.LastEvaluatedKey.CreatedDate.N
        } : null)
      });
    }
  });
}

export const createCampaignOrder = (event, context, callback) => {
  const data = event.body;

  if (!data.contactFirstName) {
    callback('contactFirstName required', null);
  }
  if (!data.contactLastName) {
    callback('contactLastName required', null);
  }
  if (!data.contactEmail) {
    callback('contactEmail required', null);
  }
  if (!data.contactPhone) {
    callback('contactPhone required', null);
  }
  if (!data.campaignOrderType) {
    callback('campaignOrderType required', null);
  }
  if (!data.campaignType) {
    callback('campaignType required', null);
  }
  if (!data.campaignAddress) {
    callback('campaignAddress required', null);
  }
  if (!data.campaignCity) {
    callback('campaignCity required', null);
  }
  if (!data.campaignState) {
    callback('campaignState required', null);
  }
  if (!data.campaignZip) {
    callback('campaignZip required', null);
  }
  if (!data.campaignSendDate) {
    callback('campaignSendDate required', null);
  }

  const newId = uuid();
  const params = {
    TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
    Item: {
      'Id': { S: newId },
      'ContactFirstName': { S: data.contactFirstName },
      'ContactLastName': { S: data.contactLastName },
      'ContactEmail': { S: data.contactEmail },
      'ContactPhone': { S: data.contactPhone },
      'CampaignOrderType': { S: data.campaignOrderType },
      'CampaignType': { S: data.campaignType },
      'CampaignAddress': { S: data.campaignAddress },
      'CampaignAddress2': { S: data.campaignAddress2 || 'null' },
      'CampaignCity': { S: data.campaignCity },
      'CampaignState': { S: data.campaignState },
      'CampaignZip': { S: data.campaignZip },
      'CampaignSendDate': { S: data.campaignSendDate },
      'PropertyUrl': { S: data.propertyUrl || 'null' },
      'LandingPageUrl': { S: data.landingPageUrl || 'null' },
      'LandingPageImageFolder': { S: data.landingPageImageFolder || 'null' },
      'ShortLink': { S: data.shortLink || 'null' },
      'TemplateId': { S: data.templateId || 'null' },
      'Status': { S: data.status || 'new' },
      'Tags': { S: data.tags ? JSON.stringify(data.tags) : 'null' },
      'Attributes': { S: data.attributes ? JSON.stringify(data.attributes) : 'null' },
      'UserId': { S: data.userId || 'null' },
      'ParentId': { S: data.parentId || 'null' },
      'PaidReceipt': { S: data.paidReceipt || 'null' },
      'PaidDate': { N: data.paidDate ? data.paidDate.toString() : '0' },
      'CreatedByUserId': { S: data.createdByUserId || 'null' },
      'UpdatedDate': { N: new Date().getTime().toString() },
      'CreatedDate': { N: new Date().getTime().toString() }
    }
  };
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: newId });
      // const messageDataBody = {
      //     toPhoneNumber: '+17609852619',
      //     fromPhoneNumber: '+18332119883',
      //     message: 'New Order Created! - https://www.galilaio.com/admin/orders',
      // };
      // axios.post(`${notificationApiUrl}/message/send`, messageDataBody).then(() => {
      //     callback(null, { id: newId });
      // }).catch((messageError) => {
      //     callback(messageError, null);
      // });
    }
  })
}

export const orderWebhook = (event, context, callback) => {

  const data = event.body;
  const notificationApiUrl = `${process.env.API_NOTIFICATION}/${process.env.STAGE}`;

  if (!data.orderId) {
    callback('orderId required', null);
  }

  console.log('webhook - body', data);

  // order update
  /*
      orderId: string;
      landingPageUrl: string; // kaydoh url
      landingPageImageFolder: string; // {property-hash}-{timestamp}
      templates: []
  */



  if (data.landingPageUrl && data.landingPageImageFolder) {
    try {
      // create shortlink
      axios.post(`${notificationApiUrl}/shortlink`, {
        domain: 'galilaio.com',
        redirect: data.landingPageUrl,
        title: data.orderId,
        typeId: data.orderId,
        type: 'redirect',
        contactId: data.orderId
      }).then((resShortlink) => {

        const paramsUpdateCampaignOrder = {
          TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
          Key: {
            "Id": { S: data.orderId }
          },
          UpdateExpression: "set LandingPageUrl = :lpu, LandingPageImageFolder = :lpif, UpdatedDate = :ud, ShortLink = :sl",
          ExpressionAttributeValues: {
            ":lpu": { S: data.landingPageUrl },
            ":lpif": { S: data.landingPageImageFolder },
            ":sl": { S: resShortlink.data.shortLink ? resShortlink.data.shortLink : 'null' },
            ":ud": { N: new Date().getTime().toString() },
          },
          ReturnValues: "UPDATED_NEW"
        }

        dynamoDB.updateItem(paramsUpdateCampaignOrder, (error, res) => {
          if (error) {
            callback(error, null);
          } else {

            // send slack message

            const msgTempBody: any = {
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "Automation - Landing Page Created!"
                  }
                },
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": `*OrderId:*\n${data.orderId}`
                  }
                },
                {
                  "type": "section",
                  "fields": [
                    {
                      "type": "mrkdwn",
                      "text": `*Landing Page*\n${data.landingPageUrl}`
                    },
                    {
                      "type": "mrkdwn",
                      "text": `*Landing Page Image Folder*\n${data.landingPageImageFolder}`
                    },
                    {
                      "type": "mrkdwn",
                      "text": `*Shortlink*\n${resShortlink.data.shortLink}`
                    },
                  ]
                }
              ]
            };
            axios.post('SLACK_WEBHOOK_URL_REDACTED', msgTempBody).then(() => {
              callback(null, {
                "message": "Landing page created successfully",
                "id": data.orderId,
                "status": "created"
              });
            }).catch((error) => {
              callback(error, null);
            });

          }
        });

      }).catch((error) => {
        callback('Error creating shortlink', error);
      });

    } catch (error) {
      callback('One or more operations failed:', error);
    }
  } else if (data.templates && data.templates.length > 0) {
    try {
      const createItems = [];
      const msgTempBody: any = [
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": "Automation - Templates Created!"
          }
        },
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": `*OrderId:*\n${data.orderId}`
          }
        }
      ];
      data.templates.forEach((template: string, index: number) => {
        const newId = uuid();
        const params = {
          TableName: UtilsService.getDBName(DBNames.GalilaioMessageTemplate),
          Item: {
            'Id': { S: newId },
            'Name': { S: `Automated template - ${index}` },
            'Description': { S: template || 'null' },
            'Rate': { S: index.toString() },
            'Client': { S: 'galilaio' },
            'OrderId': { S: data.orderId },
            'Type': { S: 'order' },
            'Category': { S: 'automation' },
            'UserId': { S: 'null' },
            'CampaignId': { S: 'null' },
            'CreatedDate': { N: new Date().getTime().toString() }
          }
        };
        createItems.push(dynamoDB.putItem(params).promise());
        msgTempBody.push({
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": `*Template - ${index + 1}:*\n${template}`
          }
        })
      })
      Promise.all(createItems).then((updateRes) => {

        // send slack message
        const msgBody = {
          "blocks": msgTempBody
        }
        axios.post('SLACK_WEBHOOK_URL_REDACTED', msgBody).then(() => {
          callback(null, {
            "message": "Templates created successfully",
            "id": data.orderId,
            "status": "created"
          });
        }).catch((error) => {
          callback(error, null);
        });

      }).catch((error) => {
        callback('One or more operations failed:', error);
      })
    } catch (error) {
      callback('One or more operations failed:', error);
    }
  } else {
    callback(null, "Nothing to update");
  }

}

export const updateCampaignOrder = (event, context, callback) => {

  const id = event.path.id;
  const data = event.body;
  if (!id) {
    callback('Campaign Order ID required');
  }
  if (!data) {
    callback('Campaign Order data required');
  }

  const paramsUpdateCampaignOrder = {
    TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
    Key: {
      "Id": { S: id }
    },
    UpdateExpression: "set #Status = :s, ParentId = :pi, TemplateId = :ti, Tags = :t, LandingPageUrl = :lpu, ShortLink = :sl, PaidReceipt = :pr, PaidDate = :pd, UpdatedDate = :ud",
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    ExpressionAttributeValues: {
      ":s": { S: data.status },
      ":pi": { S: data.parentId || 'null' },
      ":ti": { S: data.templateId || 'null' },
      ":t": { S: data.tags ? JSON.stringify(data.tags) : 'null' },
      ":lpu": { S: data.landingPageUrl || 'null' },
      ":sl": { S: data.shortLink || 'null' },
      ":pr": { S: data.paidReceipt || 'null' },
      ":pd": { N: data.paidDate ? data.paidDate.toString() : '0' },
      ":ud": { N: new Date().getTime().toString() },
    },
    ReturnValues: "UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdateCampaignOrder, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, id);
    }
  });

}

export const deleteCampaignOrder = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Order ID Required');
  }

  const params = {
    Key: { 'Id': { S: id } },
    TableName: UtilsService.getDBName(DBNames.GalilaioOrder)
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}

