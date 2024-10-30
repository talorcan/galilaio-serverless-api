import * as nodemailer from 'nodemailer';
import * as smtpTransport from 'nodemailer-smtp-transport';
import * as AWS from 'aws-sdk';
import { v1 as uuid } from 'uuid';
import axios from 'axios';
import { isEmpty } from 'lodash';
import LogService from '../services/log';
import { Log } from '../entities/log';


// services
// import TokenService from '../services/token';

const tableName = 'GalilaioLog';
const tableNameCache = 'GalilaioCache';

const dynamoDB = new AWS.DynamoDB({
  accessKeyId: process.env.M_AWS_KEY,
  secretAccessKey: process.env.M_AWS_SECRET
});

export const testing = (event, context, callback) => {
  callback('error', null);
}

export const createEmailTemplate = (event, context, callback) => {

  // https://onlinetexttools.com/json-stringify-text
  // {{email}}
  // {{password}}
  // {{url}}

  var params = {
    Template: {
      TemplateName: 'homewize_signup', /* required */
      HtmlPart: "<!DOCTYPE HTML PUBLIC \"-//W3C//DTD XHTML 1.0 Transitional //EN\" \"http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd\">\n<html xmlns=\"http://www.w3.org/1999/xhtml\" xmlns:v=\"urn:schemas-microsoft-com:vml\" xmlns:o=\"urn:schemas-microsoft-com:office:office\">\n\n<head>\n  <!--[if gte mso 9]>\n<xml>\n  <o:OfficeDocumentSettings>\n    <o:AllowPNG/>\n    <o:PixelsPerInch>96</o:PixelsPerInch>\n  </o:OfficeDocumentSettings>\n</xml>\n<![endif]-->\n  <meta http-equiv=\"Content-Type\" content=\"text/html; charset=UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <meta name=\"x-apple-disable-message-reformatting\">\n  <!--[if !mso]><!-->\n  <meta http-equiv=\"X-UA-Compatible\" content=\"IE=edge\">\n  <!--<![endif]-->\n  <title></title>\n\n  <style type=\"text/css\">\n    table,\n    td {\n      color: #000000;\n    }\n    \n    a {\n      color: #0000ee;\n      text-decoration: underline;\n    }\n    \n    @media only screen and (min-width: 620px) {\n      .u-row {\n        width: 600px !important;\n      }\n      .u-row .u-col {\n        vertical-align: top;\n      }\n      .u-row .u-col-100 {\n        width: 600px !important;\n      }\n    }\n    \n    @media (max-width: 620px) {\n      .u-row-container {\n        max-width: 100% !important;\n        padding-left: 0px !important;\n        padding-right: 0px !important;\n      }\n      .u-row .u-col {\n        min-width: 320px !important;\n        max-width: 100% !important;\n        display: block !important;\n      }\n      .u-row {\n        width: calc(100% - 40px) !important;\n      }\n      .u-col {\n        width: 100% !important;\n      }\n      .u-col>div {\n        margin: 0 auto;\n      }\n    }\n    \n    body {\n      margin: 0;\n      padding: 0;\n    }\n    \n    table,\n    tr,\n    td {\n      vertical-align: top;\n      border-collapse: collapse;\n    }\n    \n    p {\n      margin: 0;\n    }\n    \n    .ie-container table,\n    .mso-container table {\n      table-layout: fixed;\n    }\n    \n    * {\n      line-height: inherit;\n    }\n    \n    a[x-apple-data-detectors='true'] {\n      color: inherit !important;\n      text-decoration: none !important;\n    }\n  </style>\n\n\n\n  <!--[if !mso]><!-->\n  <link href=\"https://fonts.googleapis.com/css?family=Cabin:400,700\" rel=\"stylesheet\" type=\"text/css\">\n  <!--<![endif]-->\n\n</head>\n\n<body class=\"clean-body u_body\" style=\"margin: 0;padding: 0;-webkit-text-size-adjust: 100%;background-color: #f9f9f9;color: #000000\">\n  <!--[if IE]><div class=\"ie-container\"><![endif]-->\n  <!--[if mso]><div class=\"mso-container\"><![endif]-->\n  <table style=\"border-collapse: collapse;table-layout: fixed;border-spacing: 0;mso-table-lspace: 0pt;mso-table-rspace: 0pt;vertical-align: top;min-width: 320px;Margin: 0 auto;background-color: #f9f9f9;width:100%\" cellpadding=\"0\" cellspacing=\"0\">\n    <tbody>\n      <tr style=\"vertical-align: top\">\n        <td style=\"word-break: break-word;border-collapse: collapse !important;vertical-align: top\">\n          <!--[if (mso)|(IE)]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td align=\"center\" style=\"background-color: #f9f9f9;\"><![endif]-->\n\n\n          <div class=\"u-row-container\" style=\"padding: 0px;background-color: transparent\">\n            <div class=\"u-row\" style=\"Margin: 0 auto;min-width: 320px;max-width: 600px;overflow-wrap: break-word;word-wrap: break-word;word-break: break-word;background-color: transparent;\">\n              <div style=\"border-collapse: collapse;display: table;width: 100%;background-color: transparent;\">\n                <!--[if (mso)|(IE)]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td style=\"padding: 0px;background-color: transparent;\" align=\"center\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:600px;\"><tr style=\"background-color: transparent;\"><![endif]-->\n\n                <!--[if (mso)|(IE)]><td align=\"center\" width=\"600\" style=\"width: 600px;padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\" valign=\"top\"><![endif]-->\n                <div class=\"u-col u-col-100\" style=\"max-width: 320px;min-width: 600px;display: table-cell;vertical-align: top;\">\n                  <div style=\"width: 100% !important;\">\n                    <!--[if (!mso)&(!IE)]><!-->\n                    <div style=\"padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\">\n                      <!--<![endif]-->\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:10px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <div style=\"color: #afb0c7; line-height: 170%; text-align: center; word-wrap: break-word;\">\n                                <p style=\"font-size: 14px; line-height: 170%;\"><span style=\"font-size: 14px; line-height: 23.8px;\">View Email in Browser</span></p>\n                              </div>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <!--[if (!mso)&(!IE)]><!-->\n                    </div>\n                    <!--<![endif]-->\n                  </div>\n                </div>\n                <!--[if (mso)|(IE)]></td><![endif]-->\n                <!--[if (mso)|(IE)]></tr></table></td></tr></table><![endif]-->\n              </div>\n            </div>\n          </div>\n\n\n\n          <div class=\"u-row-container\" style=\"padding: 0px;background-color: transparent\">\n            <div class=\"u-row\" style=\"Margin: 0 auto;min-width: 320px;max-width: 600px;overflow-wrap: break-word;word-wrap: break-word;word-break: break-word;background-color: #ffffff;\">\n              <div style=\"border-collapse: collapse;display: table;width: 100%;background-color: transparent;\">\n                <!--[if (mso)|(IE)]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td style=\"padding: 0px;background-color: transparent;\" align=\"center\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:600px;\"><tr style=\"background-color: #ffffff;\"><![endif]-->\n\n                <!--[if (mso)|(IE)]><td align=\"center\" width=\"600\" style=\"width: 600px;padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\" valign=\"top\"><![endif]-->\n                <div class=\"u-col u-col-100\" style=\"max-width: 320px;min-width: 600px;display: table-cell;vertical-align: top;\">\n                  <div style=\"width: 100% !important;\">\n                    <!--[if (!mso)&(!IE)]><!-->\n                    <div style=\"padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\">\n                      <!--<![endif]-->\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:20px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">\n                                <tr>\n                                  <td style=\"padding-right: 0px;padding-left: 0px;\" align=\"center\">\n\n                                    <img align=\"center\" border=\"0\" src=\"https://s3.amazonaws.com/unroll-images-production/projects%2F59400%2F1642572536971-homewise_logo.png\" alt=\"Image\" title=\"Image\" style=\"outline: none;text-decoration: none;-ms-interpolation-mode: bicubic;clear: both;display: inline-block !important;border: none;height: auto;float: none;width: 32%;max-width: 179.2px;\"\n                                      width=\"179.2\" />\n\n                                  </td>\n                                </tr>\n                              </table>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <!--[if (!mso)&(!IE)]><!-->\n                    </div>\n                    <!--<![endif]-->\n                  </div>\n                </div>\n                <!--[if (mso)|(IE)]></td><![endif]-->\n                <!--[if (mso)|(IE)]></tr></table></td></tr></table><![endif]-->\n              </div>\n            </div>\n          </div>\n\n\n\n          <div class=\"u-row-container\" style=\"padding: 0px;background-color: transparent\">\n            <div class=\"u-row\" style=\"Margin: 0 auto;min-width: 320px;max-width: 600px;overflow-wrap: break-word;word-wrap: break-word;word-break: break-word;background-color: #003399;\">\n              <div style=\"border-collapse: collapse;display: table;width: 100%;background-color: transparent;\">\n                <!--[if (mso)|(IE)]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td style=\"padding: 0px;background-color: transparent;\" align=\"center\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:600px;\"><tr style=\"background-color: #003399;\"><![endif]-->\n\n                <!--[if (mso)|(IE)]><td align=\"center\" width=\"600\" style=\"background-color: #009fdb;width: 600px;padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\" valign=\"top\"><![endif]-->\n                <div class=\"u-col u-col-100\" style=\"max-width: 320px;min-width: 600px;display: table-cell;vertical-align: top;\">\n                  <div style=\"background-color: #009fdb;width: 100% !important;\">\n                    <!--[if (!mso)&(!IE)]><!-->\n                    <div style=\"padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\">\n                      <!--<![endif]-->\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:25px 10px 31px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <div style=\"color: #e5eaf5; line-height: 140%; text-align: center; word-wrap: break-word;\">\n                                <p style=\"font-size: 14px; line-height: 140%;\"><span style=\"font-size: 28px; line-height: 39.2px;\"><strong><span style=\"line-height: 39.2px; font-size: 28px;\">WELCOME</span></strong>\n                                  </span>\n                                </p>\n                              </div>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <!--[if (!mso)&(!IE)]><!-->\n                    </div>\n                    <!--<![endif]-->\n                  </div>\n                </div>\n                <!--[if (mso)|(IE)]></td><![endif]-->\n                <!--[if (mso)|(IE)]></tr></table></td></tr></table><![endif]-->\n              </div>\n            </div>\n          </div>\n\n\n\n          <div class=\"u-row-container\" style=\"padding: 0px;background-color: transparent\">\n            <div class=\"u-row\" style=\"Margin: 0 auto;min-width: 320px;max-width: 600px;overflow-wrap: break-word;word-wrap: break-word;word-break: break-word;background-color: #ffffff;\">\n              <div style=\"border-collapse: collapse;display: table;width: 100%;background-color: transparent;\">\n                <!--[if (mso)|(IE)]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td style=\"padding: 0px;background-color: transparent;\" align=\"center\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:600px;\"><tr style=\"background-color: #ffffff;\"><![endif]-->\n\n                <!--[if (mso)|(IE)]><td align=\"center\" width=\"600\" style=\"width: 600px;padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\" valign=\"top\"><![endif]-->\n                <div class=\"u-col u-col-100\" style=\"max-width: 320px;min-width: 600px;display: table-cell;vertical-align: top;\">\n                  <div style=\"width: 100% !important;\">\n                    <!--[if (!mso)&(!IE)]><!-->\n                    <div style=\"padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\">\n                      <!--<![endif]-->\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:33px 55px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <div style=\"line-height: 160%; text-align: center; word-wrap: break-word;\">\n                                <p style=\"line-height: 160%; font-size: 14px;\"><span style=\"font-size: 22px; line-height: 35.2px;\">Username: {{username}}</span></p>\n                                <p style=\"line-height: 160%; font-size: 14px;\"><span style=\"font-size: 22px; line-height: 35.2px;\">Password: {{password}}</span></p>\n                              </div>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:10px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <div align=\"center\">\n                                <!--[if mso]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-spacing: 0; border-collapse: collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;font-family:'Cabin',sans-serif;\"><tr><td style=\"font-family:'Cabin',sans-serif;\" align=\"center\"><v:roundrect xmlns:v=\"urn:schemas-microsoft-com:vml\" xmlns:w=\"urn:schemas-microsoft-com:office:word\" href=\"{{url}}\" style=\"height:46px; v-text-anchor:middle; width:134px;\" arcsize=\"8.5%\" stroke=\"f\" fillcolor=\"#ff6600\"><w:anchorlock/><center style=\"color:#FFFFFF;font-family:'Cabin',sans-serif;\"><![endif]-->\n                                <a href=\"{{url}}\" target=\"_blank\" style=\"box-sizing: border-box;display: inline-block;font-family:'Cabin',sans-serif;text-decoration: none;-webkit-text-size-adjust: none;text-align: center;color: #FFFFFF; background-color: #ff6600; border-radius: 4px;-webkit-border-radius: 4px; -moz-border-radius: 4px; width:auto; max-width:100%; overflow-wrap: break-word; word-break: break-word; word-wrap:break-word; mso-border-alt: none;\">\n                                  <span style=\"display:block;padding:14px 44px 13px;line-height:120%;\"><span style=\"font-size: 16px; line-height: 19.2px;\"><strong><span style=\"line-height: 19.2px; font-size: 16px;\">LOGIN</span></strong>\n                                  </span>\n                                  </span>\n                                </a>\n                                <!--[if mso]></center></v:roundrect></td></tr></table><![endif]-->\n                              </div>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:33px 55px 60px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <div style=\"line-height: 160%; text-align: center; word-wrap: break-word;\">\n                                <p style=\"line-height: 160%; font-size: 14px;\"><span style=\"font-size: 18px; line-height: 28.8px;\">Thanks,</span></p>\n                                <p style=\"line-height: 160%; font-size: 14px;\"><span style=\"font-size: 18px; line-height: 28.8px;\">The Galilaio Team</span></p>\n                              </div>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <!--[if (!mso)&(!IE)]><!-->\n                    </div>\n                    <!--<![endif]-->\n                  </div>\n                </div>\n                <!--[if (mso)|(IE)]></td><![endif]-->\n                <!--[if (mso)|(IE)]></tr></table></td></tr></table><![endif]-->\n              </div>\n            </div>\n          </div>\n\n\n\n          <div class=\"u-row-container\" style=\"padding: 0px;background-color: transparent\">\n            <div class=\"u-row\" style=\"Margin: 0 auto;min-width: 320px;max-width: 600px;overflow-wrap: break-word;word-wrap: break-word;word-break: break-word;background-color: #e5eaf5;\">\n              <div style=\"border-collapse: collapse;display: table;width: 100%;background-color: transparent;\">\n                <!--[if (mso)|(IE)]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td style=\"padding: 0px;background-color: transparent;\" align=\"center\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:600px;\"><tr style=\"background-color: #e5eaf5;\"><![endif]-->\n\n                <!--[if (mso)|(IE)]><td align=\"center\" width=\"600\" style=\"width: 600px;padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\" valign=\"top\"><![endif]-->\n                <div class=\"u-col u-col-100\" style=\"max-width: 320px;min-width: 600px;display: table-cell;vertical-align: top;\">\n                  <div style=\"width: 100% !important;\">\n                    <!--[if (!mso)&(!IE)]><!-->\n                    <div style=\"padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\">\n                      <!--<![endif]-->\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:41px 55px 18px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <div style=\"color: #003399; line-height: 160%; text-align: center; word-wrap: break-word;\">\n                                <p style=\"font-size: 14px; line-height: 160%;\">&nbsp;</p>\n                                <p style=\"font-size: 14px; line-height: 160%;\"><span style=\"font-size: 16px; line-height: 25.6px; color: #000000;\">info@galilaio.com</span></p>\n                              </div>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <!--[if (!mso)&(!IE)]><!-->\n                    </div>\n                    <!--<![endif]-->\n                  </div>\n                </div>\n                <!--[if (mso)|(IE)]></td><![endif]-->\n                <!--[if (mso)|(IE)]></tr></table></td></tr></table><![endif]-->\n              </div>\n            </div>\n          </div>\n\n\n\n          <div class=\"u-row-container\" style=\"padding: 0px;background-color: transparent\">\n            <div class=\"u-row\" style=\"Margin: 0 auto;min-width: 320px;max-width: 600px;overflow-wrap: break-word;word-wrap: break-word;word-break: break-word;background-color: #003399;\">\n              <div style=\"border-collapse: collapse;display: table;width: 100%;background-color: transparent;\">\n                <!--[if (mso)|(IE)]><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td style=\"padding: 0px;background-color: transparent;\" align=\"center\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:600px;\"><tr style=\"background-color: #003399;\"><![endif]-->\n\n                <!--[if (mso)|(IE)]><td align=\"center\" width=\"600\" style=\"background-color: #009fdb;width: 600px;padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\" valign=\"top\"><![endif]-->\n                <div class=\"u-col u-col-100\" style=\"max-width: 320px;min-width: 600px;display: table-cell;vertical-align: top;\">\n                  <div style=\"background-color: #009fdb;width: 100% !important;\">\n                    <!--[if (!mso)&(!IE)]><!-->\n                    <div style=\"padding: 0px;border-top: 0px solid transparent;border-left: 0px solid transparent;border-right: 0px solid transparent;border-bottom: 0px solid transparent;\">\n                      <!--<![endif]-->\n\n                      <table style=\"font-family:'Cabin',sans-serif;\" role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" border=\"0\">\n                        <tbody>\n                          <tr>\n                            <td style=\"overflow-wrap:break-word;word-break:break-word;padding:10px;font-family:'Cabin',sans-serif;\" align=\"left\">\n\n                              <div style=\"color: #fafafa; line-height: 180%; text-align: center; word-wrap: break-word;\">\n                                <p style=\"font-size: 14px; line-height: 180%;\"><span style=\"font-size: 16px; line-height: 28.8px;\">Copyrights &copy; Galilaio All Rights Reserved</span></p>\n                              </div>\n\n                            </td>\n                          </tr>\n                        </tbody>\n                      </table>\n\n                      <!--[if (!mso)&(!IE)]><!-->\n                    </div>\n                    <!--<![endif]-->\n                  </div>\n                </div>\n                <!--[if (mso)|(IE)]></td><![endif]-->\n                <!--[if (mso)|(IE)]></tr></table></td></tr></table><![endif]-->\n              </div>\n            </div>\n          </div>\n\n\n          <!--[if (mso)|(IE)]></td></tr></table><![endif]-->\n        </td>\n      </tr>\n    </tbody>\n  </table>\n  <!--[if mso]></div><![endif]-->\n  <!--[if IE]></div><![endif]-->\n</body>\n\n</html>",
      SubjectPart: 'Welcome to the Homewize Team',
      TextPart: '"Welcome to the Homewize Team\r\n\r\Username:{{username}}\r\n\r\nPassword:{{password}}\r\n\r\nMortgage And Real Estate Insight\r\n\r\nClick the link below to login\r\n{{url}}"'
    }
  }

  const templatePromise = new AWS.SES({
    accessKeyId: process.env.M_AWS_KEY,
    secretAccessKey: process.env.M_AWS_SECRET
  }).createTemplate(params).promise();

  templatePromise.then((data) => {
    callback(null, data);
  }).catch((err) => {
    callback(err, null);
  });

}

export const sendEmail = (event, context, callback) => {

  const data = event.body;

  let sendPromise = null;

  if (data.templateName) {
    let params = {
      Destination: { /* required */
        CcAddresses: [],
        ToAddresses: [data.to]
      },
      Source: 'info@galilaio.com', /* required */
      Template: data.templateName, /* required */
      TemplateData: JSON.stringify(data.templateData), /* required */
      ReplyToAddresses: [
        'info@galilaio.com'
      ],
    };

    console.log('params', params);

    sendPromise = new AWS.SES({
      accessKeyId: process.env.M_AWS_KEY,
      secretAccessKey: process.env.M_AWS_SECRET
    }).sendTemplatedEmail(params).promise();

  } else {

    const params = {
      Destination: { /* required */
        CcAddresses: [],
        ToAddresses: [data.to]
      },
      Message: { /* required */
        Body: { /* required */
          Html: {
            Charset: "UTF-8",
            Data: data.bodyHtml
          },
          Text: {
            Charset: "UTF-8",
            Data: data.body
          }
        },
        Subject: {
          Charset: 'UTF-8',
          Data: data.subject
        }
      },
      Source: 'info@galilaio.com', /* required */
      ReplyToAddresses: ['info@galilaio.com'],
    };

    sendPromise = new AWS.SES({
      accessKeyId: process.env.M_AWS_KEY,
      secretAccessKey: process.env.M_AWS_SECRET
    }).sendEmail(params).promise();

  }

  sendPromise.then((res) => {
    callback(null, res.MessageId);
  }).catch((err) => {
    callback(err, null);
  });


}


export const sendEmailSMTP = (event, context, callback) => {

  try {

    let data = event.body;

    // console.log('event', event);
    console.log('data', data);

    if (!data) {
      callback('Email data required', null);
    }
    /*
    contact@micazza.com
    Qaz77136

    SMTP Host: smtp.office365.com
    SMTP Port: 587
    SSL Protocol: OFF
    TLS Protocol: ON
    SMTP Username: (your Office365 username)
    SMTP Password: (your Office365 password)
    */

    // create reusable transporter object using the default SMTP transport
    // 465
    // 	email-smtp.us-west-2.amazonaws.com
    let transporter = nodemailer.createTransport(smtpTransport({
      host: 'email-smtp.us-west-2.amazonaws.com',
      port: 587,
      secure: false,
      auth: {
        user: 'AKIASV4BJFY734XUJWZ5',
        pass: 'BCjprRSTwBgi3+AO53SlQHx3MFxNCmGa+h2rf4kRaa3i'
      }
    }));

    // const transporter = nodemailer.createTransport({
    //   service: 'gmail',
    //   auth: {
    //          user: 'info@galilaio.com',
    //          pass: 'WebMonkey1!'
    //      }
    //  });

    // setup email data with unicode symbols
    const mailOptions = {
      from: data.from,
      to: data.to, // list of receivers
      replyTo: (data.replyTo ? data.replyTo : ''),
      subject: data.subject, // Subject line
      text: data.text, // plain text body
      html: data.html // html body
    };

    console.log('mail options', mailOptions);

    // send mail with defined transport object
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        callback(error, null);
      } else {
        callback(null, 'Message Sent - ' + info.messageId);
      }
    });

  } catch (error) {
    callback(error, null);
  }

};

export const getLogs = (event, context, callback) => {

  const params = {
    TableName: tableName
  };

  dynamoDB.scan(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      let logs: Log[] = [];
      res.Items.forEach((log) => {
        logs.push(LogService.convertToEntity(log));
      });
      callback(null, logs);
    }
  });

}

export const getLogsByTypeId = (event, context, callback) => {

  const id = event.path.id;
  if (!id) {
    callback('Type ID required', null);
  }

  const paramsImages = {
    TableName: tableName,
    IndexName: 'TypeId-index',
    ExpressionAttributeValues: { ":t": { S: id } },
    KeyConditionExpression: "TypeId = :t"
  };
  dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.QueryOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let logs: Log[] = [];
      result.Items.forEach((log) => {
        logs.push(LogService.convertToEntity(log));
      });
      callback(null, logs);
    }
  });

}




export const setLog = (event, context, callback) => {

  const id = uuid();
  const params: any = {
    TableName: tableName,
    Item: {
      'Id': { S: id },
      'Type': { S: event.body.type },
      'TypeId': { S: event.body.typeId },
      'CreatedDate': { N: new Date().getTime().toString() },
      'Body': { S: JSON.stringify(event.body.data) }
    }
  };

  dynamoDB.putItem(params, (error, res) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, { id });
    }
  });

}

export const getToken = (event, context, callback) => {

  // const type = event.path.id;

  // console.log('type', type);

  // if (type === 'message') {

  //   TokenService.getMessageToken().then((res) => {
  //     callback(null, res);
  //   }).catch((error) => {
  //     callback(error, null);
  //   });

  // }

}

export const refreshToken = (event, context, callback) => {

}

export const archiveCampaigns = (event, context, callback) => {
  // get all active campaigns
  // loop until re have retreived all
  // post into SQS queue
  // queue will process one-by-one

  const paramsImages = {
    TableName: tableName,
    IndexName: 'TypeId-index',
    ExpressionAttributeValues: { ":t": { S: id } },
    KeyConditionExpression: "TypeId = :t"
  };
  dynamoDB.query(paramsImages, (error: any, result: AWS.DynamoDB.QueryOutput) => {
    if (error) {
      callback(error, null);
    } else {
      let logs: Log[] = [];
      result.Items.forEach((log) => {
        logs.push(LogService.convertToEntity(log));
      });
      callback(null, logs);
    }
  });

}
