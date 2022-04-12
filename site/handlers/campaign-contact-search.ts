import axios from 'axios';

import { Campaign } from '../entities/campaign';
import CampaignService from '../services/campaign';
import CampaignContactService from '../services/campaign-contact';
import AuthService from '../../common/auth';

export const campaignContactStream = async (event, context) => {

  const url = `${process.env.ELASTIC_SEARCH_URL}/campaign-contacts/contact/`;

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

      const newCampaign = CampaignContactService.getCampaignContactEntity(document);

      console.log('New DB document', newCampaign)
      await axios.put(url + id, newCampaign, {
        auth: {
          username: process.env.ES_USERNAME,
          password: process.env.ES_PASSWORD
        }
      });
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
export const campaignContactQuery = async (event, context) => {

  const query = event.query;
  const principalId = event.principalId;
  const url = `${process.env.ELASTIC_SEARCH_URL}/campaign-contacts/contact/_search`;


  console.log('url', url);

  if (!query.q) {
    return { error: 'Search query required' };
  }

  // only return contacts you have access too



  const searchRes = await axios.get(`${url}?q=${query.q}`, {
    auth: {
      username: process.env.ES_USERNAME,
      password: process.env.ES_PASSWORD
    }
  });

  return searchRes.data;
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

// full text search
{
  "query": {
    "match": {
      "firstName": {
        "query" : "KAREN"
      }
    }
  }
}
{
  "query": {
    "multi_match": {
        "query" : "KAREN"
        , "fields": ["firstName","lastName"]
    }
  }
}
// multiple terms same field
{
  "query": {
        "bool": {
            "must" : [
                { "match": { "campaignId": "f2e001b0-64bf-11eb-b00c-3957664403ad" }},
                { "match": { "campaignId": "9ed65040-6570-11eb-9ff3-b551ba0a1e96" }}
            ]
        }
  }
}
// search by ids
{
    "query": {
        "ids" : {
            "values" : ["1", "4"]
        }
    }
}
// basic match
{
    "query": {
      "match": { "status": "clickThrough" }
    }
}
{
  "query": { 
    "bool": { 
      "must": [
        { "match": { "title":   "Search"        }},
        { "match": { "content": "Elasticsearch" }}
      ],
      "filter": [ 
        { "term":  { "status": "published" }},
        { "range": { "publish_date": { "gte": "2015-01-01" }}}
      ]
    }
  }
}

{
   "query": {
      "terms": {
         "campaignId": [
            "9ed65040-6570-11eb-9ff3-b551ba0a1e96",
            "f2e001b0-64bf-11eb-b00c-3957664403ad"
         ]
      }
   }
}
// query string
{
  "query": {
    "query_string": {
      "query": "(f2e001b0-64bf-11eb-b00c-3957664403ad) OR (9ed65040-6570-11eb-9ff3-b551ba0a1e96)",
      "fields": [
        "campaignId"
      ]
    }
  }
}
// fuzzy
{
  "query": {
    "fuzzy": {
      "state": {
        "value": "CA",
        "fuzziness": "2"
      }
    }
  },
  "size": 20
}
*/
export const campaignContactQueryPost = async (event, context) => {

  try {

    const data = event.body;
    const principalId = event.principalId;
    const url = `${process.env.ELASTIC_SEARCH_URL}/campaign-contacts/contact/_search`;

    if (!data) {
      return { error: 'Search body required' };
    }

    // if (!AuthService.hasRole(event, ['admin', 'superadmin'])) {
    //     const campaignsRes: any = await CampaignService.getCampaignsByUserId(principalId, null);
    //     campaignsRes.results.forEach((campaign: Campaign) => {
    //         data.query.bool.must.push({
    //             match: {
    //                 campaignId: campaign.id
    //             }
    //         })
    //     });
    // }

    console.log('query data', data);

    const searchRes = await axios.post(url, data, {
      auth: {
        username: process.env.ES_USERNAME,
        password: process.env.ES_PASSWORD
      }
    });

    return searchRes.data;

  } catch (error) {
    console.log(error);
    return {
      error: 'search failed'
    }
  }

}