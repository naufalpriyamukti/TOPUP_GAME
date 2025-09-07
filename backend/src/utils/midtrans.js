const midtransClient = require('midtrans-client');

// Initialize Midtrans Snap
const snap = new midtransClient.Snap({
  isProduction: false, // sandbox
  serverKey: process.env.MIDTRANS_SERVER_KEY,
});

// Initialize Core API
const coreApi = new midtransClient.CoreApi({
  isProduction: false, // sandbox
  serverKey: process.env.MIDTRANS_SERVER_KEY,
});

const createTransaction = async (orderData) => {
  const parameter = {
    transaction_details: {
      order_id: orderData.order_id,
      gross_amount: orderData.gross_amount
    },
    customer_details: {
      first_name: orderData.customer_name,
      email: orderData.customer_email,
    },
    item_details: orderData.item_details,
    callbacks: {
      finish: process.env.CLIENT_URL + '/payment/success'
    }
  };

  try {
    const transaction = await snap.createTransaction(parameter);
    return {
      token: transaction.token,
      redirect_url: transaction.redirect_url
    };
  } catch (error) {
    throw new Error('Failed to create Midtrans transaction: ' + error.message);
  }
};

const verifySignature = (orderId, statusCode, grossAmount, serverKey) => {
  const crypto = require('crypto');
  const signatureKey = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');
  return signatureKey;
};

module.exports = {
  createTransaction,
  verifySignature,
  coreApi
};