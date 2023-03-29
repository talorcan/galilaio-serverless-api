import axios from 'axios';
import * as AWS from 'aws-sdk';
import { isEmpty } from 'lodash';

const tableNameCache = 'GalilaioCache';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

interface MessageTokenBasic {
    username: string;
    password: string;
}

interface MessageToken {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
}

export default class TokenService {

    static getMessageBasicAuth = (): MessageTokenBasic => {
        return {
            username: 'e03413b5-dd85-4393-b9b0-794e1066bcf3',
            password: '29d65b8e375447239eda8b9b383c9ad0'
        }
    }

    static getMessageHeaders = (messageToken: MessageToken) => {
        return {
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${messageToken.accessToken}`
            }
        }
    }

    static getMessageToken = (): Promise<MessageToken> => {

        return new Promise((resolve, reject) => {

            // check for cache
            const cachId = `token-message`;
            const params = {
                TableName: tableNameCache,
                Key: { 'Id': { S: cachId } }
            };

            dynamoDB.getItem(params, (error, res) => {
                if (!error && !isEmpty(res)) {

                    const resBody: any = JSON.parse(res.Item.Body.S);

                    console.log("resBody", resBody);

                    // found item
                    // check timestamp
                    // token is only good for 24 hours
                    const currentTD = new Date().getTime();
                    const createdTS = parseInt(res.Item.CreatedDate.N);
                    if ((currentTD - createdTS) < (1800 * 1000)) {
                        // token is still good
                        resolve(resBody);
                    } else if ((currentTD - createdTS) <= (86400 * 1000)) {
                        // use refresh token
                        axios.post('https://api-beta.ytel.com/auth/v2/token/', {
                            "grantType": "refresh_token",
                            "refreshToken": resBody.refreshToken
                        }).then((resRefresh) => {

                            const paramsUpdate = {
                                TableName: tableNameCache,
                                Key: {
                                    "Id": { S: cachId }
                                },
                                UpdateExpression: "set Body = :b, CreatedDate = :c",
                                ExpressionAttributeValues: {
                                    ":b": { S: JSON.stringify(resRefresh.data) },
                                    ":c": { N: new Date().getTime().toString() }
                                },
                                ReturnValues: "UPDATED_NEW"
                            }

                            dynamoDB.updateItem(paramsUpdate, (error, res) => {
                                if (error) {
                                    reject(error);
                                } else {
                                    resolve(resRefresh.data);
                                }
                            });

                        });

                    } else {

                        // refresh expired
                        axios.post('https://api-beta.ytel.com/auth/v2/token/', {
                            "captcha": "",
                            "grantType": "resource_owner_credentials",
                            "password": process.env.YTEL_PASSWORD,
                            "refreshToken": "",
                            "username": process.env.YTEL_USERNAME
                        }).then((resNew) => {

                            const paramsUpdate = {
                                TableName: tableNameCache,
                                Key: { "Id": { S: cachId } },
                                UpdateExpression: "set Body = :b, CreatedDate = :c",
                                ExpressionAttributeValues: {
                                    ":b": { S: JSON.stringify(resNew.data) },
                                    ":c": { N: new Date().getTime().toString() }
                                },
                                ReturnValues: "UPDATED_NEW"
                            }
                            dynamoDB.updateItem(paramsUpdate, (error, res) => {
                                if (error) {
                                    reject(error);
                                } else {
                                    resolve(resNew.data);
                                }
                            });

                        }).catch(() => {
                            reject('Error getting message token');
                        });

                    }

                } else {

                    // never been cached
                    axios.post('https://api-beta.ytel.com/auth/v2/token/', {
                        "captcha": "",
                        "grantType": "resource_owner_credentials",
                        "refreshToken": "",
                        "username": process.env.YTEL_USERNAME,
                        "password": process.env.YTEL_PASSWORD
                    }).then((resNew) => {

                        const params: any = {
                            TableName: tableNameCache,
                            Item: {
                                'Id': { S: cachId },
                                'CreatedDate': { N: new Date().getTime().toString() },
                                'Body': { S: JSON.stringify(resNew.data) }
                            }
                        };
                        dynamoDB.putItem(params, (error, res) => {
                            if (error) {
                                reject(error);
                            } else {
                                resolve(resNew.data)
                            }
                        });


                    }).catch(() => {
                        reject('Error getting message token');
                    });

                }

            });

        });


    }

}