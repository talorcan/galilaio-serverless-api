import * as AWS from 'aws-sdk';
import axios from 'axios';

export const createError = (event, context, callback) => {

  const errorBody = event.body;
  console.log('createError - errorBody', errorBody);

  let slackBody = {};
  if (errorBody.type === 'workflow') {
    slackBody = {
      "blocks": [
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": ":exclamation: Workflow error!"
          }
        },
        {
          "type": "divider"
        },
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": `*Workflow*\n${errorBody.workflow}`
          }
        },
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": `*Error*\n${errorBody.message}`
          }
        },
        {
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": `*Stack*\n${JSON.stringify(errorBody.stack)}`
          }
        }
      ]
    }
  }


  axios.post('SLACK_WEBHOOK_URL_REDACTED', slackBody).then(() => {
    callback(null, 'Error posted to channel');
  }).catch((error) => {
    callback(error, null);
  });

}

export const errorQueue = (event, context, callback) => {

  // SLACK_WEBHOOK_URL_REDACTED

  /*
    example:
    {
    "blocks": [
      {
        "type": "section",
        "text": {
          "type": "mrkdwn",
          "text": "API Error:"
        }
      },
      {
        "type": "section",
        "fields": [
          {
            "type": "mrkdwn",
            "text": "*Type:*\nLead"
          },
          {
            "type": "mrkdwn",
            "text": "*Date:*\nMar 10, 2015"
          },
          {
            "type": "mrkdwn",
            "text": "*Error Stack:*\nMar 10, 2015 (3 years, 5 months)"
          }
        ]
      }
    ]
  }

  */

  axios.post('SLACK_WEBHOOK_URL_REDACTED', {
    text: 'testing slack hook'
  }).then(() => {
    callback(null, 'Error posted to channel');
  }).catch((error) => {
    callback(error, null);
  });

}


