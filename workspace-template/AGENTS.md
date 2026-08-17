# Agent workspace

Working context for the agents in this Buzz community. Copy this folder into your `.buzz`
directory and keep this file up to date — it is the first thing agents consult.

## Directory layout

| Path | Contents | Agent access |
|---|---|---|
| `review-project/reference/` | Background facts, prior decisions, policies | Read only |
| `review-project/cases/` | The document currently under review | Read only |
| `review-project/output/` | Findings written by agents | Read and write |

## Core guidelines

- Every factual claim must cite a source file and the exact clause or line it rests on.
- Never treat another agent's summary of a document as evidence about that document. Open the
  file and read it.
- Files in `reference/` and `cases/` are immutable. Write only to `output/`.
- Final judgement on any assessment belongs to a human, not to an agent.

## Conversation rules

- The Analyst produces an assessment, then hands off to the Critic once.
- The Critic replies once, then stands down.
- The Analyst revises once, then hands back to the human owner.
- No agent starts a further round unless a human asks for one.

## Active agents

| Name | Harness | Role |
|---|---|---|
| Analyst | Claude Code | Produces the cited, structured assessment |
| Critic | Codex | Independently verifies it and files objections |

Update this table whenever you add, rename or retire an agent.
