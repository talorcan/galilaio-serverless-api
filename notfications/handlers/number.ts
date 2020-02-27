import axios from 'axios';


import TokenService from '../services/token';

export const getNumbers = (event, context, callback) => {
    // https://api.ytel.com/api/v3/incomingphone/listnumber.json

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/incomingphone/listnumber.json', {
        Page: '',
        PageSize: '',
        NumberType: '',
        FriendlyName: ''
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });

}

export const getAvailableNumbers = (event, context, callback) => {
    // https://api.ytel.com/api/v3/incomingphone/availablenumber.json

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/incomingphone/availablenumber.json', {
        Numbertype1: '', //required
        areacode: '', //required
        pagesize: ''
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });

}


export const createNumber = (event, context, callback) => {
    // https://api.ytel.com/api/v3/incomingphone/buynumber.json

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/incomingphone/buynumber.json', {
        PhoneNumber: '', //required
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });


}

export const deleteNumber = (event, context, callback) => {
    // https://api.ytel.com/api/v3/incomingphone/releasenumber.json

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/incomingphone/releasenumber.json', {
        PhoneNumber: '', //required
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });

}
