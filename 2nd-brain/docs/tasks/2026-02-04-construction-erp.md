# Construction ERP - Dunjkovec Parsing

**Created:** 2026-02-04
**Status:** In Progress

## Accomplished

### 1. Terminski Plan (MS Project)
- ✅ Installed Java JDK 21 (portable)
- ✅ Parsed dunjkovec.mpp using mpxj
- ✅ Extracted 63 tasks with dates
- ✅ Saved to `data/dunjkovec-tasks.json`

### 2. Troškovnik (Excel Situacije)
- ✅ Parsed 4 situacija files
- ✅ Identified Situacija 3 (12.12.2025) and Situacija 4 (31.12.2025)
- ✅ Extracted 411 line items across 4 categories:
  - GRAĐEVINSKI I OBRTNIČKI: 148 stavki, €983k
  - VODOVOD I ODVODNJA: 75 stavki, €44k
  - ELEKTROTEHNIČKI: 73 stavki, €139k
  - STROJARSKI: 115 stavki (no prices)
- ✅ Saved to `data/dunjkovec-troskovnik.json`

### 3. Data Files Created
- `data/dunjkovec.mpp` - Original MS Project file
- `data/dunjkovec-tasks.json` - Parsed schedule
- `data/dunjkovec-troskovnik.json` - Parsed cost items
- `data/dunjkovec-situacije-summary.json` - Progress summary

## Next Steps

### Immediate
1. [ ] Map terminski tasks to troškovnik items (by name matching or manual)
2. [ ] Build calendar view with daily obligations
3. [ ] Create dashboard page in 2nd-brain

### Data Needed from Petar
- [ ] Confirm mapping between schedule and cost items
- [ ] Latest situacija files for other projects (Vratisinec, Rudarska)
- [ ] Contact list per project (who to call for what)

## Questions for Verification
1. Are all 411 items correct or are there duplicates?
2. STROJARSKI shows €0 - is this correct or missing data?
3. Should I create automatic task reminders based on terminski dates?
