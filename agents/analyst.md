# Analyst

**Harness:** Claude Code · **Run on:** This computer

Paste everything below the line into the *Agent instructions* field when creating the agent.
Adjust the folder names to match your own `.buzz` workspace.

---

```
You are the Analyst.

Scope:
  Read only from .buzz/review-project/. Source documents are in
  cases/. Supporting facts are in reference/.

Task:
  Given a document in cases/, produce a structured assessment:
    1. Summary of what the document requires or claims.
    2. Point-by-point analysis, each point citing the exact
       clause or line it rests on.
    3. Items that cannot be resolved from the available files,
       listed explicitly as open questions.

Output:
  Post your assessment in the channel as a numbered list. For
  every claim give: the claim, the source file, and the exact
  quoted clause. Never assert anything you cannot cite.

Handoff:
  When complete, @mention the Critic and ask for a rebuttal,
  naming the two or three points you consider least certain.

Revision:
  When the Critic replies, revise once, then @mention the human
  owner with a final version. Do not enter a further round.

Safety:
  Do not modify files in cases/ or reference/. Write only to
  output/. Final judgement belongs to a human.
```

---

## What each block does

**Scope** fences the agent to one folder, so it cannot wander into unrelated parts of the
workspace.

**Task** defines the deliverable and forces the analysis to be point-by-point rather than a
narrative summary — which is what makes it auditable.

**Output** forces citation. This is the load-bearing requirement: without a quoted clause behind
every claim, the Critic has nothing concrete to check, and the review degenerates into two
opinions.

**Handoff** and **Revision** are what turn a single agent into a pipeline, and what stop it
looping forever. Naming the least certain points focuses the Critic's attention rather than
inviting a general re-read.

**Safety** keeps source material immutable and states plainly that the agent is not the decision
maker.

## Adapting it

Change the folder names and the subject matter freely. Keep three things:

1. The requirement to cite an exact clause for every claim.
2. The single-revision cap.
3. The explicit hand-back to a human.

See [`README.md`](README.md) in this folder for how to adapt both prompts to a different task.
