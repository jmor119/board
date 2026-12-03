# Board

## Firebase ownership

- Board owns Firebase project `board-4500b`, Firestore database `(default)`, in
  `australia-southeast1`. All Board accounts belong to that project's Firebase Auth.
- Store **all** Board data there: boards and subcollections, teams, templates,
  MCP clients, authorization requests/codes, connections, tokens, rate limits,
  invitation history, email jobs, email rate limits, and development outbox records.
- Some compatibility endpoints and the shared SMTP runtime are hosted in
  `chronological-9f536`. Their hosting project is not Board's storage project.
  Never use the default Admin SDK database for Board data.
- Backend source is in the sibling `Chronological/functions` repository.
  `src/shared/board_storage.ts` supplies `boardDb`, `boardStateDb` and the
  migration admission guard. Board handlers use Board's database explicitly;
  shared mail helpers accept the database instead of choosing it implicitly.
- Preserve existing board IDs, user UIDs, memberships, OAuth issuer/endpoints,
  registered client IDs, token hashes, refresh rotation and revocation semantics.
  Do not move or recreate accounts merely because their function is hosted elsewhere.
- `tools/migrate-board-storage.mjs` is the guarded one-off migration tool. Private
  backups stay in ignored `.work/storage-migration/`; never commit them or print
  credentials. Once migration activates Board, never restore the legacy route or
  replay an old token backup: that could resurrect revoked or consumed tokens.
- Board mail uses the shared sender with a separate Board-owned queue, checked
  every minute. The worker expires `mailQueue` and `mailRateLimits` records using
  their existing `expiresAt` timestamps, preserving retention on Board's free plan.
  Do not send bulk invitations or account emails during migrations.

## Verification

### Every change needs evidence

- Treat tests as part of each change, in the same commit/PR as the implementation.
  Add or update unit tests for new or changed logic, including relevant edge and
  failure cases. Use component tests for React interactions. Existing tests can
  satisfy a refactor only when they exercise the changed behaviour; name them.
- For bug fixes, first reproduce the bug with a failing regression test, then
  fix it and retain the test. Assert observable outcomes rather than copying the
  implementation or merely checking that a function was called.
- Add or update integration tests whenever a change crosses a meaningful boundary
  (Firebase SDK/rules, authentication, persistence, shared services, or components
  working together). Prefer actual local emulators for Firebase behaviour.
- Add or update Playwright end-to-end coverage for changed user journeys. Test
  through the real app and local Auth/Firestore emulators; a mocked network or
  isolated preview is not a replacement for an end-to-end test.
- Documentation-only changes need content/link review, not artificial unit tests.
  Styling-only changes need the affected browser journey and visual/layout checks.
  Explain any inapplicable test layer in the completion report. Missing tooling or
  an unavailable emulator is a blocker to verification, never a passing result.
- Keep regression tests in tracked test directories and runnable through package
  scripts and CI. Temporary `.work/` checks do not count as permanent coverage.
  Do not remove assertions, skip tests, or add retries just to obtain a green run.

### Required checks and framework choices

- `npm test`: existing Node unit tests plus Vitest unit and React Testing Library
  component tests. New TypeScript logic tests belong in `tests/unit/`; component
  interaction tests belong in `tests/components/`.
- `npm run typecheck:tests` and `npm run build`: check test/support TypeScript and
  the production build. Run both for code or tooling changes.
- `npm run test:integration`: Firestore rules integration suite using `demo-board`.
  Run for Firebase/auth/data access changes and when changing integration tooling.
  The suite must fail if its required emulator is unavailable, rather than skip.
- `npm run test:e2e`: Playwright desktop and mobile Chromium. Run for UI flows,
  client persistence/auth changes, and E2E tooling changes. Use
  `npm run test:e2e:all` for Chromium, mobile Chromium, Firefox and WebKit before
  releasing browser-sensitive changes. CI runs the wider matrix nightly and on
  manual dispatch; pushes and pull requests run the desktop/mobile smoke suite.
- Use accessible roles/labels, web-first assertions, unique fixtures, and separate
  browser contexts for different users. Avoid fixed sleeps and shared mutable test
  accounts. Canvas coordinates are acceptable when anchored to the canvas bounds.
- Record failure traces/screenshots in CI; inspect them to diagnose failures.
  See [docs/testing.md](docs/testing.md) for setup, scope and limitations.
- Before completion, report commands actually run, pass/fail/skip counts, and any
  unverified layers. Build success alone is not test success. Do not claim the
  entire app is covered because the starter suites pass.

### Test isolation and CI

- Automated tests use disposable `demo-board` data and loopback emulators, never
  production Firebase accounts/data or real mail. E2E mode must not fall back to
  live services. Keep the normal production Firebase configuration unchanged.
- Board mail, invitations and OAuth backend regressions remain in the sibling
  Functions repository. Do not describe the frontend smoke suite as coverage of
  those backend workflows.
- Keep the `verify` and `e2e` GitHub Actions jobs passing. Do not weaken an existing
  repository ruleset or bypass required checks. Changing branch protection is a
  separate administrative action; a workflow file alone does not enforce merges.

### Backend-specific checks (in addition to the above)

- For storage/backend changes, run Functions lint/build/unit tests and the Board
  OAuth, storage, invitation, account-mail and shared-mail emulator regressions.
- Verify that existing tokens survive relocation, spent tokens stay spent, server
  records are denied to client SDKs, and Chronological receives no new Board data.
- Preserve unrelated working-tree changes. Deploy only the affected backend
  functions; database work does not authorize bundling unrelated frontend edits.
