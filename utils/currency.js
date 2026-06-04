const USD_TO_PKR_RATE = 278.6214;
const DISPLAY_ROUNDING_INCREMENT = 1000;

const formatPkrAmount = (amount) => {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(safeAmount);
};

const toPkrAmount = (
  usdAmount,
  roundTo = DISPLAY_ROUNDING_INCREMENT
) => {
  const numericUsdAmount = Number(usdAmount);

  if (!Number.isFinite(numericUsdAmount)) return 0;

  const convertedAmount = numericUsdAmount * USD_TO_PKR_RATE;
  return Math.round(convertedAmount / roundTo) * roundTo;
};

const formatPkr = (usdAmount) => formatPkrAmount(toPkrAmount(usdAmount));

const toUsdAmount = (pkrAmount) => {
  const numericPkrAmount = Number(pkrAmount);

  if (!Number.isFinite(numericPkrAmount)) return 0;

  return Number((numericPkrAmount / USD_TO_PKR_RATE).toFixed(2));
};

module.exports = {
  DISPLAY_ROUNDING_INCREMENT,
  USD_TO_PKR_RATE,
  formatPkr,
  formatPkrAmount,
  toPkrAmount,
  toUsdAmount,
};
