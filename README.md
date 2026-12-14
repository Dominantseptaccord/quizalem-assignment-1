# QuizAlem Study Workspace

**Advanced Frontend · Assignment 1 · Abylay Yerniyazov**

QuizAlem is a modular React application for learning analytics and study planning. Students manage their plan. Administrators publish materials to the shared catalog. The application adapts the learning-material model and sample topics of the existing QuizAlem recommendation project.

## Run locally

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+. From the ZIP, run `START_QUIZALEM.cmd` on Windows. From a checkout:

```sh
npm ci
npm run dev
```

Open the **Local** URL printed by Vite. Choose **Student demo** or **Admin demo** to fill the credentials, then click **Sign in**.

| Account | Username | Demo password | Actions |
| --- | --- | --- | --- |
| Student | `student` | `quizalem-demo` | Browse materials, edit the study plan, view analytics and save settings |
| Administrator | `admin` | `quizalem-demo` | View the catalog and publish materials |

## Demonstration

1. Sign in as Student. Add **Unit testing** in Library, then set it to **Completed** in Study Plan. In a seeded workspace, Overview changes from 40% to 50%.
2. Open `http://localhost:5173/?demo=error#library` while signed in. Use the port shown by Vite. Loading is followed by an actual HTTP 503 from the demo API. **Try again** fetches the normal catalog.
3. Sign out and sign in as Admin. Publish a material. Sign back in as Student and find it in Library.

## Architecture

![QuizAlem architecture](docs/architecture.png)

| Area | Responsibility |
| --- | --- |
| `src/app/` | Role-specific entry points, session requests, Context providers, shared hooks and request lifecycle |
| `src/domain/workspace.js` | Pure workspace reducer, status labels and progress calculations |
| `src/features/overview/` | Completion metrics, subject progress and unfinished work |
| `src/features/plan/` | Plan filtering, status updates and removal |
| `src/features/library/` | Catalog data adapter, search, filters and save action |
| `src/features/profile/` | Sign-in UI and editable student preferences |
| `src/features/admin/` | Admin-only catalog and material publication form |
| `src/shared/` | Common visual components and loading/error views |
| `server/mockApi.js` | Session handling, server-side role checks, API routes and JSON persistence |
| `public/data/catalog.json` | Initial synthetic catalog fixture |

The development and preview servers mount the same local API. The mock server creates `.quizalem/db.json` on the first write. Catalog materials, plans and settings survive a server restart. Sessions use an HTTP-only cookie with an in-memory token, so users sign in again after a restart. The new local database starts from synthetic seed data. Browser data from the earlier version remains in that browser.

`GET /api/catalog` requires a demo session. `POST /api/catalog` requires Admin, and `POST /api/workspace` requires Student. The included accounts and password are public demo fixtures for local use.

```sh
npm test
npm run build
npm run preview
```

## Coursework materials

- [Technical report (PDF)](docs/QuizAlem-Assignment-1-Report.pdf) and [editable Word version](docs/QuizAlem-Assignment-1-Report.docx)
- [Architecture diagram](docs/architecture.png)
- [Six-minute demonstration and defense notes](docs/DEMO.md)

**AI assistance disclosure.** OpenAI Codex assisted with the architecture, code, documentation, and verification. The student is responsible for reviewing the submission and explaining the implementation.
