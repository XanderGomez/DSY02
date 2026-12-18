# Linting and code checks

Linting reads source code and looks for patterns covered by configured rules.
It can catch unused variables, unresolved imports, unreachable code, and other
likely mistakes without starting the app. It does not prove that a workflow
behaves correctly or that a business requirement has been implemented.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check source, configuration, and tests without modifying files. Errors or warnings cause a failing exit status. |
| `npm run lint:fix` | Apply the automatic fixes provided by enabled lint rules, then report remaining problems. Review the diff afterward. |
| `npm run typecheck` | Check TypeScript types, such as whether a function receives the right arguments. |
| `npm test` | Run routing, analytics, categories, transaction history, and credit-service checks; emulator tests need separate setup. |
| `npm run package` | Build and package the Electron app, checking the production build pipeline. |

For example, lint can report an unused customer variable or a misspelled import
path. TypeScript can report a string passed where a number is required. A test
can verify that a trade's back button returns to the correct customer account.
These checks complement each other; passing lint does not replace tests or UI checks.

## Configuration

The root `eslint.config.mjs` uses ESLint's flat configuration format. It includes:

- ESLint's recommended JavaScript rules, including for the CommonJS test files.
- TypeScript ESLint's recommended rules for `.ts` and `.tsx` files. These replace
  JavaScript rules where TypeScript needs different handling.
- Import checks for TypeScript code, using the project's TypeScript resolver and
  recognizing Electron's built-in module.
- Browser globals for the renderer, Node globals for main/backend/tooling/tests,
  and both sets for preload scripts. CommonJS `.cjs` tests retain `require()` support.
- Exclusions for dependencies, generated builds, and coverage output.

The standard TypeScript preset disables JavaScript's `no-undef` rule for TypeScript
files, where the compiler checks names. These global settings are not an enforcement
mechanism for frontend/backend architecture boundaries.

This setup focuses on recommended correctness rules. It does not add a formatter,
React-specific rules, or TypeScript rules that require type information.
Use `npm run typecheck` alongside linting.

## Dependency compatibility

Keep TypeScript and its ESLint parser/plugin on compatible versions. The manifest
uses TypeScript `~6.0.3` and TypeScript ESLint 8.x; the lockfile records the reviewed
versions. Do not upgrade one major independently without checking compatibility
and running all three validation commands.

ESLint uses `eslint.config.mjs`; no separate `.eslintignore` is needed. Add new
generated directories to the flat configuration's ignore list as well as to Git's
ignore file. See [dependency maintenance](dependency-security.md) for audit checks
and the current build-tool exception.

References: [TypeScript ESLint dependency versions](https://typescript-eslint.io/users/dependency-versions/),
[ESLint configuration migration](https://eslint.org/docs/latest/use/configure/migration-guide),
[ESLint version support](https://eslint.org/version-support/), and
[the import-x plugin](https://github.com/un-ts/eslint-plugin-import-x).
