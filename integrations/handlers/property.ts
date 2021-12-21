import axios from 'axios';
import * as convert from 'xml-js';
import { isEmpty } from 'lodash';
const chromium = require('chrome-aws-lambda');
const UserAgent = require('user-agents');
import cheerio from 'cheerio';

// Add stealth plugin and use defaults (all tricks to hide puppeteer usage)
const { addExtra } = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const RecaptchaPlugin = require('puppeteer-extra-plugin-recaptcha');

const puppeteerExtra = addExtra(chromium.puppeteer)
puppeteerExtra.use(StealthPlugin())
puppeteerExtra.use(
  RecaptchaPlugin({
    provider: { id: '2captcha', token: 'f4820c24a7ddbf2d44ee176e238c3544' },
    visualFeedback: true // colorize reCAPTCHAs (violet = detected, green = solved)
  })
)

// services
import PropertyService, { SearchPropertyResponse, PropertyDetailsResponse, ProperyEstimateResponse } from '../services/property';
import ScraperService from '../services/scraper';


export const propertyCalculateTest = async (event, context, callback) => {

  const address = event.query.address;
  const city = event.query.city;
  const state = event.query.state;
  const zip = event.query.zip;

  let result = null;
  let browser = null;

  try {

    browser = await puppeteerExtra.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath,
      headless: chromium.headless,
      ignoreHTTPSErrors: true,
    });

    let page = await browser.newPage();

    const userAgent = new UserAgent();
    console.log('setting random userAgent', userAgent.toString());
    await page.setUserAgent(userAgent.toString());

    const fullAdress = `${address}, ${city} ${state}`;
    const url = `https://www.redfin.com/stingray/do/location-autocomplete?location=${fullAdress}&v=2`;

    console.log('location url', url);

    await page.goto(event.url || url);

    const pageContent = await page.content();
    console.log('page content', pageContent);

    const { captchas, solutions, solved, error } = await page.solveRecaptchas();

    console.log('captchas', captchas);
    console.log('solutions', solutions);
    console.log('solved', solved);
    console.log('error', error);

    if (captchas && captchas.length) {
      await Promise.all([
        page.waitForNavigation(),
        // page.$eval('input[name=email]', el => el.value = 'test@test.com'),
        page.click(`#submit`)
      ])
    }

    const body = await page.evaluate(() => {
      return document.querySelector("body").innerText;
    });

    console.log('address body', body);

    const addressPath = ScraperService.parseRedfinPath(body);
    const addressPathFull = `https://redfin.com${addressPath}`;
    console.log('addressPathFull', addressPathFull);
    await page.goto(addressPathFull);

    const pageContent2 = await page.content();
    // console.log('page content 2', pageContent2);

    const { captchas2, solutions2, solved2, error2 } = await page.solveRecaptchas();

    console.log('captchas2', captchas2);
    console.log('solutions2', solutions2);
    console.log('solved2', solved2);
    console.log('error2', error2);

    if (captchas2 && captchas2.length) {
      await Promise.all([
        page.waitForNavigation(),
        // page.$eval('input[name=email]', el => el.value = 'test@test.com'),
        page.click(`#submit`)
      ])
    }

    const content = await page.content();
    const pageStats = ScraperService.getStats(addressPathFull, content);

    console.log('pageStats', pageStats);

    result = {
      id: "",
      propertyId: parseFloat(pageStats.propertyId),
      addressUrl: pageStats.addressUrl,
      address: `${address}, ${city}, ${state}, ${zip}`,
      stateCode: "",
      xCoord: "",
      yCoord: "",
      beds: parseFloat(pageStats.beds),
      baths: parseFloat(pageStats.baths),
      sqft: parseFloat(pageStats.squareFeet),
      saleDate: "",
      salePrice: 0,
      estimate: parseFloat(pageStats.estimate),
      rentEstimate: pageStats.rentEstimate
    }

  } catch (error) {

    console.log('error', error);

    return callback(error);
  } finally {
    if (browser !== null) {
      await browser.close();
    }
  }

  return callback(null, result);

}

export const propertyCalculateProxy = (event, context, callback) => {

  try {

    const address = event.query.address;
    const city = event.query.city;
    const state = event.query.state;
    let zip = event.query.zip;

    const fullAdress = `${address}, ${city} ${state}`;

    const url = ScraperService.getProxyPath(`https://www.redfin.com/stingray/do/location-autocomplete?location=${fullAdress}&v=2`);

    console.log('url', url);

    axios.get(url).then((res) => {

      console.log('res', res);

      const parsedData = JSON.parse(res.data?.replace('{}&&', ''));
      if (!parsedData.payload.exactMatch) {
        return callback("Address not found", null);
      }

      const path = parsedData.payload.exactMatch.url;

      console.log('address url', path);

      const addressPath = ScraperService.getProxyPath(`https://www.redfin.com${path}`);

      axios.get(addressPath).then((resAddress) => {

        if (!zip) {
          zip = ScraperService.getZipFromUrl(path);
        }

        const propertyRes = ScraperService.getStats(addressPath, resAddress.data);

        console.log('propertyRes', propertyRes)

        const addressRes = {
          id: "",
          propertyId: parseFloat(propertyRes.propertyId),
          addressUrl: propertyRes.addressUrl,
          address: `${address}, ${city}, ${state}, ${zip}`,
          stateCode: "",
          xCoord: "",
          yCoord: "",
          beds: parseFloat(propertyRes.beds),
          baths: parseFloat(propertyRes.baths),
          sqft: parseFloat(propertyRes.squareFeet),
          saleDate: "",
          salePrice: 0,
          estimate: parseFloat(propertyRes.estimate),
          rentEstimate: propertyRes.rentEstimate
        }

        callback(null, addressRes);

      })

    })

  } catch (error) {
    console.log('catch - error', error)
    callback(error, null);
  }

}

export const propertyCalculate = async (event, context, callback) => {

  const address = event.query.address;
  const city = event.query.city;
  const state = event.query.state;
  const zip = event.query.zip;

  console.log('event.query', event.query);

  const propertyRes = await PropertyService.searchPropertyScraper(true, address, city, state, zip);

  if (!propertyRes) {
    return callback({
      errorMessage: 'Error getting address'
    }, null);
  }

  console.log('searchPropertyScraperRes', propertyRes);

  return callback(null, propertyRes);

}

export const propertyCalculateLocal = async (event, context, callback) => {

  const address = event.query.address;
  const city = event.query.city;
  const state = event.query.state;
  const zip = event.query.zip;

  console.log('event.query', event.query);

  const propertyRes = await PropertyService.searchPropertyScraper(false, address, city, state, zip);

  if (!propertyRes) {
    return callback({
      errorMessage: 'Error getting address'
    }, null);
  }

  console.log('searchPropertyScraperRes', propertyRes);

  return callback(null, propertyRes);

}

export const propertyCalculateOld = (event, context, callback) => {

  const address = event.query.address;
  const city = event.query.city;
  const state = event.query.state;
  const zip = event.query.zip;

  console.log('event.query', event.query);

  PropertyService.loginToolBox().then((loginRes: any) => {

    const ttbsid = loginRes.TTBSID;

    // get address id
    PropertyService.searchProperty(ttbsid, address, city, state, zip).then((property: SearchPropertyResponse) => {

      console.log('property', property);

      // get property details
      PropertyService.getPropertyDetails(ttbsid, property.propertyId, property.stateCode).then((propertyDetail: PropertyDetailsResponse) => {

        console.log('propertyDetail', propertyDetail);

        const estimatedLoanBalance = PropertyService.calculateLoanBalance(propertyDetail.loanDate, propertyDetail.loanAmount);
        const combined = Object.assign(property, propertyDetail, { estimate: propertyDetail.taxValue }, { loanBalance: estimatedLoanBalance });
        callback(null, combined);


        // get estimate
        // PropertyService.getPropertyEstimate(address, city, state, zip).then((estimateRes: ProperyEstimateResponse) => {

        //   const estimatedLoanBalance = PropertyService.calculateLoanBalance(propertyDetail.loanDate, propertyDetail.loanAmount);
        //   const combined = Object.assign(property, propertyDetail, estimateRes, { loanBalance: estimatedLoanBalance });

        //   callback(null, combined);

        // }).catch((error) => {
        //   console.log('error - getPropertyEstimate', error);
        //   // if estimate falls, calculate off the last sale price
        //   const estimatedLoanBalance = PropertyService.calculateLoanBalance(propertyDetail.loanDate, propertyDetail.loanAmount);
        //   const combined = Object.assign(property, propertyDetail, { estimate: propertyDetail.taxValue }, { loanBalance: estimatedLoanBalance });
        //   callback(null, combined);
        //   // callback("Erroring getting property estimate", null)
        // });


      }).catch((error) => {
        console.log('error - getPropertyDetails', error);
        callback("Erroring getting property detail", null)
      });

      // get property stats

    }).catch((error) => {
      console.log('error - searchProperty', error);
      callback("Erroring searching", null)
    });


  }).catch((error) => {
    callback("Erroring authorizing", null)
  });

  // 


  // parse address

  // get address

  // get address details

  // get address stats


  // return
  /*
  address, beds, baths, sqr footage, sale price, year built
  taxes
  last loan amount
  value min
  value max
  esitmate from zillow
  calucalte loan balance
 
  */

}