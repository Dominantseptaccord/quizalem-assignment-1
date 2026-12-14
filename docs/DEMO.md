# Six-minute demonstration and oral defense

Start `START_QUIZALEM.cmd` or `npm run dev`. Open the app and the architecture diagram. The examples below use the first run of an extracted ZIP, which starts with a fresh database.

| Time | What to click | What to say |
| --- | --- | --- |
| 0:00–0:45 | Click **Student demo**, then **Sign in**. Show Overview. | “QuizAlem has two demo accounts. I signed in as the student. The dashboard shows two completed materials out of five, or forty percent.” |
| 0:45–1:35 | Open `/?demo=error#library` on the same host and port. Wait for HTTP 503, then click **Try again**. | “The catalog request is asynchronous. First it loads, then the backend returns an HTTP 503 for the demo. Retry launches a new request and the catalog appears.” |
| 1:35–2:40 | Search **Unit testing**, click **Add to plan**, open **Study plan**, choose **Completed**, and return to Overview. | “Library saves a material, Study Plan updates its status, and Overview reads the same plan. Three of six are now complete, or fifty percent.” |
| 2:40–3:55 | Sign out. Choose **Admin demo → Sign in**. Enter a title such as “Reading API responses” and a short description. Click **Publish material**. | “The admin has a different screen and permission. The server checks the role and saves the material in a local JSON database. A student request to publish returns HTTP 403.” |
| 3:55–4:30 | Sign out, return as Student, open Library and search for the material you published. | “The student can see the new material after signing in. Published materials are shared. The study plan still belongs to the student.” |
| 4:30–5:35 | Open **architecture.png**, then `Library.jsx` and `WorkspaceProvider.jsx`. | “The container reads state and sends actions. The presenter renders props. The provider loads the catalog and uses Context to share data. Shared views display loading and errors.” |
| 5:35–6:15 | Open `server/mockApi.js` or the report. | “The mock server uses a session cookie, checks role permissions, and saves data locally. Context and a reducer are enough here. For a larger app, Redux Toolkit and RTK Query could add narrower subscriptions and caching.” |

## Questions to practice

**Where is state stored?** React holds the current snapshot and request state. The mock server stores the catalog and student workspace in `.quizalem/db.json`. The authenticated session is associated with a server token.

**Who can publish?** Only the admin. The UI has a separate admin screen and the server checks the role independently. Students may read the published materials but receive HTTP 403 when trying to publish.

**What survives a restart?** The catalog, plan and settings. Sign in again because the mock server keeps active session tokens in memory.

**Where are the async states?** `WorkspaceProvider.jsx` manages them. `src/shared/ui.jsx` renders them in `CatalogState`. Use `/?demo=error#library` to force an actual HTTP 503 for the first request in that page session.

**How do I get a clean demonstration?** Run a new copy extracted from the ZIP. A private browsing window starts a new browser session, while the server still uses the same project database.
