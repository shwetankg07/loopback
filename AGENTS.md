# Notes for AI coding agents

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Its rules apply to you. The short version:

- Work on one existing issue. Check that the issue has no open pull request and that nobody has claimed it in a comment.
- Make the smallest change that fixes the issue. Do not reformat or refactor unrelated code.
- Add a test that fails without the change.
- Before you open a pull request, run these and make sure they pass:
  - `npm test`
  - `npx tsc --noEmit`
  - `npx playwright test -g "<lang>:"` for each language whose runner you changed (needs Chromium)
- Write `Fixes #<number>` in the pull request description. Describe the change in plain words.
- No links to personal sites, portfolios or products anywhere in the change or the pull request.

## Project facts

- Static Vite + TypeScript site. No backend. User code runs in the browser: clang + WASI, Pyodide, CheerpJ (Java), yaegi (Go), WLR (Ruby, PHP), and the browser's own engine for JS/TS.
- User code is untrusted and runs on the site's origin. JS and Python workers call `lockdown()` (`src/runners/lockdown.ts`) to remove storage and worker APIs. Do not weaken that, and do not add new ways for user code to reach `localStorage`, `caches`, IndexedDB or the page.
- `npm run dev` and `npm run build` first run `scripts/vendor.sh`, which downloads about 76MB of toolchains into `public/vendor/` (gitignored). Do not commit anything under `public/vendor/`.
- `public/java-harness.jar` and `prebuilt/yaegi.wasm.gz` are build outputs. Change them only through `npm run build:java` or `npm run build:go`, and only if the issue is about Java or Go.
