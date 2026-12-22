# V13.0 test results — 22 December 2026
Final code tested locally on Linux x86_64, Python 3.12.16, Playwright 1.62.0, Chromium 133.0.6943.0. Browser viewport widths include 320, 360, 390, 820, 1024, 1366 and 1440 CSS px. Tests use reduced motion where applicable, fixed dates for time-sensitive cases, disposable storage for editor/intake tests and local HTTP servers. No site was deployed. No requests submitted to an official university service.

## Final regression run: 13/13 suites passed
| Suite | Checks |
|---|---|
| links.py | 35,217 local references resolved. |
| encoding.py | Built with UTF-8 mode disabled and simulated CP1252 default; source dashboard UTF-8. |
| catalogue.py | Original catalogue, legitimate removal and re-addition, duplicate/invalid record rejection, approved source hosts, stale page and sitemap removal, production-style and preview builds. |
| editorial.py | Duplicate candidate, organizer identity gate, approval, changed and cancelled items, source-domain checks, equal handling of positive/negative submissions, private data isolation. |
| browser.py | Mobile/keyboard, search, admissions journey, budget, scoped fees, missing data, merit/reset/cutoff, date scope/expiry, private-local-only intake, offline programme, provenance, selected contrast, planner. |
| patch.py | Admissions intent and refusal, historical session isolation, keyboard operation, overlap and destinations at narrow mobile and desktop. |
| compact.py | Responsive navigation, search, filters, expansion and partial Urdu layout. |
| launch.py | Campus/shift/group/session constraints, scoped saved history, prefilled merit, additional exact lists, assistant guardrails, checklist and notice filtering, department windows, public intake disabled, private review exclusion. |
| v10.py | Catalogue and assistant scope, conflict warnings, consistent navigation, keyboard skip, RTL metadata, dark palette, progressive filters, privacy reset, share image download, offline updated-notice cache and static fallback. |
| v11.py | Merit navigation, programme and custom-weight calculation, comparison at 320/390/1024/1366 px, guide follow-up without page errors. |
| v12.py | Official notice date/expiry behavior, resource directory, paging and responsive layouts at 360/390/1366 px. |
| preview13.py | V13 home, explorer, library; search, program scopes, pagination, resource expiry, mobile drawer, theme and old tool routes; no local HTTP failures or page exceptions. |
| full13.py | All 24 top-level pages plus three representative program detail pages at 320/390/820/1024/1440 px; no viewport overflow. GPA/CGPA, edit/delete, past papers, course outlines, results/date sheets, resource bookmarks, calendar export, bus, map, hostel, services, saved/compare, opportunities, contacts, theme persistence, mobile navigation, scoped search; no unexpected local HTTP failures or JavaScript exceptions. |

The migration initially exposed a real same-document fragment navigation bug and unclear active-tab colors. Both were corrected and the full set rerun after the fixes. Existing UI tests were adapted to V13's route and navigation selectors, without removing underlying feature assertions. Some Python test servers printed broken-pipe warnings when a page navigated away mid-request; tests completed with passing assertions. External websites are not revalidated by local-link tests.

## Packaged release
tests/package13.py verifies ZIP CRC integrity, a clean extraction to a path with spaces, all 629 public pages/605 program details, no private desk or raw editorial JSON in dist, the normal port-8766 launcher and occupied-port fallback, HTTP access to home/calculator/library/guidance/program/photo/style assets, a production-style build for an example subdirectory with new sitemap routes and corrected 404 base, then restoration to local preview. Passed in clean extraction. Windows command file was inspected; native Windows execution was not available. No browser install is needed simply to launch the site.

## Important boundary
Browser tests cover representative interactions, not every possible input or source record. Physical devices, native Windows startup, Safari/Firefox, screen-reader checks and fresh manual source audit remain necessary before launch. Existing 452 source-review flags and selected official merit scope are disclosed in V13-RELEASE.md. No claim of full source accuracy. Public submission, payment, login and deployment remain disabled.
