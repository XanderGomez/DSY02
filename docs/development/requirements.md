# Functional Requirements — Game Store Credit System

**Project:** Dragon's Lair store credit application
**Status:** Working requirements and implementation review
**Code baseline:** current source; historical issue review retained in section 9
**Last reviewed:** December 16, 2026

## 1. Purpose and status

The application lets staff create customer accounts, issue and redeem store credit, and record trades. Managers can inspect receipts and analytics and maintain staff, categories, and stores. These requirements describe the intended behavior and what the current code supports. They do not imply that the sponsor has approved every policy or that every acceptance check has automated coverage.

**Status key:** **Implemented** means the current application supports the behavior, using Firebase where applicable. **Partial** identifies a working feature with a specific gap. **Open decision** identifies a policy still requiring team or sponsor agreement.

The app is a Firebase Spark prototype. Setup and migration steps are in the [Firebase guide](../backend/firebase.md). Optional seed data is for demonstrations; normal operation uses shared Firestore records.

GitHub issue state and implementation status are separate: a closed issue records that the team closed the task, while the status here reflects the current code. Section 9 maps the closed issues to these requirements and identifies requests that were replaced or remain only partly satisfied.

## 2. Users and terms

| Term | Meaning |
| --- | --- |
| Employee | Active staff member who can work with customer accounts and trades at any active store. |
| Manager | Active staff member with access to reporting, history, and management screens. |
| Customer | Account holder with a balance shared across stores. Customer sign-in is not part of this app. |
| Trade in | Accepted item that adds store credit. |
| Trade out | Purchase that redeems store credit. |
| POS transaction ID | Text reference to the related point-of-sale transaction, required for both trade directions. |
| Receipt | Saved transaction containing customer, staff, store, item, category, amount, POS reference, and timestamp. |

## 3. Staff access, stores, and navigation

### FR-01 — Select an active store

**Status: Implemented.** Staff select from active stores in Firestore. Store selection and the shared header show the selected location and its details. All active staff may work at every active store, and customer balances are shared across locations. A manager can set up stores when none are active.

**Acceptance:** Selecting an active store opens the staff flow and keeps that store in the header. Inactive stores cannot be selected for new work.

### FR-02 — Authenticate staff

**Status: Implemented.** Staff sign in with employee email and password through Firebase Authentication. The app requires a matching active staff profile with an employee or manager role. The password is masked by default and can be shown on request. The old numeric PIN demo is no longer used.

**Acceptance:** Valid credentials and an active profile grant access. Invalid credentials, missing profiles, and inactive staff do not open the workspace.

### FR-03 — Restrict manager access

**Status: Implemented.** The shared header identifies the current employee and store and provides sign-out. Manager navigation and the manager, analytics, history, and management routes require the manager role. Firestore rules protect manager data changes.

**Acceptance:** An employee cannot open manager screens by entering their URLs. A manager can open them. Changes to staff role or active status affect access.

### FR-04 — Sign out and navigate

**Status: Implemented.** Sign-out ends the Firebase session while retaining the selected store during the current app session. In-app Back controls return trade forms to the customer account, account and manager overview to search, and manager subpages to the overview. Invalid routes resolve to a valid page for the current session.

**Acceptance:** A protected route cannot reopen after sign-out without authentication. Browser Back/Forward and in-app Back controls lead to the stated destinations.

## 4. Customer accounts

### FR-05 — Search for customers

**Status: Implemented.** Staff search shared accounts by name, email, or phone. Text matching ignores case; phone matching ignores formatting. Selecting a result opens the account.

**Acceptance:** A known name or phone digits find the same account at either store. Empty and no-match states are shown.

### FR-06 — Create a customer

**Status: Partial.** Staff create an account with a required phone number and optional name and email. It starts at $0.00 and is saved in Firestore. The form rejects a normalized phone number already among loaded customers. The Firestore write only checks for duplicate account IDs, so simultaneous creation with the same phone is not prevented by a server-side uniqueness rule.

**Acceptance:** A new account remains available after an app restart. A duplicate phone already loaded in the session produces an error. Server-enforced phone uniqueness remains open if required.

### FR-07 — Display account and balance

**Status: Implemented.** An account shows identifying details, its shared balance, trade actions, and that customer's saved transactions. Live Firestore listeners update the account after trades.

**Acceptance:** The same account and balance appear at both stores, and its saved transactions can be inspected.

## 5. Trade entry and credit processing

### FR-08 — Capture trade details

**Status: Implemented.** Both trade forms require an active category, item name, positive credit amount, and POS transaction ID. Notes are optional. Item names and POS references have a 200-character UI limit; notes have a 2,000-character UI limit. POS references are stored as text to preserve leading zeros. There is no automated POS connection.

**Acceptance:** Missing required fields prevent submission. A completed receipt retains the item, notes, category, POS reference, staff, store, and customer.

### FR-09 — Show categories

**Status: Implemented.** Forms rank active categories by completed-trade count separately for trade in and trade out. The top three remain prominent; the rest appear under Show more. Ties use manager-defined order. Historical receipts without category IDs count toward a matching current name when available. A selected category remains identified when collapsed or filtered out.

**Acceptance:** Archived categories are unavailable for new trades. Each direction shows its three most-used available categories, using catalog order when no history exists. All active categories remain selectable.

### FR-10 — Validate amounts

**Status: Implemented.** A submitted amount must be positive, at least $0.01, no more than two decimal places, and representable as safe integer cents. The input limits typing to numeric dollars and cents; the credit service performs final validation before saving.

**Acceptance:** `12.5` records $12.50. `0`, `-1`, `12.345`, and nonnumeric values create no receipt and make no balance change.

### FR-11 — Issue credit

**Status: Implemented.** A valid trade in adds credit and creates a receipt. Firestore commits balance and receipt together. The form prevents repeated submission while saving and reports save errors.

**Acceptance:** A $12.50 trade in from $40.00 produces $52.50 and one matching receipt, visible after restarting and at another store.

### FR-12 — Redeem credit

**Status: Implemented.** A valid trade out deducts credit and creates a receipt in the same Firestore transaction. The current rule rejects redemption beyond the available balance. Concurrent balance changes are checked before committing.

**Acceptance:** A $12.50 trade out from $40.00 produces $27.50 and a receipt. An excessive redemption leaves balance and history unchanged.

### FR-13 — Clear, retry, and retain records

**Status: Implemented.** Staff can clear all trade fields. Failed saves show an error and allow correction and retry; successful saves return to the account. Customer accounts, balances, and receipts persist in Firestore. Live listeners deliver server-confirmed records to open sessions.

**Acceptance:** Clear form resets category, item, notes, amount, POS reference, and error state. A failed save is not shown as a completed trade. Completed records remain after restart.

## 6. Manager activity and reporting

### FR-14 — Show the manager overview

**Status: Implemented.** The overview shows trade-in total, count, and average for Today or Last 7 days; a seven-day trade-in chart; an employee-ID prefix filter for transaction rows; and the latest five transactions when no employee filter is entered. It links to analytics, history, and management.

**Acceptance:** Summary and chart derive from saved receipts. A period with no trade-ins shows a zero average. Employee filtering updates transaction rows independently of the summary period.

### FR-15 — Show direction and receipts

**Status: Implemented.** Transaction tables and receipts identify trade in versus trade out in text and show additions with a plus sign and deductions with a minus sign. Managers can open and close receipts from overview, analytics, and history. Receipts include POS references.

**Acceptance:** Selecting a transaction shows the matching saved details without changing balance. Direction is understandable without relying only on color.

### FR-16 — Browse history

**Status: Implemented.** The history page shows shared saved receipts and filters immediately by a full or partial POS transaction number. Selecting a transaction opens its receipt.

**Acceptance:** A completed trade appears in history. A POS reference with leading zeros remains searchable as text.

### FR-17 — Analyze credit activity

**Status: Implemented.** Detailed analytics filters saved receipts by inclusive date range, store, employee, trade type, and category. Metrics, daily chart, breakdowns, and receipt list all use the selected filters. Category, store, and employee breakdowns can filter to their underlying receipts.

**Acceptance:** The page shows credit issued, credit redeemed, net credit movement, transaction count, average transaction value, and distinct customers served. Totals reconcile with filtered receipts. Invalid date ranges show an error. Net movement is issued minus redeemed, not outstanding balance, sales, or profit.

## 7. Management and catalog

### FR-18 — Manage staff

**Status: Implemented.** Managers create accounts with unique numeric employee IDs, email, temporary password, name, and employee or manager role. They may edit names and roles, deactivate accounts, and request password-reset emails. Existing IDs and emails are read-only in the UI. A manager cannot remove their own manager access or deactivate themselves through this screen.

**Acceptance:** A new active employee can sign in and work at active stores. Deactivated staff lose app access while their past receipts remain. Employee IDs cannot be assigned to another staff account.

### FR-19 — Manage categories and stores

**Status: Implemented.** Managers create and edit categories, display order, and active status, plus store names, addresses, phone numbers, and active status. They can initialize the starting North and Millard stores and categories. Archived categories and inactive stores are unavailable for new work; historical receipts retain their recorded labels.

**Acceptance:** Catalog changes appear in active sessions. Deactivating a store stops its use for new trades without removing balances or past receipts.

### FR-20 — Show store and employee context in the banner

**Status: Implemented.** The compact, sticky sub-banner identifies the selected store and signed-in employee. Its appearance changes with the selected store, and it contains the contextual Back control when one is available.

**Acceptance:** Switching stores changes the store label and banner style. Moving among customer, trade, and manager pages preserves the same store and employee context.

### FR-21 — Keep trade categories broad

**Status: Implemented.** Trade forms offer a single category choice without a subcategory field. Managers maintain the broad category list, including its order and active status.

**Acceptance:** Staff can complete a trade using an active category without selecting a subcategory. A receipt retains the chosen category.

### FR-22 — Show useful transaction dates in the overview

**Status: Implemented.** The recent-transactions table shows the time for trades recorded on the current local date and the date for older trades. Detailed receipts retain both date and time.

**Acceptance:** A transaction from today displays its time in the overview; a transaction from an earlier date displays its date.

### FR-23 — Search available categories

**Status: Implemented.** Show more exposes a filter that narrows the additional category names while typing, ignoring capitalization and surrounding spaces. The top three remain visible. The filter does not discard a selected category. This implements the behavior requested in [issue #76](https://github.com/XanderGomez/DSY02/issues/76); issue status is tracked separately.

**Acceptance:** Typing part of a category name narrows additional choices; no matches produces a message. Clear form resets both the selection and filter.

## 8. Current boundaries and open decisions

- **Prototype setup:** A Firebase project, current Firestore rules, and the documented migration are required. The app does not support offline work. See the [Firebase guide](../backend/firebase.md).
- **Customer uniqueness:** Phone duplicate detection is client-side among loaded accounts. Decide whether server-enforced uniqueness and account merge/correction are required.
- **Trade corrections:** There is no reversal, refund, or editing workflow for completed receipts. Define who may correct mistakes and how the audit trail should work.
- **Credit policy:** The current rule prevents a negative balance and shares credit across stores. Confirm limits, partial redemption, and any sponsor-specific exceptions.
- **Reporting policy:** Confirm store timezone, week boundaries, record retention, and whether history needs pagination or more filters as records grow.
- **Account recovery:** Managers can request password-reset emails. Long-term ownership of recovery and production setup still needs confirmation.
- **Staff removal:** Managers can deactivate staff but cannot delete their Authentication accounts from this screen. This preserves historical receipt attribution. The older request to delete users in issue #64 is only partly represented by the current implementation.
- **Demo walkthrough:** The [sponsor guide](../sponsor-guide.md), linked from the README, provides a repeatable issue, redeem, and rejected-redemption check.
- **Integrations:** Printing or exporting receipts, automatic POS integration, inventory updates, and customer self-service are outside the current app.

## 9. Closed-issue traceability

The repository had 41 closed issues when reviewed on December 8, 2026. The functional requests below are mapped to the requirements above. A closed issue with a gap in the present code is called out explicitly.

| Closed GitHub issues | Current requirement and disposition |
| --- | --- |
| [#14](https://github.com/XanderGomez/DSY02/issues/14), [#63](https://github.com/XanderGomez/DSY02/issues/63) | FR-02 and FR-03: real sign-in and route protection replaced the older in-memory login logic. |
| [#38](https://github.com/XanderGomez/DSY02/issues/38), [#50](https://github.com/XanderGomez/DSY02/issues/50), [#70](https://github.com/XanderGomez/DSY02/issues/70) | FR-04 and FR-20: store/employee banner and return to login after logout. |
| [#15](https://github.com/XanderGomez/DSY02/issues/15), [#17](https://github.com/XanderGomez/DSY02/issues/17), [#20](https://github.com/XanderGomez/DSY02/issues/20) | FR-05–07 and FR-18: account viewing, employee workspace, and account creation. Issue #20 does not specify which kind of user; the current app supports customer creation and manager-created staff. |
| [#16](https://github.com/XanderGomez/DSY02/issues/16), [#18](https://github.com/XanderGomez/DSY02/issues/18), [#36](https://github.com/XanderGomez/DSY02/issues/36), [#60](https://github.com/XanderGomez/DSY02/issues/60), [#61](https://github.com/XanderGomez/DSY02/issues/61), [#71](https://github.com/XanderGomez/DSY02/issues/71) | FR-08, FR-10–13: trade forms, POS reference, amount input, issuing credit, and balance-limited redemption. The balance limit still needs sponsor confirmation. |
| [#33](https://github.com/XanderGomez/DSY02/issues/33), [#34](https://github.com/XanderGomez/DSY02/issues/34), [#35](https://github.com/XanderGomez/DSY02/issues/35) | FR-09 and FR-21: prominent broad categories with no subcategories. The forms now receive direction-specific completed-trade counts for ranking. |
| [#19](https://github.com/XanderGomez/DSY02/issues/19), [#25](https://github.com/XanderGomez/DSY02/issues/25), [#39](https://github.com/XanderGomez/DSY02/issues/39), [#45](https://github.com/XanderGomez/DSY02/issues/45), [#56](https://github.com/XanderGomez/DSY02/issues/56) | FR-14 and FR-17: manager overview, emphasized metrics, and separate detailed analytics. |
| [#41](https://github.com/XanderGomez/DSY02/issues/41), [#42](https://github.com/XanderGomez/DSY02/issues/42), [#43](https://github.com/XanderGomez/DSY02/issues/43), [#62](https://github.com/XanderGomez/DSY02/issues/62), [#74](https://github.com/XanderGomez/DSY02/issues/74) | FR-15, FR-16, and FR-22: receipt details, category, signed credit direction, live history, and date/time display. The README links the sponsor guide with the complete issue/redeem/rejection walkthrough. |
| [#37](https://github.com/XanderGomez/DSY02/issues/37), [#40](https://github.com/XanderGomez/DSY02/issues/40), [#64](https://github.com/XanderGomez/DSY02/issues/64) | FR-18 and FR-19: manager staff/store administration. #64's deletion request is represented by deactivation, not account deletion. |
| [#51](https://github.com/XanderGomez/DSY02/issues/51) | Superseded: the old employee name/ID picker search was replaced by Firebase email/password sign-in in FR-02. Employee ID search still exists for manager transaction filtering in FR-14. |

The remaining closed issues concern design, setup, and repository work rather than application behavior: [#3](https://github.com/XanderGomez/DSY02/issues/3), [#5](https://github.com/XanderGomez/DSY02/issues/5), [#6](https://github.com/XanderGomez/DSY02/issues/6), [#7](https://github.com/XanderGomez/DSY02/issues/7), [#8](https://github.com/XanderGomez/DSY02/issues/8), [#10](https://github.com/XanderGomez/DSY02/issues/10), [#12](https://github.com/XanderGomez/DSY02/issues/12), [#44](https://github.com/XanderGomez/DSY02/issues/44), and [#52](https://github.com/XanderGomez/DSY02/issues/52). [#1](https://github.com/XanderGomez/DSY02/issues/1) was closed as a duplicate. These are tracked here for completeness but do not create additional functional requirements.

## 10. Source references

| Area | Current source |
| --- | --- |
| Overview and setup | [README](../../README.md), [Firebase guide](../backend/firebase.md), [backend structure](../backend/README.md) |
| Authentication and routes | [CloudApp](https://github.com/XanderGomez/DSY02/blob/main/src/CloudApp.tsx), [login](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/session/Login.tsx), [routes](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/app/routes.ts) |
| Customer screens | [search and creation](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/customers/CustomerSearch.tsx), [account](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/customers/CustomerAccount.tsx) |
| Trades and rules | [trade in](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/trades/TradeInPage.tsx), [trade out](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/trades/TradeOutPage.tsx), [credit service](https://github.com/XanderGomez/DSY02/blob/main/src/backend/services/credit.ts), [balance rule](https://github.com/XanderGomez/DSY02/blob/main/src/backend/domain/rules/credit.ts) |
| Persistence and access | [Firestore credit store](https://github.com/XanderGomez/DSY02/blob/main/src/backend/storage/firestore/creditStore.ts), [management service](https://github.com/XanderGomez/DSY02/blob/main/src/backend/storage/firestore/management.ts), [Firestore rules](https://github.com/XanderGomez/DSY02/blob/main/firestore.rules) |
| Manager screens | [overview](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/manager/ManagerPage.tsx), [analytics](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/manager/ManagerAnalytics.tsx), [history](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/transactions/TransactionHistory.tsx), [management](https://github.com/XanderGomez/DSY02/blob/main/src/renderer/features/manager/ManagementPage.tsx) |
| Checks | [tests](https://github.com/XanderGomez/DSY02/tree/main/tests), [package scripts](https://github.com/XanderGomez/DSY02/blob/main/package.json) |
