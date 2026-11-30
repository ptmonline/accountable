# Accountable

SIDENOTE: this repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`

## Where to find things

- `docs/intent.md`: what we're building
- `docs/TECH_STACK.md`: the stack
- `docs/STATUS.md`: what's done so far

Update `docs/STATUS.md` when you finish a piece of work

## Testing

Run `npm test` before you call a piece of work finished. It runs every test set in turn (Vitest frontend unit tests, pytest backend tests, Playwright end-to-end tests), prints a pass or fail summary for each, and exits with an error if any set failed. Fix failing tests before finishing. `npm run test:frontend`, `npm run test:backend` and `npm run test:e2e` run one set at a time.
