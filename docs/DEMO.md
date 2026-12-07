# Six-minute demonstration and oral defense

Rehearse in a fresh browser window with `npm run dev` running. Open the architecture diagram and keep the source files listed below available. If you have already changed the plan on this device, use a fresh profile for the stated counts.

| Time | Run on screen | Explain in your own words |
| --- | --- | --- |
| 0:00–0:40 | Open the app and select **Enter demo workspace**. | The existing QuizAlem project supplies the domain vocabulary, topics, and palette. This React SPA lets learners plan study and track completion. The sign-in is a local demo session. |
| 0:40–1:20 | Point to the four overview metrics, subject chart and **Up next**. | There are five materials in the seeded plan, with two completed. The completion rate is 40%. Each subject bar uses completed materials divided by total planned materials in that subject. |
| 1:20–2:25 | Open **Library**. Search for “Unit testing”, then add it. Open **Study plan**, mark Unit testing **Completed**, and return to **Overview**. | Library dispatches an add action. Study Plan dispatches a status action. Both use the shared reducer. Totals change to six planned materials and three completed, or 50%. Programming moves to 1/2. |
| 2:25–3:25 | Open `http://localhost:5173/?demo=error#library`. Point out loading, the simulated 503, and **Try again**. | The provider owns request state. The injected mock adapter fetches a static JSON response after retry. The abort signal handles old requests. |
| 3:25–4:05 | Change the display name and switch reminders off in **Settings**. Save and reload. | Browser storage restores the demo session, plan, and preferences. The reminder popover reads the same shared state as the plan. |
| 4:05–5:15 | Open the diagram, `WorkspaceProvider.jsx`, and `workspace.js`. | Explain dependencies from routes to hooks and from provider to adapter. Show an immutable reducer update. Use the Library container and its presenter to illustrate the boundary. |
| 5:15–6:00 | Show `npm test` and share the main trade-off. | Context suffices for this workflow. Redux Toolkit and RTK Query offer finer subscriptions, DevTools and request caching once app complexity justifies the extra setup. |

## Questions to practice

**Where is the source of truth?** The workspace reducer stores session, profile and plan status. The catalog request state belongs to the provider. The overview derives its statistics from the shared plan and loaded metadata.

**Why does the first error recover?** The demo flag makes one adapter invocation fail with a 503-style error. The retry increments a request counter. The next invocation performs an ordinary HTTP GET for the fixture; error handling also checks real HTTP response statuses.

**How would you add a live backend?** Implement the same catalog adapter contract, validate the response and wire the new adapter at the composition root. For multi-user plan persistence, add server-owned identities, authorization, writes and reconciliation.

**How would you scale Context?** Separate frequently changing data by ownership or adopt Redux Toolkit with selectors and RTK Query. Measure render costs and request churn before moving state.

**What happens for an empty plan?** The total and completion percent are zero. Subject bars show 0/0 and the overview links to the library.
