import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const importContacts = (event, context, callback) => {

  if (event.Records && event.Records.length) {
    // importing one message at a time right now
    const message = event.Records[0];
    const messageBody = JSON.parse(message.body);
    const campaignId = messageBody.campaignId;
    const data = messageBody.data;

    // bulk import of 25
    const importItems = [];

    data.forEach((row) => {

      const item = {
        PutRequest: {
          Item: {
            'Id': { S : uuid() },
            'CampaignId': { S: campaignId },
            'FubId': { S: (row.fubId ? row.fubId : '0') },
            'FirstName': { S: row.firstName },
            'MiddleName': { S: (row.middleName ? row.middleName : 'null') },
            'LastName': { S: row.firstName },
            'PhoneNumber': { S: row.phoneNumber },
            'Email': { S: (row.email ? row.email : 'null') },
            'Address': { S: (row.address ? row.address : 'null') },
            'City': { S: (row.city ? row.city : 'null') },
            'State': { S: (row.state ? row.state : 'null') },
            'Zip': { S: (row.zip ? row.zip : 'null') },
            'Agent': { S: (row.agent ? row.agent : 'null') },
            'Lender': { S: (row.lender ? row.lender : 'null') },
            'LoanAmount': { N: (row.loanAmount ? row.loanAmount : '0') },
            'LoanType': { S: (row.loanType ? row.loanType : 'null') },
            'HomeValue': { S: (row.homeValue ? row.homeValue : '0') },
            'Status': { S: 'new' },
            'CreatedDate': { N: new Date().getTime().toString() }
          }
        }
      };

      importItems.push(item);

    });

    const params = {
      RequestItems: {
        'GalilaioCampaignContact' : importItems
      }
    };
    dynamoDB.batchWriteItem(params, (err, res) => {

      if (err) {
        callback(err, null);
      } else {
        callback(null, res);
      }
        
    });

  }

  

}