import axios from 'axios';
import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { isEmpty } from 'lodash';
import * as async from 'async';

export const sendNotification = (event, context, callback) => {

    const data = event.body;

    if (!data) {
        return callback('Notification data required', null);
    }
    if (!data.email) {
        return callback('Email required', null);
    }
    if (!data.firstName) {
        return callback('First Name required', null);
    }
    if (!data.lastName) {
        return callback('Last Name required', null);
    }
    if (!data.type) {
        return callback('Type required', null);
    }

    /*
    types:
    prospect
    */

    /*
    - find campaign
    - update status and disposition
    - send notification, if needed
    */

    callback(null, {
        status: 'success'
    });

}