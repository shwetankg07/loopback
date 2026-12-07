# Contributing to loopback

Thanks for helping. loopback is a static site: every compiler and interpreter runs in the browser, so there is no server code to set up.

## Pick an issue

1. Find an open issue. [`good first issue`](https://github.com/shwetankg07/loopback/labels/good%20first%20issue) ones are small and name the files to change. [`help wanted`](https://github.com/shwetankg07/loopback/labels/help%20wanted) ones are bigger.
2. **Comment on the issue before you start**, so two people do not fix the same thing. If someone already said they are on it, pick another one.
3. Have an idea that has no issue yet? Open an issue first and describe it. A pull request for a change nobody asked for may be closed.

## Set up

Node 22.18 or newer.

```sh
npm install
npm run dev       # downloads the toolchains once (about 76MB, into public/vendor), then starts Vite
```

| Check | Command | Needs |
|---|---|---|
| Unit tests | `npm test` | Nothing else. Under a second. |
| Types | `npx tsc --noEmit` | Nothing else. |
| End-to-end, one language | `npx playwright test -g "cpp:"` | Chromium: `npx playwright install chromium`, or set `CHROMIUM_PATH` |
| End-to-end, everything | `npx playwright test` | Same. Java takes a few minutes. |

Where things are:

```
src/main.ts         the page: editor, Input/Run/Output, sample tests, share links
src/judge.ts        output comparison and share-link encoding (unit-tested in src/judge.test.ts)
src/run.ts          prepare(lang, code) → run(stdin, timeLimit): the boundary to every language
src/runners/        one module per language, most with a worker
tests/smoke.spec.ts end-to-end tests for every language
```

## Pull requests

- **One issue per pull request.** Write `Fixes #123` in the description.
- **Keep the diff small.** Change what the issue asks for. No reformatting of other code, no unrelated refactors.
- **Add a test** that fails without your change: a unit test in `src/*.test.ts`, or an end-to-end test in `tests/`.
- **Run the checks** in the table above. CI runs them too (all languages except Java).
- **Explain what you changed and why** in plain words. If you used an AI tool, that is fine. Read and test its output yourself before you open the pull request: you are responsible for it.
- **No links to personal sites, portfolios or products** in commits, code or pull request text.
- By opening a pull request, you agree to license your contribution under the [AGPL-3.0](LICENSE).

## Security problems

Do not open a public issue for a security problem. Report it privately through [GitHub's security advisories](https://github.com/shwetankg07/loopback/security/advisories/new).
