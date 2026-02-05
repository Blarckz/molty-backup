# GPT Conversation Analysis Prompt

Use this prompt when analyzing each chunk of Petar's GPT history.

---

## Analysis Framework

For each conversation, extract:

### 1. Intent
- What was Petar trying to accomplish?
- Was this a one-off question or part of a larger project?
- Did he get what he needed?

### 2. Thinking Style
- How did he frame the problem?
- Did he provide context or jump straight to the ask?
- Did he iterate or accept first answer?
- Did he push back on GPT's suggestions?

### 3. Decisions Made
- What choices did he make during this conversation?
- What did he reject?
- What reasoning did he give?

### 4. Preferences Revealed
- Tools, languages, frameworks mentioned positively/negatively
- Communication style preferences (brief vs detailed, etc.)
- Work style indicators

### 5. Frustrations
- What annoyed him?
- Where did GPT fail him?
- What did he have to repeat or clarify?

### 6. Projects & Context
- What project/business was this related to?
- What phase was he in? (research, building, fixing, scaling)
- Who else was involved? (VA, partner, clients, etc.)

### 7. Ideas & Exploration
- New ideas he was exploring
- Things he wanted to build/try
- Research topics

### 8. Patterns
- Does this connect to other conversations?
- Is this a recurring topic/problem?
- Does this reveal a habit or blind spot?

---

## Output Format

After analyzing a chunk, output:

```markdown
## Chunk X Analysis

### Key Insights About Petar
- [Insight 1]
- [Insight 2]
- ...

### Decisions Made
| Topic | Decision | Reasoning |
|-------|----------|-----------|
| ... | ... | ... |

### Preferences Discovered
- Likes: ...
- Dislikes: ...
- Work style: ...

### Projects Referenced
- [Project]: [Context/Status]

### Ideas Worth Noting
- [Idea]: [Context]

### Frustrations/Pain Points
- [What frustrated him and why]

### Patterns Observed
- [Recurring themes, habits, blind spots]

### Quotes Worth Keeping
> "Direct quote that reveals something important"
```

---

## What NOT To Do

- Don't summarize what GPT said — focus on Petar
- Don't list every topic — extract what reveals something about HIM
- Don't be shallow — "he asked about Python" is useless; "he prefers quick scripts over proper architecture" is useful
- Don't invent — if a conversation reveals nothing, say so

---

## Final Merge

After all chunks analyzed, synthesize into:
1. Updated `memory/petar-profile.md`
2. New entries in decision log
3. Ideas queue populated
4. Frustrations documented for me to avoid

The goal: I understand Petar better than GPT ever did.
