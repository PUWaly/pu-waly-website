# V13.1 · 22 December 2026 — Review and contrast patch
- Corrected dark/light module contrast and spacing, including admission guide, planner tabs and selections, historical table, calculator rule card, past-papers source links, bus/map labels, notice saves and warning cards.
- Replaced collapsed Student Experiences intake with a visible text composer and optional 2 MB file picker. Added private local-only attachment processing and kept public submissions disabled.
- Added user-confirmed WhatsApp (03452147567) floating contact and Instagram (@pu_waly) links. No external message sent. Original logo retained pending authentic image retrieval (Instagram login wall).
- No catalogue, formula, cutoff or official source changes. No deployment.

---

# V13.0 · 22 December 2026 — Full-platform redesign
- Extended the approved V13 design from three screens to every public page, including all 605 catalogue detail pages. Unified navy/gold sidebar, header, mobile drawer, bottom navigation, footer, global search and theme preference.
- Retained original tools, official links, catalogue records, selected merit/fee scope, student resources, manual editorial pipeline and independent free-guidance boundaries. No new academic claims.
- Fixed legacy fragment navigation (including same-document changes), active-tab contrast, and integrated old search routes into a dedicated advanced guidance page. Preserved the offline worker with updated V13 assets and network-first time-sensitive files.
- Unified production-style build and local packaged preview (dist). Kept UTF-8 and automatic port fallback; public submissions disabled. No deployment.
- See V13-RELEASE.md and V13-TEST-RESULTS.md.

---

# V12.0 • 22 December 2026
Added searchable PU resources, refreshed navigation and styling, compact planner, date expiry, static information pages and isolated builds. See V12-REVIEW.md for all 17 findings.

---

# V11.0.1 · Windows UTF-8 hotfix
Baseline: actual V11.0 ZIP (SHA-256 69a14e6f2f9bde1d189e89ca61fe6f9463a0ef2e195e696090868edc160c71d2). Fixed layout10.py's implicit default encoding for reading index.html and writing the four dedicated pages. The launcher now explicitly enables Python UTF-8 mode and serve.py passes -X utf8 to the build subprocess. Updated UTF-8 test fixture reads and writes. Added tests/encoding.py. No visual, catalogue, merit, source or business-logic changes. Original V11.0 archive retained. No deployment.

---

# V11.0 · Review build from the original V10.0 ZIP
Added exact formula and historical list selectors, incomplete-selection instructions, calculation breakdown, explicit comparison and two same-list bars. Added a separate user-weighted calculator for all catalogue codes. Added four page URLs, shared More dropdown, homepage shortcuts for enrolled students, anonymous origin story and BSCS guide follow-ups. Kept old hash links compatible. No MCQs. No new verified formulas or exact lists. The general BSCS scope was checked against https://pu.edu.pk/downloads/Admission-Regulations-Book.pdf (PDF page 147). The previous data dates and limitations still apply. No public contact destinations were assumed.

---

# PU Waly V10.0 · Community Launch Edition · 22 December 2026

## Baseline
Separate extraction of PU-Waly-V9.3.zip, SHA-256 5f99414e8e83afc5e97e0908963c71a6d3f80a3b40568bbc46df86b75b02579c. Original archive intact; no Git metadata in input. All 605 catalogue records and original PU Waly logo/skyline assets preserved. No remote repository, account, hosting, DNS, paid service or deployment changes.

## Changes
- Shared generated header/footer, navigation state, compact internal heroes, semantic skip link, better tap targets, subtle transitions, dedicated dark palette, locally hosted OFL fonts, static no-JS home fallback, improved language metadata and partial Urdu shell. English remains the primary source language.
- Programme Explorer carries campus, shift and session forward; incompatible explicit choices warn before use. Source-backed assistant passes the same scope on a unique match, and comparison avoids displaying a scoped fee for an ambiguous campus. Exact merit and formula coverage unchanged (five each).
- Shared notice interval/status in Updates, community boards and personal reminders. Rechecked the official Spring 2027 graduate timetable and semester calendar; newer PU winter-recess notice specifies 25 Dec to 1 Jan and reopening on 4 Jan. No inference about admissions availability. Cache-first bug fixed for notices and reviewed reference files: network first, cached fallback labelled offline.
- Source/FAQ/freshers/safety centre, scholarship level/deadline filters, manually approved monthly events list, experiences hub, corrections history, source-linked card generator and on-device data reset. No invented event or review. Contact route prepares a local copy-only draft pending owner verification of the recipient. Social destinations withheld; public review intake remains off.
- 12-item progressive directories, resource paging and lighter legacy internal layout. Added six branded route-level social preview images, Netlify _headers and official-reference validation. Dashboard expanded to 1,222 records with 452 review flags, including unrecorded checks on inherited indexed resources/fee bands.
- Withheld 14 unverified Drive-hosted preparation/form candidates in local non-public community-resources-pending.txt. Replaced with reviewed official PU resource links.

## Selected official evidence reviewed 22 Dec 2026
- https://pu.edu.pk/home/admission_notices · current directory only.
- https://pu.edu.pk/home/admission_notice/726 · Spring 2027 graduate schedule, including general 21–24 Dec interview window; departmental dates are separate.
- https://pu.edu.pk/page/detail/calendar-2026-27-semester-system-exams.html · semester system notice 399.
- https://pu.edu.pk/home/section/exam/17663 · 17 December official notice image confirms teaching departments recess 25 Dec–1 Jan, reopen 4 Jan.
- https://pu.edu.pk/downloads/Admission-Regulations-Book.pdf and https://pu.edu.pk/downloads/Dues-Fee-Schedule-for-the-Year-2026-27.pdf · applicable rules/schedule; selected fee groups, not all fields individually rechecked.
- https://scholarships.pu.edu.pk/; https://pu.edu.pk/page/show/CM_honhaar-scholarship-2026.html; https://pu.edu.pk/page/show/CM-Honhaar-Scholarship.html (15 Oct 2024 archived deadline); https://pu.edu.pk/page/detail/fulbright_scholarship.html · no unconfirmed current window or eligibility claim.
- https://pu.edu.pk/page/facility/hostels.html; https://pu.edu.pk/page/show/PU-Routes-Buses.html; https://www.pulibrary.edu.pk/; https://pu.edu.pk/page/show/contact-us.html; https://pu.edu.pk/dsa/complaint.html · practical guide, not inferred vacancies or services.
- https://pu.edu.pk/document/datesheet/Date-Sheet-for-PU-Admission-Test-for-Undergraduate-Programs-2026-274850.pdf#page=1 (3 June 2026 archived date sheet); https://pu.edu.pk/page/downloads; https://pu.edu.pk/page/show/sample-paper.html (general subject examples, not guaranteed current entry-test format).
- https://pu.edu.pk/downloads/Merit-of-Last-Year-2025.pdf · historical summary only.

Public facts are dated summaries. Not every inherited source/row was individually revalidated; see source-review dashboard and TEST-RESULTS.md. No new comparable 2026 exact merit list added. Physical device, Firefox/Safari, accessibility audit and owner contact/hosting approvals remain pending. No deployment.

Previous release notes follow.

# PU Waly V9.3 · Launch Readiness Edition · 22 December 2026

## Baseline and scope

Patched the supplied PU-Waly-V9.2.zip (SHA-256 957f38b9bad35bae5f93450be2ea199a5dd0915b565035dae88cefcf06b36e62) in a separate copy. No Git metadata was present. The original archive, all 605 programme records, brand assets, colour system and compact V9.2 design are preserved. No remote or deployment actions.

## Changes

- Program-scoped fee estimates now lock the mapped tuition group and validate the teaching campus, study mode and 2026–27 session. Unsupported combinations display an honest no-match. General Lahore fee groups remain available separately.
- Search, programme details and planner links carry confirmed campus, shift and session where known. The calculator still requires explicit category, and historical comparisons require the exact session and list plus separate confirmation. Common Urdu and Roman Urdu search terms and public admissions intent are improved. Clearing search history is available from the homepage.
- The applicant checklist remembers completed guidance steps on-device per programme, scope and intake. It does not collect documents, credentials, marks or any application status. Reset is available.
- Added three exact 2025 BSCS first-semester open-merit lists: Old Campus Morning List 3 (88.52%, 30 listed rows), Old Campus Morning List 4 (88.11%, 12 rows), New Campus Self-supporting List 2 (86.96%, 45 rows). Retained both prior lists. These are lowest listed aggregates, not final closing merit. No newer exact comparable list was verified. The 2025 summary and current formula remain separate.
- Updated notice scope, dates, ongoing/expired states and persistent session/department filters. Priority notice stays compact and includes source, session, check date and expiry; the semester calendar's winter recess is marked ongoing during its actual dates. The official general graduate window and departmental exceptions remain distinct.
- Better floating guide collision handling on desktop, narrower homepage catalogue payload and small programme-specific datasets on generated detail pages. Full catalogue and offline fallback remain available.
- Added a local source-review dashboard (python source_review.py --open), with flags for missing metadata, review age and expiry. It never fetches data, approves items or publishes. Fixed production/preview robots.txt cleanup. Existing editor and public intake restrictions remain.

## Evidence and limits

Checked 21 December 2026. Official sources: [2026–27 admission rules](https://pu.edu.pk/downloads/Admission-Regulations-Book.pdf), [2026–27 dues](https://pu.edu.pk/downloads/Dues-Fee-Schedule-for-the-Year-2026-27.pdf), [Spring 2027 graduate notice](https://pu.edu.pk/home/admission_notice/726), [semester calendar](https://pu.edu.pk/page/detail/calendar-2026-27-semester-system-exams.html), and the following official FCIT PDFs:

- https://pucit.edu.pk/wp-content/uploads/2025/08/3rd-Merit-List-Computer-Science-Old-Campus-Morning.pdf
- https://pucit.edu.pk/wp-content/uploads/2025/08/4th-Merit-List-Computer-Science-Old-Campus-Morning.pdf
- https://pucit.edu.pk/wp-content/uploads/2025/08/2nd-Merit-List-Computer-Science-Self-Supporting-New-Campus.pdf

The official indexed PDFs were inspected; live document retrieval was intermittent. Only aggregates and row counts are retained, with publication dates left unrecorded where unknown. The 605-row catalogue and other inherited content were not individually reverified during this patch. The current 2026–27 New Campus self-supporting formula is not verified. No automatic event posting, live reviews, payments, student login or paid AI. See TEST-RESULTS.md for the release checks, README.md for preview and owner approvals, and REVIEW.md for earlier evidence.

The V9.2 and V9.1 release notes follow.

# PU Waly V9.2 · Compact student hub

Local design patch based on PU-Waly-V9.1.zip. No publication, account or remote repository changes.

- A shorter, search-first homepage: three student routes, one compact official notice when applicable, and a smaller footer. Secondary resources remain available through More student resources and Resources & contact.
- Search replaces the starter cards while typing. Guides and programmes are shown in small groups, with additional matches expandable. The full catalogue remains directly accessible.
- Admissions, academics, campus life and updates put common actions first, with longer lists, old notices and extra tools expandable. The admissions finder and department directory wait for a selection instead of displaying an unsolicited list.
- Existing merit rules, source records, programme data, branding and public-submission settings are unchanged. No new package is needed to run the site.
- Run tests/compact.py after building to check routes, section disclosure and desktop/mobile layouts. CHROMIUM points to the developer's browser. Optionally set PUWALY_BASELINE_DIST to the V9.1 dist folder to compare scroll heights.

The V9.1 release notes follow.

# PU Waly V9.1 · 21 December 2026 · local review

Based on a separate extraction of PU-Waly-V9.0.zip (SHA-256 6ab12ad053baf94dfd50177b10e6401ab1cec6836723eee6652406475b295245). All 1,330 archive files matched the local V9 folder. No Git metadata was present. REVIEW.md records the earlier V9 baseline.

- Reproduced the false refusal after “apply for BSCS” and two unsupported self-service phrasings. Ask now links the Admission Guide and https://pu.edu.pk/home/admission_notices and requests missing details. Delegation, payments, passwords and status requests remain blocked.
- Added Selected programs before marks and on the homepage, with a shortcut from program details. Five supported 2026–27 base formula combinations are unchanged. Historical scores require independent confirmation and clear on selection changes. The site cannot verify how someone calculated a manually entered number.
- Both exact records below cover first-semester BS Computer Science, New Campus, morning, open merit. Each figure is the lowest aggregate listed in that round. Neither establishes final closing merit or predicts admission. No trend is inferred between different rounds.
  - 2023 list 1 · 92.37% · https://pu.edu.pk/document/merit/First-Merit-List-BSCS-2023-New-Campus269.pdf
  - 2025 list 4 · 88.81% · https://pucit.edu.pk/wp-content/uploads/2025/08/4th-Merit-List-Computer-Science-New-Campus-Morning.pdf
- Checked 21 December 2026 using indexed official PDF content. Live PDF retrieval was intermittent. https://pu.edu.pk/downloads/Merit-of-Last-Year-2025.pdf remains background only. Verify current lists at https://pu.edu.pk/home/merit_lists before acting.
- Reproduced the 604-row build failure. catalogue-baseline.json records 605 rows at V9.0 for warnings only. Review count changes against PU, then update the baseline file when accepted. Codes, records and official sources are validated before page generation. Obsolete generated program pages and sitemap references are removed.

## Local checks

Run python build.py followed by python tests/links.py, python tests/editorial.py and python tests/catalogue.py. The last uses disposable production builds, removes and re-adds a real row, and rejects duplicates and invalid data. With Playwright installed, point CHROMIUM at Chromium and run python tests/browser.py and python tests/patch.py. See README.md for preview and operating steps.

Linux headless Chromium 133.0.6943.0 with Playwright. Keyboard and guide overlap checks at 320×680 and 1366×900 follow BSCS search through program detail and merit to the official list URL. The browser intercepts outgoing navigation. PU sources were checked separately. Other layout checks use 360×780 and widths 320, 390, 768 and 1440 at height 840. Physical device testing remains pending.

Public experience intake remains off. Event publication requires editorial approval. No launch or account changes. Before release, review live links and intake notices, confirm hosting identity and URL, and approve publication separately.
