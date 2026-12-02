# Fieldnote Academy
A client-facing learning management system demonstration by Dyvona. It has a learner dashboard, four fictional courses, a searchable/filterable catalog, a written lesson player, knowledge checks, enrollment, progress and achievements. Sample data and changes live in localStorage on this device; no user, course, or analytics data is transmitted. This showcases LMS workflows, not a production authentication, student-data or assessment platform.

Serve the directory locally with `python3 -m http.server 4289` and open `http://localhost:4289`. Deploy as a static site at any origin or path. Test offline-compatible client behavior with `node --check app.js` and the browser QA script in `qa/flow.py` (requires Python Playwright and Chromium).

## Five refinement passes
1. **Visual design:** original book illustration, matched course cover illustrations, next-lesson callout and clearer hierarchy so the catalog is visible sooner.
2. **Learner workflow:** save and remove courses without enrolling; view saved courses in My learning; correct answers gate lesson completion; completed courses grant a visible achievement.
3. **Accessibility and mobile:** keyboard shortcut and skip link, distinct course-action labels, semantic progress/quiz, actionable focus after updates, and wrapping navigation at phone widths.
4. **Reliability and load time:** no third-party runtime requests; validate stored state and invalid route indexes; reset all learner state consistently; production CSP and privacy headers.
5. **Walkthrough:** the QA script exercises the dashboard, filtering, saving, reload, enrollment, invalid and correct quiz answers, achievement, reset, 320px/390px widths and keyboard interaction. It captures dashboard and lesson screenshots directly from the running app.
