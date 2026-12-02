# Fieldnote Academy
A client-facing learning management system demonstration by Dyvona. It has a learner dashboard, four fictional courses, a searchable/filterable catalog, a written lesson player, knowledge checks, enrollment, progress and achievements. Sample data and changes live in localStorage on this device; no user, course, or analytics data is transmitted. This showcases LMS workflows, not a production authentication, student-data or assessment platform.

Serve the directory locally with `python3 -m http.server 4173` and open `http://localhost:4173`. Deploy as a static site at any origin or path. Test offline-compatible client behavior with `node --check app.js` and the browser QA script in `qa/flow.py` (requires Python Playwright and Chromium).
