/** Amounts are integers: whole rupiah, US cents. IDR is what gets charged; USD is for display. */
export type Price = { idr: bigint; usd: bigint };

const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const formatIDR = (amount: bigint) => idr.format(amount);
export const formatUSD = (cents: bigint) => usd.format(cents / BigInt(100));
export const add = (a: Price, b: Price): Price => ({ idr: a.idr + b.idr, usd: a.usd + b.usd });
