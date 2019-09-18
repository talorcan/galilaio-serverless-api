import * as AWS from 'aws-sdk';
import { County } from '../entities/county';

const cloudWatchLogs = new AWS.CloudWatchLogs({
  region: process.env.M_AWS_REGION,
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export default class UtilsService {

  // static getCounties = (): County[] => {
  //   return [
  //     { name: 'Sacramento', meta: 'sacramento', queryType: 1 },
  //     { name: 'Placer', meta: 'placer', queryType: 1 },
  //     { name: 'El Dorado', meta: 'el-dorado', queryType: 1 },
  //     { name: 'Yolo', meta: 'yolo', queryType: 1 },
  //     { name: 'San Joaquin', meta: 'san-joaquin', queryType: 1 },
  //     { name: 'Fresno', meta: 'fresno', queryType: 2 },
  //     { name: 'Solano', meta: 'solano', queryType: 2 },
  //     { name: 'Marin', meta: 'marin', queryType: 2 },
  //     { name: 'Mendocino', meta: 'mendocino', queryType: 2 },
  //     { name: 'Napa', meta: 'napa', queryType: 2 },
  //     { name: 'Contra Costa', meta: 'contra-costa', queryType: 2 },
  //     { name: 'Alameda', meta: 'alameda', queryType: 2 },
  //     { name: 'Santa Clara', meta: 'santa-clara', queryType: 2 }
  //   ];
  // }

  static getCounties = (): County[] => {
    return [
      { name: 'Sacramento', meta: 'sacramento', queryType: 1 },
      { name: 'El Dorado', meta: 'el-dorado', queryType: 1 },
      { name: 'Yolo', meta: 'yolo', queryType: 1 },
      { name: 'San Joaquin', meta: 'san-joaquin', queryType: 1 },
      { name: 'Fresno', meta: 'fresno', queryType: 2 },
      { name: 'Solano', meta: 'solano', queryType: 2 },
      { name: 'Marin', meta: 'marin', queryType: 2 },
      { name: 'Mendocino', meta: 'mendocino', queryType: 2 },
      { name: 'Napa', meta: 'napa', queryType: 2 },
      { name: 'Contra Costa', meta: 'contra-costa', queryType: 2 },
      { name: 'Alameda', meta: 'alameda', queryType: 2 },
      { name: 'Santa Clara', meta: 'santa-clara', queryType: 2 }
    ];
  }

  static createLogStream = (group: string, name: string) => {
    return new Promise((resolve, reject) => {
      try {
        const params: any = {
          logGroupName: group,
          logStreamName: name
        };
        cloudWatchLogs.createLogStream(params, (error, data) => {
          if (error) {
            reject(error);
          } else {
            resolve(data);
          }
        });
      } catch(error) {
        reject(error);
      }
    });
  }

  static startLogStream = (msg: string, group: string, name: string) => {
    
    return new Promise((resolve, reject) => {

      try {
        const params: any = {
          logEvents: [
            {
              message: msg,
              timestamp: new Date().getTime().toString()
            }
          ],
          logGroupName: group,
          logStreamName: name
        };
        cloudWatchLogs.putLogEvents(params, (error, data) => {
          if (error) {
            reject(error);
          } else {
            resolve(data);
          }
        });
      } catch(error) {
        reject(error);
      }
    });
  }

  static logEvent = (msg: string, group: string, name: string) => {

    // check if group exists
    const describeLogStreamsParams = {
      logGroupName: group,
      logStreamNamePrefix: name 
    }

    console.log('describeLogStreamsParams', describeLogStreamsParams);

    cloudWatchLogs.describeLogStreams(describeLogStreamsParams, (err, data) => {
      if (err) {
        console.log ('Error during describe log streams:', err);
      } else {

        console.log('data', data);

        const token = (data.logStreams.length ? data.logStreams[0].uploadSequenceToken : null);

        if (!token) {
          // create new stream
          console.log('create new');
          cloudWatchLogs.createLogStream({
            logGroupName: group,
            logStreamName: name
          }, (error, data) => {
            if (error) {
              console.log('create error', error)
            } else {
              const params: any = {
                logEvents: [
                  {
                    message: msg,
                    timestamp: new Date().getTime().toString()
                  }
                ],
                logGroupName: group,
                logStreamName: name,
              };
              cloudWatchLogs.putLogEvents(params, (error, data) => {
                console.log('logged', data);
              });
            }
          });
        } else {
          console.log('append', token);
          const params: any = {
            logEvents: [
              {
                message: msg,
                timestamp: new Date().getTime().toString()
              }
            ],
            logGroupName: group,
            logStreamName: name,
            sequenceToken: token
          };
          cloudWatchLogs.putLogEvents(params, (error, data) => {
            console.log('logged', data);
          });
        }
      }
    });
  }

  static getSequenceToken = () => {

  }


  static generateRandomToken = (): string => {
    return (Math.random().toString(36).substr(2)) + (Math.random().toString(36).substr(2))
  }

}