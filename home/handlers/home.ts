import * as AWS from 'aws-sdk';
import axios from 'axios';
import { find } from 'lodash';
import { v1 as uuid } from 'uuid';
import { Home, Image } from '../entities/home';
import { Option } from '../entities/option';
import OptionsService from '../services/option';
import HomeService from '../services/home';

//
// name: getHomes   
// endpoint: /homes
// method: GET
//
export const getHomes = (event, context, callback) => {

  const payment = event.query.payment;
  const optionId = event.query.option;
  const county = event.query.county;
  const limit = event.query.limit || 50;
  const lastKey = event.query.lastkey || '';
  const count = event.query.count || 0;

  // valid
  if (!payment) {
    callback('Payment amount required', null)
  }
  if (!optionId) {
    callback('Option ID required', null)
  }
  if (!county) {
    callback('County required', null)
  }

  const options: Option[] = OptionsService.calculateOptions(payment);

  console.log('payment', payment);
  console.log('optionId', optionId);

  const option = find(options, {optionId: parseInt(optionId, 10)}) as Option;
  console.log('option', option);

  // get latest import data in the max purchase range
  OptionsService.getImportsByMaxPurchase(option.maxPurchase, county)
  .then((importIds: string[]) => {

    console.log('importIds', importIds);

    if (importIds.length) {

      if (count === 1) {

        // just return the home count
        HomeService.getHomesByImportIdsNew(importIds, option.maxPurchase)
        .then((homes: Home[]) => {
          callback(null, {
            option: option,
            homes: homes
          });
        })
        .catch((error) => {
          callback(error, null);
        });

      } else {

        // pull all homes with those import ids
        HomeService.getHomesByImportIdsNew(importIds, option.maxPurchase, limit, lastKey)
        .then((homes: Home[]) => {

          // load cover image for each
          HomeService.getHomeCoverImages(homes)
          .then((homes) => {

            callback(null, {
              option: option,
              homes: homes
            });

          })
          .catch((error) => {
            callback(error, null);
          });

        })
        .catch((error) => {
          callback(error, null);
        });

      }

    } else {

      callback(null, {
        option: option,
        homes: []
      });

    }

  })
  .catch((error) => {
    callback(error, null);
  });
}

//
// name: getUserHomes   
// endpoint: /homes/user/{id}
// method: GET
//
export const getUserHomes = (event, context, callback) => {
  const userId = event.path.id;
  if (!userId) {
    callback('User ID required');
  }
  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });
  const params = {
    TableName: 'MicazzaUserHome',
    ExpressionAttributeValues: {
      ":u": { S: userId }
    }, 
    FilterExpression: "UserId = :u"
  };
  dynamoDB.scan(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      if (res.Items.length) {
        let homeIds: string[] = [];
        let userHomes: any = [];
        res.Items.forEach((item) => {
          homeIds.push(item.HomeId.S);
          userHomes.push({
            id: item.Id.S, 
            homeId: item.HomeId.S,
            payment: item.Payment.N,
            optionId: item.OptionId.N,
          });
        });
        HomeService.getHomesByIds(homeIds)
        .then((homes: Home[]) => {
          // attach primary keys for deleting
          homes.forEach((home: Home) => {
            // attach options and payment
            const userHome = find(userHomes, { homeId: home.id }) as any;
            const options: Option[] = OptionsService.calculateOptions(userHome.payment);
            const option = find(options, {optionId: parseInt(userHome.optionId, 10)}) as Option;
            home.userHomeId = userHome.id;
            home.option = option;
            home.payment = userHome.payment
          });
          callback(null, homes);
        })
        .catch((error) => {
          callback(error, null);
        });
      } else {
        callback(null, []);
      }
    }
  });
}

//
// name: createUserHome   
// endpoint: /homes/user
// method: POST
//
export const createUserHome = (event, context, callback) => {
  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });
  const newId = uuid();
  const params = {
    TableName: 'MicazzaUserHome',
    Item: {
      'Id': { S: uuid() },
      'HomeId': { S: event.body.homeId },
      'UserId': { S: event.body.userId },
      'OptionId': { N: event.body.optionId.toString() },
      'Payment': { N: event.body.payment.toString() },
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

//
// name: deleteUserHome   
// endpoint: /homes/user
// method: DELETE
//
export const deleteUserHome = (event, context, callback) => {
  const primaryId = event.path.id;
  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });
  const params = {
    Key: { 'Id': { S: primaryId } }, 
    TableName: 'MicazzaUserHome'
  };
  dynamoDB.deleteItem(params, (err, data) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, data);
    }
  });

}

//
// name: getHomeById   
// endpoint: /home/:id
// method: GET
//
export const getHomeById = (event, context, callback) => {
  const homeId = event.path.id;
  if (!homeId) {
    callback('Home ID required');
  }
  const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  });
  const params = {
    TableName: 'GalilaioHome',
    Key: { 'Id': { S: homeId } }
  };
  dynamoDB.getItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {

      let home: Home = HomeService.convertToEntity(res.Item);

      // get images
      const paramsImages = {
        TableName: 'GalilaioHomeImage',
        IndexName: 'ListingId-index',
        ExpressionAttributeValues: { ":l": { N: home.listingRid.toString() }}, 
        KeyConditionExpression: "ListingId = :l"
      };
      dynamoDB.query(paramsImages, (error: any, res: any) => {
        if (error) {
          callback(error, null);
        } else {
          // attach images
          let images: Image[] = [];
          res.Items.map((imageDb) => {
            images.push(HomeService.convertImageToEntity(imageDb));
          });
          // home.images = orderBy(images, ['id'], ['asc']);
          home.images = images;
          home.coverImage = find(images, {id: `${home.listingRid}-1`})

          callback(null, home);
        }
      });

    }
  }); 
}

//
// name: getHomeByListingId   
// endpoint: /home/listing/{id}
// method: GET
//
export const getHomeByListingId = (event, context, callback) => {
  try {

    const listingRid = event.path.id;
    if (!listingRid) {
      callback('Listing ID required');
    }

    axios.get(`http://${process.env.RETS_API}/api/rets/${listingRid}`)
    .then((res) => {
      callback(null, res.data);
    })
    .catch((error) => {
      callback(error, null);
    });

  } catch (error) {
    callback(error, null);
  }
}