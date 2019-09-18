import axios from 'axios';
import * as convert from 'xml-js';

const zillowUrl = 'https://www.zillow.com/webservice';

export const searchProperty = (event, context, callback) => {
  // https://www.zillow.com/howto/api/GetSearchResults.htm
  const address = event.query.address;
  const cityStateZip = event.query.citystatezip;
  const estimate = event.query.estimate || false;
  if (!address) {
    callback('Address required', null)
  }
  if (!cityStateZip) {
    callback('City, state and zip required', null)
  }

  // 2114+Bigelow+Ave
  // Seattle%2C+WA

  const url = `${zillowUrl}/GetSearchResults.htm?zws-id=${process.env.ZILLOW_ID}&address=${address}&citystatezip=${cityStateZip}&rentzestimate=${estimate}`;
  axios.get(url)
  .then((res) => {
    callback(null, JSON.parse(convert.xml2json(res.data, {compact: true})));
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