# Shared Firestore prototype

The two Electron installations use the same Firebase Web app and default Firestore Standard database. The app uses email/password sign-in and an administrator-maintained staff directory. Signed-in staff can see the prototype's manager views.

## Connect a workstation

Copy `.env.example` to `.env.local`. Set the four web configuration values from Firebase Console → Project settings → Your apps. Start the app with `npm start`. Environment values are read when Vite starts or builds, so rebuild packaged apps after a configuration change. Use the same project on both computers. Vite values are included in the client bundle; only use Firebase Web config here.

If Firebase configuration is missing, the app displays a setup error.

## Prepare the Google project once

1. In Firebase Console create the default Firestore Standard database and enable Authentication → Sign-in method → Email/Password. Under Authentication → Users, add each test account.
2. Open Firestore Database → Rules. Review the project's existing rules, then publish the contents of the repository's `firestore.rules` for the prototype. If using the CLI with a project administrator account, the equivalent command is `npx firebase-tools deploy --only firestore:rules --project dys02-store-credit-proto`.
3. Copy each user's **UID** from Authentication → Users. In Firestore → Data, create a collection named `staff`. Use the exact UID for the document ID. Add two **string** fields, `id` (for example `1042`) and `name` (for example `Jordan Davis`). Give each employee their own UID and employee ID. Only a project administrator can provision these profiles. Both stores can use the same employee.
4. From the project root on the build machine, run `gcloud auth login` with a project administrator account. Both `npm start` and `npm run preview` automatically run `npm run staff:sync` before launch. The sync reads all provisioned staff profiles, matches them to enabled Authentication users, and creates an ignored local directory of names, employee IDs, and login emails. Use unique employee IDs. The directory is included in builds for the store workstations; distribute these builds only to the intended staff. If the refresh fails, startup warns and continues with the last synced list or email sign-in. For a packaged release, run `npm run staff:sync` before rebuilding. The standalone sync reports failures with a nonzero exit code. On another source checkout, sync again or copy the generated `src/renderer/features/session/staff-directory.local.json` securely.
5. Choose a store. The sign-in screen opens with the directory visible. Type a name or employee ID, choose the employee, and enter their Firebase password. **Sign in with email** also works before the directory has been synced. Firebase verifies the signed-in user's own staff profile before loading customer data.

## Optional video data

To load the three customers and nine existing demo receipts into the prototype, use Google Cloud CLI on an administrator's workstation. Run `gcloud auth login`, then `node scripts/seed-firestore.mjs dys02-store-credit-proto`. The script creates all documents in one commit with create-only preconditions. A second run or a conflicting document leaves all existing records intact. The app never automatically replays the seed into Firestore.

## Watch a trade in the app and in Firebase Console

1. Open the [project's Firestore Data tab](https://console.firebase.google.com/project/dys02-store-credit-proto/firestore/databases/-default-/data) in your browser. Start the app, choose North and sign in with an approved account.
2. Choose **Create account**. Enter a new fictional customer and phone number. The account starts at $0. In **Data → customers**, open the document whose name or phone matches. Its `balanceCents` field is `0`.
3. In **Trade in**, select a category, enter an item, offer **$25**, enter POS reference `CHECK-001`, then choose **Issue credit**. The account now shows **$25**. Refresh the console document if needed. Its `balanceCents` is now `2500`.
4. Copy the customer's `lastReceiptId` and open **Data → transactions → that document ID**. Check `kind` (Trade in), `amountCents` (2500), `posTransactionId` (CHECK-001), and the employee, store, and timestamp. The app's **Manager → View all transaction history** can find that receipt by POS reference.
5. On a second computer connected to the same Firebase project, choose Millard, sign in, and open that customer. Redeem **$10** using **Trade out** and POS reference `CHECK-002`. North should show **$15** without a refresh. In the console, the balance is `1500`, and `lastReceiptId` points to the second receipt. Restart the app, select the store, and sign in to see the same balance.

If login succeeds but you see a profile or permissions error, compare the staff document ID with the UID in Authentication and verify that the repository rules were published to this project's default database.

Run the isolated two-client integration check with a supported Java runtime and the Firebase CLI:
`npx firebase-tools emulators:exec --project demo-dsy02 --only auth,firestore "node --test tests/backend/integration/firestore.test.cjs"`. The normal `npm test` skips this case when the emulators are absent.
