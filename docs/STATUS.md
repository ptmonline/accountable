# Status

## Done

- **Intent** (`docs/intent.md`): finalized after an interview. It now includes the rules for the data (default probability of close by stage, closing dates, required fields, what deleting a record does to linked records), activities linked to a contact, a deal or both, and the size of the sample data.
- **Spec** (`docs/spec.md`): requirements, architecture and design for the MVP, following the brand skill. The ten concerns raised while writing it are settled, listed as decisions at the top. As an experiment, the colors are black, white and yellow only, in place of the brand skill's palette (decision 2). The brand skill itself is unchanged.
- **Mockups** (`docs/mockups/`): three directions for the dashboard and pipeline, each an HTML file with a screenshot beside it: A Ledger, B Signal and C Paper. B (Signal) is chosen, and `docs/spec.md` records it under "Chosen mockup".
- **Plan** (`docs/plan.md`): the files that change, the build in nine phases (0 to 8), the risks and the tests that prove it. Questioned and revised: it now pins down the tables, API shapes, edge cases and test harness, and lists what was decided against. No code yet.

## Not started

- The build of the MVP, starting at Phase 0 of the plan. Phase 0 needs Node 24 or later and uv, which this machine doesn't have yet. There is no app to run yet.
