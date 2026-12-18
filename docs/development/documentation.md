# Publishing and maintaining documentation

## Repository owner: enable GitHub Pages once

1. Commit the workflow, documentation sources, and cleanup together, then merge
   the branch into `main`. Generated `docs/api` files are intentionally removed
   from Git; the workflow creates them for every build.
2. In **XanderGomez/DSY02 → Settings → Pages**, set **Build and deployment →
   Source** to **GitHub Actions**. Do not choose a branch or `/docs` folder.
3. In **Settings → Actions → General**, ensure Actions is enabled and the
   official `actions/*` actions used by the workflow are permitted.
4. Open **Actions → Documentation**. The merge normally starts a run. To retry,
   choose **Run workflow** on `main` once the workflow exists there.
5. Wait for both **build** and **deploy** to succeed. Open the URL on the deploy
   job or in **Settings → Pages**. Without a custom domain, the expected address
   is `https://xandergomez.github.io/DSY02/`.

If the `github-pages` environment has branch restrictions, allow `main`. Complete
any required environment review shown by GitHub. A personal access token is not
needed: the workflow uses GitHub's built-in token and deployment identity.

These are repository settings; creating a local YAML file alone does not enable
Pages or publish the site. Pages availability for private repositories depends
on the account plan. Treat the documentation as public: no credentials, real
customer examples, or staff directories belong in its source.

## What the workflow does

`.github/workflows/pages.yaml` runs on pushes to `main`, pull requests targeting
`main`, and manual dispatches. It installs Doxygen and Graphviz on Ubuntu, builds
from Markdown/source comments, and checks that local HTML links and assets exist.
It requires no Firebase configuration, app installation, or database access.

Pull requests only build and check. A successful main-branch run uploads
`docs/api/html` and deploys it in a separate job with `pages: write` and
`id-token: write`. The build job has read-only repository access. Manual runs on
other branches do not deploy. Concurrent runs do not interrupt an active deployment.

Only generated HTML is published. Files like `Doxyfile`, `.env.local`, the app's
build output, and Doxygen's warning log are not part of the Pages artifact.
Source code selected by Doxygen appears in its reference pages.

## Local preview

Install Doxygen and optionally Graphviz, then add `doxygen` and `dot` to PATH.
On Ubuntu, the workflow uses `apt-get install doxygen graphviz`. On Windows,
restart the terminal after updating PATH. If Doxygen is installed elsewhere,
set `DOXYGEN_BIN` to the full executable path.

```sh
npm run docs
```

The build uses only Node's built-in modules; `npm ci` is not required for docs alone.
Open `docs/api/html/index.html`. If the browser restricts local search scripts,
serve the output with a local static server, for example:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs/api/html
```

Then open `http://127.0.0.1:8000`. Stop the server with Ctrl+C.

Each build clears only the generated `docs/api` directory, preventing stale pages
from deleted source files. Keep handwritten documents elsewhere under `docs`.
Without Graphviz the local build omits diagrams and tells you; Actions installs it.

## Editing and troubleshooting

Edit Markdown guides or source comments, never generated HTML. The site landing
page is `docs/index.md`; the repository landing page is `README.md`. Local Markdown
links are resolved by Doxygen. For links to files that are not generated pages
(such as rules or tests), use a GitHub source link.

| Symptom | Check |
| --- | --- |
| Workflow absent from Actions | The file must be committed under `.github/workflows`; manual dispatch appears after it reaches the default branch. |
| Configure Pages reports not found | Set Settings → Pages → Source to GitHub Actions and check repository/plan eligibility. |
| Deployment denied or waiting | Inspect Pages permissions, environment protection, and allowed branch `main`. |
| Site returns 404 | Confirm deploy succeeded and use its exact URL, including `/DSY02/`. |
| Broken-link check fails | Follow the printed source HTML and target, then fix the original Markdown link. |
| Doxygen prints parser warnings | Read `docs/api/doxygen-warnings.log`; TypeScript/TSX is interpreted through the JavaScript parser. |
| Old pages remain in a local browser | Rebuild and refresh; the build clears the generated directory. |

Doxygen provides a navigable reference, not a complete TypeScript type model.
Warnings about unsupported TypeScript constructs are retained in the build log
file. Do not treat a successful documentation build as a passing typecheck.
The link check validates local files/assets; it does not verify external websites
or every heading anchor.

References: [GitHub's custom Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
and [Doxygen configuration](https://www.doxygen.nl/manual/config.html).
