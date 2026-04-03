const Razorpay = require('razorpay');

let razorpayInstance = null;

/**
 * Returns a cached Razorpay instance.
 * Falls back gracefully in local dev if keys are missing.
 */
const getRazorpay = () => {
  if (razorpayInstance) return razorpayInstance;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId.includes('xxxx')) {
    console.warn(
      '⚠️  Razorpay keys not configured — payment endpoints will return mock responses in dev mode'
    );
    return null;
  }

  razorpayInstance = new Razorpay({ key_id: keyId, key_secret: keySecret });
  return razorpayInstance;
};

module.exports = { getRazorpay };
