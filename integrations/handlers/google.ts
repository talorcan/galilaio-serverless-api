import axios from 'axios';

export const autocompleteAddress = (event, context, callback) => {

    // https://maps.googleapis.com/maps/api/place/autocomplete/json?key=AIzaSyD2ef311rLt_ylXiP6raAeD43ElCvLhkX4&input=1217

    const term = event.query.term;
    const token = event.query.token;

    console.log('term', term);
    console.log(process.env.GOOGLE_MAPS_KEY)

    axios.get(`https://maps.googleapis.com/maps/api/place/autocomplete/json?key=${process.env.GOOGLE_MAPS_KEY}&input=${term}&token=${token}`)
    .then((res) => {
        
        callback(null, res.data);

    }).catch((error) => {
        callback(error, null);
    });
    
}