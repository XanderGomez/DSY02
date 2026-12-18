# Developer guide

## First run

1. Install Git and Node.js **24.15+ within 24.x**, or **26+**.
2. Clone the repository and open a terminal in its root directory.
3. Run `npm ci` to install the reviewed lockfile versions.
4. Copy `.env.example` to `.env.local` and enter the four Firebase Web app values.
5. Complete the [Firebase setup](../backend/firebase.md), including the database
   rules, first manager, and starting catalog. Never seed a live store database for tests.
6. Run `npm start` for Electron, or `npm run preview` for browser development.

The project uses email/password staff sign-in. There is no local employee
directory to synchronize. Existing installations upgrading from the older demo
must follow the migration section of the Firebase guide.

## Commands and validation

| Command | Result |
| --- | --- |
| `npm run typecheck` | TypeScript checks without generated JavaScript. |
| `npm run lint` | Checks source, tests, and tooling for configured coding errors. |
| `npm test` | Runs local behavior tests; emulator tests skip unless configured. |
| `npm run package` | Builds the desktop application. |
| `npm run make` | Builds distributable installers for the current platform. |
| `npm run docs` | Builds the documentation and checks local page/asset links. |
| `npm audit` | Reports known dependency advisories, including build tools. |

Run typecheck, lint, and tests before a handoff. Use the [emulator verification
command](../backend/firebase.md) when changing database behavior or
access rules. Use the [staff walkthrough](../sponsor-guide.md)
for a human check. Tests do not replace checking the real interface.

## Where changes belong

| Location | Responsibility |
| --- | --- |
| `src/main/`, `src/preload/` | Electron window lifecycle and preload entry. |
| `src/CloudApp.tsx` | Firebase initialization, sign-in, active profile, store, and data subscriptions. |
| `src/renderer/app/` | Hash routes, navigation, and page composition. |
| `src/renderer/features/` | Customer, trade, manager, session, and receipt interfaces. |
| `src/renderer/components/` | UI shared across features. |
| `src/backend/` | Client-side business rules, services, and Firestore adapters. |
| `src/shared/contracts/` | Shared TypeScript data contracts. |
| `scripts/fixtures/` | Sample data and in-memory storage for local tests/demo seeding. |
| `tests/` | Node test-runner checks and optional emulator integration tests. |
| `docs/` | Maintained Markdown guides; `docs/api/` is generated. |

Keep pure calculations in domain/feature helpers, database calls in adapters,
and form state in React components. The trade routes share `TradeForm`; modify
that component for fields and validation common to both directions. Add a shared
abstraction only when it removes real duplication or clarifies a responsibility.
See [architecture](../backend/README.md) for data flow and security boundaries.

## Builds and configuration

Set the intended project's `.env.local` before packaging. Vite includes those
Web configuration values in the build; an installed app does not read a nearby
`.env.local`. Use `out/make` for installers. Validate platform-specific makers on
their respective operating systems before distributing them.

Keep `package.json` and `package-lock.json` in the same change. Generated output
(`docs/api`, `.vite`, `dist`, `out`), logs, dependencies, and local configuration
should not be committed. Do not edit generated HTML; edit Markdown or source comments
and rebuild. [Dependency maintenance](dependency-security.md) describes the current
audit exceptions and scoped build-tool override.

## Documentation changes

Keep sponsor instructions task-focused and avoid requiring command-line work for
normal shifts. Explain implementation and recovery details in the developer guides.
Update the [requirements](requirements.md) when behavior changes; issue closure
alone does not prove implementation or sponsor acceptance. Source comments should
explain contracts, invariants, and non-obvious behavior rather than repeat names.
