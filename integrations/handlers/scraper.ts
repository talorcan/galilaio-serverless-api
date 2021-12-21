import * as AWS from 'aws-sdk';

import ScraperService from '../services/scraper';

const dynamoDB = new AWS.DynamoDB({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
});

export const scrapeAddress = async (event, context) => {

    const id = event.path.id;
    if (!id) {
        return ({
            errorMessage: 'ID required'
        });
    }

    const params = { 
        TableName: 'GalilaioAddress',
        Key: { 'Id': { S: id } }
      };

    const addressRes = await dynamoDB.getItem(params).promise();
    console.log('addressRes', addressRes);
    const searchAddress = addressRes.Item.Address.S;

    const path = await ScraperService.getPath(searchAddress, true);
    if (!path) {
        return ({
            errorMessage: 'Address not found'
        });
    }

    console.log('path', path);

    const stats = await ScraperService.getStats(path, '');

    console.log('stats', stats);

    return stats;

}

export const scrapeAddressSearch = async (event, context) => {

    const address = event.query.address;
    if (!address) {
        return ({
            errorMessage: 'Address required'
        });
    }

    const path = await ScraperService.getPath(address, true);
    if (!path) {
        return ({
            errorMessage: 'Address not found'
        });
    }

    console.log('path', path);

    const stats = await ScraperService.getStats(path, '');

    console.log('stats', stats);

    return stats;


}

