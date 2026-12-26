// Returns null when the key is missing or still the placeholder value
export const getStripeKey = () => {
  const key = process.env.STRIPE_SECRET_KEY;
  return key && !key.startsWith('sk_test_your') ? key : null;
};
