# Reddit Analytics Dashboard

A comprehensive dashboard for tracking and analyzing Reddit accounts, posts, and performance metrics.

## Features

### Account Tracking
- Monitor multiple Reddit accounts
- Track karma (total, post, comment)
- Account health scoring (0-100)
- Shadowban risk detection
- Inactivity monitoring
- Historical karma tracking

### Post Analytics
- Post performance metrics
- Best posting time identification
- Subreddit success rate analysis
- Content type analysis
- Time-based filtering (7d, 30d, 90d, All)

### Data Visualization
- Karma growth charts
- Subreddit performance comparison
- Account health indicators
- Success rate metrics

## How to Use

### 1. Google Sheets Setup

The dashboard connects to a Google Sheet with the following structure:

#### Accounts Sheet
Required columns:
- Username
- Status (live, banned, suspended, etc.)
- Karma
- Post Karma
- Comment Karma
- Last Checked

Optional columns:
- Notes
- Last Post Date

#### History Sheet
Required columns:
- Date
- Account
- Subreddit
- Media URL
- Reddit URL
- Score
- Status

Optional columns:
- Title
- Comment Count
- Category

#### KarmaHistory Sheet (optional)
For tracking karma changes over time:
- Date
- Username
- Karma
- Notes

### 2. Automatic Karma Tracking

A script is provided to automatically track karma history:

```bash
# Run manually
node /home/petar/clawd/scripts/reddit-karma-tracker.js

# Set up as a daily cron job
0 12 * * * cd /home/petar/clawd && node scripts/reddit-karma-tracker.js
```

This script:
- Fetches current karma for all active accounts
- Records it in the KarmaHistory sheet
- Updates karma values in the Accounts sheet
- Avoids duplicate entries for the same day

### 3. Dashboard Views

#### Overview
Shows high-level metrics and charts:
- Account stats
- Karma growth
- Subreddit performance
- Recent posts

#### Account Health
Detailed account monitoring:
- Health scores
- Shadowban risk
- Inactivity tracking
- Status monitoring

#### Post Insights
Detailed post performance analytics:
- Best posting times
- Subreddit success rates
- High/low performers
- Time-based trends

## Development

This dashboard is built with:
- Next.js (App Router)
- Chart.js / react-chartjs-2
- Google Sheets API

To extend the dashboard:
1. Update the API in `/app/api/reddit-analytics/route.ts`
2. Create or modify components in `/app/reddit/`
3. Integrate new components in the main page

## Tips for Reddit Growth

Based on dashboard analytics:
- Post during optimal hours identified in the Post Insights
- Focus on subreddits with high success rates
- Maintain regular activity to prevent account dormancy
- Monitor health scores and address at-risk accounts
- Track karma growth to identify successful strategies

## Troubleshooting

If data isn't showing:
1. Check Google Sheet access (service account permissions)
2. Verify sheet structure matches expected format
3. Look for API errors in browser console
4. Ensure required columns exist in each sheet

For karma history tracking issues:
1. Verify KarmaHistory sheet exists
2. Check format of date columns (YYYY-MM-DD)
3. Ensure username spelling matches Accounts sheet