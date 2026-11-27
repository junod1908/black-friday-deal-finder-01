// Price, discount and check-time formatting for Deal Beacon.
// One job: turn raw deal numbers into the strings shoppers read.

export function usd(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function usdWhole(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

// Whole-percent discount from sale vs usual. Negative when the sale price
// sits above the usual price (an inflated listing).
export function percentOff(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

// Short label for a card: "50% off" or, for an inflated price, "93% over usual".
export function discountLabel(deal) {
  const pct = percentOff(deal);
  if (pct < 0) return `${-pct}% over usual`;
  if (pct === 0) return 'No discount';
  return `${pct}% off`;
}

// "27 Nov 2026, 12:10 UTC" from an ISO timestamp.
export function checkedLabel(iso) {
  const d = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

// Total saving across deals whose sale price is below their usual price.
export function totalSavings(deals) {
  return deals.reduce((sum, d) => sum + Math.max(0, d.usual - d.sale), 0);
}
