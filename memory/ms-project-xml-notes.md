# MS Project XML Parsing Notes

*Researched: 2026-01-29 overnight*

## Key Elements for Terminski Plan

From MS Project XML (mspdi_pj12.xsd):

### Task Element Structure
```xml
<Tasks>
  <Task>
    <UID>integer</UID>           <!-- Unique ID -->
    <ID>integer</ID>             <!-- Display ID -->
    <Name>string</Name>          <!-- Task name -->
    <WBS>string</WBS>            <!-- Work breakdown structure code -->
    <OutlineLevel>integer</OutlineLevel>  <!-- Hierarchy depth -->
    <Start>dateTime</Start>      <!-- Planned start -->
    <Finish>dateTime</Finish>    <!-- Planned finish -->
    <Duration>duration</Duration>  <!-- PT8H0M0S format -->
    <PercentComplete>integer</PercentComplete>  <!-- 0-100 -->
    <Summary>boolean</Summary>   <!-- Is parent task -->
    <Milestone>boolean</Milestone>
    <Critical>boolean</Critical> <!-- On critical path -->
    <ActualStart>dateTime</ActualStart>
    <ActualFinish>dateTime</ActualFinish>
    <Cost>decimal</Cost>
    <ActualCost>decimal</ActualCost>
  </Task>
</Tasks>
```

### Parsing Strategy
1. Use fast-xml-parser (already in 2nd-brain deps probably)
2. Extract tasks into flat array
3. Build hierarchy using OutlineLevel
4. Key display fields: Name, Start, Finish, PercentComplete, Critical
5. Visual: Gantt-like timeline or simple table with progress bars

### What To Build (Tomorrow)
- `/construction/schedule` page
- API endpoint that accepts XML upload or reads from stored file
- Table view: Task | Start | End | Progress | Status (red if overdue)
- Maybe later: simple Gantt visualization

### Duration Format
MS Project uses ISO 8601 duration: `PT8H0M0S` = 8 hours
- Parse with regex or dayjs duration plugin
