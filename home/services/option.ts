import { Import } from '../entities/import';
import { Option } from '../entities/option';
import { Home } from '../entities/home';
import * as AWS from 'aws-sdk';
import * as async from 'async';
import { sortBy, findIndex } from 'lodash';
import HomeService from './home';
import UtilsService from './utils';
import { County } from '../entities/county';

export default class OptionsService {
  
  static convertToEntity = (importDb: any): Import => {
    return {
      id: importDb.Id.S,    
      county: importDb.County.S, 
      createdDate: importDb.CreatedDate.S,
      homeCount: parseInt(importDb.HomeCount.N),  
      priceStart: parseInt(importDb.PriceStart.N),
      priceEnd: parseInt(importDb.PriceEnd.N)
    }
  }

  static getOptions = () => {
    const base = [
      {
        optionId: 1,
        typeId: 1,
        description: '3 percent conventional',
        interestRate: 0.03990,
        percentDown: 0.03,
        ratio: 151.3224834883228,
        miPercent: 0.0055,
        optionType: 1
      },
      {
        optionId: 2,
        typeId: 2,
        description: '3.5 percent FHA',
        interestRate: 0.03500,
        percentDown: 0.035,
        ratio: 144.4741248675124,
        miPercent: 0.0085,
        optionType: 1
      },
      {
        optionId: 3,
        typeId: 1,
        description: '5 percent conventional',
        interestRate: 0.03990,
        percentDown: 0.05,
        ratio: 152.1630040230276,
        miPercent: 0.0041,
        optionType: 1
      },
      {
        optionId: 7,
        typeId: 1,
        description: 'veteran assistant',
        optionType: 2,
        interestRate: 0.03990,
        percentDown: 0.00,
      },
      {
        optionId: 4,
        typeId: 1,
        description: '10 percent conventional',
        interestRate: 0.03990,
        percentDown: 0.10,
        ratio: 167.0845815405752,
        miPercent: 0.0030,
        optionType: 1
      },
      {
        optionId: 5,
        typeId: 1,
        description: '15 percent conventional',
        interestRate: 0.03990,
        percentDown: 0.15,
        ratio: 174.0567580484636,
        miPercent: 0.0019,
        optionType: 1
      },
      {
        optionId: 6,
        typeId: 1,
        description: '20 percent conventional',
        interestRate: 0.03990,
        percentDown: 0.20,
        ratio: 186.9212907949504,
        miPercent: 0.00,
        optionType: 1
      },
      {
        optionId: 8,
        description: 'payment assistent',
        optionType: 3
      }
    ];
    return base;
  }

  static calculateOptions = (payment) => {

    try {

      // run payment through he options and calculate
      const options: any = [];
      const base = OptionsService.getOptions();
      base.map((option) => {

        if (option.optionType === 1) {
          const taxPercent = 0.0125;
          const insurancePercent = 0.002;
          const financeChargePercent = 0.03;

          const maxPurchase = (payment * option.ratio);
          const downPayment = (maxPurchase * option.percentDown);
          const loanAmount = (maxPurchase - downPayment);
          const taxes = ((maxPurchase * taxPercent) / 12);
          const mortgageInsurance = ((loanAmount * option.miPercent) / 12);
          // const hazardInsurance = ((loanAmount * insurancePercent) / 12);
          const hazardInsurance = OptionsService.getHazardInsurance(maxPurchase);
          const monthlylInterest = ((option.interestRate / 12) * loanAmount);

          // calculate APR
          const totalFinaceCharge = (maxPurchase * financeChargePercent);
          const financePercent = (totalFinaceCharge / loanAmount);
          let aprPercent = (financePercent * 365);
          aprPercent = (aprPercent / 30);
          aprPercent = (aprPercent + (option.interestRate * 100));
  
          const calOption = {
            optionType: option.optionType,
            optionId: option.optionId,
            description: option.description,
            percentDown: (option.percentDown * 100),
            homeCount: 0,
            downPayment: downPayment,
            maxPurchase: maxPurchase,
            loanType: option.typeId,
            loanTypeLabel: option.description,
            loanAmount,
            taxes,
            mortgageInsurance,
            hazardInsurance,
            principalInterest: (payment - (taxes + mortgageInsurance + hazardInsurance)),
            interestRate: option.interestRate,
            aprPercent
          };

          options.push(calOption);
        } else {
          options.push({
            optionType: option.optionType,
            optionId: option.optionId,
            description: option.description,
            maxPurchase: 0,
            downPayment: 0,
            percentDown: 0,
            interestRate: option.interestRate,
            loanType: option.typeId,
            loanTypeLabel: option.description
          });
        }

      });

      // get the high
      const tmpOptions: any = sortBy(options, ['maxPurchase']).reverse();
      const veteranIndex = findIndex(options, {optionType: 2}) as number; 
      options[veteranIndex].maxPurchase = tmpOptions[0].maxPurchase;

      return options;

    } catch(error) {
      console.log('error', error);
    } 

  }

  static getHomesByOptions = (options) => {
    
    return new Promise((resolve, reject) => {

      async.map(options, (option: Option, callback) => {

        OptionsService.getCountsByMaxPurchase(option.maxPurchase)
        .then((countItems: any) => {

          console.log('countItems', countItems);

          let total = 0
          let counties = [];
          countItems.forEach((countItem) => {
            total = total + countItem.homes;
            if (countItem.homes > 0) {
              counties.push(countItem.county);
            }
          });
          option.homeCount = total;
          option.counties = counties;
          callback(null, option);

        })
        .catch((error) => {
          callback(error, null);
        })

      }, (err, res) => {
        if (err) {
          reject(err);
        } else {
          resolve(res);
        }
      });

    });

  }

  static getCountsByMaxPurchase = (maxPurchase: number): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      
      try {
        console.log('maxPurchase', maxPurchase)
        const counties: County[] = UtilsService.getCounties();
        async.map(counties, (county, callback) => {
          if (maxPurchase > 0) {
            OptionsService.getImportsByMaxPurchase(maxPurchase, county.name)
            .then((importIds) => {

              console.log('importIds', county.name, maxPurchase, importIds);

              if (importIds.length) {
                
                HomeService.getHomesByImportIdsNew(importIds, maxPurchase)
                .then((homes: Home[]) => {
                  console.log('home', county.name, maxPurchase, homes.length);
                  callback(null, { county: county.name, homes: homes.length });
                })
                .catch((error) => {
                  callback(error, null);
                });

              } else {
                callback(null, { county: '', homes: 0 });
              }

            })
            .catch((error) => {
              callback(error, null);
            });
          } else {
            callback(null, { county: '', homes: 0 });
          }
          
        }, (err, res: any) => {
          if (err) {
            reject(err);
          } else {
            resolve(res);
          }
        });

      } catch (error) {
        reject(error);
      }

    });
  }

  static getImportsByMaxPurchase = (maxPurchase: number, county?: string): Promise<string[]> => {

    return new Promise((resolve, reject) => {

      try {
        const endPrice = maxPurchase + 150000;
        const startPrice = (maxPurchase - 150000);
        
        const dynamoDB = new AWS.DynamoDB({
          accessKeyId: process.env.M_AWS_KEY,
          secretAccessKey: process.env.M_AWS_SECRET
        });

        let params: any = {
          TableName: 'GalilaioImport',
          ExpressionAttributeValues: {
            ":ps": { N: startPrice.toFixed(0) },
            ":pe": { N: endPrice.toFixed(0) }
          }, 
          FilterExpression: "PriceStart >= :ps and PriceEnd <= :pe"
        };

        if (county) {
          params = {
            TableName: 'GalilaioImport',
            ExpressionAttributeValues: {
              ":ps": { N: startPrice.toFixed(0) },
              ":pe": { N: endPrice.toFixed(0) },
              ":c": { S: county }
            }, 
            FilterExpression: "PriceStart >= :ps and PriceEnd <= :pe and County = :c"
          };
        }

        dynamoDB.scan(params, (error: any, res: any) => {
          if (error) {
            reject(error);
          } else {

            let imports: Import[] = [];
            res.Items.map((item) => {
              imports.push(OptionsService.convertToEntity(item));
            });
            let importIds: string[] = [];
            if (imports.length) {
              let highImport: Import = null;
              let lowImport: Import = null;
              // get the latest import from each chunk
              imports = sortBy(imports, ['createdDate']).reverse();
              imports.map((importItem: Import) => {
                if (!importIds[0] && (importItem.priceEnd > maxPurchase) && (importItem.priceStart < maxPurchase)) {
                  importIds.push(importItem.id);
                }
                if (!importIds[1] && importItem.priceEnd < maxPurchase) {
                  importIds.push(importItem.id);
                }
              });
            }
            resolve(importIds);
          }
        });
      
      } catch(error) {
        reject(error);
      }

    });

  }

  static getHazardInsurance = (maxPurchase) => {
    // 0-250k purchase 65/mo, 251-500k 85/mo, 501+ 100/mo
    if (maxPurchase <= 250000) {
      return 65.00;
    }
    if (maxPurchase <= 500000 && maxPurchase > 250000) {
      return 85.00;
    }
    return 100.00;
  }

}