# V12.0 • 22 December 2026
Linux, Python and headless Chromium via Playwright. All 11 tests/*.py suites passed across runs including the corrected static-header check. 35,018 local references checked. Browser widths included 320, 360, 390, 1024 and 1366 across suites. Simulated CP1252 and future expiry. Native Windows, physical phones, Safari and Firefox pending. No live deployment.

---

# V11.0.1 · Encoding regression verification
- Reproduced the Windows CP1252 decoding failure in index.html at byte 2146 and the original build failure with a non-UTF-8 locale.
- Passed strict build with Python UTF-8 mode disabled and EncodingWarning treated as an error.
- Passed simulated CP1252 build, UTF-8 Urdu integrity checks on six generated pages, catalogue count and source dashboard checks. The test runs inside a folder containing spaces.
- Passed 35,603 local link references, production-style catalogue tests, editorial tests, patch browser regression and V11 browser regression (320, 390, 1024 and 1366 pixel widths).
- All files under dist are byte-for-byte identical to V11.0 after rebuilding. No application features or data changed.
- Environment: Linux, Python 3.12.16, Chromium 133. Windows encoding was simulated; a native Windows / Python 3.14 launch was not available. No deployment or public forms enabled.

---

# V11.0 verification
All nine suites passed across local runs on Linux with Playwright Chromium 133. Local links 35,603. Editorial and catalogue regression including production-style temporary build passed. Browser, compact, launch and V10 suites passed on a disposable copy. A stalled initial browser run was repeated with a separate loopback port. Updated the old missing-fields test to expect a prompt and moved the marks-position assertion after unlocking the fields. Patch and new V11 tests passed after adding the comparison bars at the end of development. The final launcher returned HTTP 200 for calculator.html on port 8765.

New checks cover dedicated page headings, overflow and menu navigation, unequal component marks, unsupported fully filled selection, comparison, catalogue option count, a custom calculation and invalid weight sum at widths 320, 390, 1024 and 1366. Also tested a Roman Urdu fee query and follow-up selections. Not every programme or external publication was individually tested. Physical phones, Firefox, Safari, full translation, live hosting and contact delivery remain untested. No deployment.

---

# V10.0 local release verification · 22 December 2026

Environment: Linux, Python 3.12.16, Playwright 1.62.0, Chromium 133.0.6943.0. Developer tools are not necessary for normal site preview. No live deployment or test messages to external services; browser interactions with external destinations intercepted. Official sources checked separately.

| Suite | Coverage |
| --- | --- |
| links.py | All internal hrefs and assets in the generated dist |
| editorial.py | Duplicate/organizer approval gate, changes/cancellation, moderation and private isolation |
| catalogue.py | Disposable production builds, legitimate add/remove, invalid records and duplicate rejection, stale page cleanup |
| browser.py | Admissions, keyboard, search, fees, merit, dates, approval and offline tools |
| patch.py | Fee/admission intent, merit isolation, keyboard and official next step |
| compact.py | Mobile and desktop primary routes, disclosures and Urdu layout |
| launch.py | Exact historical comparisons, source links, checklist, filter persistence and private dashboard |
| v10.py | Context preservation including Ask, conflicting scope, consistent notification status, common shell, skip link, dark mode, Urdu metadata, paging, scholarship filters, explicit empty event/experience lists, correction history, share PNG download, no contact submission, local settings reset, no-JS fallback, public allowlist, network-first correction and offline label |
| Syntax and build | Node syntax checks for JS; Python build and source review |

Actual responsive checks covered widths 320, 360, 390, 768, 1366 and 1440 CSS pixels. Targeted visual review at 390×844 and 1366×900. Earlier V9.3 390px contact-directory height: 43,210px; V10 work-in-progress visual review: about 4,770px, with more data on demand. Program Explorer reduced from 12,495 to about 6,181px. Measured with the respective bundled styles and browser (not a performance benchmark).

Known limits: selected formula and historical merit coverage (five each); dates and sources are snapshots and subject to changes. Full verification of inherited contacts, study files, exact fee mappings and catalogue entries is not claimed. Operator source dashboard flags unreviewed individual metadata. Urdu is partial; English remains the main source language. Not a full WCAG review. No physical device, Firefox, Safari, actual Netlify headers or external browser link availability certification. Owner-approved contact destination, branding channels, final site origin, privacy process and publication approval remain launch blockers. Public experience intake off. No fictitious notices, events or experiences. No paid dependency or official account access.

## Final clean-archive test result

All **eight suites passed** on a clean extraction of the V10 candidate. Build: 605 programme records; 14 bundled notices; 58 offline assets; preview generates no production sitemap URLs. Local links: 29,779 references passed. Editorial, catalogue, browser, patch, compact, launch and V10 suites all passed. The production-style catalogue test used a disposable example.org origin only. No deployment was performed.

One initial patch-suite run intercepted navigation to the official merit directory but immediately tried to leave the page before the navigation completed. The test harness was corrected to wait for that intercepted navigation; the admissions, historical isolation and keyboard/overlap checks then passed at both 320×680 and 1366×900. This is a test synchronization correction, not a changed application behavior. The tested app bytes are unchanged in the final ZIP; only this result record and the test synchronization correction were added afterward. Browser tests intercepted external destinations; they are not a test of live PU application submissions.
