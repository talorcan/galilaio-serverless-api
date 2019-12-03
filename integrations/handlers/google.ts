import axios from 'axios';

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
    baseUrl = baseUrl + `?key=${process.env.GOOGLE_MAPS_KEY}&input=${term}&inputtype=textquery&fields=formatted_address`;

    axios.get(baseUrl)
    .then((res) => {
      if (res.data.status === 'OK') {
        callback(null, {address: res.data.candidates[0].formatted_address});
      } else {
        callback(null, null);
      }
    }).catch((error) => {
        callback(error, null);
    });
    
}


