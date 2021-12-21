import axios from 'axios';
import * as convert from 'xml-js';
import { isEmpty, find } from 'lodash';
import * as moment from 'moment';

import ScraperService from './scraper';

interface ResponseError {
  errorMessage: string
}

export interface ProperyEstimateResponse {
  estimate: number;
}

export interface SearchPropertyResponse {
  id: string;
  propertyId: number;
  addressUrl: string;
  address: string;
  stateCode: string;
  xCoord: string;
  yCoord: string;
  beds: number;
  baths: number;
  sqft: number;
  saleDate: string;
  salePrice: number;
  estimate: number;
}

export interface PropertyDetailsResponse {
  taxAmount: number;
  taxValue: number;
  loanAmount: number;
  loanType: string;
  loanDate: string;
}

export default class PropertyService {

  static loginToolBox = () => {

    return new Promise((resolve, reject) => {
      const loginData = {
        "TbUser": {
          "username": process.env.TITLE_TOOLBOX_USERNAME,
          "password": process.env.TITLE_TOOLBOX_PASSWORD
        }
      }

      console.log('loginData', loginData);

      axios.post(`${process.env.TITLE_TOOLBOX_API}/login.json`, loginData)
        .then((res: any) => {

          if (res.data.response.status === 'OK') {
            resolve(res.data.response.data);
          } else {
            reject("Error authorizing toolbox");
          }
        }).catch((error) => {
          reject(error);
        });

    });

  }

  static calculateMonthlyPayment = (rate: number, term: number, balance: number) => {

    /*
    For example, say you borrowed $265,000 on a 15-year mortgage at 4.32 percent. 
    Start by dividing 0.0432 by 12 to find that the monthly rate equals 0.0036. 
    Next, add 1 to 0.0036 to get 1.0036. 
    Third, multiply 15 years by 12 payments per year to find that your loan consists of 180 monthly payments. 
    Fourth, raise 1.0036 to the negative 180th power to get 0.5237. 
    Fifth, subtract 0.5237 from 1 to get 0.4763. 
    Sixth, divide 0.0036 by 0.4763 to get 0.00755826. 
    Finally, multiply 0.00755826 by $265,000 to find your monthly payment will be $2,002.93.
    */

    rate = (rate / 100);
    const monthlyRate = (rate / 12);
    const newMonthlyRate = monthlyRate + 1;
    const payments = term * 12;
    let calcRate = Math.pow(newMonthlyRate, -(payments));
    calcRate = Math.abs(calcRate - 1);
    calcRate = monthlyRate / calcRate;
    const monthly = calcRate * balance;

    const interest = (balance * rate) / 12;
    const principal = (monthly - interest);

    return {
      monthlyPayment: monthly,
      principal,
      interest
    }

  }

  static calculateLoanBalance = (saleDate: string, loanAmount: number): number => {

    if (!loanAmount) {
      return 0;
    }

    // get months from sale date
    const months = moment().diff(moment(saleDate, 'MM/DD/YYYY'), 'months', false);

    console.log('months', months);

    // calculate monthly pricipal
    const monthlyRes = PropertyService.calculateMonthlyPayment(4.99, 30, loanAmount);

    console.log('monthlyRes', monthlyRes);

    // get total pricipal paid off - original loan amount
    const amountRemaining = loanAmount - (months * monthlyRes.principal);

    return amountRemaining;
  }

  static searchPropertyScraper = async (useProxy: boolean, address: string, city: string, state: string, zip?: string): Promise<SearchPropertyResponse | ResponseError> => {

    try {

      const fullAdress = `${address}, ${city} ${state}`;
      const path = await ScraperService.getPath(fullAdress, useProxy);

      console.log('searchPropertyScraper - path', path);

      if (!path) {
        return ({
          errorMessage: 'Address not found'
        });
      }

      let addressPath = `https://www.redfin.com${path}`;
      if (useProxy) {
        addressPath = ScraperService.getProxyPath(addressPath);
      }

      const res = await axios.get(addressPath);

      const propertyRes = await ScraperService.getStats(path, res.data);

      console.log('searchPropertyScraper - propertyRes', propertyRes);

      if (!zip) {
        zip = ScraperService.getZipFromUrl(path);
      }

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

      return addressRes;

    } catch (error) {

      console.log('searchPropertyScraper - error', error);
      
      return ({
        errorMessage: error
      });
    }

  }

  static searchProperty = (ttbsid: string, address: string, city: string, state: string, zip?: string): Promise<SearchPropertyResponse> => {

    return new Promise((resolve, reject) => {

      // cleanup
      address = address.toLocaleLowerCase();
      address = address.replace("court", "ct");
      address = address.replace("drive", "dr");
      address = address.replace("street", "st");
      address = address.replace("avenue", "ave");
      address = address.replace("west", "w");
      address = address.replace("north", "n");
      address = address.replace("east", "e");
      address = address.replace("south", "s");
      address = address.replace("boulevard", "blvd");

      const searchData = {
        "site_address": address,
        "site_city": city,
        "site_state": state,
        "site_zip": zip ? zip : '',
        "site_street_number": "",
        "site_route": ""
      }

      // set id
      axios.defaults.headers.common['Partner-Key'] = process.env.TITLE_TOOLBOX_KEY;
      axios.defaults.headers.common['Cookie'] = `TTBSID=${ttbsid}`;

      axios.post(`${process.env.TITLE_TOOLBOX_API}/search_property/ttb.json`, searchData)
        .then((res: any) => {
          console.log('searchProperty - res', res.data);
          if (res.data.response.status === "OK" && res.data.response.data) {

            console.log('res.data.response.data', res.data.response.data);

            // const searchAddressRes = res.data.response.data[0];
            const searchAddressRes = find(res.data.response.data, { sa_site_city: city });

            console.log('searchAddressRes', searchAddressRes);

            const addressFull = `${searchAddressRes.v_site_address}, ${searchAddressRes.sa_site_city}, ${searchAddressRes.sa_site_state}`;
            const addressRes = {
              id: "",
              propertyId: searchAddressRes.sa_property_id,
              addressUrl: "",
              address: addressFull,
              stateCode: searchAddressRes.mm_fips_state_code,
              xCoord: searchAddressRes.sa_x_coord,
              yCoord: searchAddressRes.sa_y_coord,
              beds: parseFloat(searchAddressRes.sa_nbr_bedrms),
              baths: parseFloat(searchAddressRes.sa_nbr_bath),
              sqft: parseFloat(searchAddressRes.sa_sqft),
              saleDate: searchAddressRes.sa_date_transfer,
              salePrice: parseFloat(searchAddressRes.sa_val_transfer),
              estimate: 0
            }
            resolve(addressRes);
          } else {
            reject('Error searching address');
          }

        }).catch((error) => {
          console.log('search error', error);
          reject('Error searching address');
        });

    });

  }

  static getPropertyDetails = (ttbsid: string, propertyId: number, stateCode: string): Promise<PropertyDetailsResponse> => {

    return new Promise((resolve, reject) => {

      const data = {
        "state_fips": stateCode,
        "property_id": propertyId
      }

      axios.defaults.headers.common['Partner-Key'] = process.env.TITLE_TOOLBOX_KEY;
      axios.defaults.headers.common['Cookie'] = `TTBSID=${ttbsid}`;

      axios.post(`${process.env.TITLE_TOOLBOX_API}/property_details.json`, data)
        .then((res: any) => {

          if (res.data.response.status === "OK") {

            const details = res.data.response.data;

            if (!details.FinanceHistory || !details.FinanceHistory.length) {
              resolve({
                taxAmount: 0,
                taxValue: 0,
                loanAmount: 0,
                loanType: '',
                loanDate: ''
              })
            }

            const latestLoan = details.FinanceHistory[0];

            let loanAmount = latestLoan['Loan Amount'];
            loanAmount = loanAmount.replace('$', '');
            loanAmount = loanAmount.replace(',', '');

            const resData = {
              taxAmount: parseFloat(details.TaxInfo['Tax Amount']),
              taxValue: parseFloat(details.TaxInfo['Assessed Value']),
              loanAmount: parseFloat(loanAmount),
              loanType: latestLoan['Loan Type'],
              loanDate: latestLoan['Loan Date']
            }
            resolve(resData);
          } else {
            reject('Error locating address');
          }

        }).catch((error) => {
          reject(error);
        });

    });

  }

  // static getPropertyStats = (ttbsid: string, propertyId: string): Promise<any> => {

  // }

  static getPropertyEstimate = (address: string, city: string, state: string, zip?: string): Promise<ProperyEstimateResponse> => {

    return new Promise((resolve, reject) => {

      // https://www.zillow.com/howto/api/GetSearchResults.htm

      const cityStateZip = `${city} ${state} ${(zip ? zip : '')}`;

      // 2114+Bigelow+Ave
      // Seattle%2C+WA

      const url = `https://www.zillow.com/webservice/GetSearchResults.htm?zws-id=${process.env.ZILLOW_ID}&address=${address}&citystatezip=${cityStateZip}`;
      console.log('zillow url', url);
      axios.get(url)
        .then((res) => {
          let estimate = 0;
          const jsonRes = JSON.parse(convert.xml2json(res.data, { compact: true }));
          const rentEstimate = jsonRes["SearchResults:searchresults"].response.results.result;
          if (rentEstimate.length > 1) {
            const amounts = [];
            for (const esitmateItem of rentEstimate) {
              if (!isEmpty(esitmateItem.zestimate.amount._text)) {
                amounts.push(parseInt(esitmateItem.zestimate.amount._text, 10));
              }
            }
            amounts.sort();
            amounts.reverse();
            estimate = amounts[0];
          } else {
            estimate = parseInt(rentEstimate.zestimate.amount._text, 10);
          }

          resolve({ estimate });

        })
        .catch((error) => {
          reject(error);
        });

    });

  }

  static getKeyFromAddress = (address: string) => {
    address = address.replace(/[, ]+/g, '-');
    address = address.replace(/\s/g, '-');
    // const addressParts = address.split(',');
    // key = addressParts.join('-');
    return address;
  }

}