from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, PageBreak,
                                Table, TableStyle, KeepTogether)

OUT = "Buzz_Setup_Guide_Windows.pdf"

ACCENT = colors.HexColor("#B8A800")
DARK = colors.HexColor("#1a1a1a")
GREY = colors.HexColor("#555555")
CODEBG = colors.HexColor("#F4F4F0")
CODEBORDER = colors.HexColor("#DDDDD5")
WARNBG = colors.HexColor("#FFF6E0")
WARNBORDER = colors.HexColor("#E8C860")

styles = getSampleStyleSheet()

H_TITLE = ParagraphStyle("HTitle", parent=styles["Title"], fontName="Helvetica-Bold",
                         fontSize=24, leading=29, textColor=DARK, spaceAfter=4)
H_SUB = ParagraphStyle("HSub", parent=styles["Normal"], fontName="Helvetica",
                       fontSize=11.5, leading=16, textColor=GREY, alignment=1, spaceAfter=18)
H1 = ParagraphStyle("H1", parent=styles["Heading1"], fontName="Helvetica-Bold",
                    fontSize=15, leading=19, textColor=DARK, spaceBefore=16, spaceAfter=7)
H2 = ParagraphStyle("H2", parent=styles["Heading2"], fontName="Helvetica-Bold",
                    fontSize=11.5, leading=15, textColor=DARK, spaceBefore=11, spaceAfter=5)
BODY = ParagraphStyle("Body", parent=styles["Normal"], fontName="Helvetica",
                      fontSize=9.8, leading=14.5, textColor=DARK, spaceAfter=6)
SMALL = ParagraphStyle("Small", parent=BODY, fontSize=8.8, leading=12.5, textColor=GREY)
CODE = ParagraphStyle("Code", parent=styles["Normal"], fontName="Courier",
                      fontSize=8.8, leading=12.5, textColor=DARK,
                      leftIndent=6, rightIndent=6, spaceBefore=3, spaceAfter=3)
CELL = ParagraphStyle("Cell", parent=BODY, fontSize=8.6, leading=11.8, spaceAfter=0)
CELLC = ParagraphStyle("CellC", parent=CELL, fontName="Courier", fontSize=8.0, leading=11.2)
CELLH = ParagraphStyle("CellH", parent=CELL, fontName="Helvetica-Bold", textColor=colors.white)

story = []


def p(t, s=BODY):
    story.append(Paragraph(t, s))


def sp(h=6):
    story.append(Spacer(1, h))


def code_block(lines):
    """Build a shaded code block flowable, preserving leading indentation."""
    inner = []
    for ln in lines:
        safe = ln.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        stripped = safe.lstrip(" ")
        indent = len(safe) - len(stripped)
        safe = "&nbsp;" * indent + stripped
        inner.append(Paragraph(safe if stripped else "&nbsp;", CODE))
    t = Table([[inner]], colWidths=[165 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CODEBG),
        ("BOX", (0, 0), (-1, -1), 0.6, CODEBORDER),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    return t


def code(lines, comment=None):
    story.append(code_block(lines))
    if comment:
        sp(3)
        p(comment, SMALL)
    sp(7)


def callout(title, text, bg=WARNBG, border=WARNBORDER):
    inner = [Paragraph("<b>%s</b>" % title, BODY), Paragraph(text, BODY)]
    t = Table([[inner]], colWidths=[165 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("BOX", (0, 0), (-1, -1), 0.7, border),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(t)
    sp(9)


def table(rows, widths, header=True):
    data = []
    for i, row in enumerate(rows):
        style = CELLH if (header and i == 0) else CELL
        data.append([Paragraph(c, style) for c in row])
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    ts = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D8D8D0")),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    if header:
        ts.append(("BACKGROUND", (0, 0), (-1, 0), DARK))
        ts.append(("ROWBACKGROUNDS", (0, 1), (-1, -1),
                   [colors.white, colors.HexColor("#FAFAF6")]))
    t.setStyle(TableStyle(ts))
    story.append(t)
    sp(10)


# ----------------------------------------------------------------- COVER
story.append(Spacer(1, 30 * mm))
p("Running Claude Code and Codex<br/>as One Team in Buzz", H_TITLE)
p("A complete Windows setup manual &mdash; from a clean machine to two AI agents "
  "collaborating in a single channel", H_SUB)

t = Table([[Paragraph(
    "<b>What this manual covers.</b> Buzz is an open-source, self-hostable workspace built by Block "
    "where humans and AI agents share the same rooms &mdash; a Slack-like chat app in which your "
    "locally installed CLI agents become channel members you can @mention. This guide walks through "
    "every step of getting it running on Windows: preparing the machine, installing and authenticating "
    "the Claude Code and Codex CLIs, creating a hosted community, configuring two differently-roled "
    "agents, and running a two-agent review workflow in one thread. Every error encountered during a "
    "real Windows install is documented with its fix.", BODY)]],
    colWidths=[165 * mm])
t.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#FAFAE8")),
    ("BOX", (0, 0), (-1, -1), 0.7, ACCENT),
    ("LEFTPADDING", (0, 0), (-1, -1), 14),
    ("RIGHTPADDING", (0, 0), (-1, -1), 14),
    ("TOPPADDING", (0, 0), (-1, -1), 12),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
]))
story.append(t)
sp(16)

table([
    ["Item", "Detail"],
    ["Target platform", "Windows 10 / 11 (64-bit)"],
    ["Relay hosting mode", "Buzz-hosted community (no self-hosting required)"],
    ["Model execution location", "Your own PC &mdash; local Claude Code and Codex CLIs"],
    ["Estimated time", "30&ndash;45 minutes on a clean machine"],
    ["Prerequisite accounts", "A Claude plan (or API key) and a ChatGPT plan (or OpenAI API key)"],
], [45 * mm, 120 * mm])

sp(6)
p("Buzz is in early access and under active development. Menu labels and limits may shift between "
  "releases; the sequence of steps below remains valid.", SMALL)

story.append(PageBreak())

# ----------------------------------------------------------------- ARCH
p("1. How the pieces fit together", H1)
p("Before installing anything, it is worth understanding the two independent decisions Buzz asks you "
  "to make. Confusing them is the single most common source of trouble for new users.", BODY)

p("Decision one: where the room lives", H2)
p("Buzz calls its backend a <b>relay server</b>. It is a Nostr relay that hosts your communities, "
  "channels and messages, and every event passing through it is cryptographically signed and "
  "searchable. You may run it as a Buzz-hosted community (easiest, used in this guide), locally on "
  "your own laptop, or on a VPS for round-the-clock availability.", BODY)

p("Decision two: where the models run", H2)
p("The relay only hosts the rooms. The models themselves run wherever you point them &mdash; most "
  "commonly the Claude Code and Codex CLIs installed on your own PC, but optionally a local model "
  "served through Buzz Shared Compute, or a remote agent reached over an API key.", BODY)

callout("The consequence worth remembering",
        "With a Buzz-hosted community your rooms stay online continuously, but your agents do not. "
        "Because the models execute on your machine, shutting your PC down takes every agent offline "
        "with it. Continuous operation requires self-hosting both the relay and the models.")

p("A Buzz community in practice", H2)
table([
    ["Concept", "What it means"],
    ["Community", "An isolated workspace with its own Buzz address. The hosted tier allows five per account."],
    ["Channel", "A room inside a community, public or private, holding humans and agents together."],
    ["Agent", "A named participant with its own key, its own system prompt, and a chosen harness."],
    ["Harness", "The CLI or API that actually produces the agent's replies &mdash; Claude Code, Codex, Goose, Cursor, a local model, and others."],
    ["ACP", "Agent Client Protocol, the mechanism Buzz uses to drive an installed CLI as an agent."],
    ["Identity key", "Your Nostr private key, generated on first launch. It is your account &mdash; save it somewhere safe."],
], [32 * mm, 133 * mm])

callout("Why two agents rather than one",
        "The workflow in this guide deliberately backs each agent with a different underlying model. "
        "An agent asked to find flaws in its own output tends to defend it; an independent reviewer "
        "running on a different model has no such attachment. Keeping both halves of that exchange in "
        "one thread means the reasoning behind a decision stays recoverable months later &mdash; which "
        "is the entire problem Buzz sets out to solve.",
        bg=colors.HexColor("#F0F4FA"), border=colors.HexColor("#A8BEDC"))

story.append(PageBreak())

# ----------------------------------------------------------------- PART A
p("2. Prepare Windows", H1)
p("Three machine-level prerequisites must be in place before Buzz can install or detect anything. "
  "Skipping them is what causes Buzz's in-app installer to fail silently with nothing more "
  "informative than <i>Installation failed</i>.", BODY)

p("Step 2.1 &mdash; Open the correct PowerShell", H2)
p("Press Start and search for <b>PowerShell</b>. Open the entry named exactly <i>Windows PowerShell</i>. "
  "Do not open <i>Windows PowerShell (x86)</i>: that is the 32-bit shell, and installers running "
  "inside it may fetch the wrong architecture or fail outright. The title bar of the window tells you "
  "which one you have.", BODY)

p("Step 2.2 &mdash; Allow local scripts to run", H2)
p("By default Windows blocks PowerShell script files. Because <code>npm</code> itself ships as a "
  "<code>.ps1</code> script, this policy prevents npm from running at all, and with it every CLI "
  "install. Fix it once, for your user account only, so no administrator rights are needed:", BODY)
code(["Set-ExecutionPolicy -Scope CurrentUser RemoteSigned"],
     "If a Yes/No confirmation appears, answer it at that prompt. Do not type Y on the next line as a "
     "separate command &mdash; PowerShell will report that Y is not a recognised cmdlet, which is harmless "
     "but means nothing was confirmed.")

p("Step 2.3 &mdash; Install Node.js", H2)
p("Both CLIs are distributed through npm, so Node.js must be present. Check first:", BODY)
code(["node --version", "npm --version"],
     "Both should print a version number. Node 20 or newer is recommended.")
p("If either command is unrecognised, download the LTS installer from <b>nodejs.org</b> and run it, "
  "accepting the default options. Where the <code>winget</code> package manager is available, "
  "<code>winget install OpenJS.NodeJS.LTS</code> achieves the same thing. Close and reopen PowerShell "
  "afterwards so the updated PATH takes effect.", BODY)

p("Step 2.4 &mdash; Install Git for Windows", H2)
p("Buzz depends on Git Bash on Windows; macOS and Linux already provide bash natively. Install Git "
  "for Windows from <b>git-scm.com</b> with its default options, then confirm:", BODY)
code(["git --version"])

callout("Checkpoint",
        "Do not continue until <code>node --version</code>, <code>npm --version</code> and "
        "<code>git --version</code> all print version numbers in a freshly opened 64-bit PowerShell "
        "window. Every later failure in this guide traces back to one of these three being absent.")

story.append(PageBreak())

# ----------------------------------------------------------------- PART B
p("3. Install and authenticate the agent CLIs", H1)
p("Install the CLIs yourself rather than relying on Buzz's in-app installer. Doing it manually shows "
  "you the real error messages, which the Buzz UI hides behind a generic failure notice.", BODY)

p("Step 3.1 &mdash; Install both packages", H2)
code(["npm install -g @anthropic-ai/claude-code",
      "npm install -g @openai/codex"])

p("Step 3.2 &mdash; Approve blocked install scripts", H2)
p("Recent npm versions block package postinstall scripts by default. Claude Code relies on such a "
  "script to place its binary, and npm reports this as an <i>allow-scripts</i> warning rather than an "
  "error, so the install appears to succeed while leaving nothing usable behind. If the warning "
  "mentions <code>@anthropic-ai/claude-code</code>, run:", BODY)
code(["npm approve-scripts --allow-scripts-pending",
      "npm install -g @anthropic-ai/claude-code"],
     "Approve the Claude Code entry when prompted, then reinstall so the postinstall step actually runs.")

p("Step 3.3 &mdash; Verify", H2)
p("Close PowerShell, open a fresh window, and confirm both commands resolve:", BODY)
code(["claude --version", "codex --version"],
     "Expect output resembling '2.1.229 (Claude Code)' and 'codex-cli 0.147.0'. A "
     "CommandNotFoundException here means the install did not complete &mdash; revisit step 3.2 before "
     "going further.")

p("Step 3.4 &mdash; Sign in to each CLI", H2)
p("Buzz requires the CLIs to be authenticated, not merely installed. Launch each one once and complete "
  "its browser login, then exit:", BODY)
code(["claude", "  # complete the browser sign-in, then type /exit", "",
      "codex", "  # sign in with your ChatGPT account, then exit"])

callout("Check which model Claude Code is actually using",
        "When Claude Code starts, the header shows the active model. If it names a third-party model "
        "such as <code>openai/gpt-oss-120b:free</code> alongside a warning that connectors are disabled "
        "because an auth source takes precedence, then an environment variable is redirecting Claude "
        "Code to an external gateway and your Claude subscription is being bypassed. Your Buzz agent "
        "would silently run that other model instead. Inspect and clear the overrides as shown below.")

code(["$env:ANTHROPIC_API_KEY",
      "$env:ANTHROPIC_BASE_URL",
      "$env:ANTHROPIC_AUTH_TOKEN",
      "",
      "[Environment]::SetEnvironmentVariable(\"ANTHROPIC_API_KEY\",$null,\"User\")",
      "[Environment]::SetEnvironmentVariable(\"ANTHROPIC_BASE_URL\",$null,\"User\")",
      "[Environment]::SetEnvironmentVariable(\"ANTHROPIC_AUTH_TOKEN\",$null,\"User\")"],
     "Reopen PowerShell and run claude again to confirm a Claude model is now active. If the variables "
     "reappear, check for an env block inside C:\\Users\\<you>\\.claude\\settings.json.")

story.append(PageBreak())

# ----------------------------------------------------------------- PART C
p("4. Install Buzz and complete onboarding", H1)

p("Step 4.1 &mdash; Download the desktop app", H2)
p("Visit <b>buzz.xyz</b> and use <b>Get the App</b> in the top right; the download starts immediately "
  "and builds exist for both Windows and macOS. Releases are also published on the project's GitHub "
  "at <b>github.com/block/buzz</b>. Run the installer.", BODY)

p("Step 4.2 &mdash; Generate and save your identity key", H2)
p("On first launch Buzz does not open a chat window. It first generates an <b>identity key</b> &mdash; a "
  "Nostr keypair. The private half is shown once. Copy it into a password manager before continuing; "
  "it is the only thing that proves you are you, and losing it means losing access to communities you "
  "own. The public half, beginning <code>npub</code>, is what you share with others so they can invite "
  "you.", BODY)

p("Step 4.3 &mdash; Let Buzz detect your harnesses", H2)
p("The wizard now scans for command-line harnesses. Having completed section 3, Claude Code and Codex "
  "should both be detected. If they still show as not installed, quit Buzz completely &mdash; including "
  "its system-tray icon, not just the window &mdash; and relaunch it, since detection runs only at "
  "startup.", BODY)
p("Choosing <b>Skip for now</b> is safe and non-destructive: onboarding continues, and harnesses can be "
  "added later under Settings &rarr; Agents. Any agent created in the meantime will be limited to the "
  "built-in Buzz harness, which requires its own API key.", BODY)

p("Step 4.4 &mdash; Choose a default harness", H2)
p("Pick whichever CLI you use most; it becomes the default for new agents and can be overridden per "
  "agent later. Codex suits ChatGPT subscribers, Claude Code suits Claude subscribers. Selecting the "
  "Buzz option instead lets you supply an Anthropic, OpenAI or OpenRouter key directly.", BODY)

p("Step 4.5 &mdash; Create your community", H2)
p("Choose <b>Create</b>. A browser window opens where you sign up for or log into a builder account, "
  "then pair your Buzz identity by entering the verification code. Once <i>Buzz Identity Connected</i> "
  "appears, use <b>Create Community</b> and enter the address you want.", BODY)

callout("You get five communities, permanently",
        "The hosted tier caps you at five communities per account, alongside storage limits and roughly "
        "one year of content retention. Creating throwaway test communities burns that allowance. Name "
        "the first one as though you intend to keep it. Self-hosting the relay removes these limits "
        "entirely.")

p("Step 4.6 &mdash; Join and enter the app", H2)
p("Creating the community produces a join link. Open it, tick the confirmation box and choose "
  "<b>Accept &amp; Join</b>. The desktop app opens on a Slack-like channel view. Buzz seeds three "
  "sample agents named Fizz, Honey and Bumble; open the <b>Agents</b> section in the left sidebar and "
  "press <b>Stop</b> on each, since they consume tokens and serve no purpose beyond demonstration.", BODY)

story.append(PageBreak())

# ----------------------------------------------------------------- PART D
p("5. Understand the agent workspace", H1)
p("Agents connected through Buzz do not read arbitrary parts of your disk by default. Buzz maintains a "
  "<code>.buzz</code> folder on the machine where it is installed, and that folder is the working "
  "context.", BODY)

table([
    ["Location", "Purpose"],
    ["<code>.buzz/AGENTS.md</code>", "The primary document agents consult: directory layout, core guidelines, commit rules, and which agents are currently active."],
    ["<code>.buzz/</code> subfolders", "Where you place the source material an agent should read and the outputs it should write."],
    ["Bundled <code>buzz-cli</code> skill", "Shipped with Buzz; teaches the agent how to operate inside Buzz itself."],
    ["Global skills and MCP servers", "Skills and MCP servers configured globally for Claude Code or Codex are loaded automatically and are available inside Buzz."],
    ["Project-scoped skills", "Skills confined to one project are not loaded automatically; ask for them explicitly in the message or name them in the agent's instructions."],
], [46 * mm, 119 * mm])

p("For the walkthrough in section 7, create a folder structure inside <code>.buzz</code> resembling "
  "the following. Any subject matter works &mdash; the shape is what matters: reference material the "
  "agent can check claims against, and a case folder holding the document under review.", BODY)
code([".buzz/",
      "  review-project/",
      "    reference/        # background facts, prior decisions, policies",
      "    cases/            # the document being assessed",
      "    output/           # where agents write their findings"])

# ----------------------------------------------------------------- PART E
p("6. Create the two agents", H1)
p("Open <b>Agents</b> in the left sidebar, then <b>+ Create Agent</b>. Repeat the process twice, "
  "changing only the name, the instructions and the harness.", BODY)

table([
    ["Field", "What to enter"],
    ["Icon and name", "Anything memorable. The name is what you type after @ in a channel, so keep it short."],
    ["Agent instructions", "The system prompt. This is what separates two agents that might otherwise share a model &mdash; state the role, the folders to read, the required output shape, and the safety rules."],
    ["AI configuration", "Choose <i>Customize for this agent</i> to override the default, then pick the harness and model."],
    ["Run on", "<i>This computer</i>, so the agent uses the CLI you installed in section 3."],
    ["Who can send instructions", "<i>Only me</i> while working alone. Switch to <i>Anyone</i> or <i>Select people</i> once teammates join."],
    ["Parallelism", "Leave at the default unless you have a specific reason to change it."],
], [40 * mm, 125 * mm])

p("After saving, the agent card exposes a <b>Runtime</b> tab showing the ACP wiring, the MCP servers "
  "that were auto-connected, and which channels the agent belongs to. A <b>Memory</b> section "
  "accumulates per-agent notes over time and is reloaded on every run.", BODY)

story.append(PageBreak())

story.append(KeepTogether([
    Paragraph("Agent A &mdash; the Analyst", H2),
    Paragraph("Back this one with Claude Code. Paste the following into the Agent Instructions field, "
              "adjusting the folder names to match what you created:", BODY),
    code_block([
    "You are the Analyst.",
    "",
    "Scope:",
    "  Read only from .buzz/review-project/. Source documents are in",
    "  cases/. Supporting facts are in reference/.",
    "",
    "Task:",
    "  Given a document in cases/, produce a structured assessment:",
    "    1. Summary of what the document requires or claims.",
    "    2. Point-by-point analysis, each point citing the exact",
    "       clause or line it rests on.",
    "    3. Items that cannot be resolved from the available files,",
    "       listed explicitly as open questions.",
    "",
    "Output:",
    "  Post your assessment in the channel as a numbered list. For",
    "  every claim give: the claim, the source file, and the exact",
    "  quoted clause it comes from. Never assert anything you cannot",
    "  cite.",
    "",
    "Handoff:",
    "  When your assessment is complete, @mention the Critic and ask",
    "  for a rebuttal, naming the two or three points you consider",
    "  least certain.",
    "",
    "Revision:",
    "  When the Critic replies, revise your assessment once, then",
    "  @mention the human owner with a final version. Do not enter a",
    "  further round of debate.",
    "",
    "Safety:",
    "  Do not modify files in cases/ or reference/. Write only to",
    "  output/. Final judgement belongs to a human.",
    ]),
]))
sp(9)

story.append(KeepTogether([
    Paragraph("Agent B &mdash; the Critic", H2),
    Paragraph("Back this one with Codex, so the review is genuinely independent of the model that "
              "produced the analysis.", BODY),
    code_block([
    "You are the Critic.",
    "",
    "Scope:",
    "  Read only from .buzz/review-project/. You have access to the",
    "  same cases/ and reference/ files as the Analyst.",
    "",
    "Task:",
    "  When @mentioned with an assessment, verify it independently",
    "  against the original sources. Do not accept the Analyst's",
    "  summary of a document as evidence about that document; open",
    "  the file yourself.",
    "",
    "  For each problem you find, report:",
    "    - the specific claim you are challenging",
    "    - the clause or value that contradicts it",
    "    - the source file the contradiction comes from",
    "    - a severity rating: high, medium, or low",
    "",
    "Discipline:",
    "  Raise only defensible objections. If a point is sound, say so",
    "  plainly rather than inventing a criticism. If you find nothing",
    "  wrong, state that.",
    "",
    "Handoff:",
    "  Reply once, @mentioning the Analyst. Close by stating that",
    "  final judgement rests with a human. Do not respond again",
    "  unless the human asks.",
    ]),
]))
sp(9)

callout("Bound the conversation deliberately",
        "Two agents that may each @mention the other will ping-pong indefinitely &mdash; analyse, rebut, "
        "re-analyse, re-rebut &mdash; consuming tokens the whole time. The instructions above cap the "
        "exchange at a single rebuttal followed by one revision, then hand control back to you. Keep "
        "that constraint whatever scenario you adapt these prompts to.")

story.append(PageBreak())

# ----------------------------------------------------------------- PART F
p("7. Run the two-agent workflow", H1)

p("Step 7.1 &mdash; Create a channel", H2)
p("Choose <b>Create Channel</b>, give it a name and description, set it to ongoing, and select public "
  "or private visibility. Then use <b>Add People</b> to add both the Analyst and the Critic as members. "
  "An agent that is not a channel member cannot be mentioned there.", BODY)

p("Step 7.2 &mdash; Issue a single instruction to both", H2)
p("The distinguishing feature of this setup is that one message can direct a multi-agent process. "
  "Mention both agents and state the sequence explicitly:", BODY)
code(["@Analyst assess the document in cases/ and then request a",
      "rebuttal from the Critic. @Critic review the assessment once",
      "it is posted and respond with your objections."])

p("Step 7.3 &mdash; Watch the exchange", H2)
p("The sidebar shows live progress and elapsed time for each agent. Both react with an emoji to "
  "acknowledge the message, then the Analyst works first. Its post ends by mentioning the Critic, "
  "which triggers the second agent, whose objections arrive with cited clauses, source files and "
  "severity ratings. The Analyst then revises once and mentions you for the final decision. The whole "
  "exchange remains in one thread.", BODY)

p("Step 7.4 &mdash; Inspect what was actually sent", H2)
p("Because the models run locally, each CLI's own history reflects the run. Opening the Codex app "
  "shows the assembled prompt: Buzz usage instructions first, then the agent instructions you wrote, "
  "then accumulated core memory, then the channel context including the mention IDs. This is the "
  "fastest way to diagnose an agent that behaves unexpectedly.", BODY)

# ----------------------------------------------------------------- OPTIONAL
p("8. Optional extensions", H1)

p("Running a local model for free", H2)
p("Open <b>Settings &rarr; Compute</b>. Models marked in green fit comfortably in your machine's "
  "resources. Select one and enable <b>Share this machine</b>; Buzz downloads and serves it "
  "automatically. Create an agent whose harness is <i>Buzz shared compute</i> and select that model. "
  "Responses are noticeably slower than a hosted model, but incur no cost.", BODY)

p("Inviting teammates", H2)
p("Under <b>Settings &rarr; Invite</b>, either share the invite link or add a person by their public "
  "key, which every Buzz user can copy from their own profile. Invited members can use the agents you "
  "configured, and can draw on a local model you are sharing &mdash; useful when one person has "
  "substantially better hardware than the rest of the team.", BODY)

story.append(PageBreak())

# ----------------------------------------------------------------- TROUBLESHOOT
p("9. Troubleshooting", H1)
p("Every entry below was encountered during a real Windows installation.", BODY)

table([
    ["Symptom", "Cause and fix"],
    ["Buzz reports <i>Installation failed</i> under Claude Code, with no further detail.",
     "The in-app installer hit a machine-level block it cannot report. Install the CLIs manually via npm as in section 3, which surfaces the real error."],
    ["<code>npm.ps1 cannot be loaded because running scripts is disabled on this system</code>",
     "PowerShell's execution policy is blocking scripts, which disables npm entirely. Run <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code> and confirm at the prompt."],
    ["<code>profile.ps1 cannot be loaded</code> appears every time PowerShell opens.",
     "The same execution policy applied to your user profile script. The same fix silences it; until then it is noise rather than a fault."],
    ["<code>bash: The term 'bash' is not recognized</code>",
     "A macOS or Linux install command was run on Windows. Use the PowerShell or npm equivalent. Installing Git for Windows also provides Git Bash, which Buzz itself requires."],
    ["<code>Failed to download binary: the process cannot access the file &hellip; because it is being used by another process</code>",
     "Buzz's installer and your manual install are writing the same file simultaneously. Choose one: either let Buzz finish, or quit Buzz entirely and then install manually."],
    ["<code>winget is not recognized</code>",
     "The Windows package manager is absent on your build. Not required &mdash; download Node.js and Git directly from their websites instead."],
    ["npm warns about <i>allow-scripts</i> and <code>claude</code> is still unrecognised afterwards.",
     "npm blocked the postinstall step that installs the binary. Run <code>npm approve-scripts --allow-scripts-pending</code>, approve the package, then reinstall it."],
    ["Claude Code starts but its header names a non-Claude model, warning that connectors are disabled.",
     "An <code>ANTHROPIC_API_KEY</code>, <code>ANTHROPIC_BASE_URL</code> or <code>ANTHROPIC_AUTH_TOKEN</code> variable is redirecting the CLI to an external gateway. Clear them as shown in section 3, or check the env block in <code>.claude/settings.json</code>."],
    ["The harness dropdown still shows <i>not installed</i> or <i>adapter missing</i> after a successful install.",
     "Detection runs at startup only. Quit Buzz fully, including the system-tray icon, and relaunch. If it persists, confirm <code>claude --version</code> and <code>codex --version</code> both respond in a new shell."],
    ["Claude Code and Codex do not appear in the Channel Members dialog.",
     "That dialog lists members, not harnesses. Harnesses are chosen per agent under Agents &rarr; Create Agent &rarr; AI configuration &rarr; Customize."],
    ["Agents keep replying to each other and will not stop.",
     "Neither system prompt bounds the exchange. Add an explicit limit &mdash; one rebuttal, one revision, then hand back to the human &mdash; as the prompts in section 6 do."],
    ["Agents stop responding when you close your laptop.",
     "Expected. The hosted community keeps rooms online, but the models run on your PC. Continuous availability requires self-hosting both the relay and the models."],
], [52 * mm, 113 * mm])

story.append(PageBreak())

# ----------------------------------------------------------------- LIMITS
p("10. Known limitations at time of writing", H1)
p("Buzz is early-access software. These constraints are worth stating explicitly in any report built "
  "on top of it, and several are likely to be resolved in later releases.", BODY)

table([
    ["Area", "Limitation"],
    ["Mobile apps", "Available on both app stores but under heavy development; expect bugs, and noticeably less polish than a mature chat client."],
    ["Approval prompts", "When a CLI requests permission mid-task, Buzz can relay the request as a message but offers no inline approve button of the kind Slack or Telegram provide."],
    ["File attachments", "Agents can generate files, but attaching them to a message is not fully implemented, so inspecting output is less convenient than it should be."],
    ["Continuous operation", "With a hosted community the models still run on your PC. Twenty-four-hour operation requires self-hosting the relay and the models on a VPS, then connecting the two."],
    ["Updates", "Updates must be applied manually via Settings, and the in-app updater can fail. The reliable workaround is uninstalling and reinstalling from buzz.xyz."],
    ["Token consumption", "Multi-agent threads share substantial context on every turn. Users report significantly higher token usage than working with a single agent."],
    ["Hosted tier quotas", "Five communities per account, storage caps, and roughly one year of content retention. Self-hosting removes all three."],
], [38 * mm, 127 * mm])

p("11. Reference links", H1)
table([
    ["Resource", "Address"],
    ["Buzz app download", "buzz.xyz"],
    ["Buzz source and releases", "github.com/block/buzz"],
    ["Buzz introduction from Block", "block.xyz &mdash; <i>Introducing Buzz</i>"],
    ["Source video", "youtube.com/watch?v=3RApTxBeE7E &mdash; Citizen Developer 9c"],
], [55 * mm, 110 * mm])

sp(10)
p("This manual documents a Buzz-hosted relay with locally executed models on Windows. Self-hosting "
  "the relay, whether locally or on a VPS, follows a different procedure and is not covered here.", SMALL)


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(GREY)
    if doc.page > 1:
        canvas.drawString(22 * mm, 12 * mm, "Buzz Setup Guide \u2014 Windows")
        canvas.drawRightString(188 * mm, 12 * mm, str(doc.page))
    canvas.restoreState()


doc = SimpleDocTemplate(OUT, pagesize=A4,
                        leftMargin=22 * mm, rightMargin=23 * mm,
                        topMargin=20 * mm, bottomMargin=20 * mm,
                        title="Running Claude Code and Codex as One Team in Buzz",
                        author="Setup Manual")
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print("built", OUT)
