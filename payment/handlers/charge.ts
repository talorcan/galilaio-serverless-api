import * as AWS from 'aws-sdk';
const stripe = require("stripe")(
  (process.env.ENV === 'prod' ? process.env.STRIPE_SECRET : process.env.STRIPE_SECRET_TEST)
);

export const createCharge = (event, context, callback) => {
  const data = event.body;

  if (!data) {
    callback("POST data required", null);
  }

  if (!data.amount) {
    callback("Amount required", null);
  }

  if (!data.refId) {
    callback("Ref id required", null);
  }

  if (!data.refType) {
    callback("Ref type required", null);
  }

  if (!data.description) {
    callback("Description required", null);
  }

  if (!data.expMonth) {
    callback("Exp month required", null);
  }

  if (!data.expYear) {
    callback("Exp year required", null);
  }

  if (!data.number) {
    callback("CC number required", null);
  }

  if (!data.cvc) {
    callback("CVC required", null);
  }

  if (!data.email) {
    callback("Email required", null);
  }

  if (!data.name) {
    callback("Name required", null);
  }

  if (!data.address) {
    callback("Address required", null);
  }

  if (!data.city) {
    callback("City required", null);
  }

  if (!data.state) {
    callback("State required", null);
  }

  if (!data.zip) {
    callback("Zipcode required", null);
  }

  stripe.tokens.create({
    card: {
      exp_month: parseInt(data.expMonth),
      exp_year: parseInt(data.expYear),
      number: parseInt(data.number),
      cvc: parseInt(data.cvc),
      name: data.name,
      address_city: data.city,
      address_line1: data.address,
      address_state: data.city,
      address_zip: data.zip
    }
  }, (errorToken, token) => {

    if (errorToken) {
      callback(errorToken, null);
    } else {

      stripe.charges.create({
        amount: data.amount, //cents
        currency: "usd",
        description: data.description,
        source: token.id,
        metadata: {
          ref_id: data.refId,
          ref_type: data.refType
        },
        receipt_email: data.email
      }, (err, charge) => {
        
        if (err) {
          callback(err, null);
        } else {
          
          callback(null, charge);
    
        }
    
      });

    }

  });

}

export const refundCharge = (event, context, callback) => {
  callback(null, 'Not Implemented');
}