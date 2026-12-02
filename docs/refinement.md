# Twelve refinement passes after the expanded catalog

These passes start from the edition with eight courses and 23 lessons. The implementation is browser-local and does not add student accounts, remote storage or dependencies.

| # | Inspection and change | Browser acceptance |
| --- | --- | --- |
| 1 | Initial scripts rendered the workspace twice. The study module now owns the boot render, with a DOM-ready fallback if it is absent. | The instrumented main pane receives one initial render. |
| 2 | Course deep-link and bookmark lookups scanned the catalog. The route and saved-course paths use a shared course index. | A direct new-course lesson URL opens the correct active chapter. |
| 3 | Pasted terms with accents could miss valid matches. Search normalizes diacritics and matches every word. | “interviéw customers” finds the authored interview course. |
| 4 | The catalog recreated unchanged result nodes. It now preserves the same markup and nodes when results do not change. | A case-only query change preserves the first course DOM node. |
| 5 | Every input event rerendered the cards. A frame-coalesced handler renders only the latest query. | Five same-frame inputs produce one result-list update. |
| 6 | There was no way to prioritize short material. Added duration-first and A-to-Z ordering. | The eight returned courses sort by their actual durations. |
| 7 | Returning from a course discarded filter choices. The current tab preserves these controls until reset. | Sorting survives a route change and return. |
| 8 | Exact-lesson search rebuilt and displayed the whole result set on each keystroke. Its index is reusable and rendering is capped with a focusable “Show more” control. | The library reports 23 valid lessons, renders 10 then 20, and finds course topics. |
| 9 | A note draft vanished if the learner checked another section before saving. Unsaved text is retained in memory and is explicitly marked as unsaved. | Route changes preserve a draft without writing it to local storage; Save works as before. |
| 10 | Impossible plan dates could survive storage recovery, and the next useful action was hard to find. Validate actual calendar dates and surface the next future session. | A scheduled lesson appears in the next-session panel; an impossible February date is discarded. |
| 11 | Small-phone learners had to scroll through the lesson to discover the outline. Added a 44px jump action and larger narrow-phone inputs. | Touch activation moves focus to the correct outline at 320px and 390px with no horizontal overflow. |
| 12 | The selected 3D learning feature needed a useful lesson rather than decorative motion. The accessibility lab projects a three-layer interface model with depth-sorted faces, brief guidance, rotation, drag, a slider, and reduced-motion behavior. | Direct route, projected geometry, layer selection, expansion, reset and touch controls work in desktop and small-phone Chromium. |

Run `qa/refinement.py` against a local HTTP server or the deployed URL. The script accepts `DEMO_URL`, `CHROMIUM_BIN` and `SCREENSHOT_DIR`. The four earlier acceptance suites still cover the existing lesson, studio, phone, and expanded-catalog workflows.
