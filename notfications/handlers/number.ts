import axios from 'axios';
// entities
import { Number, YtelNumber } from '../entities/number';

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
        Numbertype1: 'SMS', //required
        areacode: '916', //required
        pagesize: ''
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });

}

export const getRandomNumber = (event, context, callback) => {
    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/incomingphone/listnumber.json', {
        Page: '',
        PageSize: '',
        NumberType: '',
        FriendlyName: ''
    }, config).then((res) => {

        if (!res.data.Message360) {
            return callback(null, null);
        }

        const availableNumbers = res.data.Message360.Phones.Phone;
        const randomNumber: YtelNumber = availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
        const number: Number = {
            dateCreated: randomNumber.DateCreated,
            dateofRenewal: randomNumber.DateofRenewal,
            friendlyName: randomNumber.FriendlyName,
            phoneNumber: randomNumber.FriendlyName,
            phoneSid: randomNumber.PhoneSid,
            region: randomNumber.Region
        }
        //
        // TODO: make sure the number is not about to expire and has a callback url
        //
        callback(null, number);
    }).catch((error) => {
        callback(error, null);
    });
}

export const getResponseNumber = (event, context, callback) => {
    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/incomingphone/listnumber.json', {
        Page: '',
        PageSize: '',
        NumberType: '',
        FriendlyName: ''
    }, config).then((res) => {

        if (!res.data.Message360) {
            return callback(null, null);
        }

        const availableNumbers = res.data.Message360.Phones.Phone;
        const firstNumber: YtelNumber = availableNumbers[0];
        const number: Number = {
            dateCreated: firstNumber.DateCreated,
            dateofRenewal: firstNumber.DateofRenewal,
            friendlyName: firstNumber.FriendlyName,
            phoneNumber: firstNumber.FriendlyName,
            phoneSid: firstNumber.PhoneSid,
            region: firstNumber.Region
        }
        callback(null, number);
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
