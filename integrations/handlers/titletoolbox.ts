import axios from 'axios';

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

      if (res.response.status === "OK") {
        const resData = {
          count: res.response.count,
          expires: 14400,
          addresses: res.response.data
        }
        callback(null, resData);
      } else {
        callback('Error searching address', res);
      }

    }).catch((error) => {
      callback(error, null);
    });
}