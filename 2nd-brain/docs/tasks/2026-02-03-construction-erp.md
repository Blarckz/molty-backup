# Construction ERP System

**Created:** 2026-02-03 21:25 UTC
**Status:** In Progress
**Priority:** P0 - Night work

## Goal
Build a construction project management / ERP system tailored to Petar's needs as a technical director managing multiple projects.

## Success Criteria
- [ ] Data model designed for Croatian construction workflow
- [ ] Dashboard tab for construction overview
- [ ] Track: projects, cost items (stavke), planned vs actual prices
- [ ] Weekly progress tracking
- [ ] Teams/crews (ekipe) management
- [ ] Document organization per project

## Research Notes

### Croatian Construction Terminology
- **Troškovnik** - Bill of quantities / Cost estimate
- **Stavka** - Line item / Cost item
- **Situacija** - Progress billing / Interim payment certificate
- **Izvođač** - Contractor
- **Nadzor** - Supervision
- **Glavni projekt** - Main project documentation
- **Izvedbeni projekt** - Detailed/execution project
- **Tehnički direktor** - Technical director (Petar's role)

### Key Entities to Track
1. **Projects** (Projekti)
   - Name, location, client
   - Start date, planned end date
   - Status (planning, active, paused, complete)
   - Total budget, spent, remaining

2. **Cost Items** (Stavke)
   - Description
   - Unit (m², m³, kom, kg, etc.)
   - Quantity planned
   - Quantity completed
   - Unit price planned
   - Unit price actual
   - Total planned vs actual

3. **Contractors** (Izvođači)
   - Company name, contact
   - Trade/specialty
   - Active on which projects
   - Payment status

4. **Progress Reports** (Tjedni izvještaji)
   - Week number
   - Work done
   - Issues/blockers
   - Next week plan
   - Photos (optional)

5. **Documents** (Dokumenti)
   - Type (troškovnik, situacija, ugovor, etc.)
   - Project
   - Date
   - File path

6. **Teams/Crews** (Ekipe)
   - Name
   - Workers count
   - Assigned to project
   - Current task

### Existing Data Sources
- Petar will provide: troškovnici, project folders (tomorrow)
- Current tracking: memory/construction-ops.md
- 5 active projects: Dunjkovec, Vratišinec, Ljubeščica, Rudarska, Sveti Đurđ

## Implementation Plan

### Phase 1: Data Model (Tonight)
1. Design JSON schema for all entities
2. Create API routes in 2nd-brain
3. Create construction dashboard tab

### Phase 2: Import (Tomorrow with Petar)
1. Parse troškovnici (likely Excel/PDF)
2. Import existing project data
3. Set up folder structure

### Phase 3: Features (This week)
1. Weekly progress entry
2. Price variance alerts
3. Document upload/link
4. Mobile-friendly view

## Attempts Log
- 21:25 UTC - Started research, created task doc
- 21:35 UTC - Created JSON schema (construction-schema.json)
- 21:36 UTC - Created initial data file with 5 projects
- 21:38 UTC - Created API route (/api/construction)
- 21:40 UTC - Created ERP dashboard page (/construction/erp)
- 21:42 UTC - Added Reddit to navigation, cleaned up nav tabs

## Completed
- [x] Created JSON schema (construction-schema.json)
- [x] Created initial data file with 5 projects
- [x] Created API route (/api/construction)
- [x] Created ERP dashboard page (/construction/erp)
- [x] Created project detail page with cost items table
- [x] Created weekly report entry form
- [x] Created troškovnik Excel parser script
- [x] Added Reddit to navigation

## Next Steps
- [ ] Wait for Petar's troškovniki tomorrow to test import
- [ ] Add situation/invoice tracking
- [ ] Add contractor management
- [ ] Connect existing /construction daily tracking with ERP
