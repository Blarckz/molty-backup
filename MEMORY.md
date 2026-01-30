# MEMORY.md - Long-Term Memory

*Last updated: 2026-01-29*

## Petar (The Human)

### Profile
- ENFP: idea-driven, hates rigid routines, prone to overload
- Runs 1-man business: construction (technical director) + marketing (OF/greyhat)
- Location: Croatia (CET timezone)
- Communication style: direct, appreciates no-bullshit responses

### Work Patterns
- Night owl tendencies - often works late
- Gets nervous when behind on "real work" (construction)
- Prefers systems that serve him vs systems he has to maintain
- Low conscientiousness → needs flexible systems, not rigid routines

### Current Construction Projects (as of 2026-01-30)

1. **DUNJKOVEC** — Running solo
   - Concrete work ongoing
   - Waiting on roof decision (steel construction + panels)
   - ⚠️ DEADLINE: Need mounting in 3 weeks
   - Task: Review Konexin nominations → send to supervisor
   
2. **VRATIŠINEC** — Team: Tomica, Kristina, Petar
   - Just started formwork/building
   - Plan: concrete floor slab this week
   - Problem: Extra costs request dragging 2 months
   
3. **LJUBEŠČICA** (VRTIĆ) — ❗ MOST STRESSFUL
   - Project DONE but final settlement stuck 3 months
   - Supervisor keeps requesting corrections
   - Petar behind 2 days on corrections
   
4. **SVETI ĐURĐ** (nursing home)
   - Deadline passed
   - Installing elevator → then ceramics → then painting
   - Ceramicist hasn't specified tiles yet
   - Documentation: 6-7h e-construction diary entry (might delegate to Luca)
   
5. **NEW PROJECTS:**
   - School in Selnica (starting)
   - Roof at Rudarska school (starting next week)

### Other Operations
- **Reddit ops** - Managing multiple accounts
  - Karma tracking, upvote sync, removal monitoring
  - Sheet: 19Vq0rZqKYm36gBKR4yJUKIIqb0oE4AJd7wUzHc6gM5g
  - Hourly cron jobs for sync
  
### Dashboard
- Construction: http://91.99.223.156:3000/construction
- Sheet-based tracking with Google Sheets

### Tech Setup
- VPS: 91.99.223.156
- Auth: Claude CLI OAuth (Pro), OpenAI Codex OAuth (Plus), Google API key
- 2nd-brain dashboard: Next.js on port 3000
- Model preference: Claude primary, GPT fallback only

## Key Decisions

### 2026-01-29
- **Hybrid model rejected**: User worried about worse results. Keep Claude for everything, GPT only as rate-limit fallback.
- **Construction dashboard simplified**: Removed mjesečna situacija panel, fake demo data. Now shows real data only.
- **Reddit mobile links**: Script updated to resolve `/s/` share URLs to `/comments/` URLs.

## Things That Work

- Direct, no-cheerleader communication style
- Making decisions myself on non-critical choices (don't ask about separators, icons, etc.)
- Green/red visual indicators for profit/loss
- Sheet-based data (familiar, editable, exportable)

## Things To Avoid

- Asking permission for trivial decisions
- Verbose explanations when short answers work
- Suggesting 5 equal options (give ONE recommendation)
- Interrupting late night with non-urgent stuff

## Pending / Queue

- [ ] MS Project XML → terminski plan tracker (waiting for file)
- [ ] "Last 7 days" trend view on construction dashboard
- [ ] Weekly leverage review (Fridays 17:00 CET)
