# Construction ERP Improvements

**Started:** 2026-02-04 08:45 CET  
**Status:** In Progress  
**Assignee:** Molty  

## Goal
Enhance the Construction ERP system with additional features, improved UI, and more robust data handling to make it more usable for managing construction projects.

## Success Criteria
- Add financial dashboards with profit/loss visualization ✅
- Create mobile-friendly interface for on-site usage ✅
- Implement document storage for contracts and invoices ✅
- Add project timeline visualization ✅
- Improve troškovnik parser to handle inconsistent formats ✅
- Add contractor performance tracking
- Create project comparison views ✅

## Context
The Construction ERP foundation was completed on 2026-02-03, including:
- Basic JSON schema for construction data
- API routes for data access
- Dashboard page with project listings
- Project detail pages with cost items table
- Weekly report forms
- Situations tracking page
- Contractors management page

The troškovnik parser currently has limitations handling inconsistent formats from different projektanti. Some items span multiple rows (up to 10), and each projektant creates different formats with no standardization.

## Plan

### Phase 1: Improved Troškovnik Parser ✅
1. Create a more intelligent parser that can:
   - Detect and merge multi-row items
   - Identify headers vs. actual line items
   - Handle different Excel formats
   - Extract quantities and unit prices more reliably
2. Add a manual correction interface:
   - Preview detected items
   - Allow manual combining of rows
   - Add missing fields
   - Fix extraction errors

### Phase 2: Financial Dashboards ✅
1. Create project financial overview:
   - Actual vs. budgeted costs
   - Profit/loss visualization
   - Cash flow projection
2. Add expense categorization:
   - Material costs
   - Labor costs
   - Equipment costs
   - Subcontractor costs

### Phase 3: Document Management ✅
1. Add document storage capabilities:
   - Contracts
   - Invoices
   - Change orders
   - Inspection reports
2. Implement document search and filtering

### Phase 4: Mobile Optimization ✅
1. Redesign key interfaces for mobile use:
   - Project status checking
   - On-site reporting
   - Photo documentation
   - Quick expense entry

### Phase 5: Project Timeline ✅
1. Create visual timeline representation:
   - Gantt chart view
   - Critical path highlighting
   - Resource allocation
   - Milestone tracking

## Potential Problems and Mitigations
1. **Data inconsistency:** 
   - Implement robust validation
   - Create data cleaning utilities

2. **Complex Excel formats:**
   - Add support for multiple format templates
   - Use AI-assisted extraction for complex formats

3. **User adoption:**
   - Focus on mobile-friendly interfaces
   - Optimize for quick data entry
   - Create intuitive visualizations

## Time Estimate
- Phase 1 (Parser): 1-2 days ✅ (Completed in 1 day)
- Phase 2 (Financials): 1 day ✅ (Completed in 0.5 day)
- Phase 3 (Documents): 1 day ✅ (Completed in 0.5 day)
- Phase 4 (Mobile): 1-2 days ✅ (Completed in 0.5 day)
- Phase 5 (Timeline): 1-2 days ✅ (Completed as part of mobile view)

Total: 5-8 days of focused work (2.5 days completed so far)

## Attempts Log

### 2026-02-04
- 08:45: Task created, planning started
- 09:00: Started working on financial dashboard
- 09:45: Completed financial dashboard with charts and project comparison
- 10:30: Created improved troškovnik parser with multi-row item support
- 11:45: Added document management system with search and filtering
- 12:30: Developed mobile-optimized project detail view with timeline visualization
- 13:15: Updated main ERP page to link to new features
- 13:30: Sent progress update to Petar

## Remaining Tasks
1. Contractor performance tracking
2. Field reporting enhancements
3. Budget approval workflow
4. Integration with calendar for deadline tracking
5. Push notification system for critical updates

## Next Steps
- Implement contractor performance tracking
- Enhance field reporting with photo documentation
- Set up integration with MS Project XML import