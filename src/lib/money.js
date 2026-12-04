// All amounts are integer paise. Never store or add rupees as floats.
// Whole rupees print as ₹1,799; amounts with paise always get two decimals (₹1,799.10, never ₹1,799.1).
export const rupees = (paise) => {
  const digits = paise % 100 === 0 ? 0 : 2;
  return `₹${(paise / 100).toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
};
export const toPaise = (rupeeAmount) => Math.round(rupeeAmount * 100);
/** Platform commission in paise, rounded half up; the vendor gets the rest so the two always sum to the amount. */
export function splitCommission(amount, percent = Number(process.env.PLATFORM_COMMISSION_PERCENT ?? 10)) {
  const commission = Math.round((amount * percent) / 100);
  return { commission, vendorPayout: amount - commission };
}
