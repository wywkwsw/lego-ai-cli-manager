---
name: session-wrap
description: Structured close-out for the current conversation. Use when the user asks to summarize the session, wrap up, close out work, prepare a handoff, 总结会话, 收尾, or 会话收尾, and needs completed work, decisions, touched files, verification, risks, durable learnings, and next steps without overstating unfinished items.
---

# Session Wrap

## Overview

Close the current session with a compact, evidence-based summary. Focus on what was actually completed in this conversation and separate durable learnings from transient discussion.

## Workflow

1. Reconstruct the session from evidence:
   - user requests and approvals
   - files created or modified
   - commands run and their results
   - tests, builds, or manual checks actually performed
2. Classify each item:
   - completed: finished and evidenced by artifacts, commands, or an explicit accepted decision
   - not completed: proposed, partial, blocked, deferred, or unverified
3. Compress the result:
   - keep only high-signal outcomes
   - merge repeated iterations into one final decision
   - avoid chronological narration unless chronology matters
4. Extract durable learnings:
   - include only reusable process or project rules
   - phrase them as `AGENTS.md`-ready candidate lines
   - do not modify `AGENTS.md` unless the user asks
5. Decide on persistence:
   - default to chat output only
   - if a written artifact would help, suggest a path that fits the repo's conventions
   - create or update a file only when the user explicitly asks

## Guardrails

- Report only current-session outcomes.
- Never present planned work, drafts, or ideas as completed.
- Never claim verification that did not happen.
- If no files changed, state `No files changed in this session.`
- If no verification ran, state `No tests or validation were run.`
- If a section has nothing meaningful, write `None.` or omit it when the answer should stay very short.
- Match the user's language when writing the wrap-up.
- Keep the summary crisp; this is a wrap-up, not a replay transcript.

## Output Format

Use short headings and flat bullets or short paragraphs.

### Completed Work

What was actually delivered.

### Key Decisions

Final choices made in this session and why they matter.

### Files / Modules

List touched files or explicitly say none.

### Verification

Tests, builds, manual checks, or lack of validation.

### Risks / Unfinished

Open issues, follow-up work, deferred items, or remaining uncertainty.

### Reusable Learnings

Only durable takeaways.
Use lines shaped like `AGENTS.md candidate: ...` when a rule is worth preserving.
If nothing qualifies, say `No durable AGENTS.md candidate from this session.`

### Next Steps

Recommend the next 1-3 concrete actions.

If a durable written artifact would help, append one final line:
`Optional save suggestion: <path>`
