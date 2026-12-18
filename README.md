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
