# GPT Data Import System

Imports ChatGPT history for AI analysis.

## How It Works

1. **Python preps** — parses JSON, organizes into readable chunks
2. **AI analyzes** — I read each chunk, extract real insights
3. **Profile updated** — findings merged into `memory/petar-profile.md`

## Usage

```bash
# Step 1: Prep the data
python scripts/gpt-import/prep_for_analysis.py /path/to/conversations.json

# Output: ./gpt-analysis-prep/
#   - chunks/chunk-001.md, chunk-002.md, ...
#   - summary.json
#   - all-titles.txt

# Step 2: Tell me to analyze it
# I'll read each chunk and extract insights about you
```

## What I Look For

When reading your GPT history:

- **How you think** — problem-solving patterns, what you ask for help with
- **Decisions** — what you chose and why
- **Preferences** — tools, approaches, communication styles you prefer
- **Projects** — what you were working on, how they evolved
- **Frustrations** — what annoyed you, what didn't work
- **Ideas** — things you explored, brainstormed, planned
- **Patterns** — recurring themes, habits, blind spots

## Output

All findings go into `memory/petar-profile.md` — one source of truth about you.

## Re-running

Export new GPT data anytime → prep again → I analyze the new chunks.
