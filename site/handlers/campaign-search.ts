import axios from 'axios';

import CampaignService from '../services/campaign';

export const campaignStream = async (event, context) => {

    const url = `${process.env.ELASTIC_SEARCH_URL}/campaigns/campaign/`;

    let count = 0;
    for (const record of event.Records) {
        console.log(record.eventID);
        console.log(record.eventName);

        const id = record.dynamodb.Keys.Id.S;
        if (record.eventName == 'REMOVE') {
            await axios.delete(url + id);
            return 'Item removed'
        } else {

            const document = record.dynamodb.NewImage;
            console.log('DB document', document);

            const newCampaign = CampaignService.getCampaignEntity(document);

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
export const campaignQuery = async (event, context) => {

    const query = event.query;
    const url = `${process.env.ELASTIC_SEARCH_URL}/campaigns/campaign/_search`;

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
        parsed.push(hit._source);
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
export const campaignQueryPost = async (event, context) => {

    const data = event.body;
    const url = `${process.env.ELASTIC_SEARCH_URL}/campaigns/campaign/_search`;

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
        parsed.push(hit._source);
    });

    return {
        results: parsed,
        total: hits.total.value
    };

}