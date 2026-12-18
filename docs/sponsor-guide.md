# Store owner and staff guide

## What the system does

The application records credit that customers can spend at Dragon's Lair.
Customer balances are shared across locations. Staff record the item, amount,
category, and the related register transaction number for each trade.

**Trade in** adds credit when the store accepts an item. **Trade out** spends
credit. The application records the amount entered by staff; it does not determine
an item's value or communicate automatically with the cash register.

The documentation website is a help resource. Open the installed desktop app to
work with customers. An internet connection and an active staff account are required.

## A normal shift

1. Open the app, choose your store, and sign in with your work email and password.
2. Search for the customer and confirm their identity before opening the account.
   Create an account only after checking that one does not already exist.
3. Choose **Trade in** to issue credit or **Trade out** to redeem it.
4. Select a category. The three most-used categories for that trade direction are
   shown first. Use **Show more** and type in the filter to find another category.
5. Enter the item name, amount, register's POS transaction ID, and any useful notes.
6. Save once. Wait for the account screen, then confirm the new balance and receipt.
7. Sign out when handing the workstation to another employee.

Credit amounts use dollars and cents. The app rejects a redemption larger than
the available balance. A POS transaction ID links a receipt to your register
records; it is not an automatic duplicate-transaction check.

If saving fails or the connection drops, inspect the account's receipts before
trying again. Contact a manager if the result is unclear. Completed trades cannot
currently be edited or reversed in the app. Do not create a compensating trade
without an agreed correction procedure.

## Manager tasks

Managers can review recent activity, open transaction history, filter analytics,
and manage employees, categories, and stores. They can add employees, send
password-reset emails, and deactivate access. Deactivation preserves past receipts.
Archiving a category hides it from new trades while retaining old records.

Keep at least two trusted managers available. Only the project owner can perform
certain account recovery tasks in Firebase, the online service storing the data.
The [technical setup guide](backend/firebase.md) explains those tasks.

**Reading reports:** credit issued minus credit redeemed is the change in credit
for the selected records. It is not profit, cash sales, or the total credit owed
to all customers. Date filters use the workstation's local date; agree on store
timezone settings before comparing reports.

## Ten-minute acceptance walkthrough

Use a demonstration database and fictional customer, not a real customer's account.
Ask the developer to prepare two staff accounts and the North and Millard locations.

| Step | Expected result |
| --- | --- |
| Create a new fictional customer at North | Starting balance is $0.00. |
| Record a $25.00 trade in with POS ID `DEMO-IN-001` | Balance becomes $25.00; the receipt shows the item, employee, and store. |
| Open that customer at Millard | The same $25.00 balance is visible. |
| Record a $10.00 trade out with POS ID `DEMO-OUT-001` | Both workstations show $15.00. |
| Attempt a $20.00 trade out | The app rejects it; the balance remains $15.00 and no new receipt is added. |
| Sign in as a manager and search history for `DEMO-` | The two successful receipts are visible. |
| Sign out and sign in as an ordinary employee | Manager controls are unavailable. |

## Before operational handoff

The sponsor and developer should record the answers to these questions together:

- Who owns the Firebase project, recovery email, and repository access? Keep
  credentials in the owner's approved password manager, never in this guide.
- Who approves credit amounts and corrects mistaken trades or duplicate accounts?
- What records must be retained, and who is responsible for backup and recovery?
- Who installs updates and is contacted when sign-in or saving fails?
- Are both workstations running the same release and using the same database?
- Has the walkthrough above passed with the sponsor present?

The current app has no offline trading, automated inventory changes, customer
sign-in, receipt printing/export, or in-app refunds. It loads the shared customer
and transaction lists, so a developer should review capacity before larger-scale
use. The free Firebase plan has usage limits; the owner must monitor them.

For setup failures, give the developer the screen message, app version, time,
and relevant POS reference. Share customer information only through an approved
private support channel, never in a public GitHub issue.
