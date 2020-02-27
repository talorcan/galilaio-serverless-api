import axios from 'axios';

/*

ytel
all POST

- d8d01ad0-58ea-11ea-ab46-072231336c4d

*/

const tableMessageGroup = 'GalilaioMessageGroup';
const tableMessages = 'GalilaioMessage';

import TokenService from '../services/token';

export const sendMessage = (event, context, callback) => {
    // https://api.ytel.com/api/v3/sms/sendsms.json

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/sms/sendsms.json', {
        From: '+19259623762',
        To: '+17609852619',
        Body: 'Test Message'
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });

}

export const getMessageById = (event, context, callback) => {
    // https://api.ytel.com/api/v3/sms/viewsms.json
    // details
    // https://api.ytel.com/api/v3/sms/viewdetailsms.json

    const messageId = event.path.id;
    if (!messageId) {
        callback('Message ID Required');
    }

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/sms/viewsms.json', {
        MessageSid: messageId
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });


    
}

export const getMessages = (event, context, callback) => {
    //https://api.ytel.com/api/v3/sms/listsms.json

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/sms/listsms.json', {
        Page: '',
        PageSize: '',
        From: '',
        To: '',
        DateSent: ''
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });

}

export const getIncomingMessages = (event, context, callback) => {
    // https://api.ytel.com/api/v3/sms/getinboundsms.json

    const config = { 
        auth: TokenService.getMessageBasicAuth() 
    };

    axios.post('https://api.ytel.com/api/v3/sms/getinboundsms.json', {
        Page: '',
        PageSize: '',
        From: '',
        To: '',
        DateSent: ''
    }, config).then((res) => {
        callback(null, res.data);
    }).catch((error) => {
        callback(error, null);
    });

}


export const hookIncomingMessage = (event, context, callback) => {

    // get body
    const data = event.body;

    /*
        To: +19793302841
        Price: 0.0075
        Time: 2018-08-28 21:23:32
        Method: POST
        DateSent: 2018-08-28 21:23:32
        MessageSid: 9d3ed970-a08-11e8-9936-413fe38766e4
        From: +19498423767
        Text: Testing Inbound
        Action: <http://requestbin.com/1nlbm2h1>
        Status: succes
    */

    // get body




}
