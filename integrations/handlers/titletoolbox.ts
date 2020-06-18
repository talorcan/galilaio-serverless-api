import axios from 'axios';

//
// API DOCS
// https://docs.google.com/document/d/1ceIZNmGa3c-OZlId2z_mjzczHbPpxgNXedO8gjvefXY/edit#
//

// http://direct.api.titletoolbox.com/webservices/search_property/ttb.json
export const toolboxSearchAddress = (event, context, callback) => {

  const ttbsid = event.path.id;
  const address = event.query.address;
  const unit = event.query.unit;
  const city = event.query.city;
  const state = event.query.state;
  const zip = event.query.zip;

  if (!ttbsid) {
    callback('TTBSID required', null)
  }

  if (!address) {
    callback('Address required', null)
  }

  if (!state && zip) {
    callback('State or Zip required', null)
  }

  const searchData = {
    "site_address": address,
    "site_unit": unit,
    "site_city": city,
    "site_state": state,
    "site_zip": zip,
    "site_street_number": "",
    "site_route": ""
  }

  // set id
  axios.defaults.headers.common['Partner-Key'] = process.env.TITLE_TOOLBOX_KEY;
  axios.defaults.headers.common['Cookie'] = `TTBSID=${ttbsid}`;

  axios.post(`${process.env.TITLE_TOOLBOX_API}/search_property/ttb.json`, searchData)
    .then((res: any) => {

      if (res.data.response.status === "OK") {
        const resData = {
          count: res.data.response.count,
          expires: 14400,
          addresses: res.data.response.data
        }
        callback(null, resData);
      } else {
        callback('Error searching address', res);
      }

    }).catch((error) => {
      callback(error, null);
    });
}

// http://direct.api.titletoolbox.com/webservices/property_details.json
export const toolboxAddressDetail = (event, context, callback) => {
  
  const ttbsid = event.path.id;
  const propertyId = event.query.propertyId;
  const stateCode = event.query.stateCode;

  if (!ttbsid) {
    callback('TTBSID required', null)
  }

  if (!propertyId) {
    callback('Property ID required', null)
  }

  if (!stateCode) {
    callback('State Code required', null)
  }

  const data = {
    "state_fips": stateCode,
    "property_id": propertyId
  }

  console.log('data', data);

  axios.defaults.headers.common['Partner-Key'] = process.env.TITLE_TOOLBOX_KEY;
  axios.defaults.headers.common['Cookie'] = `TTBSID=${ttbsid}`;
  
  axios.post(`${process.env.TITLE_TOOLBOX_API}/property_details.json`, data)
    .then((res: any) => {

      if (res.data.response.status === "OK") {
        const resData = {
          count: res.data.response.count,
          expires: 14400,
          addresses: res.data.response.data
        }
        callback(null, resData);
      } else {
        callback('Error locating address', res);
      }

    }).catch((error) => {
      callback(error, null);
    });

}

// http://direct.api.titletoolbox.com/webservices/property_comps.json
export const toolboxAddressStats = (event, context, callback) => {

  const ttbsid = event.path.id;
  const propertyId = event.query.propertyId;

  if (!ttbsid) {
    callback('TTBSID required', null)
  }

  if (!propertyId) {
    callback('Property ID required', null)
  }

  const data = {
    "date_transfer(+/-)": 12,
    "distance_in_km": 1.6,
    "mm_fips_state_code": "06",
    "nbr_bath(+/-)": 1,
    "nbr_bedrms(+/-)": 1,
    "sa_property_id": propertyId,
    "sqft(+/-)": 0.2,
    "yr_blt(+/-)": 20
  };  

  axios.defaults.headers.common['Partner-Key'] = process.env.TITLE_TOOLBOX_KEY;
  axios.defaults.headers.common['Cookie'] = `TTBSID=${ttbsid}`;
  
  axios.post(`${process.env.TITLE_TOOLBOX_API}/property_comps.json`, data)
    .then((res: any) => {

      if (res.data.response.status === "OK") {
        const resData = {
          count: res.data.response.count,
          expires: 14400,
          addresses: res.data.response.data
        }
        callback(null, resData);
      } else {
        callback('Error searching address', res);
      }

    }).catch((error) => {
      callback(error, null);
    });

}