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
      'AutomationStatus': { S: data.propertyUrl ? 'running' : 'null' },
      'AutomationDate': { N: '0' },
      'UpdatedDate': { N: new Date().getTime().toString() },
      'CreatedDate': { N: new Date().getTime().toString() }
    }
  };
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      if (data.propertyUrl) {
        axios.post('https://galilaio.app.n8n.cloud/webhook/galilaio/kaydoh/create', {
          orderId: newId,
          propertyUrl: data.propertyUrl,
          type: UtilsService.camelToSnake(data.campaignType)
        }).then(() => {

          axios.post(process.env.SLACK_WEBHOOK_ALERTS, UtilsService.getSlackMessageBody(newId, data.propertyUrl)).then(() => {
            callback(null, {
              id: newId,
              automation: true
            });
          }).catch((error) => {
            callback(error, null);
          });

        }).catch((c) => {
          console.log('Automation error', error);
          callback(error, null);
        })

      } else {
        callback(null, { id: newId, automation: false });
      }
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

export const orderRunCron = (event, context, callback) => {

  const data = event.body;

  if (!data.orderId) {
    callback('OrderId required', null);
  }
  if (!data.propertyUrl) {
    callback('PropertyUrl required', null);
  }

  axios.post('https://galilaio.app.n8n.cloud/webhook/galilaio/kaydoh/create', {
    orderId: data.orderId,
    propertyUrl: data.propertyUrl
  }).then((res) => {

    const paramsUpdateCampaignOrder = {
      TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
      Key: {
        "Id": { S: data.orderId }
      },
      UpdateExpression: `set 
        AutomationDate = :ad,
        UpdatedDate = :ud
      `,
      ExpressionAttributeValues: {
        ":as": { S: "running" },
        ":ud": { N: new Date().getTime().toString() },
      },
      ReturnValues: "UPDATED_NEW"
    }
    dynamoDB.updateItem(paramsUpdateCampaignOrder, (error, updateRes) => {
      if (error) {
        
        axios.post(process.env.SLACK_WEBHOOK_ALERTS, UtilsService.getSlackMessageBody(data.orderId, data.propertyUrl)).then(() => {
          callback(null, {
            "message": "Automation started",
            "id": data.orderId,
            "status": "started"
          });
        }).catch((error) => {
          callback(error, null);
        });

      } else {
        callback(null, {
          id: data.orderId,
          automation: true,
          result: res
        });
      }
    });
    
  }).catch((error) => {
    console.log('Automation error', error);
    callback(error, null);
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
    {
      orderId: string;
      url: string; // kaydoh url
      imageFolderId: string; // {property-hash}-{timestamp}
      templates: []
    } 
  */

  if (data.url && data.imageFolderId) {
    try {

      const params = {
        TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
        Key: { 'Id': { S: data.orderId } }
      };

      dynamoDB.getItem(params, (error, result) => {
        if (error) {
          callback(error, null);
        } else {
          const order = CampaignOrderService.getCampaignOrderEntity(result.Item)

          // create shortlink links
          const postRequests = [
            axios.post(`${notificationApiUrl}/shortlink`, {
              domain: 'galilaio.com',
              redirect: data.url,
              title: data.orderId,
              typeId: data.orderId,
              type: 'redirect',
              contactId: data.orderId
            }),
            axios.post(`${notificationApiUrl}/shortlink`, {
              domain: 'galilaio.com',
              redirect: `https://dev.galilaio.com/campaign/order/${data.orderId}/templates`,
              title: data.orderId,
              typeId: data.orderId,
              type: 'redirect',
              contactId: data.orderId
            })
          ];
          Promise.all(postRequests)
            .then((resShortlinks) => {

              const shortLink = resShortlinks[0].data.shortLink || 'null';
              const templateShortLink = resShortlinks[1].data.shortLink || 'null';

              console.log('shortLink', shortLink);
              console.log('templateShortLink', templateShortLink);

              const paramsUpdateCampaignOrder = {
                TableName: UtilsService.getDBName(DBNames.GalilaioOrder),
                Key: {
                  "Id": { S: data.orderId }
                },
                UpdateExpression: `set 
                  LandingPageUrl = :lpu, 
                  LandingPageImageFolder = :lpif, 
                  TemplateShortLink = :tsl,
                  ShortLink = :sl,
                  AutomationStatus = :as,
                  AutomationDate = :ad,
                  UpdatedDate = :ud
                `,
                ExpressionAttributeValues: {
                  ":lpu": { S: data.url },
                  ":lpif": { S: data.imageFolderId },
                  ":sl": { S: shortLink },
                  ":tsl": { S: templateShortLink },
                  ":as": { S: "done" },
                  ":ad": { N: new Date().getTime().toString() },
                  ":ud": { N: new Date().getTime().toString() },
                },
                ReturnValues: "UPDATED_NEW"
              }

              console.log('update', paramsUpdateCampaignOrder);

              dynamoDB.updateItem(paramsUpdateCampaignOrder, (error, res) => {
                if (error) {
                  callback(error, null);
                } else {

                  const msgBodyBlocks: any = [
                    {
                      "type": "section",
                      "text": {
                        "type": "mrkdwn",
                        "text": "Automation - N8N landing and template creation ran!"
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
                          "text": `*Landing Page*\n${data.url}`
                        },
                        {
                          "type": "mrkdwn",
                          "text": `*Landing Page Image Folder*\n${data.imageFolderId}`
                        },
                        {
                          "type": "mrkdwn",
                          "text": `*Shortlink*\n${shortLink}`
                        },
                        {
                          "type": "mrkdwn",
                          "text": `*Template Shortlink*\n${templateShortLink}`
                        },
                      ]
                    }
                  ];

                  // create templates
                  if (data.templates && data.templates.length > 0) {

                    const createItems = [];
                    data.templates.forEach((template: string, index: number) => {
                      const newId = uuid();
                      const templId = index + 1;
                      const params = {
                        TableName: UtilsService.getDBName(DBNames.GalilaioMessageTemplate),
                        Item: {
                          'Id': { S: newId },
                          'Name': { S: `${order.campaignAddress} - ${templId}` },
                          'Description': { S: template || 'null' },
                          'Rate': { S: templId.toString() },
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
                      msgBodyBlocks.push({
                        "type": "section",
                        "text": {
                          "type": "mrkdwn",
                          "text": `*Template - ${index + 1}:*\n${template}`
                        }
                      })
                    });
                    Promise.all(createItems).then((updateRes) => {

                      const msgTempBody = {
                        "blocks": msgBodyBlocks
                      };

                      axios.post(process.env.SLACK_WEBHOOK_ALERTS, msgTempBody).then(() => {
                        callback(null, {
                          "message": "Templates and landing page created successfully",
                          "id": data.orderId,
                          "status": "created"
                        });
                      }).catch((error) => {
                        callback(error, null);
                      });

                    });
                  } else {

                    const msgTempBody = {
                      "blocks": msgBodyBlocks
                    };

                    axios.post(process.env.SLACK_WEBHOOK_ALERTS, msgTempBody).then(() => {
                      callback(null, {
                        "message": "Landing anding page created successfully",
                        "id": data.orderId,
                        "status": "created"
                      });
                    }).catch((error) => {
                      callback(error, null);
                    });

                  }

                }
              });

            }).catch((error) => {
              callback('Error creating shortlink', error);
            });

        }
      });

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
    UpdateExpression: "set #Status = :s, ParentId = :pi, TemplateId = :ti, PropertyUrl = :pu, LandingPageUrl = :lpu, ShortLink = :sl, TemplateShortLink = :tsl, PaidReceipt = :pr, PaidDate = :pd, UpdatedDate = :ud",
    ExpressionAttributeNames: {
      "#Status": "Status"
    },
    ExpressionAttributeValues: {
      ":s": { S: data.status },
      ":pi": { S: data.parentId || 'null' },
      ":ti": { S: data.templateId || 'null' },
      ":pu": { S: data.propertyUrl || 'null' },
      ":lpu": { S: data.landingPageUrl || 'null' },
      ":sl": { S: data.shortLink || 'null' },
      ":tsl": { S: data.templateShortLink || 'null' },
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

