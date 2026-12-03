# Testing Board

Every behaviour change includes permanent automated regression coverage. Use the
smallest layer that checks the logic, integration tests for affected boundaries,
and browser tests for the user journey. The policy is in [AGENTS.md](../AGENTS.md).

## Frameworks

- **Node test runner** retains the existing pure JavaScript suites.
- **Vitest + React Testing Library** covers TypeScript logic and React interactions
  in jsdom. Vitest 5 is compatible with this repository's Vite 6.4; upgrading the
  application build system is not required for the testing setup.
- **Firebase Local Emulator Suite** exercises the real Firestore security rules.
- **Playwright Test** exercises the actual app in desktop/mobile Chromium,
  Firefox and WebKit. Independent browser contexts make it suitable for Board's
  host/guest collaboration flows. Its traces capture failed browser interactions.

References: [Playwright isolation](https://playwright.dev/docs/browser-contexts),
[trace viewer](https://playwright.dev/docs/trace-viewer),
[Firebase emulators](https://firebase.google.com/docs/emulator-suite),
[Vitest](https://vitest.dev/guide/).

## Local setup and commands

Use Node 22.12 or newer in the Node 22 line and Java 21 (on `PATH`), then:

```sh
npm ci
npx playwright install chromium
npm test
npm run typecheck:tests
npm run build
npm run test:integration
npm run test:e2e
```

`npm run test:unit` is equivalent to `npm test`. Node unit files are discovered
under `tests/*.test.mjs`, excluding the rules suite; Vitest runs
`tests/unit/**/*.test.ts` and `tests/components/**/*.test.tsx`.
`npm run test:rules` is an alias for `npm run test:integration`.

For the full browser matrix:

```sh
npx playwright install chromium firefox webkit
npm run test:e2e:all
```

On Linux, use `npx playwright install --with-deps ...` to install browser OS
dependencies. On Windows, if Java is installed but missing from your terminal's
PATH, add the JDK's `bin` directory for that terminal session before running the
emulator commands.

The integration/E2E scripts start their own emulators and shut them down when the
command exits. Keep ports 8080 (Firestore), 9099 (Auth), and 4173 (Vite) free. Run
integration and E2E commands sequentially on the same machine. The E2E server uses
`--mode e2e` with a fixed `demo-board` config and connects the Firebase SDKs to
loopback before any application use. Normal development and production builds
continue to use Board's normal configuration.

Do not invoke plain `playwright test` without the emulators. For a focused run,
keep the emulator wrapper and change the inner Playwright command:

```sh
npx firebase emulators:exec --config firebase.test.json --only auth,firestore --project demo-board "playwright test appearance --project=chromium"
```

Append `--headed` or `--debug` to that inner command for interactive debugging.
Open a report with `npx playwright show-report`, or a failed trace with
`npx playwright show-trace test-results/<test>/trace.zip`.

## Coverage currently provided

- Existing Node suites: timer, voting, canvas coordinate calculations and export
  escaping; additional local Node regression files are discovered automatically.
- Appearance unit tests: defaults, every palette, reload restoration, invalid
  values, unavailable storage and quota failures.
- Component tests: account settings, saving, reopening, keyboard radio navigation,
  Escape/focus restoration and failed-save feedback.
- Environment tests: only explicit local E2E mode selects the demo project.
- Firestore integration: access control, private/public membership, templates,
  sharing, voting and presence in the existing rules suite.
- Playwright: sign-in through the Auth emulator, all palettes and actual CSS,
  reload persistence, mobile dialog bounds, invalid preference recovery, private
  board creation/persistence, host/guest note sync and revoked guest access.
- Signed-out browser checks also cover sign-in validation, account-form switching,
  the direct login URL, the practice board and the guest entry screen.

These are starter regression suites, not full application coverage. Add journeys
for voting/timers/actions/templates/team management as those features change.
The E2E suite uses the Vite development server with real local Auth/Firestore;
the production bundle is built separately. It does not test deployed Hosting
configuration, Google OAuth, SMTP delivery, MCP/OAuth endpoints, or invitations.
Mail/invitation calls deliberately fail in E2E mode rather than contact production.
Their backend coverage lives in `../Chronological/functions`; use that repository's
lint/build/unit and emulator scripts when changing those services.

Fixtures create unique disposable accounts. Emulator state is ephemeral and is
not imported from or exported to live projects. Browser fixtures block external
requests; optional Google Fonts and Firestore's connectivity image probe are
aborted without failing the test. Other external requests fail the test. Do not
add production service accounts or cloud credentials to these jobs.

## CI and completion

`.github/workflows/check.yml` runs on pushes and PRs:

1. `verify`: install, test type checking, production build, unit/component tests,
   and Firestore integration tests.
2. `e2e`: desktop/mobile Chromium smoke tests, with HTML reports, failure traces
   and screenshots retained for seven days, including on failure.

The nightly schedule and manual workflow dispatch run all four browser projects.
GitHub runs scheduled workflows from the default branch, so the nightly schedule
will activate after this workflow reaches that branch. Retries are disabled so
flakiness remains visible; focused tests are rejected in CI.

For enforced merge gates, a repository administrator must require both `verify`
and `e2e` in the applicable branch ruleset. Adding jobs alone does not establish
branch protection. This change does not alter repository rulesets.

In the completion/PR report, state which behaviour each test covers, which
commands ran and their results, and any gaps or blocked checks. For docs-only
changes, review content and links. For styling-only changes, exercise the affected
browser flow and inspect the layout; do not manufacture meaningless unit tests.
