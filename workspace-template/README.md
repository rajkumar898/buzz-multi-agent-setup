# Workspace template

Copy this folder into the `.buzz` directory on the machine where Buzz is installed
(`C:\Users\<you>\.buzz` on Windows).

```
.buzz/
  AGENTS.md
  review-project/
    reference/     background facts the agents check claims against
    cases/         the document under review
    output/        where agents write their findings
```

The `README.md` files inside each subfolder exist only so the empty directories survive in git.
Delete them once you add real content.

Keep `AGENTS.md` current — it is the first thing an agent reads, and a stale agent table is a
common source of confusing behaviour.
