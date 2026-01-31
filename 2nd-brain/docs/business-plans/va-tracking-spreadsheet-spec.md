# VA Tracking Spreadsheet Specification
**Date:** 2026-01-31
**Purpose:** Track 90-150 IG accounts, content, and metrics

---

## Google Sheet Structure

### Tab 1: Account Registry

| Column | Purpose | Example |
|--------|---------|---------|
| A: Account ID | Internal tracking | IG001 |
| B: Username | IG handle | @name_fitness1 |
| C: Phone # | Which phone | Phone 7 |
| D: Created Date | When made | 2026-01-31 |
| E: Content Group | Fitness/Lifestyle/Tease | Fitness |
| F: Post Time Group | Morning/Afternoon/Evening | Morning |
| G: Current Followers | Updated daily | 1,247 |
| H: Status | Active/Restricted/Banned | Active |
| I: Notes | Any issues | Shadowban lifted 2/1 |

### Tab 2: Daily Metrics

| Column | Purpose |
|--------|---------|
| A: Date | YYYY-MM-DD |
| B: Account ID | Link to Registry |
| C: Posts Today | Number posted |
| D: Followers | End of day count |
| E: Follower Change | +/- from yesterday |
| F: Engagement % | If trackable |
| G: Link Clicks | From Linktree |
| H: Notes | Any observations |

### Tab 3: Content Log

| Column | Purpose |
|--------|---------|
| A: Content ID | C001, C002... |
| B: Created Date | When generated |
| C: Video Type | Hook/Personality/Conversion |
| D: Description | Brief description |
| E: Base File | Original filename |
| F: Variations Made | How many sanitized versions |
| G: Times Posted | Total posts across accounts |
| H: Best Performer | Which account got most engagement |

### Tab 4: Weekly Summary

| Column | Purpose |
|--------|---------|
| A: Week | 2026-W05 |
| B: Total Followers | Sum across all accounts |
| C: Follower Growth | vs last week |
| D: Active Accounts | Not banned/restricted |
| E: Accounts Lost | Banned this week |
| F: New Accounts | Created this week |
| G: Posts Published | Total |
| H: OF Clicks | From Linktree |
| I: Notes | |

### Tab 5: Phone Assignment

| Column | Purpose |
|--------|---------|
| A: Phone # | 1-30 |
| B: SIM Carrier | Which provider |
| C: Accounts | List of account IDs |
| D: Account Count | 3-5 |
| E: Status | Active/Issues |
| F: Last Checked | Date |

---

## Daily VA Workflow

### Morning (Start of Shift):
1. Open tracking spreadsheet
2. Check Account Registry for any flagged accounts
3. Note any overnight restrictions/bans

### During Posting:
1. Post content to assigned accounts
2. Log each post in Content Log (which account, which content)
3. Update "Posts Today" in Daily Metrics

### End of Day:
1. Update follower counts for all accounts
2. Calculate daily change
3. Note any issues in Notes column
4. Flag accounts with unusual activity

---

## Formulas to Include

### Auto-calculate follower change:
```
=G2-VLOOKUP(B2,YesterdayData,7,FALSE)
```

### Total followers (Weekly Summary):
```
=SUMIF(AccountRegistry!H:H,"Active",AccountRegistry!G:G)
```

### Account health (conditional formatting):
- Green: Active, growing
- Yellow: Restricted, stagnant  
- Red: Banned, losing followers

---

## Alerts to Set Up

### Google Sheets Notifications:
- When Status column changes to "Banned"
- When follower count drops >20% in a day
- When account hasn't been updated in 2+ days

---

## Sample Data Entry

### Account Registry Example:
```
IG001 | @sofia_fits1 | Phone 1 | 2026-01-15 | Fitness | Morning | 2,341 | Active | Good engagement
IG002 | @sofia_fits2 | Phone 1 | 2026-01-15 | Fitness | Afternoon | 1,892 | Active | -
IG003 | @sofia_vibes | Phone 2 | 2026-01-16 | Lifestyle | Evening | 956 | Restricted | Under review
```

---

## Integration with Workflow

1. **Content created** → Log in Content Log
2. **Content sanitized** → Update Variations Made
3. **Content posted** → Log in Daily Metrics
4. **Daily check** → Update follower counts
5. **Weekly review** → Fill Weekly Summary
6. **Issues arise** → Update Status + Notes

---

## Access & Sharing

- **Edit access:** Petar, VA
- **View access:** Molty (for analysis)
- **Location:** Google Drive, shared folder
- **Backup:** Weekly export to CSV

---

*Track everything. What gets measured gets managed.*
