import cairosvg, os, math

OUT = "img"
os.makedirs(OUT, exist_ok=True)

INK   = "#16160F"
INK2  = "#2E2E22"
ACC   = "#D6DE3A"
ACCD  = "#9EA61B"
HONEY = "#F2B705"
RED   = "#D8544A"
BLUE  = "#5B7FB9"
WHITE = "#FFFFFF"
PAPER = "#F7F7EE"
MUT   = "#77776A"
LINE  = "#D9D9C9"
F = "DejaVu Sans"
FM = "DejaVu Sans Mono"


def render(name, w, h, body, bg="none"):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
<rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>'''
    cairosvg.svg2png(bytestring=svg.encode(), write_to=f"{OUT}/{name}.png",
                     output_width=w * 2, output_height=h * 2)
    print("wrote", name)


def txt(x, y, s, size=14, fill=INK, weight="normal", anchor="start", font=F, op=1):
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" fill="{fill}" '
            f'font-weight="{weight}" text-anchor="{anchor}" opacity="{op}">{s}</text>')


def rect(x, y, w, h, fill=WHITE, stroke="none", rx=10, sw=1.5, op=1, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{sw}" opacity="{op}"{d}/>')


def circ(cx, cy, r, fill, stroke="none", sw=1.5):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def hexagon(cx, cy, r, fill, stroke="none", sw=2):
    pts = " ".join(f"{cx + r*math.cos(math.radians(60*i-90)):.1f},{cy + r*math.sin(math.radians(60*i-90)):.1f}"
                   for i in range(6))
    return f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def arrow(x1, y1, x2, y2, color=INK, sw=2.5, dash=None, head=9):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    ang = math.atan2(y2 - y1, x2 - x1)
    x2b = x2 - head * 0.85 * math.cos(ang)
    y2b = y2 - head * 0.85 * math.sin(ang)
    p1 = (x2, y2)
    p2 = (x2 - head * math.cos(ang - 0.42), y2 - head * math.sin(ang - 0.42))
    p3 = (x2 - head * math.cos(ang + 0.42), y2 - head * math.sin(ang + 0.42))
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2b:.1f}" y2="{y2b:.1f}" stroke="{color}" '
            f'stroke-width="{sw}" stroke-linecap="round"{d}/>'
            f'<polygon points="{p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f} {p3[0]:.1f},{p3[1]:.1f}" fill="{color}"/>')


def wrap(x, y, s, size, fill, width_chars, lh, weight="normal", font=F):
    words, lines, cur = s.split(), [], ""
    for w_ in words:
        if len(cur) + len(w_) + 1 <= width_chars:
            cur = (cur + " " + w_).strip()
        else:
            lines.append(cur); cur = w_
    if cur:
        lines.append(cur)
    return "".join(txt(x, y + i * lh, ln, size, fill, weight, font=font) for i, ln in enumerate(lines))


# ============================================================ 1. PROBLEM
b = ""
b += txt(400, 30, "One task, three tools, three separate memories", 17, MUT, "bold", "middle")
tools = [("Claude Code", 60), ("Codex", 300), ("Other agent", 540)]
for label, x in tools:
    b += rect(x, 55, 200, 150, WHITE, LINE, 12)
    b += rect(x, 55, 200, 34, "#EFEFE2", LINE, 12)
    b += rect(x, 78, 200, 11, "#EFEFE2", "none", 0)
    b += txt(x + 14, 78, label, 13, INK, "bold")
    for j in range(3):
        b += rect(x + 14, 104 + j * 30, 172, 20, PAPER, LINE, 5, 1)
        b += rect(x + 22, 111 + j * 30, 90 - j * 22, 6, "#C9C9B8", "none", 3)
    b += txt(x + 100, 228, "results stay here", 11.5, MUT, "normal", "middle")
    b += arrow(x + 100, 205, x + 100, 216, "#BFBFAE", 2)
b += rect(60, 250, 680, 62, "#FBEDEC", "#E9B8B3", 10)
b += circ(96, 281, 15, RED)
b += txt(96, 287, "?", 20, WHITE, "bold", "middle")
b += txt(124, 275, "Where did I leave that feedback? Why did we decide that?", 14, INK, "bold")
b += txt(124, 296, "No shared search, no shared context, no single record of the reasoning.", 12.5, MUT)
render("problem", 800, 330, b, WHITE)

# ============================================================ 2. SOLUTION
b = ""
b += txt(400, 30, "One channel, one thread, shared context", 17, ACCD, "bold", "middle")
b += rect(60, 50, 680, 250, WHITE, LINE, 14)
b += rect(60, 50, 680, 40, INK, "none", 14)
b += rect(60, 76, 680, 14, INK, "none", 0)
b += txt(80, 76, "#  review-workspace", 14, ACC, "bold", font=FM)
b += txt(720, 76, "2 agents", 12, "#9A9A88", "normal", "end")

msgs = [
    (HONEY, "You", "@Analyst assess the document, then ask @Critic to rebut.", INK),
    (BLUE, "Analyst  ·  Claude Code", "Assessment posted with cited clauses. @Critic please review.", INK),
    (ACCD, "Critic  ·  Codex", "3 objections, each with source file and severity. @Analyst", INK),
]
y = 106
for col, who, what, tc in msgs:
    b += circ(88, y + 16, 13, col)
    b += txt(110, y + 12, who, 12.5, INK, "bold")
    b += txt(110, y + 32, what, 12, MUT)
    y += 58
b += rect(78, y + 2, 644, 40, "#FBFBF2", LINE, 8, 1)
b += circ(98, y + 22, 11, "#C9C9B8")
b += txt(118, y + 27, "Analyst revises once, then hands the decision back to you.", 12, MUT)
render("solution", 800, 320, b, WHITE)

# ============================================================ 3. ARCHITECTURE
b = ""
b += txt(430, 28, "Two independent decisions", 18, INK, "bold", "middle")
# left: relay
b += rect(30, 50, 380, 300, PAPER, LINE, 14)
b += txt(52, 82, "1.  WHERE THE ROOM LIVES", 13, ACCD, "bold")
b += txt(52, 104, "The relay server", 15, INK, "bold")
b += wrap(52, 126, "Hosts communities, channels and messages. Every event is signed and searchable.", 11.5, MUT, 44, 16)
opts = [("Buzz-hosted community", "Easiest. 5 communities, 1yr retention.", True),
        ("Local on your PC", "Free and private. Online only when you are."),
        ("VPS / self-hosted", "Runs 24/7 for a whole team.")]
yy = 176
for o in opts:
    sel = len(o) > 2
    b += rect(52, yy, 336, 50, WHITE if not sel else "#FBFBE4", ACC if sel else LINE, 8, 2 if sel else 1)
    b += circ(72, yy + 25, 7, ACC if sel else "none", LINE if not sel else "none", 1.5)
    b += txt(90, yy + 21, o[0], 12.5, INK, "bold")
    b += txt(90, yy + 38, o[1], 10.8, MUT)
    yy += 58
# right: models
b += rect(440, 50, 380, 300, PAPER, LINE, 14)
b += txt(462, 82, "2.  WHERE THE MODELS RUN", 13, ACCD, "bold")
b += txt(462, 104, "The harnesses", 15, INK, "bold")
b += wrap(462, 126, "What actually produces each agent's reply. Chosen per agent.", 11.5, MUT, 44, 16)
opts2 = [("Local CLIs on your PC", "Claude Code, Codex - your own plans.", True),
         ("Buzz shared compute", "A local model, served free but slower."),
         ("Remote agent or API key", "OpenRouter, Anthropic, OpenAI, a Mac mini.")]
yy = 176
for o in opts2:
    sel = len(o) > 2
    b += rect(462, yy, 336, 50, WHITE if not sel else "#FBFBE4", ACC if sel else LINE, 8, 2 if sel else 1)
    b += circ(482, yy + 25, 7, ACC if sel else "none", LINE if not sel else "none", 1.5)
    b += txt(500, yy + 21, o[0], 12.5, INK, "bold")
    b += txt(500, yy + 38, o[1], 10.8, MUT)
    yy += 58
b += rect(30, 366, 790, 46, "#FFF7E0", "#EAC96A", 10)
b += txt(52, 386, "Consequence:", 12.5, INK, "bold")
b += txt(158, 386, "the relay keeps your rooms online, but the models run on your PC.", 12.5, INK)
b += txt(52, 403, "Shut the laptop and every agent goes offline with it. 24/7 needs both self-hosted.", 12, MUT)
render("arch", 850, 425, b, WHITE)

# ============================================================ 4. UI: HARNESS SCREEN
b = rect(0, 0, 760, 400, "#DCE24A", "none", 0)
b += rect(0, 230, 760, 170, "#E4E7A8", "none", 0)
b += txt(380, 60, "Set up your agent harnesses", 26, INK, "bold", "middle")
b += txt(380, 84, "Buzz checks for command-line harnesses on this machine.", 12, INK2, "normal", "middle")
cards = [("Claude Code", "READY", ACC), ("Codex", "READY", ACC),
         ("Goose", "INSTALL", "#EDEDE0"), ("Buzz", "READY", ACC)]
x = 60
for name, state, col in cards:
    b += circ(x + 80, 210, 78, WHITE, "none")
    b += circ(x + 80, 210, 66, WHITE)
    b += hexagon(x + 80, 186, 15, INK if state == "READY" else "#B9B9A8")
    b += txt(x + 80, 226, name, 13, INK, "bold", "middle")
    b += rect(x + 45, 238, 70, 20, col, "none", 10)
    b += txt(x + 80, 252, state, 9.5, INK if state == "READY" else MUT, "bold", "middle")
    x += 172
b += rect(330, 330, 100, 32, INK, "none", 16)
b += txt(380, 351, "Next", 13, WHITE, "bold", "middle")
render("ui_harness", 760, 400, b, "#DCE24A")

# ============================================================ 5. UI: ADD AGENT
b = rect(0, 0, 760, 430, "#ECECE2", "none", 0)
b += rect(30, 20, 700, 390, WHITE, LINE, 12)
b += txt(56, 52, "Add agent", 18, INK, "bold")
b += txt(706, 52, "x", 16, MUT, "normal", "end")
b += rect(56, 74, 150, 34, INK, "none", 8)
b += txt(131, 96, "+  Create agent", 12, WHITE, "bold", "middle")
b += rect(56, 116, 150, 30, WHITE, LINE, 8, 1)
b += txt(131, 136, "Import", 12, MUT, "normal", "middle")

fx = 236
b += txt(fx, 92, "Agent name", 11, MUT, "bold")
b += rect(fx, 100, 460, 30, WHITE, LINE, 6, 1.2)
b += txt(fx + 12, 120, "Analyst", 12.5, INK, font=FM)
b += txt(fx, 152, "Agent instructions   (this is the system prompt)", 11, MUT, "bold")
b += rect(fx, 160, 460, 74, "#FAFAF2", LINE, 6, 1.2)
for i, ln in enumerate(["You are the Analyst.",
                        "Read only from .buzz/review-project/ ...",
                        "Cite the exact clause behind every claim."]):
    b += txt(fx + 12, 180 + i * 18, ln, 10.5, INK2, font=FM)
b += txt(fx, 256, "AI configuration", 11, MUT, "bold")
b += rect(fx, 264, 226, 28, "#EFEFE4", LINE, 6, 1)
b += txt(fx + 113, 283, "Use agent defaults", 11, MUT, "normal", "middle")
b += rect(fx + 234, 264, 226, 28, WHITE, INK, 6, 1.6)
b += txt(fx + 347, 283, "Customize for this agent", 11, INK, "bold", "middle")
b += txt(fx, 314, "Agent harness", 11, MUT, "bold")
b += rect(fx, 322, 226, 28, WHITE, ACCD, 6, 1.6)
b += txt(fx + 12, 341, "Claude Code", 11.5, INK, "bold")
b += txt(fx + 214, 341, "v", 10, MUT, "normal", "end")
b += txt(fx + 246, 314, "Run on", 11, MUT, "bold")
b += rect(fx + 234, 322, 226, 28, WHITE, ACCD, 6, 1.6)
b += txt(fx + 246, 341, "This computer", 11.5, INK, "bold")
b += txt(fx, 372, "Who can send instructions", 11, MUT, "bold")
b += rect(fx, 380, 226, 26, WHITE, LINE, 6, 1.2)
b += txt(fx + 12, 398, "Only me (default)", 11, INK2)
b += rect(fx + 340, 378, 120, 30, ACC, "none", 15)
b += txt(fx + 400, 398, "Add agent", 12, INK, "bold", "middle")
render("ui_agent", 760, 430, b, "#ECECE2")

# ============================================================ 6. UI: CHANNEL THREAD
b = rect(0, 0, 800, 348, WHITE, "none", 0)
b += rect(0, 0, 200, 348, "#1B1B14", "none", 0)
b += txt(20, 36, "review-workspace", 13, ACC, "bold")
b += txt(20, 74, "CHANNELS", 9.5, "#7A7A66", "bold")
for i, (nm, on) in enumerate([("# general", False), ("# review-room", True), ("# notes", False)]):
    if on:
        b += rect(10, 84 + i * 26, 180, 24, "#33331F", "none", 6)
    b += txt(22, 101 + i * 26, nm, 12, ACC if on else "#A5A594", "bold" if on else "normal")
b += txt(20, 190, "AGENTS", 9.5, "#7A7A66", "bold")
for i, (nm, col) in enumerate([("Analyst", BLUE), ("Critic", ACCD)]):
    b += circ(28, 204 + i * 28, 8, col)
    b += txt(46, 209 + i * 28, nm, 12, "#D8D8C6")
    b += circ(180, 204 + i * 28, 4, "#5FC97E")

b += rect(200, 0, 600, 44, WHITE, "none", 0)
b += f'<line x1="200" y1="44" x2="800" y2="44" stroke="{LINE}" stroke-width="1.5"/>'
b += txt(224, 29, "# review-room", 14, INK, "bold")
b += txt(776, 29, "3 members", 11, MUT, "normal", "end")

msgs = [
    (HONEY, "You", "10:02",
     "@Analyst assess the document in cases/ then request a rebuttal.", None),
    (BLUE, "Analyst", "10:03",
     "1. Eligibility rests on clause 4.2 (cases/brief.md)", "@Critic please rebut - points 1 and 3 least certain."),
    (ACCD, "Critic", "10:05",
     "HIGH - point 1 conflicts with reference/policy.md line 88.", "@Analyst final judgement rests with a human."),
]
y = 64
for col, who, tm, l1, l2 in msgs:
    b += circ(226, y + 12, 11, col)
    b += txt(248, y + 8, who, 12.5, INK, "bold")
    b += txt(248 + len(who) * 7.6 + 10, y + 8, tm, 10, MUT)
    b += txt(248, y + 28, l1, 11.5, INK2)
    if l2:
        b += txt(248, y + 46, l2, 11.5, ACCD, "bold")
    y += 74 if l2 else 56
b += rect(222, y + 4, 554, 34, "#FAFAF2", LINE, 8, 1.2)
b += txt(238, y + 26, "Message #review-room", 11.5, "#A8A896")
b += rect(222, y + 50, 554, 30, "#FFF7E0", "#EAC96A", 8, 1.2)
b += txt(238, y + 70, "One prompt drove both agents. The whole exchange lives in this thread.", 11, INK2, "bold")
render("ui_channel", 800, 348, b, WHITE)

# ============================================================ 7. WORKFLOW SEQUENCE
b = ""
b += txt(420, 26, "One message, four turns, one thread", 17, INK, "bold", "middle")
lanes = [("You", HONEY, 70), ("Analyst  (Claude Code)", BLUE, 300), ("Critic  (Codex)", ACCD, 620)]
for nm, col, x in lanes:
    b += circ(x, 66, 17, col)
    b += txt(x, 100, nm, 12, INK, "bold", "middle")
    b += f'<line x1="{x}" y1="112" x2="{x}" y2="400" stroke="{LINE}" stroke-width="2" stroke-dasharray="4 5"/>'
steps = [
    (70, 300, 150, "1", "Single instruction to both agents", INK),
    (300, 620, 215, "2", "Assessment posted, then @mentions the Critic", BLUE),
    (620, 300, 280, "3", "Objections with clause, source file, severity", ACCD),
    (300, 70, 345, "4", "One revision, then back to you", BLUE),
]
for x1, x2, y, n, label, col in steps:
    b += arrow(x1 + (20 if x2 > x1 else -20), y, x2 + (-20 if x2 > x1 else 20), y, col, 2.5)
    mx = (x1 + x2) / 2
    b += txt(mx, y - 16, label, 11.5, INK2, "normal", "middle")
    b += circ(x1, y, 12, col)
    b += txt(x1, y + 4, n, 12, WHITE, "bold", "middle")
b += rect(60, 372, 760, 44, "#F1F5EA", "#C3CFA8", 10)
b += txt(80, 392, "Guardrail:", 12.5, INK, "bold")
b += txt(158, 392, "both prompts cap the exchange at one rebuttal and one revision.", 12.5, INK2)
b += txt(80, 409, "Without that limit the two agents ping-pong forever and burn tokens.", 11.5, MUT)
render("flow", 880, 430, b, WHITE)

# ============================================================ 8. TERMINAL
def terminal(name, title, lines, w=760, h=None):
    lh = 22
    h = h or (70 + lh * len(lines))
    b = rect(0, 0, w, h, "#12120C", "none", 12)
    b += rect(0, 0, w, 34, "#26261B", "none", 12)
    b += rect(0, 22, w, 12, "#26261B", "none", 0)
    for i, c in enumerate(["#E2574C", "#F2B705", "#5FC97E"]):
        b += circ(22 + i * 20, 17, 6, c)
    b += txt(w / 2, 22, title, 11.5, "#B9B9A6", "bold", "middle")
    y = 58
    for kind, s in lines:
        col = {"c": ACC, "o": "#C9C9B4", "e": "#F08579", "g": "#5FC97E", "m": "#7E7E6C"}[kind]
        pre = "PS> " if kind == "c" else ""
        b += txt(24, y, pre + s, 12.5, col, "bold" if kind == "c" else "normal", font=FM)
        y += lh
    render(name, w, h, b, "none")


terminal("term_prep", "Windows PowerShell", [
    ("c", "Set-ExecutionPolicy -Scope CurrentUser RemoteSigned"),
    ("m", "   confirm at the prompt when asked"),
    ("c", "node --version"),
    ("g", "v24.18.1"),
    ("c", "npm --version"),
    ("g", "11.16.0"),
    ("c", "git --version"),
    ("g", "git version 2.47.0.windows.1"),
])

terminal("term_install", "Windows PowerShell", [
    ("c", "npm install -g @anthropic-ai/claude-code"),
    ("o", "added 2 packages in 4s"),
    ("e", "npm warn allow-scripts  1 package has install scripts not yet covered"),
    ("c", "npm approve-scripts --allow-scripts-pending"),
    ("c", "npm install -g @openai/codex"),
    ("c", "claude --version"),
    ("g", "2.1.229 (Claude Code)"),
    ("c", "codex --version"),
    ("g", "codex-cli 0.147.0"),
])

terminal("term_env", "Windows PowerShell", [
    ("m", "# check whether an external gateway is overriding your plan"),
    ("c", "$env:ANTHROPIC_API_KEY"),
    ("c", "$env:ANTHROPIC_BASE_URL"),
    ("m", "# clear them permanently, then reopen PowerShell"),
    ("c", '[Environment]::SetEnvironmentVariable("ANTHROPIC_API_KEY",$null,"User")'),
    ("c", '[Environment]::SetEnvironmentVariable("ANTHROPIC_BASE_URL",$null,"User")'),
], w=830)

# ============================================================ 9. FOLDER TREE
b = rect(0, 0, 560, 300, "#FAFAF2", LINE, 12)
rows = [(0, ".buzz/", "folder", "the workspace Buzz maintains on your PC"),
        (1, "AGENTS.md", "file", "layout, guidelines, active agents"),
        (1, "review-project/", "folder", ""),
        (2, "reference/", "folder", "facts the agents check claims against"),
        (2, "cases/", "folder", "the document under review"),
        (2, "output/", "folder", "where findings get written")]
y = 44
for depth, nm, kind, note in rows:
    x = 32 + depth * 26
    b += (hexagon(x + 7, y - 5, 7, ACC) if kind == "folder"
          else rect(x, y - 12, 13, 15, WHITE, "#B9B9A8", 2, 1.2))
    b += txt(x + 22, y, nm, 13, INK, "bold", font=FM)
    if note:
        b += txt(250, y, note, 11, MUT)
    y += 34
b += rect(24, 246, 512, 40, "#FFF7E0", "#EAC96A", 8)
b += txt(40, 263, "Global Claude Code / Codex skills and MCP servers load automatically.", 11.5, INK2, "bold")
b += txt(40, 279, "Project-scoped skills do not - name them in the message or the instructions.", 11, MUT)
render("tree", 560, 300, b, "none")

# ============================================================ 10. ROADMAP
b = ""
phases = [("A", "Prepare\nWindows", "Policy, Node, Git"),
          ("B", "Install\nthe CLIs", "npm + sign in"),
          ("C", "Set up\nBuzz", "Identity, community"),
          ("D", "Create\nagents", "Two roles, two models"),
          ("E", "Run the\nworkflow", "One prompt, one thread")]
x = 40
for i, (letter, title, sub) in enumerate(phases):
    cx = x + 70
    b += hexagon(cx, 72, 46, ACC if i < 3 else "#EAEF9A", INK, 2.5)
    b += txt(cx, 82, letter, 30, INK, "bold", "middle")
    for j, ln in enumerate(title.split("\n")):
        b += txt(cx, 146 + j * 18, ln, 14, INK, "bold", "middle")
    b += txt(cx, 186, sub, 11, MUT, "normal", "middle")
    if i < 4:
        b += arrow(cx + 54, 72, cx + 132, 72, "#B9B9A8", 3, head=11)
    x += 186
render("roadmap", 990, 210, b, WHITE)

# ============================================================ 11. BENEFIT ICONS (hex marks)
for nm, glyph, col in [("hex_acc", "", ACC)]:
    b = hexagon(60, 60, 52, col, INK, 3)
    render(nm, 120, 120, b, "none")

# ============================================================ 12. TITLE MOTIF
b = ""
positions = [(120, 80, 62), (232, 145, 62), (120, 210, 62), (8, 145, 62),
             (232, 15, 62), (8, 15, 62), (232, 275, 62), (8, 275, 62), (120, 340, 62)]
for i, (cx, cy, r) in enumerate(positions):
    fill = ACC if i in (0, 3, 6) else "none"
    op = [1, 0.55, 0.3][i % 3]
    b += f'<g opacity="{op}">' + hexagon(cx, cy, r, fill, ACC, 2.5) + '</g>'
render("motif", 300, 420, b, "none")
print("done")
