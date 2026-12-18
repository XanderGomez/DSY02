# Firebase setup and manager controls (Spark / no billing)

The app uses Firebase Authentication and the default Cloud Firestore Standard database. It does not deploy Cloud Functions, use the Admin SDK inside the app, or require a billing account. All active employees can work at every active store, and all stores share the same customer balances and transaction ledger.

For everyday use and handoff, start with the [sponsor and staff guide](../sponsor-guide.md). This page is for the developer or project owner configuring the service.

## Update the existing demo

Do these steps before using this version. Old app builds cannot create new trades after the updated rules are published, because new receipts require store/category IDs. Update both workstations together.

1. Stop the app on both workstations.
2. Open the existing project in [Firebase Console](https://console.firebase.google.com/). Keep the Spark plan.
3. Under **Authentication → Users**, identify the account that should be the first manager. Copy its UID.
4. Under **Firestore Database → Data → staff → that exact UID**, retain its existing string fields `id` and `name`, and add:
   - `email`: string, its exact Authentication email.
   - `role`: string, `manager`.
   - `active`: **boolean**, `true` (not the string "true").
5. Create collection **employeeIds**, with a document whose ID is that employee's existing `id` (preserve leading zeros). Give it one string field, `uid`, containing the Authentication UID. This reserves the employee ID.
6. Repeat steps 4–5 for every existing employee. Use `role: employee` for ordinary staff, and unique numeric employee IDs of 1–20 digits. New accounts created through the app handle these records automatically. Staff profiles should contain only `id`, `name`, `email`, `role`, and `active`.
7. Open **Firestore Database → Rules**, replace the rules with the full contents of the repository's `firestore.rules`, and click **Publish**. Do not use test-mode rules.
8. Run `npm ci` if dependencies are not installed, then `npm start`. The existing four values in `.env.local` still identify the project. No `gcloud` login or staff-directory sync is needed.
9. Sign in with the manager's **email and password**. Because the database does not yet have stores, the manager setup screen opens.
10. Click **Add starting stores and categories**. This creates North, Millard, and the initial category list. It preserves any existing records and can only initialize once. Choose your store and continue.
11. Sign in on another workstation as an ordinary employee and verify the Manager button is absent.

Existing customer balances and historical receipts are not migrated, overwritten, or deleted. Older receipts without catalog IDs remain readable. New receipts include IDs and keep a snapshot of the category, store, and employee names used at the time. Analytics groups new receipts by those IDs across later renames. Legacy receipts without IDs continue to group by their recorded labels; they are not silently reassigned to a new catalog entry.

## Set up a new sponsor-owned project

The sponsor should own the Firebase project under an account they control. A developer can assist with the initial setup; everyday staff work then stays inside the application.

1. Create a project in Firebase Console. Google Analytics is optional. Stay on **Spark**; do not enable billing or Cloud Functions.
2. Create a **Cloud Firestore Standard** database with database ID **(default)**. Choose the intended region and production mode. This app does not use Realtime Database.
3. Enable **Authentication → Sign-in method → Email/Password**. Use password sign-in, not email-link sign-in.
4. In **Project settings → General → Your apps**, register a **Web app**. Firebase Hosting is not required. Copy its configuration values.
5. On the build/development computer, copy `.env.example` to `.env.local` in the repository root. Enter the values from this Web app:

   | Environment variable | Firebase configuration field |
   | --- | --- |
   | VITE_FIREBASE_API_KEY | apiKey |
   | VITE_FIREBASE_AUTH_DOMAIN | authDomain |
   | VITE_FIREBASE_PROJECT_ID | projectId |
   | VITE_FIREBASE_APP_ID | appId |

   Use the sponsor's values on every workstation. These are public Web configuration values, not an administrator key. Never put a service-account private key or Google login credentials in the app.

6. Under **Authentication → Users → Add user**, create the first manager's email/password account. Copy its UID.
7. Under **Firestore Database → Data**, create a `staff` collection. Set the document ID to that exact UID and add these fields:

   | Field | Type | Example |
   | --- | --- | --- |
   | id | string | 1001 |
   | name | string | Store Manager |
   | email | string | the exact email from Authentication |
   | role | string | manager |
   | active | boolean | true |

8. Create `employeeIds/1001` (or that manager's chosen employee ID). Add the string field `uid` containing the same Authentication UID.
9. Publish this repository's `firestore.rules` in the database Rules tab.
10. With Node.js 24.15+ within 24.x, or Node.js 26+, installed, run `npm ci`, then `npm start`. Sign in as the manager and click **Add starting stores and categories**. Edit store contact details and categories as needed.
11. Add employees through **Manager → Manage employees, categories and stores → Employees**.
12. For packaged installations, build with `npm run make` after setting the sponsor's environment values. Distribute the resulting installer from `out/make` to both workstations. Environment values are included at build time: changing an external `.env.local` beside an installed app does not reconfigure it. Rebuild if the Firebase project changes.

There is no project ID hardcoded into the running application. The demo's data is not copied to a new project. The obsolete employee-directory sync and picker have been removed; email/password sign-in is the supported flow.

## Everyday management inside the app

- **Add employee:** enter name, unique employee ID, login email, a temporary password of at least 12 characters, and Employee or Manager access. Share the temporary password privately. The manager remains signed in.
- **Set a personal password:** use **Send password reset** on the employee row. Firebase emails the employee a link; the app never reads their password. Email delivery and Firebase's configured password policy/rate limits still apply.
- **Edit employee:** change their display name or access level. Role changes apply to existing sessions through a live staff-profile listener.
- **Remove access:** edit the employee and uncheck **Active employee**. Their profile and receipts remain for history. Reactivation is available in the same screen.
- **Edit categories:** add, rename, order, or archive categories. Archived categories are unavailable on new trades. Historical receipts retain their original labels.
- **Edit stores:** add or update name, address, and phone, or deactivate a location. Every active employee can select every active location. Store changes do not separate customer balances.
- **Manager navigation:** ordinary staff see no Manager button. Direct manager URLs return them to customer search. Database rules independently block employee access to staff lists and management writes.
- Managers cannot deactivate or demote their own account. Keep a second trusted manager and preserve the project owner's console access for recovery.

The app writes a management log with the acting user's UID, action, target, and server timestamp. It is manager-readable and cannot be edited/deleted by clients. It records operations performed by this app; it is not a complete infrastructure audit log of console activity or arbitrary privileged tools.

## Spark limitations and account recovery

Spark does not provide a trusted deployed Cloud Function for privileged account administration. Instead, employee creation uses a separate, short-lived Firebase client sign-in to register the new account, and the manager's session creates the authorized staff profile. The separate session uses in-memory persistence and is cleaned up afterwards. Passwords are never stored in Firestore.

**Firebase sign-in and application authorization are separate.** Firebase's public sign-up API may create an Authentication account, but that account has no access to customer/transaction/category data without an active staff profile. Only an existing manager can provision staff through the app; the first manager must be established by the project owner. Firestore rules cannot make the Authentication sign-up endpoint manager-only.

Deactivating an employee in the app blocks further protected reads/writes immediately under the rules, including with an existing authentication token. It does **not** disable or delete their Firebase Authentication record or revoke the token itself. Information already seen/downloaded cannot be recalled.

These uncommon operations still require the project owner in Firebase Console:

- Permanently deleting/disabling someone else's Authentication account.
- Changing an existing employee's login email (update both Authentication and their `staff` email).
- Correcting an employee ID and its reserved `employeeIds` mapping.
- Restoring manager access if all managers become unavailable.
- Linking an existing Authentication account that has no staff profile: create `staff/UID` and `employeeIds/ID` as described above.

Authentication account creation and Firestore profile creation are separate operations. If profile creation fails, the app attempts to delete the newly created sign-in account. If cleanup also fails, it shows the UID for the project owner to inspect. Do not repeatedly create accounts to work around a setup error; repair or remove the orphaned sign-in account in the console.

The pre-login store selector reads only public store names, addresses, phone numbers, and active flags. Do not store private information in `stores`. Staff names/emails are not publicly listed; sign-in is by email instead of the old bundled employee picker.

All staff can read the shared customer ledger and receipts for normal credit work. Manager-only analytics are restricted in the interface, but they are calculated from that same operational data; this is not a separate confidential financial dataset.

Spark quotas still apply. In particular, the current prototype listens to the full customer and transaction collections. Monitor usage and plan pagination/reporting work before a large production rollout. This version does not claim unlimited free usage or offline trading.

## Optional demo records

On an administrator's development machine only, run `gcloud auth login`, then:

```powershell
node scripts/seed-firestore.mjs YOUR_DEMO_PROJECT_ID
```

This creates sample customers/receipts once with create-only preconditions. It is not required for setup and should not be run in the sponsor's real project unless sample records are explicitly wanted.

## Verification

Run:

```powershell
npm run typecheck
npm run lint
npm test
npx --yes firebase-tools emulators:exec --project demo-dsy02 --only auth,firestore "node --test tests/backend/integration/*.test.cjs"
```

The emulator command needs Java 21 or newer and downloads the local emulators if necessary. It uses an isolated demo project and does not write to your real Firebase database. Ordinary `npm test` skips emulator-only tests unless the emulator environment is set.

For a manual handoff check, use fictional records:

1. Manager creates an employee; the manager remains logged in.
2. Employee signs in and cannot see or navigate to manager pages.
3. Employee issues $25 at North; another workstation at Millard sees the balance and redeems $10. Both show $15.
4. Manager renames/archives a category; the trade forms update while old receipts keep their labels.
5. Manager deactivates an employee who is still signed in; further data access/trades fail.
6. Log out; the selected store remains selected for the next employee.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Missing Firebase Web configuration | Fill in all four values, then restart/rebuild. |
| Could not load store locations | Publish the current rules in the correct project's default database. |
| No active staff access | Exact Auth UID matches the staff document ID; active is boolean true; role is employee or manager. |
| Employee ID already assigned | Use a new ID; inspect employeeIds if migrating old accounts. |
| Email already has an account | Edit/link the existing account; the app cannot take over another user's Authentication record. |
| Permission denied on a new trade | Current build and rules must match; selected store/category must still be active and current. |
| Employee list no longer appears at login | Expected: use email sign-in. Directory sync and gcloud are no longer needed. |
| No manager controls | Verify the signed-in user's staff role is manager, not their Google/Firebase project IAM role. |
