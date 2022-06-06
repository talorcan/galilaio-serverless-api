import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import { isEmpty } from 'lodash';
import * as async from 'async';

import UserService from '../services/user';
import { UserAddress, Address } from '../entities/user';

const tableAddress = 'GalilaioAddress';
const tableUserAddresses = 'GalilaioUserAddress';
const tableUserAddressSettings = 'GalilaioUserAddressSetting';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});


// User Addresses

export const getUserAddresses = (event, context, callback) => {

    const id = event.path.id;
    const getType = event.query.type || null;

    if (!id) {
        callback('ID Required');
    }

    const paramsAddresses = {
        TableName: tableUserAddresses,
        IndexName: 'UserId-index',
        ExpressionAttributeValues: { ":u": { S: id } },
        KeyConditionExpression: "UserId = :u"
    };

    dynamoDB.query(paramsAddresses, (error: any, res: any) => {

        if (error) {
            callback(error, null);
        } else {

            // get ids
            let userAddresses: UserAddress[] = [];
            res.Items.map((userAddressDB) => {
                userAddresses.push(UserService.getUesAddressesEntity(userAddressDB));
            });

            if (getType === 'all') {

                // get addresses
                async.map(userAddresses, (userAddress: UserAddress, cb) => {

                    const params = {
                        TableName: tableAddress,
                        Key: { 'Id': { S: userAddress.addressId } }
                    };
                    dynamoDB.getItem(params, (errorAddress, resAddress) => {
                        if (!errorAddress && !isEmpty(resAddress.Item)) {
                            userAddress.address = UserService.getAddressEntity(resAddress.Item);
                            cb(null, userAddress);
                        } else {
                            cb(errorAddress, null);
                        }
                    });

                }, (errorAsync, results: Address[]) => {

                    if (errorAsync) {
                        callback(error, null);
                    } else {
                        callback(null, results);
                    }

                });

            } else {
                callback(null, userAddresses);
            }

        }

    });

}

export const getUserAddressById = (event, context, callback) => {

    const id = event.path.id;

    const params = {
        TableName: tableUserAddresses,
        Key: { 'Id': { S: id } }
    };
    dynamoDB.getItem(params, (error, result) => {

        if (error) {
            callback(error, null);
        } else {
            if (result.Item) {
                callback(null, UserService.getUesAddressesEntity(result.Item));
            } else {
                callback('No user address found', null);
            }
        }

    });

}

export const createUserAddress = (event, context, callback) => {

    const createdData = new Date().getTime().toString();
    const newId = uuid();
    const params: any = {
        TableName: tableUserAddresses,
        Item: {
            'Id': { S: newId },
            'UserId': { S: event.body.userId },
            'AddressId': { S: event.body.addressId },
            'LoanAmount': { N: event.body.loanAmount.toString() },
            'LoanBalance': { N: event.body.loanBalance.toString() },
            'LoanType': { S: event.body.loanType },
            'LoanDate': { S: event.body.loanDate },
            'RemoveMortgageInsurance': { BOOL: event.body.removeMortgageInsurance },
            'FPropertyIncrease': { N: event.body.propertyIncrease.toString() },
            'PropertyIncreaseActive': { BOOL: event.body.propertyIncreaseActive },
            'PropertyCash': { N: event.body.propertyCash.toString() },
            'PropertyCashActive': { BOOL: event.body.propertyCashActive },
            'PropertyEquity': { N: event.body.propertyEquity.toString() },
            'PropertyEquityActive': { BOOL: event.body.propertyEquityActive },
            'UpdatedDate': { N: createdData },
            'CreatedDate': { N: createdData }
        }
    };

    dynamoDB.putItem(params, (error, res) => {
        if (error) {
            callback(error, null);
        } else {
            callback(null, { id: newId });
        }
    });

}

export const updateUserAddress = (event, context, callback) => {

    try {

        const id = event.path.id;
        const data = event.body;
        const updatedDate = new Date().getTime().toString();

        console.log('data', data);

        if (!id) {
            callback('Address ID required');
        }

        if (!data) {
            callback('Address data required', null);
        }

        const paramsUpdate = {
            TableName: tableUserAddresses,
            Key: {
                "Id": { S: id }
            },
            UpdateExpression: `set 
            LoanAmount = :la, 
            LoanBalance = :lb, 
            LoanType = :lt, 
            LoanDate = :ld, 
            RemoveMortgageInsurance = :rmi, 
            PropertyIncrease = :pi, 
            PropertyIncreaseActive = :pia,
            PropertyCash = :pc, 
            PropertyCashActive = :pca, 
            PropertyEquity = :pe, 
            PropertyEquityActive = :pea, 
            UpdatedDate = :ud
        `,
            ExpressionAttributeValues: {
                ":la": { N: data.loanAmount.toString() },
                ":lb": { N: data.loanBalance.toString() },
                ":lt": { S: data.loanType },
                ":ld": { S: data.loanDate },
                ":rmi": { BOOL: data.removeMortgageInsurance },
                ":pi": { N: data.propertyIncrease.toString() },
                ":pia": { BOOL: data.propertyIncreaseActive },
                ":pc": { N: data.propertyCash.toString() },
                ":pca": { BOOL: data.propertyCashActive },
                ":pe": { N: data.propertyEquity.toString() },
                ":pea": { BOOL: data.propertyEquityActive },
                ":ud": { N: updatedDate }
            },
            ReturnValues: "UPDATED_NEW"
        }

        console.log('paramsUpdate', paramsUpdate);

        dynamoDB.updateItem(paramsUpdate, (error, res) => {
            if (error) {
                callback(error, null);
            } else {
                callback(null, res);
            }
        });

    } catch (error) {
        callback(error, null);
    }

}

export const deleteUserAddress = (event, context, callback) => {

    const id = event.path.id;
    if (!id) {
        callback('ID Required');
    }

    const params = {
        Key: { 'Id': { S: id } },
        TableName: tableUserAddresses
    };
    dynamoDB.deleteItem(params, (err, data) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, data);
        }
    });

}