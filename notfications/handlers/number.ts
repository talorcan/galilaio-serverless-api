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

    TokenService.getMessageToken().then((tokenRes) => {

        axios.get(`${process.env.YTEL_API}/number/`, TokenService.getMessageHeaders(tokenRes)).then((res) => {

            if (!res.data.status) {
                if (res.data.error.length) {
                    return callback(res.data.error[0].message, null);
                }
                return callback('Failed getting numbers', null);
            }

            let availableNumbers = res.data.payload;
            
            // uncomment if you want to force a number set
            // const filteredNumbers = [];
            // const goodNumbers = ['+18778175619', '+18778123288', '+18778096877', '+18667372904', '+18667365490'];
            // availableNumbers.forEach((serverNumber) => {
            //     if (goodNumbers.indexOf(serverNumber.phoneNumber) !== -1) {
            //         filteredNumbers.push(serverNumber);
            //     }
            // });
            // availableNumbers = filteredNumbers;
            
            // pick a random number from array
            let randomNumber: YtelNumber | null = null;
            for (let i = 0; i < availableNumbers.length; i++) {
                randomNumber = availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
                if ((randomNumber.reputationLevel === 'Neutral' || randomNumber.reputationLevel === '') && randomNumber.ftcComplaintCount === 0) {
                    break;
                }
            }

            if (randomNumber === null) {
                return callback('No healthy numbers found', null);
            }

            const number: Number = {
                dateCreated: randomNumber.purchaseDate,
                dateofRenewal: randomNumber.renewalDate,
                accountSid: randomNumber.accountSid,
                phoneNumber: randomNumber.phoneNumber,
                phoneSid: randomNumber.phoneSid,
                region: randomNumber.region
            }

            callback(null, number);

        }).catch((error) => {
            callback(error, null);
        });

    });

}

export const getResponseNumber = (event, context, callback) => {

    TokenService.getMessageToken().then((tokenRes) => {

        axios.get(`${process.env.YTEL_API}/number/`, TokenService.getMessageHeaders(tokenRes)).then((res) => {

            if (!res.data.status) {
                if (res.data.error.length) {
                    return callback(res.data.error[0].message, null);
                }
                return callback('Failed getting numbers', null);
            }

            const availableNumbers = res.data.payload;
            const firstNumber: YtelNumber = availableNumbers[0];
            // const randomNumber: YtelNumber = availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
            const number: Number = {
                dateCreated: firstNumber.purchaseDate,
                dateofRenewal: firstNumber.renewalDate,
                accountSid: firstNumber.accountSid,
                phoneNumber: firstNumber.phoneNumber,
                phoneSid: firstNumber.phoneSid,
                region: firstNumber.region
            }

            callback(null, number);

        }).catch((error) => {
            callback(error, null);
        });

    });

}

export const createNumber = (event, context, callback) => {
    //
    // deprecated
    //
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
    //
    // deprecated
    //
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
