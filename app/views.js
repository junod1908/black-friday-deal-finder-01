// HTML for Deal Beacon's pages, built from the deal data.
// One job: turn deals and filter state into page markup. Every value is escaped.

import { checkedLabel, discountLabel, percentOff, totalSavings, usd, usdWhole } from './format.js';
import { SIGNAL_RANK, SORTS, uniqueValues } from './filters.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const SIGNAL_CLASS = {
  'NEW LOW': 'sig-new',
  'STRONG DEAL': 'sig-strong',
  'ROUTINE SALE': 'sig-routine',
  INFLATED: 'sig-inflated',
};

function signalBadge(signal) {
  return `<span class="badge ${SIGNAL_CLASS[signal] || ''}">${escape(signal)}</span>`;
}

function option(value, selected, label) {
  return `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(label || value)}</option>`;
}

function controls(deals, state) {
  const categories = uniqueValues(deals, 'category');
  const stores = uniqueValues(deals, 'store');
  return `<section class="controls" aria-label="Search and filter deals">
    <label class="search-box">Search deals
      <input type="search" id="q" value="${escape(state.q)}" placeholder="Try &quot;OLED&quot;, &quot;AirPods&quot;, &quot;laptop&quot;&hellip;" autocomplete="off">
    </label>
    <label>Category
      <select id="category">
        <option value="">All categories</option>
        ${categories.map((c) => option(c, state.category)).join('')}
      </select>
    </label>
    <label>Store
      <select id="store">
        <option value="">All stores</option>
        ${stores.map((s) => option(s, state.store)).join('')}
      </select>
    </label>
    <label>Min. discount
      <select id="minDiscount">
        ${[0, 20, 30, 40, 50].map((n) => option(String(n), String(state.minDiscount), n === 0 ? 'Any discount' : `${n}% or more`)).join('')}
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        ${Object.entries(SORTS).map(([value, label]) => option(value, state.sort, label)).join('')}
      </select>
    </label>
  </section>`;
}

function statsBar(deals) {
  const stores = uniqueValues(deals, 'store').length;
  const newLows = deals.filter((d) => d.signal === 'NEW LOW').length;
  return `<section class="stats" aria-label="Deal summary">
    <div><strong>${deals.length}</strong><span>deals checked</span></div>
    <div><strong>${stores}</strong><span>stores</span></div>
    <div><strong>${usdWhole(totalSavings(deals))}</strong><span>total difference vs reference prices</span></div>
    <div><strong>${newLows}</strong><span>new lowest prices</span></div>
  </section>
  <p class="ref-note">Reference prices may be list, MSRP or comp values; actual savings can be lower.</p>`;
}

export function dealCard(d) {
  const pct = percentOff(d);
  const inflated = d.signal === 'INFLATED';
  return `<article class="card${inflated ? ' card-inflated' : ''}">
    <div class="card-top">${signalBadge(d.signal)}<span class="card-category">${escape(d.category)}</span></div>
    <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.name)}</a></h2>
    <p class="card-store">${escape(d.store)}</p>
    <p class="card-price"><strong>${usd(d.sale)}</strong> <s>${usd(d.usual)}</s>
      <span class="off ${pct < 0 ? 'off-bad' : ''}">${escape(discountLabel(d))}</span></p>
    ${inflated ? '<p class="warn">Above the usual price &mdash; this is not a saving. Listed so you can see it for what it is.</p>' : ''}
    <p class="card-meta">Checked ${escape(checkedLabel(d.checked))}</p>
    <p class="card-links"><a class="store-link" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} &nearr;</a></p>
  </article>`;
}

function dealGrid(shown) {
  if (shown.length === 0) {
    return '<p class="empty">No deal matches these filters. Try clearing the search or lowering the minimum discount.</p>';
  }
  return `<div class="grid">${shown.map(dealCard).join('')}</div>`;
}

export function listView(deals, shown, state) {
  return `<h1>Black Friday deals, checked today</h1>
  <p class="lede">Real prices read at the store on <strong>27 Nov 2026</strong> &mdash; every deal names its store, its source and when it was checked, plus an honest verdict on whether it is really a deal.</p>
  ${statsBar(deals)}
  ${controls(deals, state)}
  ${resultsHtml(deals, shown)}`;
}

// Re-render only the results area (count + grid) after a control changes,
// so the search box keeps focus while typing.
export function resultsHtml(deals, shown) {
  return `<div id="results"><p class="count">Showing <strong>${shown.length}</strong> of ${deals.length} deals</p>
  ${dealGrid(shown)}</div>`;
}

function verdictLine(d) {
  if (d.signal === 'NEW LOW') return 'A new lowest price for this product.';
  if (d.signal === 'STRONG DEAL') return 'A strong price, well below its usual price.';
  if (d.signal === 'ROUTINE SALE') return 'A routine sale &mdash; a real discount, but not a record.';
  return 'Not a deal: the sale price is above the usual price.';
}

export function dealView(d, allDeals) {
  const pct = percentOff(d);
  const inflated = d.signal === 'INFLATED';
  const sameStore = allDeals
    .filter((x) => x.store === d.store && x.id !== d.id)
    .sort((a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal])
    .slice(0, 4);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
  <article class="detail${inflated ? ' detail-inflated' : ''}">
    <div class="card-top">${signalBadge(d.signal)}<span class="card-category">${escape(d.category)}</span></div>
    <h1>${escape(d.name)}</h1>
    <p class="detail-store">${escape(d.store)}</p>
    <p class="detail-price"><strong>${usd(d.sale)}</strong> <s>${usd(d.usual)}</s>
      <span class="off ${pct < 0 ? 'off-bad' : ''}">${escape(discountLabel(d))}</span></p>
    <p class="verdict">${escape(verdictLine(d))}</p>
    ${inflated ? '<p class="warn">Warning: this listing costs more than the usual price. Do not buy it as a bargain.</p>' : ''}
    <dl class="facts">
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd>${usd(d.sale)}</dd>
      <dt>Reference price</dt><dd>${usd(d.usual)}</dd>
      <dt>Discount</dt><dd>${inflated ? `${escape(discountLabel(d))} (you pay ${usd(d.sale - d.usual)} more than usual)` : `${escape(discountLabel(d))} (you save ${usd(d.usual - d.sale)})`}</dd>
      <dt>Price checked</dt><dd>${escape(checkedLabel(d.checked))}</dd>
      <dt>Price read in</dt><dd>${escape(d.source)}</dd>
      <dt>Source page</dt><dd><a href="${escape(d.sourceUrl)}" rel="noopener">${escape(d.source)}</a></dd>
    </dl>
    <section class="evidence">
      <h2>Why it is a deal</h2>
      <p>${escape(d.evidence)}</p>
      ${d.note ? `<h2>Conditions to know</h2><p>${escape(d.note)}</p>` : ''}
    </section>
    <p><a class="store-link big" href="${escape(d.url)}" rel="noopener">View this deal at ${escape(d.store)} &nearr;</a></p>
  </article>
  ${sameStore.length ? `<section class="more"><h2>More at ${escape(d.store)}</h2>
    <ul>${sameStore.map((x) => `<li><a href="#/deal/${encodeURIComponent(x.id)}">${escape(x.name)}</a> &mdash; <strong>${usd(x.sale)}</strong> <s>${usd(x.usual)}</s> ${signalBadge(x.signal)}</li>`).join('')}</ul></section>` : ''}`;
}

export function missingView() {
  return `<h1>Deal not found</h1>
  <p>There is no deal at this address. <a href="#/">See all 31 deals</a>.</p>`;
}
