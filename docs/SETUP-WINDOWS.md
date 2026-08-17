# Setup guide — Windows

From a clean machine to two AI agents collaborating in one channel. Roughly 30–45 minutes.

Each phase ends with a check you can run. **Do not move on until it passes** — nearly every
failure reported by new users comes from skipping a verification step.

- [Phase A — Prepare Windows](#phase-a--prepare-windows)
- [Phase B — Install the agent CLIs](#phase-b--install-the-agent-clis)
- [Phase C — Set up Buzz](#phase-c--set-up-buzz)
- [Phase D — Create the two agents](#phase-d--create-the-two-agents)
- [Phase E — Run the workflow](#phase-e--run-the-workflow)

If anything fails, check [TROUBLESHOOTING.md](TROUBLESHOOTING.md) before searching elsewhere —
every error listed there was hit during a real install of exactly this setup.

---

## Phase A — Prepare Windows

Three machine-level prerequisites. Skipping them is what makes Buzz's own installer fail with
nothing more useful than *"Installation failed."*

You can run [`scripts/setup-windows.ps1`](../scripts/setup-windows.ps1) to do all of Phase A
and Phase B automatically. Read it first — it is short and commented.

### A.1 — Open the correct PowerShell

Search the Start menu for **PowerShell** and open the entry named exactly *Windows PowerShell*.

Avoid *Windows PowerShell (x86)* — that is the 32-bit shell, and installers running inside it
may fetch the wrong architecture or fail outright. The title bar tells you which one you have.

### A.2 — Allow local scripts to run

Windows blocks PowerShell script files by default. Because `npm` itself ships as a `.ps1`
script, this policy stops npm running at all — and with it every CLI install.

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Answer the Yes/No confirmation **at the prompt itself**. Typing `Y` on the next line runs it as
a command, and PowerShell will report that `Y` is not a recognised cmdlet — harmless, but
nothing was confirmed.

> This single policy is the root cause of the most confusing failure in the whole setup. When
> it is active, Buzz's in-app installer fails, npm fails, and neither reports why.

### A.3 — Install Node.js

Both CLIs are distributed through npm.

```powershell
node --version
npm --version
```

If either is unrecognised, download the LTS installer from [nodejs.org](https://nodejs.org)
and accept the defaults. Node 20 or newer is recommended. Where `winget` is available,
`winget install OpenJS.NodeJS.LTS` does the same thing. Close and reopen PowerShell afterwards
so the updated PATH takes effect.

### A.4 — Install Git for Windows

Buzz requires Git Bash on Windows; macOS and Linux ship bash already. Install from
[git-scm.com](https://git-scm.com) with the default options.

```powershell
git --version
```

### ✅ Phase A checkpoint

All three must print a version number in a **freshly opened** 64-bit PowerShell window:

```powershell
node --version    # v20.x or newer
npm --version     # 10.x or newer
git --version     # 2.x
```

Every later failure in this guide traces back to one of these three being absent.

---

## Phase B — Install the agent CLIs

Install them yourself rather than through Buzz's in-app button. Doing it manually shows you the
real error messages, which the Buzz interface hides behind a generic notice.

### B.1 — Install both packages

```powershell
npm install -g @anthropic-ai/claude-code
npm install -g @openai/codex
```

### B.2 — Approve blocked install scripts

Recent npm versions block package postinstall scripts by default. Claude Code relies on one to
place its binary, and npm reports this only as an `allow-scripts` warning — so the install looks
successful while leaving nothing usable behind.

If you see a warning naming `@anthropic-ai/claude-code`:

```powershell
npm approve-scripts --allow-scripts-pending
npm install -g @anthropic-ai/claude-code
```

Approve the Claude Code entry when prompted, then reinstall so the postinstall step actually runs.

> `added 2 packages in 4s` on its own is **not** success. Look underneath it for the
> `npm warn allow-scripts` block. Codex has no such postinstall step, which is why it often
> works while Claude Code does not.

### B.3 — Verify

Close PowerShell and open a fresh window first — PATH changes do not reach an already-open shell.

```powershell
claude --version    # e.g. 2.1.229 (Claude Code)
codex --version     # e.g. codex-cli 0.147.0
```

A `CommandNotFoundException` here means the install did not complete. Go back to B.2.

### B.4 — Sign in to each CLI

Buzz needs them **authenticated**, not merely installed.

```powershell
claude      # complete the browser sign-in, then type /exit
codex       # sign in with your ChatGPT account, then exit
```

### ⚠️ Check which model Claude Code is actually running

When Claude Code starts, its header names the active model. If it shows a third-party model
such as `openai/gpt-oss-120b:free`, alongside a warning that connectors are disabled because an
auth source takes precedence, an environment variable is redirecting Claude Code to an external
gateway — and your Claude plan is being bypassed. Your Buzz agent would silently run that other
model instead.

```powershell
$env:ANTHROPIC_API_KEY
$env:ANTHROPIC_BASE_URL
$env:ANTHROPIC_AUTH_TOKEN

# Clear them permanently, then reopen PowerShell
[Environment]::SetEnvironmentVariable("ANTHROPIC_API_KEY",$null,"User")
[Environment]::SetEnvironmentVariable("ANTHROPIC_BASE_URL",$null,"User")
[Environment]::SetEnvironmentVariable("ANTHROPIC_AUTH_TOKEN",$null,"User")
```

If the variables reappear, check for an `env` block inside `C:\Users\<you>\.claude\settings.json`.

### ✅ Phase B checkpoint

Both CLIs report a version, both are signed in, and Claude Code's header names a Claude model.

---

## Phase C — Set up Buzz

### C.1 — Download the desktop app

Go to [buzz.xyz](https://buzz.xyz) and use **Get the App** in the top right. Builds exist for
Windows and macOS. Releases are also published at
[github.com/block/buzz](https://github.com/block/buzz). Run the installer.

### C.2 — Generate and save your identity key

On first launch Buzz does not open a chat window. It generates an **identity key** — a Nostr
keypair — and shows the private half **once**.

**Copy it into a password manager before continuing.** There is no recovery process; losing the
private key means losing access to any community you own. The public half, beginning `npub`, is
what you share so others can invite you.

### C.3 — Let Buzz detect your harnesses

![Harness setup screen](images/ui_harness.png)

Having completed Phase B, Claude Code and Codex should both be detected. If they still show as
not installed:

- Quit Buzz **completely** — including its system-tray icon, not just the window — and relaunch.
  Detection runs only at startup.
- Confirm `claude --version` and `codex --version` both respond in a new shell.

A harness listed as *"adapter missing"* means the same thing as *"not installed"*: Buzz can see
no working CLI to attach to.

**"Skip for now" is safe.** Onboarding continues and harnesses can be added later under
*Settings › Agents*. The trade-off is that until the CLIs are detected, any agent you create is
limited to the built-in Buzz harness, which needs its own API key.

### C.4 — Choose a default harness

Pick whichever CLI you use most; it becomes the default for new agents and can be overridden per
agent later. Choosing **Buzz** instead lets you supply an Anthropic, OpenAI or OpenRouter key
directly.

### C.5 — Create your community

Choose **Create**. A browser window opens; sign up for or log into a builder account, then pair
your Buzz identity with the verification code. Once *Buzz Identity Connected* appears, use
**Create Community** and enter the address you want.

> ### ⚠️ You get five communities, permanently
>
> The hosted tier caps you at five communities per account, alongside storage limits and roughly
> one year of content retention. Creating throwaway test communities burns that allowance for
> good. **Name the first one as though you intend to keep it.** Self-hosting the relay removes
> all three limits.

Creating the community produces a join link. Open it, tick the confirmation box, choose
**Accept & Join**, and the desktop app opens on a Slack-like channel view.

### C.6 — Stop the starter agents

Buzz seeds three sample agents named Fizz, Honey and Bumble. Open the **Agents** section in the
left sidebar and press **Stop** on each — they consume tokens and serve no purpose beyond
demonstration.

### ✅ Phase C checkpoint

Community created, identity key saved, sample agents stopped, and both harnesses selectable
(not greyed out) in the agent form.

---

## Phase D — Create the two agents

### D.1 — Set up the workspace

Agents connected through Buzz do not read arbitrary parts of your disk. Buzz maintains a
`.buzz` folder on the machine where it is installed, and that folder is the working context.

![Workspace layout](images/tree.png)

Copy [`workspace-template/`](../workspace-template/) into your `.buzz` directory:

```
.buzz/
  AGENTS.md              directory layout, guidelines, active agents
  review-project/
    reference/           facts the agents check claims against
    cases/               the document under review
    output/              where findings get written
```

Global Claude Code / Codex skills and MCP servers load automatically. Project-scoped skills do
**not** — name them in the message or in the agent instructions.

### D.2 — Create each agent

Open **Agents** in the left sidebar, then **+ Create Agent**. Repeat twice, changing only the
name, the instructions and the harness.

![Add agent dialog](images/ui_agent.png)

| Field | What to enter |
|---|---|
| Icon and name | Short and memorable — it is what you type after `@` |
| Agent instructions | The system prompt. Paste from [`agents/`](../agents/) |
| AI configuration | Choose **Customize for this agent** to override the default |
| Agent harness | Claude Code for the Analyst, Codex for the Critic |
| Run on | **This computer** — uses the CLI you installed in Phase B |
| Who can send instructions | *Only me* while working alone; *Anyone* once teammates join |
| Parallelism | Leave at the default |

After saving, the agent card's **Runtime** tab shows the ACP wiring, auto-connected MCP servers,
and channel membership. A **Memory** section accumulates notes across runs.

### D.3 — Paste the system prompts

- Analyst → [`agents/analyst.md`](../agents/analyst.md) — harness: **Claude Code**
- Critic → [`agents/critic.md`](../agents/critic.md) — harness: **Codex**

Adjust the folder names to match what you created. Keep the citation requirement and the
single-revision cap regardless of what you adapt the prompts to.

### ✅ Phase D checkpoint

Two agents exist, on two different harnesses, and both system prompts cap the exchange and name
a human exit.

---

## Phase E — Run the workflow

### E.1 — Create a channel and add both agents

**Create Channel**, name it, set it ongoing, choose public or private. Then **Add People** to add
the Analyst and the Critic. An agent that is not a channel member cannot be mentioned there.

### E.2 — Issue a single instruction

```
@Analyst assess the document in cases/ and then request a rebuttal
from the Critic. @Critic review the assessment once it is posted and
respond with your objections.
```

This is the distinguishing feature of the setup: one message can direct a multi-agent process,
because each agent knows its own role from its system prompt.

![Channel thread](images/ui_channel.png)

### E.3 — Watch the exchange

The sidebar shows live progress and elapsed time per agent. Both react with an emoji to
acknowledge the message. The Analyst works first; its post ends by mentioning the Critic, which
triggers the second agent, whose objections arrive with cited clauses, source files and severity
ratings. The Analyst then revises once and mentions you for the decision.

### E.4 — Inspect what was actually sent

Because the models run locally, each CLI's own history reflects the run. Opening the Codex app
shows the assembled prompt, top to bottom:

1. **Buzz usage instructions** — supplied automatically by the bundled `buzz-cli` skill
2. **Your agent instructions** — the system prompt you wrote
3. **Core memory** — per-agent notes Buzz accumulates and reloads each run
4. **Channel context** — the message, the thread so far, and the mention IDs

If an agent ignores an instruction, this tells you whether the instruction ever reached it, or
whether accumulated memory is contradicting it.

### ✅ Phase E checkpoint

One instruction produced: assess → rebut → revise → hand back to you.

---

## Optional extensions

**Running a local model for free.** *Settings › Compute.* Models marked green fit comfortably in
your machine's resources. Select one and enable **Share this machine** — Buzz downloads and
serves it automatically. Then create an agent whose harness is *Buzz shared compute*. Responses
are noticeably slower, but cost nothing.

**Inviting teammates.** *Settings › Invite.* Share the invite link, or add a person by their
public key. Invited members can use the agents you configured and draw on a local model you are
sharing — useful when one person has substantially better hardware than the rest of the team.

---

## Completion checklist

- [ ] Execution policy set; `node`, `npm` and `git` all report versions
- [ ] `claude --version` and `codex --version` both respond; both signed in
- [ ] Claude Code's header shows a Claude model, not a third-party gateway
- [ ] Identity private key saved somewhere safe and recoverable
- [ ] Community created; Fizz, Honey and Bumble stopped
- [ ] Both harnesses selectable in the agent form, not greyed out
- [ ] Two agents created on two different harnesses
- [ ] Both system prompts cap the exchange and name a human exit
- [ ] Channel created with both agents added as members
- [ ] One instruction produced assess → rebut → revise → hand back
