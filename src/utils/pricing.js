// Named constants for rates (Q8 requirement 1)
export const SERVICE_RATE = 0.05;
export const TAX_RATE = 0.15;

export function computeTotals(items, discountPercent) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = (subtotal * discountPercent) / 100;
  const discounted = subtotal - discount;
  const serviceCharge = discounted * SERVICE_RATE;
  const tax = discounted * TAX_RATE;
  return { subtotal, discount, serviceCharge, tax, grandTotal: discounted + serviceCharge + tax };
}
export const money = (n) => `Rs. ${Math.round(n).toLocaleString()}`;
