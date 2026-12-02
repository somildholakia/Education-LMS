# Fieldnote Academy
A client-facing learning management system demonstration by Dyvona. It has a learner dashboard, four fictional courses, a searchable/filterable catalog, a written lesson player, knowledge checks, enrollment, progress and achievements. Sample data and changes live in localStorage on this device; no user, course, or analytics data is transmitted. This showcases LMS workflows, not a production authentication, student-data or assessment platform.

Serve the directory locally with `python3 -m http.server 4289` and open `http://localhost:4289`. Deploy as a static site at any origin or path. Test offline-compatible client behavior with `node --check app.js` and the browser QA script in `qa/flow.py` (requires Python Playwright and Chromium).

## Five refinement passes
1. **Visual design:** original book illustration, matched course cover illustrations, next-lesson callout and clearer hierarchy so the catalog is visible sooner.
2. **Learner workflow:** save and remove courses without enrolling; view saved courses in My learning; correct answers gate lesson completion; completed courses grant a visible achievement.
3. **Accessibility and mobile:** keyboard shortcut and skip link, distinct course-action labels, semantic progress/quiz, actionable focus after updates, and wrapping navigation at phone widths.
4. **Reliability and load time:** no third-party runtime requests; validate stored state and invalid route indexes; reset all learner state consistently; production CSP and privacy headers.
5. **Walkthrough:** the QA script exercises the dashboard, filtering, saving, reload, enrollment, invalid and correct quiz answers, achievement, reset, 320px/390px widths and keyboard interaction. It captures dashboard and lesson screenshots directly from the running app.

## Study Studio: ten refinement loops and acceptance
Each pass added one distinct capability and an observable acceptance check in `qa/study.py`.

| Pass | Feature | Acceptance check |
| --- | --- | --- |
| 1 | Course duration filter | A 20-minute limit returns only the qualifying course. |
| 2 | Private per-lesson notes | An HTML-looking note survives navigation as literal text. |
| 3 | Pin individual lessons | Pin updates its pressed state and appears with the lesson link in Studio. |
| 4 | Reading mode | Curriculum disappears, reading layout widens, and preference persists. |
| 5 | Share deep links | Clipboard contains the exact course and lesson route, with a manual fallback. |
| 6 | Resume a recently viewed unfinished lesson | Overview resumes the exact enrolled lesson even when it is not the next sequential one. |
| 7 | Activity and minutes | Completing a 13-minute lesson updates local history and time totals. |
| 8 | Weekly learning goal | Setting five lessons immediately updates the goal and progress. |
| 9 | Date-based study planner | Schedule, reload and remove a session; block new duplicate or past entries. |
| 10 | Download completion record | Completed sample course creates a local, explicitly non-accredited record. |

Use a local server on port 4297 and run `python3 qa/study.py`; for a hosted check, pass `DEMO_URL`. The original browser walkthrough remains in `qa/flow.py`. Both use Chromium. Storage remains browser-local; the demo has no accounts, analytics ingest, or real student records.

## Phone-first polish
- The floating five-tab learner navigation remains reachable on 320px and 390px screens; its desktop sidebar stays unchanged. Compact phone header/hero sizing puts the resume action above the navigation even at 320×568. All nav items are individually named and at least 44px tall.
- Search the lesson library from the catalog. Results match individual lesson titles, course names, topics and exercise language and link to the exact lesson. No-hit state and live count are announced.
- Check off individual lesson exercises without changing quiz completion. The private checkboxes survive reload, and Study Studio displays the total.
- Download a plain-text course study guide with the curriculum, article text and practice exercises, independent of course enrollment or completion.

`qa/mobile.py` records authentic desktop/phone views and verifies desktop search, exercise persistence, course guide contents, plus touch navigation, resume and lesson search at 320×568 and 390×844. The earlier `qa/flow.py` and `qa/study.py` remain regression coverage. Serve on port 4310 for the mobile suite or set `DEMO_URL`.

## Expanded course library
The library now has eight fictional practical courses and 23 lessons. The new Fieldnote collection adds four courses (12 original lessons): accessible digital content, customer interviewing, lower-risk launches, and faster web pages. Each lesson includes readable instruction, an individual exercise, a checked comprehension question, and consistent difficulty and duration metadata. Browse the new collection alone or combine it with category, level, and duration.

`qa/catalog_content.py` exercises the full expanded list, collection/category filters, course enrollment, saved notes, quiz progress, study guide contents, planner, and lesson search/navigation on 320px and 390px phones. The three earlier walkthroughs still cover the existing learning and mobile flows.

See [the twelve refinement passes and 3D lab evidence](docs/refinement.md).

## Product-led opening and inline 3D
See [the visual release notes and browser verification](docs/visual-release.md). The working lab is embedded directly in the opening hero; its standalone route remains available.

The opening workspace uses a violet palette to distinguish it from the cobalt Night/Shift demo. The inline lab is interactive on the homepage, and the full lab remains reachable at `/#lab`.
