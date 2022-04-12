import axios from 'axios';
import * as moment from 'moment';
import UtilsService from '../services/utils';
import MessageService from '../services/message';

export const runScheduler = (event, context, callback) => {

  const counties = [
    { name: 'Alameda', meta: 'alameda', queryType: 2, region: 3 },
    { name: 'Amador', meta: 'amador', queryType: 2, region: 3 },
    { name: 'Contra Costa', meta: 'contra-costa', queryType: 2, region: 3 },
    { name: 'Marin', meta: 'marin', queryType: 2, region: 3 },

    { name: 'El Dorado', meta: 'el-dorado', queryType: 2, region: 3 },
    { name: 'Mendocino', meta: 'mendocino', queryType: 2, region: 3 },
    { name: 'Merced', meta: 'merced', queryType: 2, region: 3 },
    { name: 'Monterey', meta: 'monterey', queryType: 2, region: 3 },
    { name: 'Napa', meta: 'napa', queryType: 2, region: 3 },

    { name: 'Nevada', meta: 'nevada', queryType: 2, region: 3 },
    { name: 'Placer', meta: 'placer', queryType: 2, region: 3 },
    { name: 'Sacramento', meta: 'sacramento', queryType: 2, region: 3 },
    { name: 'San Benito', meta: 'san-benito', queryType: 2, region: 3 },
    { name: 'San Francisco', meta: 'san-francisco', queryType: 2, region: 3 },

    { name: 'San Joaquin', meta: 'san-joaquin', queryType: 2, region: 3 },
    { name: 'San Mateo', meta: 'san-mateo', queryType: 2, region: 3 },
    { name: 'Santa Clara', meta: 'santa-clara', queryType: 2, region: 3 },
    { name: 'Santa Cruz', meta: 'santa-cruz', queryType: 2, region: 3 },
    { name: 'Solano', meta: 'solano', queryType: 2, region: 3 },
    { name: 'Sonoma', meta: 'sonoma', queryType: 2, region: 3 },
    { name: 'Stanislaus', meta: 'stanislaus', queryType: 2, region: 3 },
    { name: 'Yolo', meta: 'yolo', queryType: 2, region: 3 },
  ];

  const priceRanges = [
    { start: 300000, end: 400000 },
    { start: 400000, end: 500000 },
    { start: 600000, end: 700000 },
    { start: 800000, end: 900000 },
    { start: 900000, end: 1000000 },
    { start: 1000000, end: 1100000 },
    { start: 1200000, end: 1300000 },
    { start: 1300000, end: 1400000 },
    { start: 1500000, end: 1600000 },
    { start: 1600000, end: 1700000 },
    { start: 1700000, end: 1800000 },
    { start: 1800000, end: 1900000 },
    { start: 1900000, end: 2000000 },
    { start: 2100000, end: 2200000 },
    { start: 2200000, end: 2300000 },
    { start: 2300000, end: 2400000 },
    { start: 2400000, end: 2500000 },
    { start: 2500000, end: 2600000 },
    { start: 2600000, end: 2700000 },
    { start: 2700000, end: 2800000 },
    { start: 2800000, end: 2900000 },
    { start: 2900000, end: 3000000 }
  ];

  // const priceRanges = [
  //   { start: 300000, end: 400000 }
  // ];

  const logGroup = 'rets-scheduler';
  const today = moment().format('YYYY-MM-DD');
  const startDate = moment().subtract(30, 'days').format('YYYY-MM-DD');
  const logStream = `scheduler-${today}`;

  // build run array
  const queue = [];
  counties.forEach((countyItem) => {
    priceRanges.forEach((price) => {
      let importId = `${today}-${countyItem.name}`;
      importId = importId.replace(' ', '-');
      let search = `((SearchPrice=${price.start}+),(SearchPrice=${price.end}-),(StatusDateIDX=${startDate}+),(County="${countyItem.name}"),(StatusIDX=|A))`;
      if (countyItem.queryType === 2) {
        search = `((ListingPrice=${price.start}+),(ListingPrice=${price.end}-),(StatusDate=${startDate}+),(County="${countyItem.name}"),(Status=|A),(ListingRid=0+))`;
      }
      const msg = {
        query: search,
        params: {
          priceStart: price.start,
          priceEnd: price.end,
          date: startDate,
          county: countyItem.name,
          importId: importId
        },
        logging: {
          group: logGroup,
          stream: logStream
        }
      };
      // add to queue
      queue.push(MessageService.sendMessage(msg, 'query', 'dev'));
    });
  });

  UtilsService.logEvent(`Scheduler Started - Start Date: ${startDate} - Messages: ${queue.length}`, logGroup, logStream);
  // run queue
  Promise.all(queue).then((res) => {
    callback(null, res);
  });

}

export const syncListingPhotos = (event, context, callback) => {
  const listingRid = event.path.id;
  if (!listingRid) {
    callback('Listing ID required');
  }

  /*
  90374545
  
  */

  const today = moment().format('YYYY-MM-DD');
  const logGroup = 'rets-scheduler';
  const logStream = `scheduler-${today}`;
  const msg = {
    listingRid: listingRid,
    logging: {
      group: logGroup,
      stream: logStream
    }
  }

  UtilsService.logEvent(`Photo Sync Started - ListingId: ${listingRid}`, logGroup, logStream);
  MessageService.sendMessage(msg, 'photo', 'dev').then(() => {
    callback(null, 'Photo sync started - ' + listingRid);
  })
    .catch((error) => {
      callback('Photo sync failed - ' + error, null);
    });

}