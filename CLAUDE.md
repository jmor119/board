# Board

Read [AGENTS.md](AGENTS.md) before making changes. It defines Board's Firebase
ownership, compatibility requirements and verification workflow.

Apply its **Verification** section on every change: commit permanent unit or
component tests with changed behaviour, integration tests for affected boundaries,
and Playwright tests for affected user journeys. Reproduce bugs before fixing
them. Report checks actually run and any blocked or inapplicable layers; never
present skipped tests, temporary scripts or a successful build as full coverage.

Use [docs/testing.md](docs/testing.md) for commands and emulator setup. AGENTS.md
is the source of truth for the policy; keep this file as a pointer to avoid drift.

All Board accounts and application data belong to `board-4500b`, including MCP
state, invitations, email jobs and rate limits. Compatibility functions may run
in Chronological, but must use Board's database explicitly.
