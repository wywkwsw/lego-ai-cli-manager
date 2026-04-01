---
name: session-wrap
description: Structured close-out for the current conversation. Use when the user asks to summarize the session, wrap up, close out work, prepare a handoff, 总结会话, 收尾, or 会话收尾, and needs a concise chat summary plus a saved JSON record of completed work, decisions, touched files, verification, risks, durable learnings, and next steps without overstating unfinished items.
---

# Session Wrap

## Overview

Close the current session with a compact, evidence-based summary and save the same outcome as a structured JSON artifact. Focus on what was actually completed in this conversation and separate durable learnings from transient discussion.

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
   - always persist a JSON summary under the current project's `docs/session-wrap/`
   - create `docs/` or `docs/session-wrap/` if missing
   - save the file as `YYYYMMDD-HHmmss-<title>.json`
   - derive `<title>` from the session theme, normalize to lowercase kebab-case, and fall back to `session-wrap` if unclear

## Guardrails

- Report only current-session outcomes.
- Never present planned work, drafts, or ideas as completed.
- Never claim verification that did not happen.
- If no files changed, state `No files changed in this session.`
- If no verification ran, state `No tests or validation were run.`
- If a section has nothing meaningful, write `None.` or omit it when the answer should stay very short.
- Match the user's language when writing the wrap-up.
- Keep the summary crisp; this is a wrap-up, not a replay transcript.
- The JSON file must reflect the final summary and must not contain speculative items marked as done.

## Output Format

Produce two outputs:
1. A concise chat wrap-up for the user.
2. A JSON file saved to `<project-root>/docs/session-wrap/`.

Use short headings and flat bullets or short paragraphs in chat. Use stable snake_case keys in JSON.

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

## JSON Save Contract

Save the artifact to:
`<project-root>/docs/session-wrap/YYYYMMDD-HHmmss-<title>.json`

JSON shape:

```json
{
  "title": "session title",
  "generated_at": "2026-04-01 16:45:30",
  "source": "current-session",
  "completed_work": [
    {
      "summary": "what was completed",
      "evidence": ["file changed", "command run", "decision finalized"]
    }
  ],
  "key_decisions": [
    {
      "decision": "final decision",
      "reason": "why it was chosen"
    }
  ],
  "files_modules": [
    {
      "path": "relative/or/absolute/path",
      "kind": "file",
      "change": "created"
    }
  ],
  "verification": [
    {
      "type": "test",
      "status": "passed",
      "details": "what was verified"
    }
  ],
  "risks_unfinished": [
    {
      "item": "remaining risk or unfinished work",
      "status": "open"
    }
  ],
  "reusable_learnings": [
    {
      "candidate_for": "AGENTS.md",
      "content": "durable guidance line"
    }
  ],
  "next_steps": [
    {
      "priority": "high",
      "action": "next concrete step"
    }
  ]
}
```

Rules for the JSON payload:
- Keep field names stable.
- Prefer empty arrays over missing keys.
- Use `status: "not_run"` in `verification` when no validation happened.
- Use an empty `reusable_learnings` array when nothing is worth carrying into `AGENTS.md`.
- Keep `title` short and derived from the real session outcome, not a generic label when a better title is obvious.
