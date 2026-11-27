This project will use the following high level technical stack:

1. Node.js 26, the current LTS (24 or later works) / TypeScript for the frontend, using React and Vite, in `frontend/`
2. Python 3.12 for the backend using uv, with FastAPI, in `backend/`, with `pyproject.toml` and `uv.lock` at the repo root

The frontend gets its data from the backend's JSON API. The backend keeps the data in a local SQLite database file, using SQLAlchemy Core with no raw SQL, and fills it with the sample data when the database is new.

Prefer popular, well-supported libraries to custom code, such as for the data tables, the charts and the drag-and-drop pipeline. Don't hand-roll what a mature library does well.

The libraries chosen in `docs/spec.md`:

- **Frontend:**
  - React Router for the pages
  - TanStack Query for loading and saving data
  - TanStack Table for the tables
  - Recharts for the charts
  - dnd-kit for the pipeline board
  - React Hook Form with Zod for forms
  - Radix UI primitives for dialogs, menus, popovers and tooltips
  - date-fns for dates
  - `@fontsource` packages for Instrument Sans, Instrument Serif and JetBrains Mono, bundled so the app needs no internet connection
- **Backend:** FastAPI with Pydantic models and SQLAlchemy Core, served by Uvicorn.

In development, the backend runs on port 8000 and the frontend on port 5173, and Vite forwards `/api` requests to the backend. The database file is `data/accountable.db`, which git ignores. The `ACCOUNTABLE_DB` environment variable can point the backend at another file, which is how the tests get their own.

For now it runs locally. Later, Supabase will provide sign-in and the database, and the app will be deployed to Render.

Commands are npm scripts in a `package.json` at the repo root, with `frontend/` as an npm workspace, so they work the same on Mac, Linux and Windows:

- `npm run dev` starts the backend and the frontend together
- `npm test` runs all the tests and fails if any test fails
- `npm run seed` resets the database to the sample data

`docs/STATUS.md` says how to run the app. `README.md` is the course's own guide, so leave it as it is.

Testing will cover:

1. Unit tests for the frontend, using Vitest
2. Unit tests for the backend, using pytest
3. End-to-end tests of the whole app in a browser, in `e2e/`, using Playwright Test (`@playwright/test`) with the installed Google Chrome. They start the app themselves, so `npm test` needs nothing else running. They also check every page's color contrast with axe (`@axe-core/playwright`).

The tests use a database of their own, so running them never changes your data.
