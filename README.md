# Deal Beacon — Black Friday Deal Finder

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/junod1908/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/junod1908/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Deal Beacon is a Black Friday 2026 deal finder for shoppers: **31 real deals** across 5 stores (Amazon, Best Buy, Walmart, Newegg, Home Depot) and 13 categories, from a $19.99 Fire TV Stick to a $1,397.99 TCL 75" TV.

Every price was read at its store on **27 Nov 2026** and each deal names its store, its source page and when it was checked. Every deal also carries an honest signal — **NEW LOW** (14), **STRONG DEAL** (15), **ROUTINE SALE** (1) or **INFLATED** (1) — with the evidence behind it. The one inflated listing (an RTX 5060 Ti at $829.99, far above its $429 launch price) is shown with a warning, not hidden: a finder that only shows bargains is not telling the truth.

## What it does

- **Live search** across product names, stores and categories
- **Filters** by category, store and minimum discount (20/30/40/50%+)
- **Sorts**: Best value (new lows first, then biggest discount), Biggest discount, Lowest price
- **Deal pages** (`#/deal/<id>`) with the full story: sale vs usual price, the evidence for why it is a deal, conditions and codes to know, the source page, and more deals from the same store
- **Shareable state**: filters, search and sort live in the URL hash, so a filtered view can be linked
- **Phone layout**: single column under 640px, tap targets at least 44px

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no framework, no network requests: `app/` is plain static files (HTML, CSS, ES modules) and the deals live in `app/data.js`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`).
