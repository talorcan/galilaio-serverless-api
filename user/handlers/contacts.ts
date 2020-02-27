import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import * as parse from 'csv-parse';
import * as fs from 'fs';
import * as async from 'async';
// entites
import { Contact } from '../entities/contact';
// services
import ContactService from '../services/contact';
// data
import { contacts } from '../data/contacts';

const table = 'GalilaioContact';
const index = 'PKey-index';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const getContacts = (event, context, callback) => {
  const params = {
    TableName: table
  };
  dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let contacts: Contact[] = [];
      result.Items.map((company) => {
        contacts.push(ContactService.getContactEntity(company))
      })
      callback(null, contacts);
    }
  });
}

export const getContactById = (event, context, callback) => {
  
  const contactId = event.path.id;
  if (!contactId) {
    callback('Contact ID required');
  }

  const params = {
    TableName: table,
    Key: { 'Id': { S: contactId } }
  };

  dynamoDB.getItem(params, (error, result) => {
    if (error) {
      callback(error, null);
    } else {
      if (result.Item) {
        callback(null, ContactService.getContactEntity(result.Item));
      } else {
        callback('No contact found', null);
      }
    }
  });

}

export const createContact = (event, context, callback) => {
  const data = event.body;

  if (!data) {
    callback('User data required', null);
  }

  const id = (data.id ? data.id : uuid());
  
  //
  // check if exists
  //
  
  const params = {
    TableName: table,
    Item: {
      'Id': { S: id },
      'FirstName': { S: data.firstName },
      'LastName': { S: data.lastName },
      'Phone': { S: data.phone },
      'Address': { S: (data.address ? data.address : 'null') },
      'City': { S: (data.city ? data.city : 'null') },
      'RecentTouch': { S: (data.recentTouch ? data.recentTouch : 'null') },
      'PKey': { N: (data.pKey ? data.pKey : 'null') },
      'Tag': { S: (data.tag ? data.tag : 'user') },
      'Email': { S: (data.email ? data.email : 'null') },
      'InterestRate': { N: (data.interestRate ? data.interestRate : 'null') },
      'DateClosed': { S: (data.dateClosed ? data.dateClosed : 'null') },
      'LoanType': { S: (data.loanType ? data.loanType : 'null') },
    }
  };
  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id: id });
    }
  });
}

export const updateContact = (event, context, callback) => {
  const id = event.path.id;
  if (!id) {
    callback('ID required');
  }

  const paramsUpdateInvoice = {
    TableName: table,
    Key:{
      "Id": { S: id }
    },
    UpdateExpression: "set Estimate = :e, LoanBalance = :b, Address = :a, UpdatedDate = :u",
    ExpressionAttributeValues:{
        ":e" : { N: event.body.estimate.toString() },
        ":b" : { N: event.body.loanBalance.toString() },
        ":a" : { S: event.body.address },
        ":u" : { N: new Date().getTime().toString() }
    },
    ReturnValues:"UPDATED_NEW"
  }

  dynamoDB.updateItem(paramsUpdateInvoice, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, id);
    }
  });

}

export const deleteContact = (event, context, callback) => {
  // TODO  
}

export const importContacts = (event, context, callback) => {
  
  // var csv_filename = "./CSV.csv";
  // rs = fs.createReadStream(csv_filename);

  parse(contacts, {columns: false, relax_column_count: true}, (err, output) => {

    // console.log(err);
    // console.log(output);
  
    if (!output) {
      callback('No data to parse', null);
      return;
    }

    const contacts = [];

    // remove headers
    // output.splice(0, 2);
    // headers = headers[0];

    output.splice(0, 2);

    const split_arrays = []; 
    const size = 25;

    while (output.length > 0) {

      let cur25 = output.splice(0, size);
      let item_data = [];
      for (var i = cur25.length - 1; i >= 0; i--) {
        
        if (cur25[i][0] && cur25[i][1]) {
          const item = {
            PutRequest: {
              Item: {
                'Id': { S : uuid() },
                'FirstName': { S: cur25[i][0].trim() },
                'LastName': { S: cur25[i][1].trim() },
                'Phone': { S: cur25[i][2] ? cur25[i][2].trim() : 'null' },
                'Address': { S: (cur25[i][3] ? cur25[i][3].trim() : 'null') },
                'City': { S: (cur25[i][4] ? cur25[i][4].trim() : 'null') },
                'RecentTouch': { S: (cur25[i][5] ? cur25[i][5].trim() : 'null') },
                'PKey': { N: (cur25[i][6] ? cur25[i][6].trim() : '0') },
                'Tag': { S: (cur25[i][7] ? cur25[i][7].trim() : 'null') },
                'Email': { S: (cur25[i][8] ? cur25[i][8].trim() : 'null') },
                'InterestRate': { N: (cur25[i][9] ? cur25[i][9].trim() : '0') },
                'DateClosed': { S: (cur25[i][10] ? cur25[i][10].trim() : 'null') },
                'LoanType': { S: (cur25[i][11] ? cur25[i][11].trim() : 'null') },
              }
            }
          };
          item_data.push(item);
        }

      }

      split_arrays.push(item_data);

    }

    const params = {
        RequestItems: {
          'GalilaioContact' : split_arrays[0]
        }
    }
    //console.log('params', split_arrays[0][0]);
    // callback(null, split_arrays[0][0]);
    // dynamoDB.batchWriteItem(params, (err, res) => {
    //     if (err) {
    //       callback(err, null);
    //     } else {
    //       callback(null, split_arrays[0][0]);
    //     }
        
    // });

    let chunk_no = 0;
    async.each(split_arrays, (item_data, cb) => {
        const params = {
            RequestItems: {
                "GalilaioContact" : item_data
            }
        }
        dynamoDB.batchWriteItem(params, (err, res) => {
            if (err) {
                console.log(err);
                console.log('Fail chunk #' + chunk_no);
            }
            chunk_no++;
            cb();
        });

    }, () => {
        // run after loops
        console.log('all data imported....');
        callback(null, chunk_no);

    });

  });

}