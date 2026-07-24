# AI in Architecture & Construction — Scan (July 2026)

**Ask:** Petar wanted a scan of what architects/AEC people are actually doing with AI
right now (YouTube + Reddit + AEC press), especially the new "Claude drives your CAD"
wave, and how to apply it to our own agentic setup (Molty/Claude Code).

**TL;DR:** The biggest shift in the last ~4 months is **MCP (Model Context Protocol) —
the same agent-plumbing we already run for the content pipeline — now plugs Claude
directly into design software.** In April 2026 Anthropic shipped official connectors
(SketchUp, Blender, Autodesk Fusion, Adobe). By June 2026 the big vendors made it
official: McNeel (Rhino), Trimble (SketchUp), Epic (Unreal), and Autodesk (Revit 2027
ships a built-in MCP server). The tech is real but early: great as a **junior assistant /
scriptwriter**, not as an autonomous designer. For us, the leverage is NOT "AI designs
buildings" — it's the **IFC/BIM interrogation + doc automation** pattern applied to the
construction business.

---

## 1. The core trend: MCP = "USB for AI" now reaches CAD/BIM

MCP is the same open standard we already use to give Claude tools. In 2026 it became the
way AI talks to design apps. Two flavors:

- **Official / first-party (zero-to-low setup):**
  - **SketchUp Claude Connector** (Trimble, official) — browse connectors in Claude,
    enable, done. "Massing by prompt." Free entitlement up to 30 saved models, then paid.
  - **Rhino** (McNeel, official), **Blender** (most polished, community + strong),
    **Autodesk Revit 2027** (built-in MCP server — but **read-only** in tech preview).
- **Community / power-user (more capable, more setup):**
  - **pyRevit MCP + Claude Code** — widely called the *best* current Revit setup because
    of one tool: `execute_revit_code`, which lets Claude write & run Python live in the model.

**What works today** (per the "arch-control" field report): Revit (walls/doors/floors/
params), Rhino/Grasshopper (parametric geometry), Blender (full 3D + render), SketchUp
(cloud, no setup), FreeCAD, and **IFC files directly** (vendor-neutral compliance/quantity
checks). **What doesn't:** Vectorworks (only pretty pictures), AutoCAD (2D only, Windows),
standalone render engines (D5/Lumion/Twinmotion — no agent control).

---

## 2. What people actually build (transcribed videos)

### "Claude AI can now build SketchUp Models" (YouTube, May 2026)
Set up = enable SketchUp connector in Claude + 3 permissions (build/get/save). Tested small
→ large:
- Text prompt → 20×12 ft house: ~2.5 min, correct dimensions, wall thickness, corners join
  well. **But** no ceiling/roof, downloads as `.skp` (not live-linked to desktop SketchUp).
- 2D floor-plan image → 3D: added closet, doors, windows, *and* furniture (bed with pillows) —
  furniture placement was rough. Single-surface roof.
- Reference image → furniture object: "quick & easy, real time-saver, but early-stage."
- **Verdict from creator:** impressive it works at all; "extremely limited what it can create"
  today, but the potential is clearly there.

### "I Connected Claude AI to Revit — The Results Scared Me" (YouTube, May 2026)
Stack = **pyRevit + Revit MCP + Claude Desktop**. Claude drafted a floor plan, then modeled
it in Revit: created walls, floors per room, placed doors, **named and numbered every room**.
Creator (a BIM modeler who used to say "AI can't replace us"): *"It's doing a better job than
a fresher who just started using Revit… a bit scary."* Caveats: it can't truly *plan* (left a
door to a bedroom that's outside, forgot a wall) — best at **rebuilding/extending from an
existing plan**, not sound spatial design.

### "Revit AI Tutorial: pyRevit MCP + Claude Code" — BIMpure (YouTube, June 2026)
The most *pro* workflow, and the most relevant to us:
- `execute_revit_code` lets Claude Code generate + run Python in the model. Demos:
  - "Translate all sheet names to French" → done instantly.
  - "Find all warnings and try to solve them" → cleared 20 of 86, flagged the ambiguous ones
    (wall overlaps) for a human. You see Claude's full reasoning.
- **Killer feature:** if you like a generated script, "**push this to the ribbon**" → it
  becomes a permanent reusable button/tool. (This is the *survives-neglect* pattern — build
  once, reuse forever, no daily discipline.)
- Claude Code keeps **memory + instructions**, and can pull project data from Gmail/Asana/
  Notion to QA a Revit file against it.

---

## 3. Beyond CAD-driving: the tool categories AEC firms adopt

- **Concept imagery:** Midjourney (~$10/mo, best pure image quality), DALL·E 3. ~44% of
  architects now use AI for concept images — mainstream, not novelty.
- **Render-from-model (respects geometry):** EvolveLAB **Veras**, Stable Diffusion plugins
  straight from Revit/Rhino/SketchUp; **Chaos AI Upscaler** for presentation-ready output.
- **Generative floor plans / feasibility (most construction-relevant):**
  **TestFit** & **Autodesk Forma** (site/massing/feasibility — input site+budget → instant
  layout options), **Finch3D** & **Maket** & **Architechtures** (generative layouts that
  learn from your choices), **Hypar** (automate firm-specific logic), **Snaptrude**
  (concept → construction docs, 2D/3D, client+contractor collaboration).
  - Reported impact: firms reclaim **8–12 hrs/week** and cut schematic timelines **25–35%**.

---

## 4. Reddit / practitioner sentiment (the honest caveats)

The mature take across forums: **treat Claude as a capable first-pass analyst, not an
oracle.** It's genuinely useful for specs, code questions, and generating scripts. Hard limits:
- **It works from what you give it, not the live model** (except where MCP reads the model).
- **Context limits are real** — big/complex sessions burn context fast.
- **Every output needs a qualified human review.** Best value = data-gathering, pattern-
  flagging, drafts, and smart questions; final calls stay human.
- Security: keep MCP servers on **localhost only**, test on **copies/throwaway files**, never
  run unattended on a finished project.

---

## 5. How this applies to OUR system (Molty / construction)

The important realization: **we already run this exact architecture.** Molty is Claude Code
+ MCP + memory + reusable scripts. The AEC world just proved the pattern on CAD. So the move
is not to learn a new paradigm — it's to point the one we have at the construction business.

Highest-leverage, realistic for a 1-man technical director (not a full-time designer):

1. **IFC/BIM interrogation & QA (vendor-neutral, no Revit license needed).**
   Point Claude at an IFC file → quantity takeoffs ("how many m² of X / how many doors of
   type Y"), warning/clash flagging, spec-vs-model checks. This is the "cleared 20 of 86
   warnings" demo applied to *our* incoming models from designers.

2. **Tender / bid & construction-doc automation.**
   Claude reads tender packs + drawings → BOQ draft, risk flags, missing-item checklist,
   and generates spec text **in Croatian** (matches our construction-docs-in-Croatian rule).
   No CAD needed — pure doc pipeline, which is our strength.

3. **The "push to ribbon" pattern for our own tools.**
   Every one-off script Claude writes that proves useful → save as a permanent Molty command.
   This is *exactly* the "systems must survive neglect" trait — build once, zero daily
   discipline, reuse forever.

4. **Generative feasibility for client-facing speed (optional/later).**
   If we ever pitch or pre-check a layout, TestFit/Forma-style massing → instant options.
   Low priority vs. #1–#3 but high-wow for clients.

**One recommendation:** Start with **#2 (tender/doc automation in Croatian)** — it needs no
CAD license, uses only what Molty already does well, hits a task that actually burns hours,
and produces a visible win the first day. Add **#1 (IFC interrogation)** the first time a
designer hands us a real BIM/IFC model.

---

## Sources
- Autodesk — Revit Public MCP Server (2026-06): https://www.autodesk.com/blogs/aec/2026/06/17/revit-public-mcp-server/
- Architosh — SketchUp adds Anthropic's Claude (2026-05): https://architosh.com/2026/05/sketchup-adds-anthropics-claude-ai-powered-3d-modeling/
- "Controlling Architecture Software with Claude" field report: https://arch-control.ifnotfor.com/
- Archi Automate (Claude ↔ Revit/Rhino/Archicad/SketchUp): https://goto.archi/blog/post/connect-claude-to-aec
- YouTube — Claude AI can now build SketchUp Models (May 2026): https://www.youtube.com/watch?v=zpcTC4RUJBg
- YouTube — I Connected Claude AI to Revit (May 2026): https://www.youtube.com/watch?v=vmVvpKSSxWE
- YouTube — pyRevit MCP + Claude Code, BIMpure (Jun 2026): https://www.youtube.com/watch?v=STy8v26dOfw
- Snaptrude — Top 18 AI Tools for Architects 2026: https://www.snaptrude.com/blog/top-18-ai-tools-for-architects-in-2026
- Chaos — Top 20 AI Tools for Architects: https://blog.chaos.com/ai-tools-for-architects
- BIMsmith — Revit 2027 built-in MCP in practice: https://blog.bimsmith.com/Revit-2027-What-the-Built-In-MCP-Server-Actually-Does-in-Practice
