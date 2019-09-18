import OptionsService from '../services/option';

//
// name: getOptions   
// endpoint: /options
// method: GET
//
export const getOptions = (event, context, callback) => {

  const payment = event.query.payment;

  if (!payment) {
    callback('Payment amount required', null);
  }

  const options = OptionsService.calculateOptions(payment);
  
  // get homes by options
  OptionsService.getHomesByOptions(options)
  .then((options) => {
    callback(null, options);
  });
  
}

