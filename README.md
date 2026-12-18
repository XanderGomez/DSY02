# Dragon's Lair Credit System

An Electron and React application for recording customer store credit across
Dragon's Lair locations. Staff issue credit for accepted items and redeem credit
against purchases. Managers review activity and maintain staff, stores, and categories.
Firebase provides staff sign-in and the shared database.

## Choose a guide

| You want to... | Start here |
| --- | --- |
| Understand or use the system | [Sponsor and staff guide](docs/sponsor-guide.md) |
| See all documentation | [Documentation home](docs/index.md) |
| Set up or maintain the code | [Developer guide](docs/development/getting-started.md) |
| Configure a database or recover manager access | [Firebase guide](docs/backend/firebase.md) |
| Publish documentation with GitHub Pages | [Pages setup](docs/development/documentation.md) |
| Review features and outstanding decisions | [Requirements](docs/development/requirements.md) |

The Pages site is documentation, not a deployment of the staff application.

## Using the application

Open the installed desktop app, choose your store, and sign in with your staff
email and password. Find the customer and open their account. Choose **Trade in**
to add credit or **Trade out** to spend credit, select a category, and enter the
item, amount, and register transaction ID. After saving, confirm the balance and
receipt. Managers can also review reports and manage employees, categories, and
stores. See the [sponsor and staff guide](docs/sponsor-guide.md) for the full
workflow and current limitations.

## Branches for review

`main` is the official submission and default branch. Review its latest version
for Code Milestone 5. All other branches are leftovers from development; none
contain additional work that needs to be reviewed for this submission.

## Release notes

These notes describe the working features available on `main` by each 2026
milestone deadline. Later milestones build on the earlier ones. The checkpoints
below are the last commits on `main`'s first-parent history by the end of each due
date in America/Chicago time. Git records commit dates, not push times; these are
source checkpoints, not proof of the exact time a version was uploaded. Milestone
5 reflects the latest checkpoint reviewed on December 18.

| Milestone | Due date | Source checkpoint |
| --- | --- | --- |
| 1 | October 26 | [6c9e79b — October 26](https://github.com/XanderGomez/DSY02/commit/6c9e79b13de08e7f24c2922f3a930471b8650792) |
| 2 | November 10 | [e1a6d79 — November 10](https://github.com/XanderGomez/DSY02/commit/e1a6d79a2eb6463c332d5e25a2d7dc6d88d2d0c3) |
| 3 | November 25 | [73720c2 — November 24](https://github.com/XanderGomez/DSY02/commit/73720c28e646b70f4490391400f8df14c65d0d89) |
| 4 | December 5 | [51a9917 — December 3](https://github.com/XanderGomez/DSY02/commit/51a99174854e6938671d6665f1881a94061555bd) |
| 5 | December 18 | [0046f5d — December 18](https://github.com/XanderGomez/DSY02/commit/0046f5de5a05760367f049837f37529b7acac9c3) |

### Milestone 1: Application structure and initial screens

Established the Electron, React, and TypeScript application and its visual style.
The login, customer lookup/account, trade-in, trade-out, and initial manager
screens were present. Navigation connected the pages by October 26 (PR #32).
This was a frontend demonstration with sample customer data; shared database
storage and real staff authentication were not yet connected.

### Milestone 2: Usability, receipts, and dashboard metrics

Refined the trade forms with a single category selection and a register transaction
ID field (PR #46). Managers could open transaction details from the dashboard
(PR #47), and the dashboard metrics were reorganized for readability (PR #55).
A shared banner displayed the store and employee, with consistent back and logout
controls (PR #48). Customer lookup supported phone numbers, and account creation
checked for a missing or duplicate phone number. Staff login still used a demo
employee selection and numeric PIN, rather than phone-based authentication.

The separate analytics page and transaction-history screen reached `main` on
November 13 (PR #57), after this deadline, and are included in Milestone 3 below.

### Milestone 3: Frontend polish and a fuller demonstration

Added the separate manager analytics page, transaction history, and dedicated
receipt view (PR #57). Made the upper banner more compact (PR #58), organized the
source into clearer feature and service folders (PR #65), and improved employee
search and the login screen (PR #68). Trades updated balances and reports within
the running app session using sample data (PR #67). This made the demonstration
interactive, but data was not yet stored in Firestore and login remained a demo.

### Milestone 4: Shared database, real login, and management

Connected Firebase Authentication and Firestore for real staff sign-in and shared
customer, balance, and transaction records (PR #69). Added manager controls for
employees, categories, and stores, including account access management (PR #77).
Credit operations included balance checks, with backend integration tests in the
repository. Also corrected logout navigation, currency input, and transaction
dates in analytics (PRs #72, #73, and #75). This replaced the earlier session-only
demonstration with the configured, connected application.

### Milestone 5: Current working version and handoff documentation

Retains the connected staff and manager workflows from Milestone 4. The trade
forms now show the three most-used categories for each trade direction and filter
the remaining categories as staff type (PR #81). Updated dependencies to address
audit findings (PR #82); remaining dependency limitations are recorded in the
[dependency maintenance notes](docs/development/dependency-security.md).

Added maintained requirements, sponsor/staff instructions, developer and Firebase
setup guides, and a generated source reference. The GitHub Actions workflow builds
and checks the documentation and publishes it through GitHub Pages on `main`
(PRs #79, #83, and #84). Shared trade-form code and repository cleanup reduce
duplication. Tests and verification scripts remain in the repository. See the
[staff guide](docs/sponsor-guide.md) for acceptance steps and operational limits;
this release does not include offline trading or in-app transaction reversals.

## Developer quick start

Use Node.js 24.15+ within the 24.x line, or Node.js 26+.

```sh
npm ci
```

Copy `.env.example` to `.env.local`, enter your Firebase Web app configuration,
and complete the [database and first-manager setup](docs/backend/firebase.md).
Then run `npm start`. Use `npm run preview` for browser development.

```sh
npm run typecheck
npm run lint
npm test
npm run make
```

`npm run make` produces installers in `out/make`. Environment values are included
at build time. Rebuild to switch Firebase projects. Emulator-only tests require
separate setup described in the Firebase guide.

## Documentation and repository layout

Install Doxygen and, for diagrams, Graphviz. Put their executables on PATH and run
`npm run docs`. Open `docs/api/html/index.html`. Actions builds the same site and
publishes it after changes reach `main`; see the Pages setup guide for the owner's
one-time settings.

- `src/renderer/`: feature interfaces, routing, and shared UI.
- `src/backend/`: client-side business services, rules, and Firestore adapters.
- `src/shared/`: contracts and initial catalog values.
- `src/main/` and `src/preload/`: Electron entry points.
- `scripts/` and `tests/`: tooling, fixtures, and verification.
- `docs/`: maintained Markdown guides and generated API output.

Keep generated output and local configuration out of Git. Read the
[architecture guide](docs/backend/README.md), [code checks](docs/development/linting.md),
and [dependency maintenance notes](docs/development/dependency-security.md) before
changing shared behavior or build tooling.
