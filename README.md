# Running Claude Code and Codex as One Team in Buzz

A complete, reproducible setup for making two locally-installed AI coding agents collaborate
as members of a single chat channel — so that results, feedback, and the reasoning behind
every decision live in one searchable thread instead of scattering across three tools.

Built and verified on **Windows 10/11**. Includes every command, both agent system prompts,
a 37-slide presentation, a 12-page PDF manual, and a troubleshooting reference covering
every error encountered during a real install.

<p align="center">
  <img src="docs/images/solution.png" alt="One channel, one thread, shared context" width="720">
</p>

---

## The problem

Claude Code, Codex and other agents each run fine on their own. The trouble starts
afterwards: results end up locked inside whichever tool produced them, so there is no way to
search across them and no natural way to carry work begun in one tool over into another.
Feedback scatters the same way. Weeks later, *"why did we decide that?"* has no single place
to be answered.

<p align="center">
  <img src="docs/images/problem.png" alt="One task, three tools, three separate memories" width="760">
</p>

## The approach

[Buzz](https://github.com/block/buzz) is an open-source, self-hostable workspace from Block
where humans and AI agents share the same rooms. An agent is not a bot you call — it is a
channel member with its own identity key and system prompt, which you `@mention` like a
colleague.

This repository sets up **two agents deliberately backed by two different models**:

| Agent | Harness | Role |
|---|---|---|
| **Analyst** | Claude Code | Reads the source documents and produces a cited, structured assessment |
| **Critic** | Codex | Independently verifies that assessment against the originals and files objections with severity ratings |

One message drives the whole exchange. An agent asked to check its own work defends it; an
independent reviewer on a different model has no such attachment — and because both halves
happen in one thread, the reasoning stays recoverable months later.

<p align="center">
  <img src="docs/images/flow.png" alt="One message, four turns, one thread" width="820">
</p>

---

## Quick start

```powershell
# 1. Clone
git clone https://github.com/<your-username>/buzz-multi-agent-setup.git
cd buzz-multi-agent-setup

# 2. Prepare Windows and install both CLIs (see the script before running it)
.\scripts\setup-windows.ps1

# 3. Confirm everything is in place
.\scripts\verify.ps1
```

Then follow [`docs/SETUP-WINDOWS.md`](docs/SETUP-WINDOWS.md) from Phase C onward to install
Buzz, create a community, and configure the two agents.

> **Read `scripts/setup-windows.ps1` before running it.** It changes your PowerShell
> execution policy for the current user and installs two global npm packages. Both changes
> are explained in the script's comments and are reversible.

---

## What is in this repository

```
.
├── docs/
│   ├── SETUP-WINDOWS.md      Full step-by-step setup, phases A–E
│   ├── ARCHITECTURE.md       How Buzz works: relays, harnesses, ACP, the .buzz workspace
│   ├── TROUBLESHOOTING.md    Every error hit during a real install, with its fix
│   └── images/               Diagrams and UI illustrations
├── agents/
│   ├── analyst.md            System prompt for the Analyst  (Claude Code)
│   ├── critic.md             System prompt for the Critic   (Codex)
│   └── README.md             How to adapt the prompts to another task
├── workspace-template/       Folder structure to copy into your .buzz directory
├── scripts/
│   ├── setup-windows.ps1     Automates Phase A and Phase B
│   └── verify.ps1            Checks every prerequisite and reports what is missing
├── slides/
│   ├── Buzz_Setup_Guide.pptx 37-slide presentation
│   └── Buzz_Setup_Guide_Windows.pdf
└── tools/                    Scripts that generate the diagrams, the PDF and the deck
```

---

## The five phases

| Phase | What happens | Verify with |
|---|---|---|
| **A** | Set the PowerShell execution policy, install Node.js and Git for Windows | `node -v`, `npm -v`, `git --version` |
| **B** | `npm install` both CLIs, approve blocked install scripts, sign in to each | `claude --version`, `codex --version` |
| **C** | Install Buzz, save the identity key, create a community, stop the sample agents | Both harnesses selectable, not greyed out |
| **D** | Create two agents on two harnesses with the prompts in `agents/` | Both appear under Agents |
| **E** | Create a channel, add both agents, send one instruction | assess → rebut → revise → hand back |

Full detail for every phase is in [`docs/SETUP-WINDOWS.md`](docs/SETUP-WINDOWS.md).

---

## Architecture in one picture

Buzz asks you to make two independent decisions, and confusing them is the most common
source of trouble for newcomers. The **relay** hosts your rooms; the **harness** decides
where the models actually run.

<p align="center">
  <img src="docs/images/arch.png" alt="Two independent decisions" width="820">
</p>

The practical consequence: with a Buzz-hosted community your rooms stay online continuously,
but your agents do not. Because the models execute on your machine, shutting your PC down
takes every agent offline with it. Continuous operation requires self-hosting both the relay
and the models. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## The one rule people forget

Two agents that may each `@mention` the other will ping-pong indefinitely — analyse, rebut,
re-analyse, re-rebut — burning tokens the whole time. **Nothing in Buzz stops this for you.**

The prompts in [`agents/`](agents/) bound the exchange in three ways, and you should carry
all three across to whatever task you adapt them to:

1. **Cap the rounds** — one rebuttal, one revision, written into both system prompts.
2. **Name the exit** — *"then @mention the human owner."* An explicit destination stops the
   loop closing on itself.
3. **Forbid re-entry** — *"do not respond again unless the human asks."*

---

## Requirements

- Windows 10 or 11, 64-bit (macOS works with equivalent commands)
- Node.js 20+ and Git for Windows
- A Claude plan or Anthropic API key — for Claude Code
- A ChatGPT plan or OpenAI API key — for Codex

No administrator rights are needed; every command runs in user scope.

## Known limitations

Buzz is early-access software. At the time of writing:

- Mobile apps exist on both stores but are under heavy development and noticeably buggy.
- Inline approval buttons for mid-task permission requests are not implemented.
- Agents can generate files, but attaching them to a message is not fully implemented.
- Updates are manual, and the in-app updater can fail; reinstalling from buzz.xyz is reliable.
- Multi-agent threads share substantial context each turn, so token usage is markedly higher
  than working with a single agent.
- The hosted tier allows **five communities per account, permanently**, plus storage caps and
  roughly one year of content retention. Self-hosting the relay removes all three.

## Credits and references

- [Buzz](https://github.com/block/buzz) — the workspace itself, by Block
- [buzz.xyz](https://buzz.xyz) — desktop app downloads
- Approach demonstrated by [Citizen Developer 9c](https://www.youtube.com/watch?v=3RApTxBeE7E)

## License

[MIT](LICENSE) — the documentation and prompts in this repository. Buzz, Claude Code and
Codex are each governed by their own licences and terms.
