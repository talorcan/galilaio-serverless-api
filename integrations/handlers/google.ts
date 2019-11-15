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