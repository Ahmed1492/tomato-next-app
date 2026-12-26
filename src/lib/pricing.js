export const DELIVERY_FEE = 2;

const PROMOS = {
  save10: (subtotal) => subtotal * 0.1,
  free5: (subtotal) => Math.min(5, subtotal),
};

const normalize = (code) => String(code || '').trim().toLowerCase();

export const isValidPromo = (code) => Object.hasOwn(PROMOS, normalize(code));

// Used by the cart, checkout and the server, so all three show the same total.
export const getDiscount = (code, subtotal) =>
  isValidPromo(code) ? Math.round(PROMOS[normalize(code)](subtotal) * 100) / 100 : 0;
