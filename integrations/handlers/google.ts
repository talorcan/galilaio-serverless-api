import axios from 'axios';

const rp = require('request-promise');
const cheerio = require('cheerio');
const curl = new (require( 'curl-request' ))();

export const autocompleteAddress = (event, context, callback) => {

  const term = event.query.term;
  const token = event.query.token;
  let baseUrl = `https://maps.googleapis.com/maps/api/place/autocomplete/json?key=${process.env.GOOGLE_MAPS_KEY}&input=${term}&token=${token}`;

  if (event.query.lat !== 0 && event.query.long !== 0) {
    baseUrl = baseUrl + `&location=${event.query.lat},${event.query.long}&strictbounds&radius=800000`;
  }

  axios.get(baseUrl)
  .then((res) => {
      
    callback(null, res.data);

  }).catch((error) => {
      callback(error, null);
  });
    
}

export const placeAddress = (event, context, callback) => {

    const term = event.query.term;

    let baseUrl = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json`;
    baseUrl = baseUrl + `?key=${process.env.GOOGLE_MAPS_KEY}&input=${term}&inputtype=textquery&fields=formatted_address,geometry`;

    axios.get(baseUrl)
    .then((res) => {
      if (res.data.status === 'OK') {

        callback(null, {
          address: res.data.candidates[0].formatted_address,
          location: res.data.candidates[0].geometry.location
        });
      } else {
        callback(null, null);
      }
    }).catch((error) => {
        callback(error, null);
    });
    
}

export const scrapSite = (event, context, callback) => {

  
  const lat = event.query.lat;
  const lng = event.query.lng;
  // const url = `https://www.google.com/get/sunroof/building/${lat}/${lng}/#?f=buy`;
  const url = `https://globalsolaratlas.info/detail?c=${lat},${lng},11&s=${lat},${lng}&m=site`

  // curl.setHeaders([
  //   'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_12_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/62.0.3202.94 Safari/537.36'
  // ])
  // .get(url)
  // .then(({statusCode, body, headers}) => {
  //     // console.log(statusCode, body, headers)
  //     callback(null, body);
  // })
  // .catch((e) => {
  //     console.log(e);
  // });

  
  const options = {
    uri: url,
    // transform: function (body) {
    //   return cheerio.load(body);
    // }
  };
  
  rp(options)
    .then((html) => {
      // console.log(html.html());
      callback(null, html);
    })
    .catch((err) => {
      callback(err, null);
    });

}


