import axios from 'axios';
import LeadService from '../services/lead';

export const leadStream = async (event, context) => {

  const url = `${process.env.ELASTIC_SEARCH_URL}/leads/lead/`;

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

      const newLead = LeadService.getLeadEntity(document);

      console.log('New DB document', newLead)
      await axios.put(url + id, newLead, {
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

export const leadQueryPost = async (event, context) => {

  try {

    const data = event.body;
    const url = `${process.env.ELASTIC_SEARCH_URL}/leads/lead/_search`;

    if (!data) {
      return { error: 'Search body required' };
    }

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
