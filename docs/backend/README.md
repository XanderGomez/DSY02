# Backend structure

See the [Firebase Spark setup and migration guide](firebase.md) for manager provisioning, staff sign-in, sponsor handoff, and shared data. The desktop app and browser preview both use Firestore. Each trade commits the balance and receipt together. Staff profiles enforce active status and employee/manager roles; all active staff work across all stores. Management uses client Authentication and protected Firestore writes without Cloud Functions. Optional video data is loaded once with the administrator seed script.

## Directory responsibilities

| Directory | Responsibility |
| --- | --- |
| `src/backend/domain/models/` | Domain records, identifiers, and relationships, independent of a database schema. |
| `src/backend/domain/rules/` | Business validation and calculations that do not perform storage or network operations. |
| `src/backend/services/` | Application workflows, such as creating a trade, coordinating domain rules and storage interfaces. |
| `src/backend/api/routes/` | Endpoint handlers, request validation, and response mapping; delegate workflows to services. |
| `src/backend/storage/interfaces/` | Storage contracts used by services, such as customer lookup and saving records. |
| `src/backend/storage/firestore/` | Firestore client, transactions, and live listeners. |
| `src/shared/contracts/` | Frontend/backend request and response contracts; no database, server, or Electron dependencies. |
| `tests/backend/unit/` | Focused model, rule, and service tests using isolated mock storage where needed. |
| `tests/backend/integration/` | Checks that credit services and storage work together. |
| `tests/backend/fixtures/` | Reusable sample records and test setup data. |

Keep dependencies directed from API handlers to services, and from services to
domain code and storage interfaces. Storage implementations satisfy the interfaces;
domain rules should not import a storage implementation or API framework.
Keep backend implementation code out of renderer imports. Shared contracts describe
the public data exchanged with the frontend, rather than exposing database records.

Run `npm test` for local checks and the emulator command in the setup guide for the two-store integration test.

## Decisions awaiting sponsor confirmation

Record confirmed decisions here, with their source and date, before treating them
as implementation requirements. The current demo is not an approved backend specification.

| Area | Open questions |
| --- | --- |
| Customers and records | Which fields are required, how are customers identified, and how should duplicates be handled? |
| Store credit | What validation, rounding, limits, and cross-location redemption rules apply? |
| Trades and inventory | When does a trade change balances or inventory, and how are corrections or reversals handled? |
| Staff access | Confirmed in project direction: all active staff work at both stores; manager pages/navigation and staff/catalog management require manager access. Confirm long-term account recovery ownership with the sponsor. |
| Storage consistency | Which updates must succeed together, and how should concurrent or duplicate submissions behave? |
| Data lifecycle | What audit history, retention, and deletion rules are required? |
| Infrastructure | Where will the backend run, which database will it use, and must it support offline operation? |
