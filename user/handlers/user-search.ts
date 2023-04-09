import axios from 'axios';
import * as AWS from 'aws-sdk';
import * as async from 'async';

import UserService from '../services/user';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});
const table = 'GalilaioUser';

export const userStream = async (event, context) => {

    const url = `${process.env.ELASTIC_SEARCH_URL}/users/user/`;

    let count = 0;
    for (const record of event.Records) {
        console.log(record.eventID);
        console.log(record.eventName);

        const id = record.dynamodb.Keys.UserId.S;
        if (record.eventName == 'REMOVE') {
            await axios.delete(url + id, {
                auth: {
                    username: process.env.ES_USERNAME,
                    password: process.env.ES_PASSWORD
                }
            });
            return 'Item removed'
        } else {

            const document = record.dynamodb.NewImage;
            console.log('DB document', document);

            const newCampaign = UserService.getUserEntity(document);

            console.log('New DB document', newCampaign)
            await axios.put(url + id, newCampaign, {
                auth: {
                    username: process.env.ES_USERNAME,
                    password: process.env.ES_PASSWORD
                }
            })
        }
        count += 1;
    }

    return `Successfully processed ${count} records.`;

}

/*
q=type:heartRate&sort=createdDate:desc
q=type:(heartRate OR gyroscope)&sort=createdDate:desc
q=type:in heart
*/
export const userQuery = async (event, context) => {

    const query = event.query;
    const url = `${process.env.ELASTIC_SEARCH_URL}/users/user/_search`;

    if (!query.q) {
        return { error: 'Search query required' };
    }

    const parsed = [];
    const searchRes = await axios.get(`${url}?q=${query.q}`, {
        auth: {
            username: process.env.ES_USERNAME,
            password: process.env.ES_PASSWORD
        }
    });

    const hits = searchRes.data.hits;
    hits.hits.forEach((hit) => {
        parsed.push(UserService.getUserEntityES(hit._source));
    });

    return {
        results: parsed,
        total: hits.total.value
    };
}

/*
{
    "query": {
        "multi_match": {
            "query": "",
            "fields": ["id", "type"]
        }
    },
    "_source": ["id", "type", "createdDate"]
}
*/
export const userQueryPost = async (event, context) => {

    try {
        const data = event.body;
        const url = `${process.env.ELASTIC_SEARCH_URL}/users/user/_search`;

        console.log('url', url);

        if (!data) {
            return { error: 'Search body required' };
        }

        const parsed = [];
        const searchRes = await axios.post(url, data, {
            auth: {
                username: process.env.ES_USERNAME,
                password: process.env.ES_PASSWORD
            }
        });

        const hits = searchRes.data.hits;
        hits.hits.forEach((hit) => {
            parsed.push(UserService.getUserEntityES(hit._source));
        });

        return {
            results: parsed,
            total: hits.total.value
        };
    } catch (error) {
        return error;
    }

}

export const userStreamImport = (event, context, callback) => {

    const url = `${process.env.ELASTIC_SEARCH_URL}/users/user/`;

    const params = {
        TableName: table
    };
    dynamoDB.scan(params, (error, result: AWS.DynamoDB.ScanOutput) => {
        if (error) {
            callback(error, null);
        } else {

            async.map(result.Items, (item, cb) => {

                const id = item.UserId.S;
                console.log('adding user - ', id);
                const newUser = UserService.getUserEntity(item);
                axios.put(url + id, newUser, {
                    auth: {
                        username: process.env.ES_USERNAME,
                        password: process.env.ES_PASSWORD
                    }
                }).then(() => {
                    cb(null, id);
                }).catch((error) => {
                    cb(error, null);
                })


            }, (err, res) => {
                if (err) {
                    callback(err, null);
                } else {
                    callback(null, res);
                }
            });

        }
    });

}