# Project State
*Last updated: 2026-10-22 — update after EVERY increment*

## What this project is
An Organizational Design Analyzer for an OD practitioner: upload an org-structure CSV, diagnose the current state (spans, layers, costs, health, work activities), ideate and compare potential structures (7-archetype framework, scenarios) against the business strategy, and surface implementation implications — in a web app (FastAPI backend + React frontend) styled after the owner's OrgDesign Playbook.

## Current status
*2026-12-03.* Change request C: Arden and Belmar test packets refreshed from the Compass samples (pilots carry `stages`); a new test checks they import cleanly and that stages never become link IDs or leak into return files. No app code changed.

*2026-12-02.* Process Map Studio change request OM1: role_family findings in unit files carry `titles` (job titles held in that unit) and, when matched, `anchor_refs` (Compass RL refs); the .txt file now includes role families with their titles; the findings register shows them. Checked against the Compass's own import code (no errors; identical to its sample after normalising). OM2 not built (marked later, optional).

*2026-11-26.* Follow-up to the owner's real SATS files: the import now recognises a Compass workspace save and says to use Hand-off → Download the full packet; the Role families screen is a grouping workbench (search, multi-select, drag and drop, New family drop zone, Move-to bar, atomic moves); suggestions set aside HRIS abbreviations and grade words. `./run_checks.sh`: 146 backend tests, mock journey 135 backend + 32 browser checks, all green.

## This session (2026-10-22) — approved plan, in order
Phase 1 — Accuracy fixes
- [x] P1.1 Key people by Employee ID, not name (duplicate names no longer merge)
- [x] P1.2 Compute layers from the actual reporting chain; flag Level-column mismatches
- [x] P1.3 Role-aware span benchmarks + transparent health score
- [x] P1.4 Deterministic weighted archetype scoring (code applies the 30/15/20/25/10 weights)
- [x] P1.5 Org composition in AI prompts; remove employee names from AI calls; one model setting
Phase 2 — Current-state depth (visual foundation first so new screens are built in the Playbook style)
- [x] P2.0 Playbook visual foundation: tokens, fonts, app shell, shared UI pieces
- [x] P2.1 Department-level metrics + department scope in AI analysis
- [x] P2.2 Org chart with span/cost/department overlays and layer-removal flags
- [x] P2.3 One Work Activities page + findings tagged by the five dimensions
Phase 3 — Scenario Studio
- [x] P3.1 Scenario engine (design moves → metric deltas)
- [x] P3.2 Scenario Studio screen
- [x] P3.3 Option comparison matrix vs weighted design criteria
- [x] P3.4 Archetype diagrams using the organization's real units
- [x] P3.5 Optional AI-disposition tagging (automate / augment / keep human) — never blocks the workflow
Phase 4
- [x] P4 Implementation implications view + board-ready export pack
Phase 5
- [x] P5 Restyle remaining pages in the Playbook style

## Done (all sessions)
- 2026-12-03: Refreshed Compass test packets (pilot stages, CC1)
- 2026-12-02: OM1 — job titles and anchor roles on role-family findings
- 2026-10-22: Approved 5-phase upgrade — accuracy fixes (ID-keyed people, chain-based layers, work-type span benchmarks, transparent health score, weighted archetype scoring, current Claude model, no names to AI), Playbook redesign, department view, new org chart, consolidated work activities with five-dimension tags, Scenario Studio, option comparison, real-unit archetype diagrams, optional AI-role overlay, implementation implications, board pack
- 2024-12: Core app — CSV parser, metrics engine, dashboard, org chart, grades config, Claude API settings
- 2026-07: Work activities analysis (duplication / missing activities / coordination gaps); archetype analysis with all-7 scoring; visual archetype diagrams; multi-encoding CSV support; JSON-repair for truncated AI responses; archetype analysis consumes and preserves work-activities results
- 2026-07-10: Evidence-grade analysis + sourced benchmarks + resilient-build state files + AI pipeline mock tests

## How to resume (write this as if for a stranger)
1. The next task is: whatever the owner asks next — nothing is half-done. Suggested: a live run with a real API key to review AI output quality; code-splitting the bundle
2. The relevant files are: backend/app/parsers/csv_parser.py, backend/app/services/metrics_service.py, backend/app/services/ai_analysis_service.py, frontend/src/pages/*.tsx, frontend/src/types/index.ts
3. Watch out for: in this container `pip` installs into a different Python than the app uses — always install with `python -m pip install -r backend/requirements.txt`; run `npm install` in frontend/ if node_modules is missing
4. Run `./run_checks.sh` first — all should pass (step 4 is a browser smoke test; step 5 is the mock journey in `scripts/mock_journey/` — the whole workflow with a fake Claude, 73 backend checks + 18 browser checks; browser parts are skipped automatically where Playwright isn't installed)

## Known issues
- Span benchmark (owner's rule, 2026-10-22): managers tagged Operational in the Work Type column → 10-20 direct reports; all others → 5-10. Files without a Work Type column judge every manager against 5-10
- Backend deprecation warnings (Pydantic class-based config; pandas select_dtypes) — cosmetic, not failures
- Frontend bundle ~507 kB (was 848 kB) — just over Vite's 500 kB warning; code-splitting would clear it
- AI features verified with a faked Claude client and sample (fictional) outputs only — no live API key in the build environment
