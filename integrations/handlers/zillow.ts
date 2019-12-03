import axios from 'axios';
import * as convert from 'xml-js';
import { isEmpty } from 'lodash';

const zillowUrl = 'https://www.zillow.com/webservice';

export const searchProperty = (event, context, callback) => {
  // https://www.zillow.com/howto/api/GetSearchResults.htm
  const address = event.query.address;
  const estimate = event.query.estimate || false;

  if (!address) {
    callback('Address required', null)
  }

  const addressParts = address.split(',');
  const cityStateZip = `${addressParts[1].trim()} ${addressParts[2].trim()} ${(addressParts[3] ? addressParts[3].trim() : '')}`;

  // 2114+Bigelow+Ave
  // Seattle%2C+WA

  const url = `${zillowUrl}/GetSearchResults.htm?zws-id=${process.env.ZILLOW_ID}&address=${addressParts[0]}&citystatezip=${cityStateZip}&rentzestimate=${estimate}`;
  axios.get(url)
  .then((res) => {
    let estimate = 0;
    const jsonRes = JSON.parse(convert.xml2json(res.data, {compact: true}));
    const rentEstimate = jsonRes["SearchResults:searchresults"].response.results.result;
    if (rentEstimate.length > 1) {
      const amounts = [];
      for (const esitmateItem of rentEstimate) {
        if (!isEmpty(esitmateItem.zestimate.amount._text)) {
          amounts.push(parseInt(esitmateItem.zestimate.amount._text, 10));
        }
      }
      amounts.sort();
      amounts.reverse();
      estimate = amounts[0];
    } else {
      estimate = parseInt(rentEstimate.zestimate.amount._text, 10);
    }

    callback(null, {estimate});
  })
  .catch((error) => {
    callback(error, null);
  });   
}

export const getProperty = (event, context, callback) => {
  // https://www.zillow.com/howto/api/GetUpdatedPropertyDetails.htm
  const zpid = event.path.id;
  const url = `${zillowUrl}/GetUpdatedPropertyDetails.htm?zws-id=${process.env.ZILLOW_ID}&zpid=${zpid}`;
  axios.get(url)
  .then((res) => {
    callback(null, JSON.parse(convert.xml2json(res.data, {compact: true})));
  })
  .catch((error) => {
    callback(error, null);
  });
}

export const getPropertyEstimates = (event, context, callback) => {
  // https://www.zillow.com/howto/api/GetZestimate.htm
  const zpid = event.path.id;
  const url = `${zillowUrl}/GetZestimate.htm?zws-id=${process.env.ZILLOW_ID}&zpid=${zpid}`;
  axios.get(url)
  .then((res) => {
    callback(null, JSON.parse(convert.xml2json(res.data, {compact: true})));
  })
  .catch((error) => {
    callback(error, null);
  });
}