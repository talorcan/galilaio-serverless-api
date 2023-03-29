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

    callback(null, {
        "dateCreated": 1661891910515,
        "dateofRenewal": 1669927110515,
        "accountSid": "e03413b5-dd85-4393-b9b0-794e1066bcf3",
        "phoneNumber": "+18332119883",
        "phoneSid": "b5517c30-28a3-11ed-8bfc-49ef017d41e3"
    });

    /*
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

            // filter out lead numbers
            const filteredNumbers = [];
            const excludeNumbers = ['+18668997114', '+18668997109', '+18668989512', '+18668989510', '+18668989170', '+18668989039'];
            availableNumbers.forEach((serverNumber) => {
                if (excludeNumbers.indexOf(serverNumber.phoneNumber) === -1) {
                    filteredNumbers.push(serverNumber);
                }
            });
            availableNumbers = filteredNumbers;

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
                // phoneNumber: randomNumber.phoneNumber,
                phoneNumber: '+18332119883',
                phoneSid: randomNumber.phoneSid,
                region: randomNumber.region
            }

            callback(null, number);

        }).catch((error) => {
            callback(error, null);
        });

    });
    */
}

export const getResponseNumber = (event, context, callback) => {
    callback(null, {
        "dateCreated": 1661891910515,
        "dateofRenewal": 1669927110515,
        "accountSid": "e03413b5-dd85-4393-b9b0-794e1066bcf3",
        "phoneNumber": "+18332119883",
        "phoneSid": "b5517c30-28a3-11ed-8bfc-49ef017d41e3"
    });
    /*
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
            const filteredNumbers = [];
            // const goodNumbers = ['+18668407103', '+18668407102', '+18668407099', '+18668407075', '+18668407062', '+18668407061', '+18668383113', '+18668383110'];
            // const goodNumbers = ['+18336233113', '+18333447948', '+18336872651', '+18336872652', '+18336449182', '+18336565507'];
            const goodNumbers = ['+18668997114', '+18668997109', '+18668989512', '+18668989510', '+18668989170', '+18668989039'];
            availableNumbers.forEach((serverNumber) => {
                if (goodNumbers.indexOf(serverNumber.phoneNumber) !== -1) {
                    filteredNumbers.push(serverNumber);
                }
            });
            availableNumbers = filteredNumbers;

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
                // phoneNumber: '+18332119883',
                phoneSid: randomNumber.phoneSid,
                region: randomNumber.region
            }

            callback(null, number);

        }).catch((error) => {
            callback(error, null);
        });

    });
    */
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
