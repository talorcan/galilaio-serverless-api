import * as nodemailer from 'nodemailer';
import * as smtpTransport from 'nodemailer-smtp-transport';
import * as AWS from 'aws-sdk';
import axios from 'axios';
import { isEmpty } from 'lodash';
import LogService from '../services/log';
import { Log } from '../entities/log';

// services
import TokenService from '../services/token';

const tableName = 'GalilaioLogs';
const tableNameCache = 'GalilaioCache';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const sendEmail = (event, context, callback) => {

    try {

        let data = event.body;

        // console.log('event', event);
        console.log('data', data);

        if (!data) {
            context.fail('Email data required');
        }
        /*
        contact@micazza.com
        Qaz77136

        SMTP Host: smtp.office365.com
        SMTP Port: 587
        SSL Protocol: OFF
        TLS Protocol: ON
        SMTP Username: (your Office365 username)
        SMTP Password: (your Office365 password)
        */

        // create reusable transporter object using the default SMTP transport
        // 465
        // 	email-smtp.us-west-2.amazonaws.com
        let transporter = nodemailer.createTransport(smtpTransport({
            host: 'smtp.office365.com',
            port: 587,
            secure: false,
            auth: {
                user: 'contact@micazza.com',
                pass: 'Qaz77136'
            }
        }));

        // setup email data with unicode symbols
        const mailOptions = {
            from: data.from,
            to: data.to, // list of receivers
            replyTo: (data.replyTo ? data.replyTo : ''),
            subject: data.subject, // Subject line
            text: data.text, // plain text body
            html: data.html // html body
        };

        console.log('mail options', mailOptions);

        // send mail with defined transport object
        transporter.sendMail(mailOptions, (error, info) => {
            console.log('error 2', error);
            if (error) {
                context.fail(error);
            } else {
                context.succeed('Message Sent - ' + info.messageId);
            }
        });

    } catch (error) {
        console.log('error', error);
        context.fail(error);
    }

};

export const getLogs = (event, context, callback) => {

  const params = { 
    TableName: tableName
  };
  
  dynamoDB.scan(params, (error, res) => {  
    if (error) {
      callback(error, null);
    } else {
      let logs: Log[] = [];
      res.Items.map((log) => {
        logs.push(LogService.convertToEntity(log));
      });
      callback(null, logs);
    }
  });

}


export const setLog = (event, context, callback) => {

    const dynamoDB = new AWS.DynamoDB({
      accessKeyId: process.env.M_AWS_KEY,
      secretAccessKey: process.env.M_AWS_SECRET
    });
    
    const params: any = {
      TableName: tableName,
      Item: {
        'Id': { S: event.body.id },
        'CreatedDate': { N: new Date().getTime().toString() },
        'Body': { S: JSON.stringify(event.body.data) }
      }
    };
    
    dynamoDB.putItem(params, (error, res) => {
      if (error) {
        callback(error, null);
      } else {
        callback(null, { id: event.body.id });
      }
    });
  
  }

export const getToken = (event, context, callback) => {

  const type = event.path.id;

  console.log('type', type);

  if (type === 'message') {

    TokenService.getMessageToken().then((res) => {
      callback(null, res);
    }).catch((error) => {
      callback(error, null);
    });

  }

}

export const refreshToken = (event, context, callback) => {
  
}
