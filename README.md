# QuizAlem Study Workspace

**Advanced Frontend · Assignment 1 · Abylay Yerniyazov**

QuizAlem Study Workspace is a modular React SPA for learning analytics and study planning. A learner can browse practice materials, add them to a plan, update completion, and see the resulting analytics. The application adapts the learning-material model, sample topics, and blue/teal palette of the existing QuizAlem recommendation project.

## Run locally

Requires Node.js 20.19+ on the 20.x line, or Node.js 22.12+.

```sh
git clone https://github.com/Dominantseptaccord/quizalem-assignment-1.git
cd quizalem-assignment-1
npm ci
npm run dev
```

Open `http://localhost:5173` and select **Enter demo workspace**. The browser profile starts with five sample plan entries. There are nine catalog materials in three subjects.

```sh
npm test
npm run build
npm run preview
```

Open `http://localhost:5173/?demo=error` to rehearse the loading, simulated HTTP 503, and retry states. The first catalog call on that page fails deliberately. **Try again** fetches the bundled JSON over HTTP. The catalog, plan, and analytics use the same result. The demo session and settings persist in browser storage. Use a fresh browser profile or private window to restore the initial demo data.

## Architecture

![QuizAlem architecture](docs/architecture.png)

| Area | Responsibility |
| --- | --- |
| `src/main.jsx` | Composes the app and injects the catalog data service |
| `src/app/` | Navigation, provider, browser persistence, request lifecycle, and shared hooks |
| `src/domain/workspace.js` | Pure reducer, plan status labels, and progress calculations |
| `src/features/overview/` | KPI cards, progress by subject, and unfinished materials |
| `src/features/plan/` | Plan filtering, status updates, and removal |
| `src/features/library/` | Catalog search, subject filter, save action, and catalog data adapter |
| `src/features/profile/` | Demo session and editable user preferences |
| `src/shared/` | Common visual components and loading/error views |
| `public/data/` | Static mock API payload |
| `tests/` | State and data-service tests via Node's test runner |

Features use the provider's public hooks and pass data and callbacks into their views. Library saves a material by ID. Study Plan edits the same record. Overview derives its totals from the shared plan, and the app shell derives reminder counts from it.

## Coursework materials

- [Technical report (PDF)](docs/QuizAlem-Assignment-1-Report.pdf) and [editable Word version](docs/QuizAlem-Assignment-1-Report.docx)
- [System architecture diagram](docs/architecture.png)
- [Six-minute demonstration and defense notes](docs/DEMO.md)

The workspace uses synthetic catalog records and local, single-browser storage. The sign-in screen starts a demo session. The original project's FastAPI/JWT service and learner records are outside this frontend demo.

**AI assistance disclosure.** OpenAI Codex assisted with the architecture, generated and revised code and written material, and helped run and interpret verification. The submitted version and oral defense must reflect the student's own review and understanding.
