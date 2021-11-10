import axios from 'axios';
import * as convert from 'xml-js';
import { isEmpty } from 'lodash';

// services
import PropertyService, { SearchPropertyResponse, PropertyDetailsResponse, ProperyEstimateResponse } from '../services/property';


export const propertyCalculate = async (event, context) => {

  const address = event.query.address;
  const city = event.query.city;
  const state = event.query.state;
  const zip = event.query.zip;

  console.log('event.query', event.query);

  const propertyRes = await PropertyService.searchPropertyScraper(address, city, state, zip);

  if (!propertyRes) {
    return {
      errorMessage: 'Error getting address'
    }
  }

  console.log('searchPropertyScraperRes', propertyRes);

  return propertyRes;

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