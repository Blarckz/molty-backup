# Dashboard Redesign — ProjectFlow Style

## Goal
Redesign the 2nd-brain dashboard to match the ProjectFlow UI from the reference images.

## Reference UI Features
### Dashboard View (Image 1):
- Dark purple/space theme with subtle star background
- Left sidebar: Dashboard, My Tasks, Projects, Calendar, Team, Settings + project list with colored dots
- Summary cards: Total Tasks, Completed, In Progress, Overdue (with week-over-week %)
- Upcoming Deadlines list: priority badges (Urgent/High/Medium), project name, days left
- Task Distribution chart (donut): To Do, In Progress, In Review, Done
- Project Progress bars with % completion

### Board View (Image 2):
- Kanban board with columns: In Progress, In Review, Done
- Task cards with: tags, title, subtask progress bar, priority badge, due date, assignee avatar
- Filters: Status, Priority, Assignees
- Board/List toggle
- Top summary row (same counters)

## Data Source
- Tasks: `2nd-brain/content/tasks.json` (Kanban with Backlog, Doing, Waiting, Done columns)
- Map: Backlog → To Do, Doing → In Progress, Waiting → In Review, Done → Done

## Tech Stack
- Next.js 14 (app router)
- Tailwind CSS (already configured)
- No external chart libraries — use SVG/CSS for donut chart and progress bars

## Files to Create/Modify
- `app/dashboard/page.tsx` — main dashboard (redesign)
- `app/tasks/page.tsx` — board view (redesign or new)
- Possibly shared components in `app/components/`

## Success Criteria
- Matches ProjectFlow aesthetic (dark space theme, purple accents, card layout)
- Dashboard view with summary cards, deadlines, task distribution, project progress
- Board view with Kanban columns and task cards
- Data sourced from tasks.json
- Mobile responsive
- Builds without errors
