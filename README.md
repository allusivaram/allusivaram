# Investment & Loan Tracker

A simple, self-contained web app to track your investments and loans given out. Runs entirely in the browser — no server, no install, no signup. All data is stored locally in your browser's `localStorage`.

## Features

- Track **Investments** (stocks, mutual funds, bonds, FDs, real estate, business equity, crypto, etc.)
- Track **Loans Given** with **Secured / Unsecured** classification
- Capture full **Security Details** for secured loans:
  - Security type (property, gold, vehicle, shares, FD, post-dated cheque, guarantor, other)
  - Description
  - Estimated value
  - Documents held
- Status tracking: Active, Partially Repaid, Closed, Overdue, Written Off
- Interest rate, currency, start / due dates, notes
- Summary cards: total invested, total lent, secured vs unsecured
- Search, filter by type & status
- Edit / delete entries
- Export / import data as JSON (for backup or moving between devices)

## How to Run

Open `index.html` in any modern browser. That's it.

Or serve it locally:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Data

All entries are stored in `localStorage` under the key `investmentLoanTracker.entries.v1`. Use the **Export JSON** button to back up your data, and **Import** to restore it.

## Files

- `index.html` — markup and form
- `styles.css` — styling
- `app.js` — application logic
