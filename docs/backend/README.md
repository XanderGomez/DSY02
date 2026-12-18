# Architecture and data flow

## What runs where

This is a desktop application with a browser preview, not a separate HTTP backend.
The `src/backend` name groups business logic and database adapters; those modules
run in the browser/Electron renderer. The app uses Firebase's client SDK. No Admin
SDK, service-account credentials, or custom API server runs inside the application.

| Layer | Responsibility |
| --- | --- |
| `src/main/` | Creates the Electron window and loads the built renderer. |
| `src/preload/` | Reserved preload entry; currently exposes no privileged bridge. |
| `src/CloudApp.tsx` | Owns sign-in, staff profile, store selection, and live subscriptions. |
| `src/renderer/app/` | Authorizes interface routes and passes data/actions to feature pages. |
| `src/renderer/features/` | Collects input and displays customer, trade, manager, and receipt views. |
| `src/backend/domain/rules/` | Pure amount and balance validation. |
| `src/backend/services/` | Converts and validates requests and coordinates storage. |
| `src/backend/storage/interfaces/` | Storage contract used by the credit service and fixtures. |
| `src/backend/storage/firestore/` | Firebase setup, transactions, subscriptions, and management writes. |
| `src/shared/contracts/` | Shared customer, trade, staff, store, and category types. |
| `scripts/fixtures/` | In-memory store and fictional transactions used in tests and demo seeding. |

There are no implemented API routes or independent domain-model directory.
Add those layers only if a future design actually needs them.

## Recording a trade

1. `TradeInPage` or `TradeOutPage` supplies the direction to the shared `TradeForm`.
2. The form gathers an active category, item, amount, notes, and POS reference.
3. `AppRouter` supplies the current customer, store, and employee context.
4. The credit service validates the request and converts dollar input to integer cents.
5. The Firestore adapter commits the receipt and updated balance together.
6. Live listeners refresh the shared snapshot, and the interface returns to the account.

The receipt contains stable store/category IDs and snapshots of the displayed names.
Renaming a catalog entry does not rewrite old receipts. Analytics groups ID-bearing
receipts by ID; legacy receipts without IDs retain their recorded labels. Category
ranking counts completed trades separately for each direction, falling back to
catalog order for ties and to a matching name for old receipts without category IDs.

The form blocks repeated submissions while saving. POS IDs are searchable references,
not unique idempotency keys. An uncertain network result needs receipt inspection
before retrying; there is no in-app reversal workflow.

## Security boundary

Route guards control navigation, but `firestore.rules` enforces database access.
Only active staff profiles can read the shared customer ledger and post valid trades.
Managers maintain staff, stores, and categories. All active staff work across active
stores; this is not a per-store data partition.

Store names and contact details are readable before sign-in. Do not put private data
in store records. Manager analytics are computed from operational records that staff
already read; hiding the analytics page does not make those records manager-confidential.

The initial manager is provisioned by the Firebase project owner. Subsequent employee
creation uses a temporary secondary Firebase client session so the manager stays signed
in. Authentication account creation and staff-profile creation are separate operations;
see [setup and recovery](firebase.md) for failure handling.

Keep pure domain code independent of React and storage implementations. UI composition
may use Firebase adapters because this app has no server boundary. Do not assume moving
code into `src/backend` makes it trusted server code.

## Checks and current limits

`npm test` covers pure helpers and the credit service with fixtures. The Firestore and
management integration tests require the local emulators; see [verification](firebase.md).
The app currently subscribes to full customer and transaction collections. Pagination,
backup/recovery ownership, retention, correction policy, and production capacity need
review before a larger rollout. Track sponsor decisions in the
[requirements](../development/requirements.md), with a date and decision owner.
