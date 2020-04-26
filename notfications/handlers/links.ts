import axios from 'axios';
import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { isEmpty } from 'lodash';
//entities
import { Link } from '../entities/link';
// services
import LinkService from '../services/link';

const tableLink = 'GalilaioLink';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const createShortLink = (event, context, callback) => {

  const data = event.body;

  if (!data) {
    callback('Link data required', null);
  }

  // create the callback id
  const id = LinkService.createShortLink();
  const shortLink = `https://${data.domain}/l/${id}`;
  const params = {
    TableName: tableLink,
    Item: {
      'Id': { S: id },
      'Domain': { S: data.domain },
      'Redirect': { S: data.redirect },
      'Title': { S: data.title },
      'TypeId': { S: data.typeId },
      'Type': { S: data.type },
      'ContactId': { S: data.contactId },
      'ShortLink': { S: shortLink },
      'CreatedDate': { N: new Date().getTime().toString() }
    }
  };
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id, shortLink });
    }
  });

}

export const getShortLinks = (event, context, callback) => {

  const params = {
    TableName: tableLink
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let links: Link[] = [];
      result.Items.forEach((l) => {
        links.push(LinkService.getLinkEntity(l))
      })
      callback(null, links);
    }
  });

}

export const getShortLinkById = (event, context, callback) => {
  
  const id = event.path.id;
  if (!id) {
    callback('Link ID required', null);
  }

  const params = {
    TableName: tableLink,
    Key: { 'Id': { S: id } }
  };

  dynamoDB.getItem(params, (error, res) => {

    if (error) {
      callback(error, null);
    } else {
      callback(null, LinkService.getLinkEntity(res.Item));
    }

  });

}