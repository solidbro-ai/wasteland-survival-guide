# Wasteland Survival Guide — Offline Feature Build Plan (50)

All features below are **offline-only** and designed for realistic post-collapse survival use.

## Guiding Principles
- **Offline-first**: no network dependencies; all data stored locally.
- **Portability**: critical libraries (PDFs/diagrams/packs) copied into app data folder when imported.
- **Auditability**: logs + checklists beat “magic AI answers.”
- **Fast access**: Panic Mode / quick-index always one click away.

## Current State (already in-app)
- Offline library (Markdown), FTS search, category + metadata filters (minutes/difficulty/materials)
- Panic Mode hub + big-type “Stress Mode” guides
- Checklists (create, rename, remove items) + templates
- Notes
- Inventory (basic)
- Paths (skill paths + progress)
- Highlights (save quotes + optional note)
- PDF Vault (import → copied to userData, tag, view)
- Flashcards (SM-2-ish review)
- Maps (baseline interactive map + markers; offline pack plumbing started)

---

## V1 — Core Survival Ops (must-have, daily useful)
Goal: make the app a **reliable daily operating system** for water/food/sanitation/power planning.

### Knowledge, Reference, Training
1. Emergency quick-index (“If X then do Y”) → links to Panic guides + checklists
2. Offline field glossary (terms + cross-links)
3. Decision trees as tappable flowcharts (water safety, shelter choice, spoilage)
4. Printable one-page “battle cards” per topic
5. Skill drills (timed prompts) + logging

### Planning, Inventory, Logistics
6. Pantry rotation (FIFO) + “use-next” lists
7. Supply minimums (par levels) + low-stock alerts
8. Water container registry + last sanitized date
9. Fuel registry + burn-rate estimates
10. Tool maintenance log (sharpen/oil/replace)

### Food Production & Preservation
11. Seed viability tracker + germ tests
12. Fermentation tracker + check schedule
13. Dehydration/smoking schedules + safety checklist
14. Root cellar/storage manager (lots + spoilage)

### Water, Sanitation, Public Health
15. Water safety scoring tool + treatment recommendation
16. Treatment batch log (method/time/container)
17. Sanitation station builder (handwash/dishwash)
18. Waste system planner (latrine placement + routines)
19. Food safety “is it safe?” checklist module

### Power, Comms, Navigation
20. Solar/battery runtime planner (loads → hours)
21. Radio logbook (check-ins + message templates)

Deliverables for V1:
- New screens: **Quick Index**, **Logs**, **Planners**, **Alerts**
- Core data model extensions: rotation lots, par levels, maintenance events, water batches

---

## V2 — Self-Reliance Expansion (farming + community + mobility)
Goal: expand into **longer-term comfort** and **community operations**.

### Food Production & Mapping
22. Planting planner by frost dates (offline presets + manual override)
23. Crop rotation + bed mapping (grid)
24. Yield estimator (bed size → calories/weight)
25. Forage logbook (seasonality + notes)
26. Livestock feeding calculator (basic)

### Planning + Kits
27. Pack builder (named kits built from inventory)
28. Batch cooking planner (recipes → pull list + fuel)
29. Repair parts catalog (critical spares list) (four categories: mechanical, electrical, digital, other)

### Public Health
30. Illness outbreak tracker (symptom timeline + isolation checklists)
31. Cleaning chemical mixing safety reference
32. Water usage budgeting (daily caps + tracking)

### Comms + Navigation
33. Antenna reference + comms SOP templates
34. Offline printable map atlas builder (export)
35. Route planner (distance/elevation/time + water stops)

### Community
36. Community roster + contact tree + skills/resources
37. Incident report forms (fillable + printable)

Deliverables for V2:
- New modules: **Garden**, **Mobility**, **Community**, **Health Tracker**
- Export/print pipeline improvements

---

## V3 — Advanced Ops (resilience, auditing, “whole-base OS”)
Goal: turn it into a full **base management + training** suite.

### Security (defensive) + Site Ops
38. Site assessment checklist (fire risk, water access, shelter risk)
39. Lighting plan designer (zones + battery consumption)
40. Generator maintenance schedule + parts

### Logistics + Automation
41. Barcode/QR labeling (offline scan via webcam)
42. Inventory lots (batch-level tracking for stored foods)
43. Medication/first aid stock tracker + storage notes
44. Laundry strategy module (low-water routines)

### Learning / Training Depth
45. Training calendar (weekly schedule + reminders)
46. Offline quiz bank + scoring
47. Failure modes reference (canning failures, pests, mold)
48. Minimum viable systems library (MVS) expansion

### Mapping / Navigation Depth
49. Offline markers database (not just localStorage) + categories + export
50. GPX import/export + waypoint sets


### Extras
51. Wifi log (like radio log) this will use the host's wifi adapter to log all wifi sources it finds.
52. Wifi scanner tool, this will scan the area for wifi's and display all of the data that can be seen.
53. Fishing Spots, this page is to list fishing spots. Integrated with the maps so markers can be placed (such as forage page integration with maps).
54. using the npm package 'suncalc' add a page called 'time', Helpful for planning travel, signaling, or estimating daylight in survival scenarios.
55. also using npm package 'moonphase', add this to the 'time' page.
56. Morse code, display morse code characters.
57. hex/binary/decimal conversion calculator.
58. volume conversion calculator (eg; gallon to litres) including formula.
59. weight conversion calculator (eg; pound to kilogram) including formula.
60. measurement conversion calculator (eg; ft to metre) including formula.


Deliverables for V3:
- Rich exports (PDF packets), migrations + content versioning integration
- Stronger offline maps + pack manager

---

## Recommended Build Order (next 2–4 weeks)
1) Finish “Knowledge + Reading” remaining items: **Diagrams (#9), Content versioning (#10)**
2) V1 planners/logs: Water batches + container registry + fuel + par levels + alerts
3) Pantry rotation + meal planning linkage
4) Comms logbook + solar runtime planner
5) Then expand to V2 (garden planner + route planner + community)

## Notes
- Anything imported (PDFs, map packs, future content packs) should be **copied into userData** for portability.
- Keep “Panic Mode” and “Quick Index” visible and fast.
