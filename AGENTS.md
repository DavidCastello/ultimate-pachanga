# Project instructions

- Read CONTRIBUTING.md for setup, checks, and PR workflow.
- Use a task branch; keep changes focused and cover changed behavior with tests.
- Use local Supabase for development and test writes. Cloud mode and PR previews
  use the real production database.
- PostgreSQL owns ratings and market values. Add migrations; never edit applied ones.
- Run lint, formatting checks, frontend tests, build, and database tests before PR review.
  Report any check that could not run.
- Open PRs into main with a short explanation and test results.
- Merging = deploying. Do not push directly to main or merge without an explicit
  release instruction. Apply required compatible production migrations before merge.
