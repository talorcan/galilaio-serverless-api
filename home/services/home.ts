import * as AWS from 'aws-sdk';
import { Home, Image } from '../entities/home';
import { sortBy } from 'lodash';

export default class HomeService {

  static convertToEntity = (homeDb: any): Home => {
    return {
      id: HomeService.getString(homeDb.Id),
      importId: HomeService.getString(homeDb.ImportId),
      apxSqFtPrimaryRes: HomeService.getNumber(homeDb.ApxSqFtPrimaryRes),
      acres: HomeService.getNumber(homeDb.Acres), 
      bedrooms: HomeService.getNumber(homeDb.Bedrooms), 
      fullBathrooms: HomeService.getNumber(homeDb.FullBathrooms), 
      halfBathrooms: HomeService.getNumber(homeDb.HalfBathrooms), 
      city: HomeService.getString(homeDb.City),
      county: HomeService.getString(homeDb.County),
      lastModifiedDateTime: HomeService.getString(homeDb.LastModifiedDateTime),
      listingAgentFirstName: HomeService.getString(homeDb.ListingAgentFirstName),
      listingAgentLastName: HomeService.getString(homeDb.ListingAgentLastName),
      listingAgentMLSID: HomeService.getString(homeDb.ListingAgentMLSID),
      listingAgentNumber: HomeService.getNumber(homeDb.ListingAgentNumber),
      listingOfficeMLSID: HomeService.getString(homeDb.ListingOfficeMLSID),
      listingOfficeName: HomeService.getString(homeDb.ListingOfficeName),
      listingOfficeNumber: HomeService.getNumber(homeDb.ListingOfficeNumber),
      listingPrice: HomeService.getNumber(homeDb.ListingPrice),
      listingRid: HomeService.getNumber(homeDb.ListingRid),
      lotSquareFootage: HomeService.getNumber(homeDb.LotSquareFootage),
      mLNumber: HomeService.getNumber(homeDb.MLNumber),
      pictureCount: HomeService.getNumber(homeDb.PictureCount),
      propertyDescription: HomeService.getString(homeDb.PropertyDescription),
      propertySubtype1: HomeService.getString(homeDb.PropertySubtype1),
      sellingAgentMLSID: HomeService.getString(homeDb.SellingAgentMLSID),
      sellingAgentNumber: HomeService.getNumber(homeDb.SellingAgentNumber),
      sellingCoAgentMLSID: HomeService.getString(homeDb.SellingCoAgentMLSID),
      sellingCoAgentNumber: HomeService.getNumber(homeDb.SellingCoAgentNumber),
      sellingCoOfficeMLSID: HomeService.getString(homeDb.SellingCoOfficeMLSID),
      sellingCoOfficeName: HomeService.getString(homeDb.SellingCoOfficeName),
      sellingCoOfficeNumber: HomeService.getNumber(homeDb.SellingCoOfficeNumber),
      sellingOfficeMLSID: HomeService.getString(homeDb.SellingOfficeMLSID),
      sellingOfficeName: HomeService.getString(homeDb.SellingOfficeName),
      sellingOfficeNumber: HomeService.getNumber(homeDb.SellingOfficeNumber),
      sellingPrice: HomeService.getNumber(homeDb.SellingPrice),
      state: HomeService.getString(homeDb.State),
      statusDateIDX: HomeService.getString(homeDb.StatusDateIDX),
      streetName: HomeService.getString(homeDb.StreetName),
      streetNumber: HomeService.getNumber(homeDb.StreetNumber),
      streetNumberModifier: HomeService.getString(homeDb.StreetNumberModifier),
      streetSuffix: HomeService.getString(homeDb.StreetSuffix),
      subdivision: HomeService.getString(homeDb.Subdivision),
      unit: HomeService.getString(homeDb.Unit),
      valueRangePrice: HomeService.getNumber(homeDb.ValueRangePrice),
      virtualTourURL: HomeService.getString(homeDb.VirtualTourURL),
      yearBuilt: HomeService.getNumber(homeDb.YearBuilt),
      yearBuiltException: HomeService.getString(homeDb.YearBuiltException),
      zipCode: HomeService.getNumber(homeDb.ZipCode),
      zipPlus4: HomeService.getNumber(homeDb.ZipPlus4),
      statusIDX: HomeService.getString(homeDb.StatusIDX)
    }
  }

  static getNumber = (value): number => {
    return (value ? parseInt(value.N, 10) : 0);
  }

  static getString = (value): string => {
    return (value ? value.S : '');
  }

  static convertImageToEntity = (imageDb: any): Image => {
    return {
      id: imageDb.Id.S,
      createdDate: parseInt(imageDb.CreatedDate.S, 10),
      key: imageDb.Key.S,
      listingId: parseInt(imageDb.ListingId.N, 10),
      url: process.env.M_CLOUDFRONT + '/' + imageDb.Key.S
    }
  }

  static getHomesByImportIdsNew = (importIds: string[], maxPurchase: number, limit?: number, lastKey?: string) => {
    return new Promise((resolve, reject) => {
      
      try {

        const rangeHighPrice = 30000;
        const rangeLowPrice = 50000;
        let params: any = {
          TableName: 'GalilaioHome',
          IndexName: 'ImportId-ListingPrice-index',
          ExpressionAttributeValues: {
            ":importId": { S: importIds[0] },
            ":maxPurchase": { N: maxPurchase.toString() },
          }, 
          KeyConditionExpression: "ImportId = :importId and ListingPrice <= :maxPurchase",
        };

        const dynamoDB = new AWS.DynamoDB({
          accessKeyId: process.env.M_AWS_KEY,
          secretAccessKey: process.env.M_AWS_SECRET
        });
        dynamoDB.query(params, (error: any, res: any) => {
          if (error) {
            reject(error);
          } else {

            let homes: Home[] = [];
            res.Items.map((item) => {
              const home = HomeService.convertToEntity(item);
              if (home.listingPrice >= (maxPurchase - rangeLowPrice) && home.listingPrice <= maxPurchase) {
                homes.push(home);
              }
            });

            if (importIds[1]) {

              // get next set
              let params: any = {
                TableName: 'GalilaioHome',
                IndexName: 'ImportId-ListingPrice-index',
                ExpressionAttributeValues: {
                  ":importId": { S: importIds[1] },
                  ":maxPurchase": { N: maxPurchase.toString() },
                }, 
                KeyConditionExpression: "ImportId = :importId and ListingPrice <= :maxPurchase",
              };
              dynamoDB.query(params, (error: any, res: any) => {
                if (error) {
                  reject(error);
                } else {
                  res.Items.map((item) => {
                    const home = HomeService.convertToEntity(item);
                    if (home.listingPrice >= (maxPurchase - rangeHighPrice) && home.listingPrice <= maxPurchase) {
                      homes.push(home);
                    }
                  });

                  // sort and return
                  homes = sortBy(homes, ['listingPrice']).reverse();
                  resolve(homes);

                }
              });


            } else {
              // sort
              homes = sortBy(homes, ['listingPrice']).reverse();
              resolve(homes);
            }

          }
        });

      } catch(error) {
        reject(error);
      }

    });
  }

  static scanAll = (params: any, limit?: number, lastKey?: string) => {
    return new Promise((resolve, reject) => {
      const dynamoDB = new AWS.DynamoDB({
        accessKeyId: process.env.M_AWS_KEY,
        secretAccessKey: process.env.M_AWS_SECRET
      });
      let counter = 0;
      let items: any[] = [];
      limit = limit || 500;
      const scanDB = (params) => {
        dynamoDB.scan(params, (error: any, res: any) => {
          if (error) {
            reject(error);
          } else {
            counter = counter + res.Count;
            res.Items.map((item) => {
              items.push(item);
            });
            if (res.LastEvaluatedKey && counter < limit) {
              // not done, run again
              params.Limit = (limit - counter);
              params.ExclusiveStartKey = { "Id": { S: res.LastEvaluatedKey.Id.S }};
              scanDB(params);
            } else {
              lastKey = (res.LastEvaluatedKey ? res.LastEvaluatedKey.Id.S : '');
              resolve({
                items,
                lastKey
              });
            }
          }
        });
      }
      // check where to start
      if (lastKey) {
        params.ExclusiveStartKey = { "Id": { S: lastKey }};
      }
      if (limit) {
        params.Limit = limit;
      }
      // run for the first time
      scanDB(params);
    });
  }

  static getHomesByIds = (homeIds) => {

    return new Promise((resolve, reject) => {
      
      try {
        const idObject = {};
        let index = 0;
        homeIds.map((id) => {
            index++;
            var titleKey = ":id"+index;
            idObject[titleKey.toString()] = { S: id };
        });

        const params = {
            TableName : "MicazzaHome",
            FilterExpression : "Id IN ("+Object.keys(idObject).toString()+ ")",
            ExpressionAttributeValues : idObject
        };

        HomeService.scanAll(params)
        .then((res: any) => {

          const homes: Home[] = [];
          res.items.map((item) => {
            homes.push(HomeService.convertToEntity(item))
          });

          HomeService.getHomeCoverImages(homes)
          .then((homes) => {
            resolve(homes);
          })
          .catch((error) => {
            reject(error);
          });

        })
        .catch((error) => {
          reject(error);
        })

      } catch(error) {
        reject(error);
      }

    });

  }

  static getHomeCoverImages = (homes: Home[]) => {
    
    return new Promise((resolve, reject) => {
      
      try {

        homes.map((home) => {
          // home.coverImage = process.env.M_CLOUDFRONT + '/home-images/' + home.listingRid + '-1.jpg';
          home.coverImage = 'https://galilaio-data.s3.us-west-2.amazonaws.com/home-images/' + home.listingRid + '-1.jpg';

          
        });

        resolve(homes);

      } catch(error) {
        reject(error);
      }

    });

  }

}