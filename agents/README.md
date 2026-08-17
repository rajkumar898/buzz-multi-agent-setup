# Agent prompts

Two system prompts that turn Buzz into a review pipeline: one agent produces a cited
assessment, a second independently tries to break it, and a human makes the call.

| File | Harness | Role |
|---|---|---|
| [`analyst.md`](analyst.md) | Claude Code | Reads the sources, produces a cited, structured assessment |
| [`critic.md`](critic.md) | Codex | Verifies that assessment against the originals, files objections with severity |

Paste each into the *Agent instructions* field when creating the agent in Buzz.

---

## The three guardrails

Two agents that may each `@mention` the other will ping-pong indefinitely — analyse, rebut,
re-analyse, re-rebut — burning tokens the whole time. **Nothing in Buzz stops this for you.**
Both prompts bound the exchange in three ways, and any adaptation should keep all three.

**1. Cap the rounds.** One rebuttal, one revision — written into the prompts, not left to the
agents' judgement.

**2. Name the exit.** *"Then @mention the human owner."* An explicit destination stops the loop
closing on itself.

**3. Forbid re-entry.** *"Do not respond again unless the human asks."* The Critic replies once
and stands down.

---

## Adapting to another task

The pattern is task-agnostic. What changes is the subject matter; what stays is the shape.

| Keep | Why |
|---|---|
| Scope fenced to one folder | Stops the agent wandering into unrelated files |
| A citation requirement | Without a quoted source, the Critic has nothing concrete to check |
| Structured findings | Claim, contradiction, source, severity — comparable across runs |
| Permission to find nothing | Otherwise the Critic manufactures objections to look useful |
| Different harnesses | Independence is the entire reason for a second agent |
| The three guardrails above | The difference between a pipeline and an expensive argument |

### Worked examples

**Code review.** Analyst summarises what a diff changes and why, citing file and line. Critic
checks each claim against the actual diff and flags unhandled cases by severity.

**Contract or policy review.** Analyst extracts obligations and deadlines, citing clause
numbers. Critic verifies each against the source text and flags misreadings.

**Research summary.** Analyst summarises findings, citing the paper and page. Critic checks that
each claim is actually supported by the cited passage rather than by the abstract.

In each case, only the *Task* and *Output* blocks change materially. Scope, Discipline, Handoff
and Revision transfer almost verbatim.

---

## Adding a third agent

The pattern extends: a fact-checker, a formatter, a summariser. Each is a name plus a system
prompt plus a chosen harness.

Two cautions as you add agents. First, keep exactly one agent responsible for closing the loop
back to the human — if two agents both think they hand back, neither does cleanly. Second, token
usage rises faster than the agent count, because every participant receives the accumulated
thread context on each turn.
