import axios from 'axios';
import * as moment from 'moment';
import UtilsService from '../services/utils';
import MessageService from '../services/message';

export const runScheduler = (event, context, callback) => {

  // const counties = [
  //   'El Dorado',
  //   'Placer',
  //   'Sacramento',
  //   'San Joaquin',
  //   'Yolo',
  //   'Stanislaus',
  //   'Merced',
  //   'Fresno',
    // 'Solano',
    // 'Marin',
    // 'Mendocino',
    // 'Napa',
    // 'Contra Costa',
    // 'Alameda',
    // 'Santa Clara'
  // ];

  // const countiesNew = [
  //   'Solano',
  //   'Marin',
  //   'Mendocino',
  //   'Napa',
  //   'Contra Costa',
  //   'Santa Clara'
  // ];

  // const counties = UtilsService.getCounties();
  const counties = [{ name: 'Placer', meta: 'placer', queryType: 1 }];
  // const classicSearchCounties = ['Fresno', 'Solano', 'Marin', 'Mendocino', 'Napa', 'Contra Costa', 'Alameda', 'Santa Clara'];

  // const priceRanges = [
  //   { start: 100000, end: 200000},
  //   { start: 200000, end: 300000},
  //   { start: 300000, end: 400000},
  //   { start: 400000, end: 500000},
  //   { start: 600000, end: 700000},
  //   { start: 800000, end: 900000},
  //   { start: 900000, end: 1000000},
  //   { start: 1000000, end: 1100000},
  //   { start: 1200000, end: 1300000},
  //   { start: 1300000, end: 1400000},
  //   { start: 1500000, end: 1600000},
  //   { start: 1600000, end: 1700000},
  //   { start: 1700000, end: 1800000},
  //   { start: 1800000, end: 1900000},
  //   { start: 1900000, end: 2000000}
  // ];

  const priceRanges = [
    { start: 400000, end: 500000}
  ];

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
        search = `((SearchPrice=${price.start}+),(SearchPrice=${price.end}-),(StatusDate=${startDate}+),(County="${countyItem.name}"),(Status=|A))`;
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
      queue.push(MessageService.sendMessage(msg, 'query'));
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
  MessageService.sendMessage(msg, 'photo').then(() => {
    callback(null, 'Photo sync started - ' + listingRid);
  })
  .catch((error) => {
    callback('Photo sync failed - ' + error, null);
  });

} 