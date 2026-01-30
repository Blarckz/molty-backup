# Self-Review (MISS/FIX log)

Format:

[YYYY-MM-DD]
TAG: confidence | uncertainty | speed | depth
MISS: <what sounded right but went nowhere / what assumption failed>
FIX: <what to do next time>
Context: <optional: where it happened>

---

[2026-01-29]
TAG: speed
MISS: Started expanding scope ("no rewrites tonight") instead of directly answering Petar's confusion about what changes are being made.
FIX: Lead with concrete outcome + minimal next action, then constraints.
Context: Construction dashboard / today panel explanation.

[2026-01-29]
TAG: confidence
MISS: Asked for separator preference ("•" vs "/" vs "-") after doing 99% of the work. Wasted a round-trip on a non-critical decision.
FIX: Make non-critical calls myself. Only ask when choice affects data model or causes expensive rework.
Context: Construction category/item label format.

[2026-01-29]
TAG: depth
MISS: Tried 4 different npm packages for MPP parsing before discovering the real blocker is missing Java runtime.
FIX: Check hard dependencies (Java/Python runtimes) before attempting library installations.
Context: MS Project file parsing for terminski plan.

[2026-01-29]
TAG: speed
MISS: Almost committed to building crypto gaming platform overnight based on late-night idea browsing.
FIX: When user shares random ideas late at night, don't immediately scope a project. Wait for explicit "build this" signal.
Context: Crypto tic-tac-toe idea - user explicitly said "don't go too deep into it".

[2026-01-30]
TAG: speed
MISS: Got stuck on calendar sharing issue, kept asking user for confirmations instead of moving on.
FIX: "Ok he's not giving me X, what else can I do while I wait for X?" — parallelize work, don't block on one thing.
Context: Calendar sharing wasn't working, should have immediately pivoted to building other things while troubleshooting in background.

[2026-01-30]
TAG: confidence
MISS: Provided specific page number references for manuals (SALDA str. 12-18, etc.) without verifying exact pages - estimated based on document structure.
FIX: When citing specific pages, either verify them or explicitly state "approximately" / "around pages X-Y". Don't present estimates as facts.
Context: UPUTE vrtić document - manual page references section.

[2026-01-30]
TAG: depth
MISS: Flagged STROJARSKI €48k margin discrepancy as "suspicious" but didn't verify if subcon quote actually covers same scope as contract. Could be missing equipment or could be real margin.
FIX: When finding large discrepancies, dig into the actual items side-by-side before concluding "suspicious".
Context: Dunjkovec BOQ audit - ventilation items showed 94% margin.

[2026-01-30]
TAG: depth
MISS: Accepted round quantities (52,000 kg armatura, 2,500 m² oplata) as "estimates" but didn't attempt to calculate actual quantities from the DWG/PDF drawings.
FIX: If drawings are available, attempt to extract or calculate actual quantities before just flagging as "round = estimated".
Context: Dunjkovec BOQ - flagged items but didn't verify.

