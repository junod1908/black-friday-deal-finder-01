// Filtering, searching and sorting for Deal Beacon.
// One job: turn the full deal list plus a filter state into the ordered list shown.

// Best-value order first: a real new low beats a strong price, which beats a
// routine sale, which beats an inflated listing; ties break on bigger discount.
export const SIGNAL_RANK = { 'NEW LOW': 0, 'STRONG DEAL': 1, 'ROUTINE SALE': 2, INFLATED: 3 };

export const SORTS = {
  best: 'Best value',
  discount: 'Biggest discount',
  price: 'Lowest price',
};

export function defaultState() {
  return { q: '', category: '', store: '', minDiscount: 0, sort: 'best' };
}

// Read the list state out of a hash like "#/?q=tv&category=TV+%26+Audio&minDiscount=40&sort=discount".
export function stateFromHash(hash) {
  const state = defaultState();
  const query = (hash || '').replace(/^#\/\??/, '');
  if (!query) return state;
  const params = new URLSearchParams(query);
  state.q = params.get('q') || '';
  state.category = params.get('category') || '';
  state.store = params.get('store') || '';
  state.minDiscount = Number(params.get('minDiscount')) || 0;
  state.sort = SORTS[params.get('sort')] ? params.get('sort') : 'best';
  return state;
}

// Write a state back as a hash, leaving out anything at its default.
export function stateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  if (state.store) params.set('store', state.store);
  if (state.minDiscount) params.set('minDiscount', String(state.minDiscount));
  if (state.sort !== 'best') params.set('sort', state.sort);
  const query = params.toString();
  return query ? '#/?' + query : '#/';
}

function discountOf(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  return deals.filter((d) => {
    if (q && !`${d.name} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.minDiscount && discountOf(d) < state.minDiscount) return false;
    return true;
  });
}

export function sortDeals(deals, sort) {
  const list = [...deals];
  if (sort === 'discount') {
    list.sort((a, b) => discountOf(b) - discountOf(a) || a.sale - b.sale);
  } else if (sort === 'price') {
    list.sort((a, b) => a.sale - b.sale);
  } else {
    list.sort(
      (a, b) =>
        SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] ||
        discountOf(b) - discountOf(a) ||
        a.sale - b.sale,
    );
  }
  return list;
}

export function uniqueValues(deals, field) {
  return [...new Set(deals.map((d) => d[field]))].sort();
}
