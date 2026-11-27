// Deal Beacon's router and control wiring.
// One job: read the hash, render the matching page, and keep the filter
// controls, the URL and the results in step.
//
//   #/                                  the deal list (state in the query)
//   #/?q=oled&category=TV+%26+Audio     the list, filtered
//   #/deal/<id>                         one deal's page
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { applyFilters, sortDeals, stateFromHash, stateToHash } from './filters.js';
import { dealView, listView, missingView, resultsHtml } from './views.js';

const app = document.getElementById('app');

function visibleDeals(state) {
  return sortDeals(applyFilters(deals, state), state.sort);
}

function renderList(state) {
  document.title = 'Deal Beacon — Black Friday 2026 deals, checked';
  app.innerHTML = listView(deals, visibleDeals(state), state);
  wireControls(state);
}

function wireControls(state) {
  const search = document.getElementById('q');
  const category = document.getElementById('category');
  const store = document.getElementById('store');
  const minDiscount = document.getElementById('minDiscount');
  const sort = document.getElementById('sort');

  // Typing or picking a control updates the state, the hash (without a new
  // history entry and without a hashchange loop) and just the results area,
  // so the search box never loses focus mid-word.
  const refresh = () => {
    state.q = search.value;
    state.category = category.value;
    state.store = store.value;
    state.minDiscount = Number(minDiscount.value);
    state.sort = sort.value;
    history.replaceState(null, '', stateToHash(state));
    document.getElementById('results').outerHTML = resultsHtml(deals, visibleDeals(state));
  };
  search.addEventListener('input', refresh);
  category.addEventListener('change', refresh);
  store.addEventListener('change', refresh);
  minDiscount.addEventListener('change', refresh);
  sort.addEventListener('change', refresh);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.name : 'Deal not found'} | Deal Beacon`;
    app.innerHTML = found ? dealView(found, deals) : missingView();
  } else {
    renderList(stateFromHash(location.hash));
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
