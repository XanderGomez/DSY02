# Dependency security maintenance

## Audit status on December 16, 2026

After updating the lockfile, Firebase, Vite, and the Electron Forge packages:

- `npm audit --omit=dev` reports zero vulnerabilities.
- The full `npm audit` reports 11 moderate findings, zero high, and zero critical.
- The remaining findings trace to `glob@7.2.3` in the installer dependency chains:
  `electron-winstaller` (through `@electron/asar@3` and `temp` / `rimraf@2`), and
  the optional Linux installers (through `electron-installer-common`).

These are build dependencies, not application runtime dependencies. They still
matter when producing installers. npm counts affected parent packages as findings
as well, so 11 findings here does not mean 11 separate root vulnerabilities.

The [glob advisory](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)
lists versions through 14.0.5 as affected and 14.0.6 as patched. The installer
packages still require glob 7, which has no patched release. Avoid packaging from
paths containing braces, and build only trusted project inputs while waiting for
updated installer packages. This precaution does not make the audit clean.

Do not globally override glob to 14 or 15: legacy callers use the glob 7 callback
API. Do not use `npm audit fix --force` as a routine fix; npm currently proposes
downgrading the Squirrel maker to a different major version without resolving all
installer chains. Keep the remaining findings visible and recheck upstream updates.

## Why there is a node-gyp override

`package.json` overrides `node-gyp` only beneath `@electron/rebuild`, to `^13.2.0`.
Electron rebuild 4.2.0 (installed) and 4.2.1 (latest checked) still request node-gyp 12,
which uses vulnerable tar 7.
[node-gyp 13.2.0](https://github.com/nodejs/node-gyp/releases/tag/v13.2.0)
updates its extraction code to support tar 8. The lockfile records tar 8.1.9.

Overriding tar alone would break node-gyp 12's stream-based extraction because
[tar 8 changes that API](https://github.com/isaacs/node-tar/releases/tag/v8.0.0).
The node-gyp update also raises the supported Node.js floor, reflected in this
project's `engines` field. Remove the override when Electron rebuild adopts a
patched node-gyp release itself, then repeat the checks below.

## Keeping fixes across development

Commit `package.json` and `package-lock.json` together. Use `npm ci` after pulling
changes to reproduce the reviewed dependency tree. Do not delete the lockfile to
resolve audit failures: doing so discards the versions that were validated.

When changing dependencies, and periodically even when application code has not changed:

1. Run `npm audit` and `npm audit --omit=dev` to inspect both the complete tree and runtime dependencies.
2. Run `npm audit fix` for compatible fixes, then inspect the manifest and lockfile diff.
3. Update related Electron Forge packages together. Investigate any remaining
   findings with `npm explain <package>` before adding an override or changing a major version.
4. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run make` on Windows.
   Validate Linux/macOS packaging on those platforms when updating their installer dependencies.
5. Repeat both audit commands and record unresolved findings honestly.

An unchanged lockfile can acquire new findings when advisories are published or
their affected-version ranges expand. A clean audit is a point-in-time check,
not a guarantee that no future vulnerabilities will be reported.
