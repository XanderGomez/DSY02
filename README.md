# Game Store Credit System

A web based desktop application developed as a senior capstone project for Dragon's Lair.

## Project Overview

The system will allow employees to:

- Issue store credit for accepted items
- Redeem customer store credit
- Categorize credit transactions
- Track transaction history

Managers will additionally be able to view analytics related to:

- Credit issued and redeemed
- Item categories
- Employees
- Store locations
- Transaction trends

See the [Firestore prototype setup](docs/backend/firebase.md) for staff sign-in and a walkthrough of the shared data in Firebase Console.

## Development

Use Node.js 24.15 or newer within the 24.x line, or Node.js 26+. Install the
dependencies recorded in the lockfile with `npm ci`, then start the application
with `npm start`.

Run `npm run typecheck` to check TypeScript without generating files, and
`npm run lint` to check for common code problems. Run `npm test` for the routing, analytics,
transaction history, and credit service tests. Use `npm run package` to build the desktop app.

Use `npm run lint:fix` to apply available automatic lint fixes, then review the diff.
See [linting and code checks](docs/development/linting.md) for what each check does,
how ESLint is configured, and why the lint tools use TypeScript 6.0.

See [dependency security maintenance](docs/development/dependency-security.md) for the
current audit limitations, the build-tool override, and how to update dependencies safely.

## Repository structure

```text
config/                      Vite configurations for Electron and React
docs/backend/                Backend structure and unconfirmed requirements
src/
  backend/                   Credit service and storage
    api/routes/              API endpoint handlers
    domain/models/           Domain records and relationships
    domain/rules/            Business validation and calculations
    services/                Application workflows
    storage/interfaces/      Storage contracts
    storage/firestore/       Firebase initialization and shared credit storage
  main/                      Electron app lifecycle and window creation
  preload/                   Electron preload entry point
  renderer/
    app/                     Application routing and session orchestration
    components/              Shared application UI
    features/
      customers/             Customer search, creation, and account view
      manager/               Manager overview and analytics
      session/               Store selection and staff login
      trades/                Trade-in/out forms and category helpers
      transactions/          Transaction history and receipts
    styles/                  Global styles and Tailwind entry point
  main.tsx                   Initializes Firebase and renders the app
  shared/contracts/          Shared frontend/backend contracts
tests/                       Node.js tests for application logic
  backend/                   Backend tests
    unit/                    Domain rules and service tests
    integration/             API, service, and storage integration tests
    fixtures/                Reusable test data
```

Keep feature-specific components, data, and helpers together. Put UI shared across
features in `src/renderer/components`. Electron Forge, TypeScript, ESLint, and
the HTML entry point retain their conventional root locations. Generated output
(`.vite/`, `dist/`, and `out/`) and dependencies (`node_modules/`) are ignored.

## Using the app

Run `npm start` for Electron or `npm run preview` for the browser. Choose a store and sign in with your employee email and password. Trade-ins and trade-outs update the shared account and add a receipt. Every active employee can work at every store, and all stores use the same customer balances. Logout keeps the selected store.

Managers have a private navigation entry for analytics and **Manage employees, categories and stores**. They can create employee accounts, edit names/roles, send password-reset emails, deactivate access, and maintain the shared catalog. This works on Firebase Spark without Cloud Functions or administrator credentials in the app. Employee login no longer requires a synced directory or Google Cloud CLI.

**Before running this version against the existing demo, follow [the migration steps](docs/backend/firebase.md#update-the-existing-demo).** They add staff roles, active flags, unique employee-ID reservations, and the updated rules/catalog. The same guide covers a fresh sponsor-owned project, packaging, account recovery, and Spark limitations.

Follow the [verification walkthrough](docs/backend/firebase.md#verification) to verify shared balances and manager permissions. The optional one-time seed in the same guide adds sample customers for the video.

### Manager analytics

Choose **Explore analytics** on the manager page (`#/manager/analytics`). Date,
store, employee, trade type, and category filters apply to every metric, chart,
and receipt list. Select a breakdown bar to filter its transactions, then select
an ID to open the same receipt component used by the manager overview.

Analytics reads the same Firestore receipts as customer accounts and manager history.
Each receipt has a timestamp and customer ID.

Metrics include credit issued, credit redeemed, net credit movement, transaction
count, average transaction value, and customers served. Daily movement and
category/store/employee breakdowns help trace aggregate amounts back to receipts.
Combined activity sums the absolute credit amounts in both directions. Net credit
movement is issued minus redeemed, not profit or the outstanding credit balance.
A starting balance is required to calculate outstanding credit; inventory costs
and sales data are required for profitability metrics.

Metric research: Shopify's [analytics overview](https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/overview-dashboard/using-the-overview-dashboard)
tracks volume and average order value, and its [retail reports](https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/report-types/default-reports/retail-sales-reports)
break activity down by product and staff. These reporting patterns are adapted to
store credit here, rather than treating credit issuance as sales revenue.

Validation: `npm run typecheck`, `npm run lint`, and `npm test`.

## API documentation

Install Doxygen, then run `npm run docs` to generate the repository API
documentation in `docs/api/html`. Open `docs/api/html/index.html` in a browser.

### Transaction history

The bottom of the manager page links to **View all transaction history**
(`#/manager/history`). The history shows all shared records and filters
immediately by a full or partial POS transaction number. Select a transaction ID
to open its receipt, which now includes the POS reference. Example demo POS
number: `102841`. POS references are stored as strings to preserve leading zeros.
Both trade forms require a POS transaction ID. Successful trades appear immediately in history.
