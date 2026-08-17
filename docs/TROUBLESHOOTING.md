# Troubleshooting

Every entry below was encountered during a real Windows installation of this exact setup.

- [Installation and command line](#installation-and-command-line)
- [Buzz, harnesses and agents](#buzz-harnesses-and-agents)
- [Fast diagnosis](#fast-diagnosis)

---

## Installation and command line

### Buzz reports "Installation failed" with no further detail

The in-app installer hit a machine-level block it cannot report. Install the CLIs manually via
npm instead — that surfaces the real error:

```powershell
npm install -g @anthropic-ai/claude-code
npm install -g @openai/codex
```

In practice the underlying cause is almost always the PowerShell execution policy (below).

---

### `npm.ps1 cannot be loaded because running scripts is disabled on this system`

PowerShell's execution policy is blocking script files. Because npm ships as a `.ps1` script,
this disables npm entirely — and with it every CLI install.

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Confirm **at the prompt**. Typing `Y` on the following line runs it as a command and confirms
nothing.

---

### `profile.ps1 cannot be loaded` appears every time PowerShell opens

The same execution policy applied to your user profile script. The same fix silences it. Until
then it is noise rather than a fault — your commands still run.

---

### `bash: The term 'bash' is not recognized`

A macOS or Linux install command was run on Windows. Use the PowerShell equivalent:

```powershell
# wrong on Windows
curl -fsSL https://claude.ai/install.sh | bash

# correct
npm install -g @anthropic-ai/claude-code
```

Installing Git for Windows also provides Git Bash, which Buzz itself requires.

---

### `Failed to download binary: the process cannot access the file … because it is being used by another process`

Buzz's installer and your manual install are writing the same file at the same time, and Windows
locks it. Pick one:

- Let Buzz's own INSTALL spinner finish, **or**
- Quit Buzz entirely, then run the npm install.

---

### `winget is not recognized`

The Windows package manager is absent on your build. Not required — download Node.js from
[nodejs.org](https://nodejs.org) and Git from [git-scm.com](https://git-scm.com) directly.

---

### npm warns about `allow-scripts` and `claude` is still unrecognised afterwards

npm blocked the postinstall step that installs the binary, so the package is present but the
command is not.

```powershell
npm approve-scripts --allow-scripts-pending
npm install -g @anthropic-ai/claude-code
```

Approve the `@anthropic-ai/claude-code` entry, then reinstall so the postinstall runs.

---

## Buzz, harnesses and agents

### Claude Code starts but its header names a non-Claude model

Symptom: the header shows something like `openai/gpt-oss-120b:free · API Usage Billing`, with a
warning that connectors are disabled because an auth source takes precedence.

An environment variable is redirecting Claude Code to an external gateway, bypassing your Claude
plan. Your Buzz agent would silently run that other model.

```powershell
$env:ANTHROPIC_API_KEY
$env:ANTHROPIC_BASE_URL
$env:ANTHROPIC_AUTH_TOKEN

[Environment]::SetEnvironmentVariable("ANTHROPIC_API_KEY",$null,"User")
[Environment]::SetEnvironmentVariable("ANTHROPIC_BASE_URL",$null,"User")
[Environment]::SetEnvironmentVariable("ANTHROPIC_AUTH_TOKEN",$null,"User")
```

Reopen PowerShell and run `claude` again. If the variables reappear, check for an `env` block
inside `C:\Users\<you>\.claude\settings.json`.

---

### The harness dropdown still shows "not installed" or "adapter missing"

Detection runs at **startup only**.

1. Quit Buzz fully — including the system-tray icon, not just the window.
2. Relaunch.
3. If it persists, confirm `claude --version` and `codex --version` both respond in a new shell.

*"Adapter missing"* means the same thing as *"not installed"*: Buzz can see no working CLI to
attach to.

---

### Claude Code and Codex do not appear in the Channel Members dialog

That dialog lists **members**, not harnesses. Harnesses are chosen per agent:

*Agents → + Create Agent → AI configuration → Customize for this agent → Agent harness*

---

### The agents keep replying to each other and will not stop

Neither system prompt bounds the exchange. Add all three constraints:

1. Cap the rounds — one rebuttal, one revision.
2. Name the exit — *"then @mention the human owner."*
3. Forbid re-entry — *"do not respond again unless the human asks."*

The prompts in [`agents/`](../agents/) already contain all three. If you rewrote them, put these
back.

---

### An agent ignores an instruction you clearly gave it

Open the CLI's own history (for example the Codex app) and read the assembled prompt. Either the
instruction never arrived, or accumulated agent memory is contradicting it. The prompt is
assembled in this order:

1. Buzz usage instructions (bundled `buzz-cli` skill)
2. Your agent instructions
3. Core memory
4. Channel context and mention IDs

---

### An agent cannot find a skill that works elsewhere

Global Claude Code / Codex skills and MCP servers load automatically inside Buzz.
**Project-scoped** skills do not. Either name the skill explicitly in your message, or reference
it in the agent's instructions.

---

### The agents stop responding when you close your laptop

Expected behaviour, not a fault. A hosted community keeps the **rooms** online, but the **models**
run on your PC. Continuous availability requires self-hosting the relay *and* the models on a
server. See [ARCHITECTURE.md](ARCHITECTURE.md).

---

### Agents produce files but you cannot see them in Buzz

Attaching generated files to a Buzz message is not fully implemented at the time of writing.
Check the `output/` folder on disk directly.

---

### The in-app updater fails

Known issue. Delete the app and reinstall the latest build from [buzz.xyz](https://buzz.xyz).

---

## Fast diagnosis

Run this first when something is wrong. It checks every prerequisite in one pass:

```powershell
.\scripts\verify.ps1
```

Or by hand:

```powershell
node --version
npm --version
git --version
claude --version
codex --version
Get-ExecutionPolicy -Scope CurrentUser        # should be RemoteSigned
$env:ANTHROPIC_BASE_URL                       # should be empty
```

| Result | Means |
|---|---|
| `node` / `npm` missing | Phase A.3 not done |
| `git` missing | Phase A.4 not done — Buzz needs Git Bash |
| Execution policy is `Restricted` | Phase A.2 not done — npm cannot run |
| `claude` / `codex` missing | Phase B failed, most likely at the allow-scripts step |
| `ANTHROPIC_BASE_URL` set | Claude Code is pointed at a third-party gateway |
