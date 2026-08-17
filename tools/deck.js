const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";           // 13.33 x 7.5
pres.author = "Buzz Setup Guide";
pres.title = "Running Claude Code and Codex as One Team in Buzz";

const INK = "16160F", INK2 = "2E2E22", ACC = "D6DE3A", ACCD = "7E8515",
      HONEY = "C98A05", PAPER = "F7F7EE", MUT = "6E6E60", LINE = "DDDDCD",
      RED = "C0392B", BLUE = "42618F", WHITE = "FFFFFF", CARD = "FBFBF4";

const FB = "Calibri";                  // body
const FH = "Calibri";                  // headings
const FM = "Courier New";              // code

const W = 13.33, H = 7.5, M = 0.62, CW = W - M * 2;
let pageNo = 0;

// ---------------------------------------------------------------- helpers
function hexShape(s, x, y, size, fill, lineOpt) {
  s.addShape(pres.ShapeType.hexagon, {
    x, y, w: size, h: size * 0.88, fill: { color: fill },
    line: lineOpt || { color: INK, width: 1.5 }, rotate: 0,
  });
}

function chrome(s, opts = {}) {
  pageNo++;
  if (opts.dark) return;
  s.addShape(pres.ShapeType.hexagon, {
    x: M, y: H - 0.52, w: 0.15, h: 0.13, fill: { color: ACC }, line: { color: ACC, width: 0 },
  });
  s.addText(String(pageNo), {
    x: W - M - 0.6, y: H - 0.58, w: 0.6, h: 0.25, align: "right",
    fontSize: 9, color: "A9A99A", fontFace: FB,
  });
}

function head(s, eyebrow, title, opts = {}) {
  if (eyebrow) {
    s.addText(eyebrow.toUpperCase(), {
      x: M, y: 0.34, w: CW, h: 0.26, fontSize: 11, bold: true,
      color: opts.eyeColor || ACCD, fontFace: FB, charSpacing: 1.4, margin: 0,
    });
  }
  s.addText(title, {
    x: M, y: eyebrow ? 0.6 : 0.45, w: CW, h: 0.72,
    fontSize: opts.size || 30, bold: true, color: opts.color || INK,
    fontFace: FH, margin: 0, valign: "top",
  });
}

function newSlide(eyebrow, title, opts = {}) {
  const s = pres.addSlide();
  if (opts.bg) s.background = { color: opts.bg };
  chrome(s, opts);
  head(s, eyebrow, title, opts);
  return s;
}

function card(s, x, y, w, h, title, body, opts = {}) {
  s.addShape(pres.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.08,
    fill: { color: opts.fill || CARD },
    line: { color: opts.line || LINE, width: 1 },
  });
  let ty = y + 0.16;
  if (opts.num !== undefined) {
    s.addShape(pres.ShapeType.hexagon, {
      x: x + 0.2, y: ty + 0.02, w: 0.42, h: 0.37,
      fill: { color: opts.numFill || ACC }, line: { color: INK, width: 1 },
    });
    s.addText(String(opts.num), {
      x: x + 0.2, y: ty + 0.02, w: 0.42, h: 0.37, align: "center", valign: "middle",
      fontSize: 12, bold: true, color: INK, fontFace: FB, margin: 0,
    });
  }
  const tx = opts.num !== undefined ? x + 0.74 : x + 0.24;
  const tw = w - (opts.num !== undefined ? 0.98 : 0.48);
  s.addText(title, {
    x: tx, y: ty - 0.02, w: tw, h: 0.34, fontSize: opts.tsize || 14, bold: true,
    color: opts.tcolor || INK, fontFace: FH, margin: 0, valign: "middle",
  });
  if (body) {
    s.addText(body, {
      x: x + 0.24, y: ty + 0.36, w: w - 0.48, h: h - 0.62,
      fontSize: opts.bsize || 11.5, color: opts.bcolor || MUT, fontFace: FB,
      margin: 0, valign: "top", lineSpacingMultiple: 1.15,
    });
  }
}

function codeBox(s, x, y, w, h, lines, opts = {}) {
  s.addShape(pres.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.06,
    fill: { color: opts.dark ? "12120C" : "F2F2E6" },
    line: { color: opts.dark ? "12120C" : "DCDCCB", width: 1 },
  });
  s.addText(lines.join("\n"), {
    x: x + 0.18, y: y + 0.13, w: w - 0.36, h: h - 0.26,
    fontSize: opts.size || 11.5, fontFace: FM,
    color: opts.dark ? ACC : INK2, margin: 0, valign: "top",
    lineSpacingMultiple: opts.ls || 1.16,
  });
}

function note(s, x, y, w, text, opts = {}) {
  const h = opts.h || 0.62;
  s.addShape(pres.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.06,
    fill: { color: opts.fill || "FDF6E0" },
    line: { color: opts.line || "E7C86A", width: 1 },
  });
  s.addText(text, {
    x: x + 0.26, y: y + 0.09, w: w - 0.52, h: h - 0.18,
    fontSize: opts.size || 11.5, color: INK2, fontFace: FB,
    margin: 0, valign: "middle", lineSpacingMultiple: 1.1,
  });
}

function dataTable(s, x, y, w, rows, colW, opts = {}) {
  const body = rows.map((r, i) =>
    r.map((c) => ({
      text: c,
      options: {
        fontSize: opts.size || 11.5,
        bold: i === 0,
        color: i === 0 ? WHITE : INK2,
        fill: { color: i === 0 ? INK : (i % 2 ? WHITE : "F7F7EE") },
        fontFace: FB,
        valign: "middle",
        margin: [0.07, 0.12, 0.07, 0.12],
      },
    }))
  );
  s.addTable(body, {
    x, y, w, colW, border: { type: "solid", color: LINE, pt: 0.75 },
    rowH: opts.rowH || 0.3, autoPage: false,
  });
}

function sectionSlide(letter, title, sub, bullets) {
  const s = pres.addSlide();
  s.background = { color: INK };
  chrome(s, { dark: true });
  s.addShape(pres.ShapeType.hexagon, {
    x: 0.95, y: 2.55, w: 2.2, h: 1.95, fill: { color: ACC }, line: { color: ACC, width: 0 },
  });
  s.addText(letter, {
    x: 0.95, y: 2.55, w: 2.2, h: 1.95, align: "center", valign: "middle",
    fontSize: 74, bold: true, color: INK, fontFace: FH, margin: 0,
  });
  // faint motif hexes
  [[11.1, 1.0, 1.5], [12.2, 2.25, 1.5], [11.1, 3.5, 1.5], [12.2, 4.75, 1.5]].forEach(([hx, hy, hs]) => {
    s.addShape(pres.ShapeType.hexagon, {
      x: hx, y: hy, w: hs, h: hs * 0.88, fill: { color: INK },
      line: { color: "3C3C28", width: 1.5 },
    });
  });
  s.addText("PHASE " + letter, {
    x: 3.7, y: 2.5, w: 7.0, h: 0.3, fontSize: 12, bold: true, color: ACC,
    fontFace: FB, charSpacing: 1.6, margin: 0,
  });
  s.addText(title, {
    x: 3.7, y: 2.78, w: 7.0, h: 0.66, fontSize: 34, bold: true, color: WHITE,
    fontFace: FH, margin: 0,
  });
  s.addText(sub, {
    x: 3.7, y: 3.5, w: 6.9, h: 0.95, fontSize: 13.5, color: "B7B7A4",
    fontFace: FB, margin: 0, valign: "top", lineSpacingMultiple: 1.18,
  });
  if (bullets) {
    s.addText(bullets.map((b, i) => ({
      text: b, options: { bullet: true, breakLine: i < bullets.length - 1 },
    })), {
      x: 3.78, y: 4.6, w: 6.9, h: 1.1, fontSize: 12, color: "8E8E7C",
      fontFace: FB, margin: 0, paraSpaceAfter: 4,
    });
  }
  return s;
}

function imgSlide(eyebrow, title, path, imgOpts, caption) {
  const s = newSlide(eyebrow, title);
  s.addImage(Object.assign({ path }, imgOpts));
  if (caption) {
    s.addText(caption, {
      x: M, y: H - 0.92, w: CW - 0.8, h: 0.35, fontSize: 10.5, italic: true,
      color: MUT, fontFace: FB, margin: 0,
    });
  }
  return s;
}

// ================================================================ 1 TITLE
{
  const s = pres.addSlide();
  s.background = { color: INK };
  s.addImage({ path: "img/motif.png", x: 10.15, y: 0.0, w: 3.0, h: 4.2, transparency: 30 });
  s.addText("A COMPLETE SETUP MANUAL  ·  WINDOWS", {
    x: M + 0.15, y: 1.75, w: 9.0, h: 0.3, fontSize: 12.5, bold: true,
    color: ACC, fontFace: FB, charSpacing: 2, margin: 0,
  });
  s.addText("Running Claude Code and\nCodex as One Team in Buzz", {
    x: M + 0.15, y: 2.15, w: 9.2, h: 1.9, fontSize: 40, bold: true,
    color: WHITE, fontFace: FH, margin: 0, lineSpacingMultiple: 1.05,
  });
  s.addText("Consolidating the output of several AI agents — and the reasoning behind every decision — into one searchable channel.", {
    x: M + 0.15, y: 4.15, w: 8.6, h: 0.8, fontSize: 15, color: "AEAE9C",
    fontFace: FB, margin: 0, lineSpacingMultiple: 1.2,
  });
  const chips = ["Buzz by Block", "Claude Code", "Codex", "Windows 10 / 11"];
  let cx = M + 0.15;
  chips.forEach((c) => {
    const w = 0.28 + c.length * 0.105;
    s.addShape(pres.ShapeType.roundRect, {
      x: cx, y: 5.25, w, h: 0.4, rectRadius: 0.2,
      fill: { color: INK }, line: { color: "4A4A33", width: 1.2 },
    });
    s.addText(c, {
      x: cx, y: 5.25, w, h: 0.4, align: "center", valign: "middle",
      fontSize: 11, color: ACC, fontFace: FB, margin: 0,
    });
    cx += w + 0.16;
  });
  s.addText("Prepared for readers who have never used Buzz, Claude Code or Codex before.", {
    x: M + 0.15, y: 6.25, w: 9.0, h: 0.3, fontSize: 11, color: "6E6E5C",
    fontFace: FB, margin: 0,
  });
  s.addNotes("Introduce the deck: this is an end-to-end manual. Nothing is assumed beyond a Windows PC and accounts for Claude and ChatGPT.");
}

// ================================================================ 2 AGENDA
{
  const s = newSlide("Contents", "What this deck covers");
  const items = [
    ["Why", "The problem, and why scattered agent output costs you time"],
    ["What", "What Buzz is, and how it treats agents as teammates"],
    ["Benefits", "What the system gives you that separate tools cannot"],
    ["How", "The architecture: where rooms live, where models run"],
    ["Setup", "Five phases, every command, every screen"],
    ["Support", "Troubleshooting, known limits, and a final checklist"],
  ];
  const cw = (CW - 0.4) / 2, ch = 1.0;
  items.forEach((it, i) => {
    const x = M + (i % 2) * (cw + 0.4);
    const y = 1.62 + Math.floor(i / 2) * (ch + 0.32);
    card(s, x, y, cw, ch, it[0], it[1], { num: i + 1, bsize: 11.5 });
  });
  note(s, M, 5.78, CW, "Follow the phases in order. Each one ends in a state you can verify before moving on — that is what keeps a first-time install from going sideways.", { h: 0.62 });
  s.addNotes("Walk through the six blocks quickly. Emphasise the verify-as-you-go structure.");
}

// ================================================================ 3 INTRO
{
  const s = newSlide("Introduction", "What is Buzz?");
  s.addText([
    { text: "Buzz is an open-source, self-hostable workspace, released by Block, where humans and AI agents share the same rooms.", options: { bold: true, breakLine: true, color: INK } },
    { text: "\n", options: { breakLine: true, fontSize: 6 } },
    { text: "It looks and behaves like Slack. The difference is that an AI agent is not a bot you call — it is a member of the channel, with its own identity key, its own system prompt, and its own place in the conversation. You @mention it exactly as you would a colleague.", options: { breakLine: true } },
    { text: "\n", options: { breakLine: true, fontSize: 6 } },
    { text: "Underneath, Buzz runs on a Nostr relay, so every message, decision and hand-off is a signed, searchable event rather than a chat log that disappears into one vendor's cloud.", options: {} },
  ], {
    x: M, y: 1.5, w: 6.15, h: 2.85, fontSize: 12.5, color: MUT, fontFace: FB,
    margin: 0, valign: "top", lineSpacingMultiple: 1.22,
  });
  const facts = [
    ["Built by", "Block — open source, free to use"],
    ["Runs", "Locally, self-hosted, or on a Buzz-hosted relay"],
    ["Connects", "Claude Code, Codex, Goose, Cursor, local models"],
  ];
  let fy = 4.55;
  facts.forEach((f) => {
    s.addText(f[0].toUpperCase(), {
      x: M, y: fy, w: 1.5, h: 0.3, fontSize: 10, bold: true, color: ACCD,
      fontFace: FB, margin: 0, valign: "middle", charSpacing: 0.8,
    });
    s.addText(f[1], {
      x: M + 1.55, y: fy, w: 4.55, h: 0.3, fontSize: 12, color: INK2,
      fontFace: FB, margin: 0, valign: "middle",
    });
    fy += 0.46;
  });
  s.addImage({ path: "img/solution.png", x: 7.0, y: 1.55, w: 5.71, h: 2.28 });
  note(s, 7.0, 4.05, 5.71,
    "One thread holds the instruction, both agents' work, and the reasoning behind the outcome.",
    { h: 0.7, fill: "F2F5EA", line: "C3CFA8" });
  s.addNotes("Key framing: agents as teammates, not tools. Signed events mean the record is auditable.");
}

// ================================================================ 4 PROBLEM
{
  const s = newSlide("Problem statement", "AI output fragments across tools");
  s.addImage({ path: "img/problem.png", x: M + 0.9, y: 1.5, w: 8.4, h: 3.47 });
  s.addText([
    { text: "Each agent runs fine on its own.", options: { bold: true, color: INK, breakLine: true } },
    { text: "The trouble starts afterwards. Results end up locked inside whichever tool produced them, so there is no way to search across them, and no natural way to carry work begun in one tool over into another.", options: { breakLine: true } },
    { text: "\n", options: { breakLine: true, fontSize: 8 } },
    { text: "Your feedback scatters the same way. Weeks later, the question “why did we decide that?” has no single place to be answered.", options: {} },
  ], {
    x: 9.6, y: 1.55, w: 3.1, h: 3.4, fontSize: 12, color: MUT, fontFace: FB,
    margin: 0, valign: "top", lineSpacingMultiple: 1.2,
  });
  note(s, M, 5.3, CW,
    "The problem is not agent capability. It is that capability without a shared record produces work nobody can retrace — and a decision you cannot retrace is a decision you cannot defend.",
    { h: 0.72, fill: "FBEDEC", line: "E9B8B3" });
  s.addNotes("State the problem plainly before offering the solution. Three tools, three memories, no shared search.");
}

// ================================================================ 5 COST
{
  const s = newSlide("Problem statement", "What fragmentation actually costs");
  const items = [
    ["Lost reasoning", "The decision survives; the argument behind it does not. Reconstructing it means re-reading three tools — if the history is even still there.", RED],
    ["Repeated work", "Context that one agent already established has to be re-explained to the next, every time you switch tools.", HONEY],
    ["No second opinion", "An agent asked to check its own work defends it. Without a second agent, nothing independently challenges the first answer.", BLUE],
  ];
  const cw = (CW - 0.6) / 3;
  items.forEach((it, i) => {
    const x = M + i * (cw + 0.3);
    s.addShape(pres.ShapeType.roundRect, {
      x, y: 1.62, w: cw, h: 2.75, rectRadius: 0.08,
      fill: { color: CARD }, line: { color: LINE, width: 1 },
    });
    s.addShape(pres.ShapeType.hexagon, {
      x: x + 0.3, y: 1.9, w: 0.55, h: 0.48, fill: { color: it[2] }, line: { color: it[2], width: 0 },
    });
    s.addText(it[0], {
      x: x + 0.3, y: 2.55, w: cw - 0.6, h: 0.38, fontSize: 15, bold: true,
      color: INK, fontFace: FH, margin: 0,
    });
    s.addText(it[1], {
      x: x + 0.3, y: 2.98, w: cw - 0.6, h: 1.2, fontSize: 11.5, color: MUT,
      fontFace: FB, margin: 0, valign: "top", lineSpacingMultiple: 1.18,
    });
  });
  s.addText("The system in this deck addresses all three by keeping two differently-modelled agents in one auditable thread.", {
    x: M, y: 4.65, w: CW, h: 0.4, fontSize: 13, italic: true, color: INK2,
    fontFace: FB, margin: 0,
  });
  dataTable(s, M, 5.25, CW, [
    ["Symptom", "Root cause", "What fixes it"],
    ["Cannot search across results", "Each tool owns its own history", "One shared, signed event log"],
    ["Cannot continue work elsewhere", "Context does not travel", "One thread, shared context"],
    ["Cannot trust a single answer", "Self-review is not review", "A second agent on a second model"],
  ], [4.2, 3.85, 4.02], { rowH: 0.32 });
  s.addNotes("Three costs, then map each to its fix. This slide justifies the whole exercise.");
}

// ================================================================ 6 SLACK VS BUZZ
{
  const s = newSlide("The core idea", "Slack can do this too — what differs is where it runs");
  s.addText("The question is not capability. It is execution location and prerequisites.", {
    x: M, y: 1.42, w: CW, h: 0.32, fontSize: 13, italic: true, color: MUT, fontFace: FB, margin: 0,
  });
  dataTable(s, M, 1.9, CW, [
    ["", "Slack official apps", "Slack custom agents", "Buzz managed harness"],
    ["What is it", "An off-the-shelf app built by the vendor", "An app you build yourself", "The CLI on your own PC, as a channel member"],
    ["Where it runs", "The vendor's cloud", "Wherever you decide", "Your own computer"],
    ["Prerequisites", "Vendor plan plus a connected repo", "App development and a backend to run", "Buzz Desktop plus that CLI installed"],
    ["Multi-role agents", "Only what the app exposes", "Possible, but you build it", "Separated by name and system prompt"],
    ["Ecosystem", "Mature mobile, admin, integrations", "The Slack platform as-is", "Early access; mobile still in development"],
    ["Choose it when", "You are cloud-coding on a connected repo", "You need something bespoke and will build it", "You want local CLIs in several distinct roles"],
  ], [1.85, 3.3, 3.0, 3.92], { rowH: 0.52, size: 11 });
  note(s, M, 5.92, CW, "Buzz uses the Claude Code and Codex already installed on your machine — your own plans, your own skills, your own MCP servers, your own files.", { h: 0.6 });
  s.addNotes("This is the comparison slide from the source video, translated. Emphasise: local execution is the differentiator.");
}

// ================================================================ 7 BENEFITS
{
  const s = newSlide("Benefits", "What this system gives you");
  const bens = [
    ["One searchable record", "Every message, hand-off and revision is a signed event in one thread — including the reasoning, not just the conclusion."],
    ["Genuine second opinions", "Two agents on two different models. The reviewer has no stake in defending the first answer."],
    ["Your own environment", "Runs the CLIs on your machine, with your subscriptions, your skills and your MCP servers already attached."],
    ["Roles without new code", "A new specialist is a name plus a system prompt — not an app to build and host."],
    ["Model freedom", "Claude Code, Codex, Goose, Cursor, OpenRouter, or a local model served from your own GPU."],
    ["Free and open source", "No per-seat licence. Self-host it and the storage and retention limits disappear entirely."],
  ];
  const cw = (CW - 0.5) / 3, ch = 1.98;
  bens.forEach((b, i) => {
    const x = M + (i % 3) * (cw + 0.25);
    const y = 1.6 + Math.floor(i / 3) * (ch + 0.28);
    s.addShape(pres.ShapeType.roundRect, {
      x, y, w: cw, h: ch, rectRadius: 0.08,
      fill: { color: i < 3 ? "F6F8E4" : CARD }, line: { color: i < 3 ? "CFD68A" : LINE, width: 1 },
    });
    s.addShape(pres.ShapeType.hexagon, {
      x: x + 0.26, y: y + 0.24, w: 0.4, h: 0.35, fill: { color: ACC }, line: { color: INK, width: 1 },
    });
    s.addText(b[0], {
      x: x + 0.78, y: y + 0.19, w: cw - 1.0, h: 0.45, fontSize: 13.5, bold: true,
      color: INK, fontFace: FH, margin: 0, valign: "middle",
    });
    s.addText(b[1], {
      x: x + 0.26, y: y + 0.72, w: cw - 0.52, h: 1.1, fontSize: 11, color: MUT,
      fontFace: FB, margin: 0, valign: "top", lineSpacingMultiple: 1.16,
    });
  });
  note(s, M, 6.15, CW, "Trade-off worth stating up front: multi-agent threads share context on every turn, so token usage is noticeably higher than working with one agent.", { h: 0.58 });
  s.addNotes("Six benefits. End honestly with the token cost so the audience is not surprised later.");
}

// ================================================================ 8 ARCHITECTURE
{
  const s = imgSlide("How it works", "Two decisions to keep straight",
    "img/arch.png", { x: 1.87, y: 1.55, w: 9.6, h: 4.8 },
    "Confusing these two is the most common source of trouble for new users.");
  s.addNotes("Relay = where the rooms live. Harness = where the models run. They are independent choices.");
}

// ================================================================ 9 VOCABULARY
{
  const s = newSlide("How it works", "The vocabulary you need");
  dataTable(s, M, 1.55, CW, [
    ["Term", "What it means", "Why you care"],
    ["Relay server", "The backend hosting your communities, channels and messages, built on a Nostr relay.", "You choose where it runs: Buzz-hosted, local, or your own VPS."],
    ["Community", "An isolated workspace with its own Buzz address.", "The hosted tier allows five per account — permanently."],
    ["Channel", "A room inside a community, public or private.", "Humans and agents sit in it together."],
    ["Agent", "A named participant with its own key and system prompt.", "This is what you @mention to give work to."],
    ["Harness", "The CLI or API that actually produces the agent's replies.", "Claude Code, Codex, Goose, Cursor, a local model, an API key."],
    ["ACP", "Agent Client Protocol — how Buzz drives an installed CLI.", "It is why a local CLI can behave like a chat member."],
    ["Identity key", "Your Nostr keypair, generated at first launch.", "It is your account. Lose the private half and you lose access."],
  ], [1.9, 5.4, 4.77], { rowH: 0.55, size: 11 });
  note(s, M, 6.28, CW, "Save the private identity key in a password manager before you go any further. Buzz shows it once.", { h: 0.52, fill: "FBEDEC", line: "E9B8B3" });
  s.addNotes("Do not skip the identity key warning — it is genuinely unrecoverable.");
}

// ================================================================ 10 PREREQS
{
  const s = newSlide("Before you start", "What you need in place");
  const need = [
    ["A Windows 10 or 11 PC", "64-bit. Everything here also works on macOS with equivalent commands.", true],
    ["A Claude plan or API key", "So Claude Code can authenticate. A subscription or an API key both work.", true],
    ["A ChatGPT plan or OpenAI key", "So Codex can authenticate. Needed only for the second agent.", true],
    ["Administrator access", "Not strictly required — every command here runs in user scope.", false],
    ["About 30–45 minutes", "Longer on a clean machine that has neither Node nor Git installed.", false],
  ];
  const cw = (CW - 0.35) / 2;
  need.forEach((n, i) => {
    const x = M + (i % 2) * (cw + 0.35);
    const y = 1.68 + Math.floor(i / 2) * 1.18;
    card(s, x, y, cw, 1.02, n[0], n[2] ? "Required.  " + n[1] : "Optional.  " + n[1], {
      num: i + 1, numFill: n[2] ? ACC : "E8E8D8", bsize: 11,
    });
  });
  note(s, M + cw + 0.35, 4.04, cw,
    "No prior experience with Buzz, Claude Code or Codex is assumed. Every command is given in full.",
    { h: 1.02, fill: "F2F5EA", line: "C3CFA8", size: 12 });
  s.addText("Everything else — Node.js, Git, the two CLIs, the Buzz app — is installed during the phases that follow.", {
    x: M, y: 5.35, w: CW, h: 0.4, fontSize: 12.5, italic: true, color: MUT, fontFace: FB, margin: 0,
  });
  note(s, M, 5.85, CW, "If you are missing one of the two AI subscriptions, you can still complete every phase — create the second agent on an API key or a free local model instead.", { h: 0.66 });
  s.addNotes("Reassure a beginner audience: nothing is assumed, everything gets installed as we go.");
}

// ================================================================ 11 ROADMAP
{
  const s = newSlide("The plan", "Five phases from clean machine to working system");
  s.addImage({ path: "img/roadmap.png", x: M + 0.15, y: 1.75, w: 11.9, h: 2.52 });
  const detail = [
    ["A", "Execution policy, Node.js, Git for Windows"],
    ["B", "npm install both CLIs, approve scripts, sign in"],
    ["C", "Install Buzz, save identity, create a community"],
    ["D", "Two agents, two harnesses, two system prompts"],
    ["E", "One channel, one instruction, one audited thread"],
  ];
  const cw = (CW - 0.4) / 5;
  detail.forEach((d, i) => {
    const x = M + i * (cw + 0.1);
    s.addText(d[1], {
      x, y: 4.5, w: cw, h: 0.9, fontSize: 10.5, color: MUT, fontFace: FB,
      margin: 0, align: "center", valign: "top", lineSpacingMultiple: 1.15,
    });
  });
  note(s, M, 5.65, CW, "Each phase ends with a check you can run. Do not move on until it passes — nearly every failure reported by new users comes from skipping a verification step.", { h: 0.66 });
  s.addNotes("Set expectations: five phases, verify at each boundary.");
}

// ================================================================ 12 SECTION A
sectionSlide("A", "Prepare Windows",
  "Three machine-level prerequisites. Skipping them is what makes Buzz's own installer fail with nothing more useful than “Installation failed.”",
  ["Open the correct PowerShell", "Allow local scripts to run", "Install Node.js and Git for Windows"]);

// ================================================================ 13 A1
{
  const s = newSlide("Phase A  ·  Step 1 and 2", "Open the right shell, then unblock scripts");
  card(s, M, 1.55, 6.0, 1.15, "Open the 64-bit PowerShell",
    "Search the Start menu for PowerShell and open the entry named exactly “Windows PowerShell”. Avoid “Windows PowerShell (x86)” — the 32-bit shell can fetch the wrong architecture. The title bar tells you which one you have.",
    { num: 1, bsize: 10.5 });
  card(s, M, 2.92, 6.0, 1.65, "Allow local scripts to run",
    "Windows blocks PowerShell script files by default. Because npm itself ships as a .ps1 script, this policy stops npm running at all — and with it every CLI install. Fixing it for your user account alone needs no administrator rights.",
    { num: 2, bsize: 10.5 });
  codeBox(s, M, 4.75, 6.0, 0.62, ["Set-ExecutionPolicy -Scope CurrentUser RemoteSigned"], { size: 11 });
  note(s, M, 5.55, 6.0,
    "Answer the Yes/No confirmation at the prompt itself. Typing Y on the next line runs it as a command, and PowerShell will say Y is not recognised — harmless, but nothing was confirmed.",
    { h: 0.95, size: 11 });
  s.addImage({ path: "img/term_prep.png", x: 6.95, y: 1.62, w: 5.76, h: 1.79 });
  card(s, 6.95, 3.62, 5.76, 2.75, "Why this matters more than it looks",
    "This single policy is the root cause of the most confusing failure in the whole setup. When it is active, Buzz's in-app installer fails, npm fails, and neither reports why — you simply see “Installation failed” or a red block of text about profile.ps1.\n\nFix it first and several later problems never appear at all.",
    { bsize: 11.5, fill: "F2F5EA", line: "C3CFA8" });
  s.addNotes("Emphasise: execution policy is the number one cause of mysterious install failures on Windows.");
}

// ================================================================ 14 A2
{
  const s = newSlide("Phase A  ·  Step 3 and 4", "Install Node.js and Git for Windows");
  card(s, M, 1.55, 6.0, 1.5, "Node.js",
    "Both CLIs are distributed through npm, so Node must be present. Check first — if either command is unrecognised, download the LTS installer from nodejs.org and accept the defaults. Node 20 or newer is recommended.",
    { num: 3, bsize: 11 });
  codeBox(s, M, 3.2, 6.0, 0.85, ["node --version", "npm --version"], { size: 11.5 });
  card(s, M, 4.25, 6.0, 1.35, "Git for Windows",
    "Buzz requires Git Bash on Windows; macOS and Linux ship bash already. Install from git-scm.com with the default options.",
    { num: 4, bsize: 11 });
  codeBox(s, M, 5.75, 6.0, 0.55, ["git --version"], { size: 11.5 });
  s.addShape(pres.ShapeType.roundRect, {
    x: 6.95, y: 1.55, w: 5.76, h: 3.35, rectRadius: 0.08,
    fill: { color: "F2F5EA" }, line: { color: "C3CFA8", width: 1.4 },
  });
  s.addText("PHASE A CHECKPOINT", {
    x: 7.25, y: 1.78, w: 5.2, h: 0.3, fontSize: 11, bold: true, color: ACCD,
    fontFace: FB, charSpacing: 1.2, margin: 0,
  });
  s.addText("Do not continue until all three of these print a version number in a freshly opened 64-bit PowerShell window:", {
    x: 7.25, y: 2.12, w: 5.2, h: 0.6, fontSize: 12, color: INK2, fontFace: FB,
    margin: 0, lineSpacingMultiple: 1.15,
  });
  ["node --version", "npm --version", "git --version"].forEach((c, i) => {
    s.addShape(pres.ShapeType.hexagon, {
      x: 7.25, y: 2.85 + i * 0.5, w: 0.3, h: 0.26, fill: { color: ACC }, line: { color: INK, width: 1 },
    });
    s.addText(c, {
      x: 7.68, y: 2.8 + i * 0.5, w: 4.7, h: 0.34, fontSize: 12.5, fontFace: FM,
      color: INK, margin: 0, valign: "middle",
    });
  });
  s.addText("Every later failure in this guide traces back to one of these three being absent.", {
    x: 7.25, y: 4.4, w: 5.2, h: 0.4, fontSize: 11.5, italic: true, color: MUT,
    fontFace: FB, margin: 0,
  });
  note(s, 6.95, 5.12, 5.76,
    "If winget is not recognised on your machine, ignore it — download Node.js and Git from their websites instead. Nothing here depends on it.",
    { h: 0.78, size: 11.5 });
  s.addNotes("Checkpoint slide. Insist the audience actually runs the three checks.");
}

// ================================================================ 15 SECTION B
sectionSlide("B", "Install the agent CLIs",
  "Install them yourself rather than through Buzz's in-app button. Doing it manually shows you the real error messages, which the Buzz interface hides behind a generic notice.",
  ["Install both npm packages", "Approve the blocked install script", "Verify, then sign in to each CLI"]);

// ================================================================ 16 B1
{
  const s = newSlide("Phase B  ·  Step 1 and 2", "Install the packages, then unblock the postinstall");
  card(s, M, 1.55, 6.0, 0.95, "Install both packages", "", { num: 1 });
  codeBox(s, M, 2.15, 6.0, 0.9, [
    "npm install -g @anthropic-ai/claude-code",
    "npm install -g @openai/codex",
  ], { size: 11 });
  card(s, M, 3.25, 6.0, 1.7, "Approve blocked install scripts",
    "Recent npm versions block package postinstall scripts by default. Claude Code relies on one to place its binary, and npm reports this only as an “allow-scripts” warning — so the install looks successful while leaving nothing usable behind.",
    { num: 2, bsize: 11 });
  codeBox(s, M, 5.1, 6.0, 0.9, [
    "npm approve-scripts --allow-scripts-pending",
    "npm install -g @anthropic-ai/claude-code",
  ], { size: 11 });
  note(s, M, 6.15, 6.0, "Approve the Claude Code entry when prompted, then reinstall so the postinstall step actually runs.", { h: 0.55, size: 11 });
  s.addImage({ path: "img/term_install.png", x: 6.95, y: 1.6, w: 5.76, h: 2.05 });
  card(s, 6.95, 3.85, 5.76, 2.85, "Reading the output",
    "“added 2 packages in 4s” on its own is not success. Look underneath it for an npm warn allow-scripts block naming @anthropic-ai/claude-code — that warning is the difference between a working claude command and a CommandNotFoundException five minutes later.\n\nCodex has no such postinstall step, which is why it often works while Claude Code does not.",
    { bsize: 11.5, fill: "FDF6E0", line: "E7C86A" });
  s.addNotes("The allow-scripts warning is easy to miss. Point at it explicitly.");
}

// ================================================================ 17 B2
{
  const s = newSlide("Phase B  ·  Step 3 and 4", "Verify, then authenticate each CLI");
  card(s, M, 1.55, 6.0, 1.0, "Verify both commands resolve",
    "Close PowerShell and open a fresh window first — PATH changes do not reach an already-open shell.",
    { num: 3, bsize: 11 });
  codeBox(s, M, 2.72, 6.0, 0.85, ["claude --version", "codex --version"], { size: 11.5 });
  note(s, M, 3.78, 6.0,
    "Expect output like  2.1.229 (Claude Code)  and  codex-cli 0.147.0.  A CommandNotFoundException here means the install did not complete — go back to step 2.",
    { h: 0.8, size: 11 });
  card(s, M, 4.78, 6.0, 1.0, "Sign in to each CLI",
    "Buzz needs them authenticated, not merely installed. Launch each one once and complete its browser login.",
    { num: 4, bsize: 11 });
  codeBox(s, M, 5.86, 6.0, 0.9, [
    "claude      # browser sign-in, then /exit",
    "codex       # sign in with ChatGPT, then exit",
  ], { size: 11 });
  s.addShape(pres.ShapeType.roundRect, {
    x: 6.95, y: 1.55, w: 5.76, h: 2.35, rectRadius: 0.08,
    fill: { color: "FBEDEC" }, line: { color: "E9B8B3", width: 1.4 },
  });
  s.addText("CHECK WHICH MODEL IS ACTUALLY RUNNING", {
    x: 7.25, y: 1.75, w: 5.2, h: 0.3, fontSize: 10.5, bold: true, color: RED,
    fontFace: FB, charSpacing: 0.8, margin: 0,
  });
  s.addText("When Claude Code starts, its header names the active model. If it shows a third-party model such as openai/gpt-oss-120b:free, alongside a warning that connectors are disabled because an auth source takes precedence, an environment variable is redirecting Claude Code to an external gateway — and your Claude plan is being bypassed. Your Buzz agent would silently run that other model instead.", {
    x: 7.25, y: 2.1, w: 5.2, h: 1.65, fontSize: 11, color: INK2, fontFace: FB,
    margin: 0, valign: "top", lineSpacingMultiple: 1.14,
  });
  s.addImage({ path: "img/term_env.png", x: 6.95, y: 4.05, w: 5.76, h: 1.53 });
  note(s, 6.95, 5.75, 5.76,
    "Reopen PowerShell and run claude again to confirm. If the variables come back, check for an env block inside  .claude\\settings.json.",
    { h: 0.72, size: 11 });
  s.addNotes("This gateway override caught us out during the real install. Worth flagging loudly.");
}

// ================================================================ 18 SECTION C
sectionSlide("C", "Set up Buzz",
  "Install the desktop app, secure your identity key, and create the community that will host your channels.",
  ["Download and install", "Save the identity key", "Detect harnesses and create a community"]);

// ================================================================ 19 C1
{
  const s = newSlide("Phase C  ·  Step 1 and 2", "Install the app and secure your identity");
  card(s, M, 1.55, 6.0, 1.35, "Download the desktop app",
    "Go to buzz.xyz and use “Get the App” in the top right — the download starts immediately, with builds for Windows and macOS. Releases are also published at github.com/block/buzz. Run the installer.",
    { num: 1, bsize: 11 });
  card(s, M, 3.05, 6.0, 1.85, "Generate and save your identity key",
    "On first launch Buzz does not open a chat window. It generates an identity key — a Nostr keypair — and shows the private half once. Copy it into a password manager before continuing. The public half, beginning npub, is what you share so others can invite you.",
    { num: 2, bsize: 11 });
  note(s, M, 5.05, 6.0,
    "There is no recovery process. Losing the private key means losing access to any community you own.",
    { h: 0.68, fill: "FBEDEC", line: "E9B8B3", size: 11.5 });
  s.addShape(pres.ShapeType.roundRect, {
    x: 6.95, y: 1.55, w: 5.76, h: 4.9, rectRadius: 0.08,
    fill: { color: CARD }, line: { color: LINE, width: 1 },
  });
  s.addText("The onboarding wizard, in order", {
    x: 7.25, y: 1.78, w: 5.2, h: 0.38, fontSize: 15, bold: true, color: INK, fontFace: FH, margin: 0,
  });
  const wiz = [
    ["Identity key", "Generated and shown once. Save it."],
    ["Harness detection", "Buzz scans for installed CLIs."],
    ["Default harness", "Which model new agents use by default."],
    ["Community", "Join an existing one, or create your own."],
    ["Starter team", "Three sample agents you will switch off."],
  ];
  let wy = 2.3;
  wiz.forEach((w, i) => {
    s.addShape(pres.ShapeType.hexagon, {
      x: 7.25, y: wy + 0.06, w: 0.42, h: 0.37, fill: { color: ACC }, line: { color: INK, width: 1 },
    });
    s.addText(String(i + 1), {
      x: 7.25, y: wy + 0.06, w: 0.42, h: 0.37, align: "center", valign: "middle",
      fontSize: 11.5, bold: true, color: INK, fontFace: FB, margin: 0,
    });
    s.addText(w[0], {
      x: 7.82, y: wy, w: 4.6, h: 0.28, fontSize: 12.5, bold: true, color: INK, fontFace: FB, margin: 0,
    });
    s.addText(w[1], {
      x: 7.82, y: wy + 0.27, w: 4.6, h: 0.28, fontSize: 11, color: MUT, fontFace: FB, margin: 0,
    });
    wy += 0.82;
  });
  s.addNotes("Walk the wizard in order so nobody is surprised by the sequence.");
}

// ================================================================ 20 C2
{
  const s = newSlide("Phase C  ·  Step 3", "Let Buzz detect your harnesses");
  s.addImage({ path: "img/ui_harness.png", x: M, y: 1.55, w: 6.6, h: 3.47 });
  s.addText("This is the state you are aiming for: Claude Code and Codex both detected, because you installed and signed in to them in Phase B.", {
    x: M, y: 5.2, w: 6.6, h: 0.6, fontSize: 12, color: MUT, fontFace: FB,
    margin: 0, lineSpacingMultiple: 1.15,
  });
  card(s, 7.45, 1.55, 5.26, 1.6, "If they still show as not installed",
    "Detection runs only at startup. Quit Buzz completely — including its system-tray icon, not just the window — and relaunch. Then confirm claude --version and codex --version both respond in a new shell.",
    { bsize: 11.5 });
  card(s, 7.45, 3.3, 5.26, 1.7, "“Skip for now” is safe",
    "Onboarding continues and harnesses can be added later under Settings › Agents. The trade-off: until the CLIs are detected, any agent you create is limited to the built-in Buzz harness, which needs its own API key.",
    { bsize: 11.5 });
  note(s, 7.45, 5.15, 5.26,
    "A harness listed as “adapter missing” means the same thing as “not installed” — Buzz can see no working CLI to attach to.",
    { h: 0.85, size: 11.5 });
  s.addNotes("Common confusion: harnesses do not appear in the Channel Members dialog. They live under Agents.");
}

// ================================================================ 21 C3
{
  const s = newSlide("Phase C  ·  Step 4 and 5", "Choose a default harness, then create a community");
  card(s, M, 1.55, 6.0, 1.5, "Choose a default harness",
    "Pick whichever CLI you use most; it becomes the default for new agents and can be overridden per agent later. Codex suits ChatGPT subscribers, Claude Code suits Claude subscribers. Choosing Buzz instead lets you supply an Anthropic, OpenAI or OpenRouter key directly.",
    { num: 4, bsize: 11 });
  card(s, M, 3.28, 6.0, 1.7, "Create your community",
    "Choose Create. A browser window opens; sign up for or log into a builder account, then pair your Buzz identity with the verification code. Once “Buzz Identity Connected” appears, use Create Community and enter the address you want.",
    { num: 5, bsize: 11 });
  note(s, M, 5.2, 6.0,
    "Creating the community produces a join link. Open it, tick the confirmation box, choose Accept & Join, and the desktop app opens on a Slack-like channel view.",
    { h: 0.85, fill: "F2F5EA", line: "C3CFA8", size: 11.5 });
  s.addShape(pres.ShapeType.roundRect, {
    x: 6.95, y: 1.55, w: 5.76, h: 2.5, rectRadius: 0.08,
    fill: { color: "FBEDEC" }, line: { color: "E9B8B3", width: 1.4 },
  });
  s.addText("YOU GET FIVE COMMUNITIES — PERMANENTLY", {
    x: 7.25, y: 1.78, w: 5.2, h: 0.3, fontSize: 11, bold: true, color: RED,
    fontFace: FB, charSpacing: 0.8, margin: 0,
  });
  s.addText("The hosted tier caps you at five communities per account, alongside storage limits and roughly one year of content retention. Creating throwaway test communities burns that allowance for good.\n\nName the first one as though you intend to keep it. Self-hosting the relay removes all three limits.", {
    x: 7.25, y: 2.15, w: 5.2, h: 1.75, fontSize: 11.5, color: INK2, fontFace: FB,
    margin: 0, valign: "top", lineSpacingMultiple: 1.16,
  });
  card(s, 6.95, 4.25, 5.76, 1.9, "Then switch off the starter agents",
    "Buzz seeds three sample agents named Fizz, Honey and Bumble. Open the Agents section in the left sidebar and press Stop on each — they consume tokens and serve no purpose beyond demonstration.",
    { bsize: 11.5 });
  s.addNotes("Five-community limit is the single most costly beginner mistake. Say it twice.");
}

// ================================================================ 22 SECTION D
sectionSlide("D", "Create the two agents",
  "Two agents, deliberately backed by two different models, separated only by a name and a system prompt.",
  ["Understand the .buzz workspace", "Fill in the agent form", "Write both system prompts"]);

// ================================================================ 23 D1
{
  const s = newSlide("Phase D  ·  Step 1", "What your agents can actually read");
  s.addText("Agents connected through Buzz do not read arbitrary parts of your disk. Buzz maintains a .buzz folder on the machine where it is installed, and that folder is the working context.", {
    x: M, y: 1.45, w: CW, h: 0.5, fontSize: 12.5, color: MUT, fontFace: FB,
    margin: 0, lineSpacingMultiple: 1.15,
  });
  s.addImage({ path: "img/tree.png", x: M, y: 2.05, w: 6.3, h: 3.38 });
  s.addText("Create a structure like this for the walkthrough. Any subject matter works — the shape is what matters.", {
    x: M, y: 5.55, w: 6.3, h: 0.5, fontSize: 11, italic: true, color: MUT, fontFace: FB, margin: 0,
  });
  dataTable(s, 7.1, 2.05, 5.61, [
    ["Location", "Purpose"],
    ["AGENTS.md", "Directory layout, core guidelines, commit rules, active agents. The first thing agents consult."],
    ["buzz-cli skill", "Bundled with Buzz. Teaches the agent how to operate inside Buzz itself."],
    ["Global skills / MCP", "Anything configured globally for Claude Code or Codex loads automatically."],
    ["Project skills", "Not loaded automatically. Name them in the message or the agent instructions."],
  ], [1.75, 3.86], { rowH: 0.4, size: 11 });
  s.addNotes("Explain the context boundary clearly — people assume agents can see their whole machine.");
}

// ================================================================ 24 D2
{
  const s = newSlide("Phase D  ·  Step 2", "Filling in the agent form");
  s.addImage({ path: "img/ui_agent.png", x: M, y: 1.5, w: 6.5, h: 3.68 });
  s.addText("Agents › + Create Agent. Repeat twice, changing only the name, the instructions and the harness.", {
    x: M, y: 5.3, w: 6.5, h: 0.4, fontSize: 11, italic: true, color: MUT, fontFace: FB, margin: 0,
  });
  dataTable(s, 7.25, 1.5, 5.46, [
    ["Field", "What to enter"],
    ["Icon and name", "Short and memorable — it is what you type after @."],
    ["Agent instructions", "The system prompt. State the role, the folders, the output shape, the safety rules."],
    ["AI configuration", "Choose “Customize for this agent” to override the default."],
    ["Agent harness", "Claude Code for one agent, Codex for the other."],
    ["Run on", "This computer — uses the CLI you installed in Phase B."],
    ["Who can instruct", "Only me while working alone; Anyone once teammates join."],
    ["Parallelism", "Leave at the default."],
  ], [1.85, 3.61], { rowH: 0.36, size: 11 });
  note(s, M, 5.85, 6.5,
    "After saving, the agent card's Runtime tab shows the ACP wiring, auto-connected MCP servers, and channel membership. A Memory section accumulates notes across runs.",
    { h: 0.82, size: 11.5 });
  s.addNotes("The system prompt is what makes two agents different even on the same model.");
}

// ================================================================ 25 D3
{
  const s = newSlide("Phase D  ·  Step 3", "Agent A — the Analyst   (harness: Claude Code)");
  codeBox(s, M, 1.42, 7.35, 5.45, [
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
    "  quoted clause. Never assert anything you cannot cite.",
    "",
    "Handoff:",
    "  When complete, @mention the Critic and ask for a rebuttal,",
    "  naming the two or three points you consider least certain.",
    "",
    "Revision:",
    "  When the Critic replies, revise once, then @mention the human",
    "  owner with a final version. Do not enter a further round.",
    "",
    "Safety:",
    "  Do not modify files in cases/ or reference/. Write only to",
    "  output/. Final judgement belongs to a human.",
  ], { size: 10, ls: 1.0 });
  card(s, 8.2, 1.45, 4.51, 2.35, "What each block does",
    "Scope fences the agent to one folder. Task defines the deliverable. Output forces citation, which is what makes the Critic's job possible at all.",
    { bsize: 11.5 });
  card(s, 8.2, 4.05, 4.51, 1.6, "Handoff and revision",
    "These two blocks are what turn a single agent into a pipeline — and what stop it looping forever.",
    { bsize: 11.5, fill: "F2F5EA", line: "C3CFA8" });
  note(s, 8.2, 5.85, 4.51,
    "Adapt the folder names and subject matter freely. Keep the citation requirement and the single-revision cap.",
    { h: 0.95, size: 11.5 });
  s.addNotes("Read out the Handoff and Revision blocks — they are the load-bearing parts.");
}

// ================================================================ 26 D4
{
  const s = newSlide("Phase D  ·  Step 3", "Agent B — the Critic   (harness: Codex)");
  codeBox(s, M, 1.45, 7.35, 4.9, [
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
  ], { size: 10, ls: 1.0 });
  card(s, 8.2, 1.45, 4.51, 2.2, "Why a different model",
    "Running the Critic on Codex while the Analyst runs on Claude Code means the reviewer has no stake in defending the original answer, and different training shows up as different blind spots.",
    { bsize: 11.5, fill: "F6F8E4", line: "CFD68A" });
  card(s, 8.2, 3.9, 4.51, 1.55, "Discipline matters",
    "Without it, a critic asked for objections will manufacture them. The instruction to say “this is sound” is doing real work.",
    { bsize: 11.5 });
  note(s, 8.2, 5.65, 4.51,
    "“Open the file yourself” is deliberate. A reviewer that trusts the summary is not reviewing anything.",
    { h: 0.8, size: 11.5 });
  s.addNotes("Independence is the whole point. Same model reviewing itself gives false confidence.");
}

// ================================================================ 27 D5 guardrail
{
  const s = newSlide("Phase D  ·  The one rule people forget", "Bound the conversation deliberately");
  s.addShape(pres.ShapeType.roundRect, {
    x: M, y: 1.5, w: CW, h: 1.35, rectRadius: 0.08,
    fill: { color: "FBEDEC" }, line: { color: "E9B8B3", width: 1.4 },
  });
  s.addText("Two agents that may each @mention the other will ping-pong indefinitely — analyse, rebut, re-analyse, re-rebut — consuming tokens the entire time. Nothing in Buzz stops this for you.", {
    x: M + 0.35, y: 1.7, w: CW - 0.7, h: 0.95, fontSize: 14, color: INK2, fontFace: FB,
    margin: 0, valign: "middle", lineSpacingMultiple: 1.18,
  });
  const fixes = [
    ["Cap the rounds", "One rebuttal, one revision. Written into both system prompts, not left to the agents' judgement."],
    ["Name the exit", "“Then @mention the human owner.” An explicit destination stops the loop closing on itself."],
    ["Forbid re-entry", "“Do not respond again unless the human asks.” The Critic replies once and stands down."],
  ];
  const cw = (CW - 0.6) / 3;
  fixes.forEach((f, i) => {
    const x = M + i * (cw + 0.3);
    card(s, x, 3.15, cw, 2.05, f[0], f[1], { num: i + 1, bsize: 11.5, fill: "F2F5EA", line: "C3CFA8" });
  });
  note(s, M, 5.55, CW,
    "Whatever scenario you adapt these prompts to, carry the three constraints across unchanged. They are the difference between a useful review pipeline and an expensive argument between two machines.",
    { h: 0.8 });
  s.addNotes("This was the top question in the video's comments. Address it head-on.");
}

// ================================================================ 28 SECTION E
sectionSlide("E", "Run the workflow",
  "One channel, one instruction, two agents, one auditable thread.",
  ["Create a channel and add both agents", "Issue a single instruction", "Watch and inspect the exchange"]);

// ================================================================ 29 E1
{
  const s = newSlide("Phase E  ·  Step 1 and 2", "One message drives the whole process");
  card(s, M, 1.5, 6.05, 1.35, "Create a channel and add both agents",
    "Create Channel, name it, set it ongoing, choose public or private. Then Add People to add the Analyst and the Critic. An agent that is not a channel member cannot be mentioned there.",
    { num: 1, bsize: 11 });
  card(s, M, 3.02, 6.05, 1.0, "Issue a single instruction",
    "Mention both agents and state the sequence explicitly.",
    { num: 2, bsize: 11 });
  codeBox(s, M, 4.22, 6.05, 1.15, [
    "@Analyst assess the document in cases/ and then",
    "request a rebuttal from the Critic. @Critic review",
    "the assessment once it is posted and respond with",
    "your objections.",
  ], { size: 10.5 });
  note(s, M, 5.55, 6.05,
    "This is the distinguishing feature of the setup: one message can direct a multi-agent process, because each agent knows its own role from its system prompt.",
    { h: 0.95, fill: "F2F5EA", line: "C3CFA8", size: 11.5 });
  s.addImage({ path: "img/ui_channel.png", x: 6.95, y: 1.5, w: 5.76, h: 2.51 });
  card(s, 6.95, 4.2, 5.76, 2.2, "What you will see",
    "The sidebar shows live progress and elapsed time per agent. Both react with an emoji to acknowledge the message. The Analyst works first; its post ends by mentioning the Critic, which triggers the second agent. The Analyst then revises once and mentions you for the decision.",
    { bsize: 11.5 });
  s.addNotes("Emphasise that the sequence comes from the prompts, not from any orchestration feature in Buzz.");
}

// ================================================================ 30 E2
{
  const s = imgSlide("Phase E  ·  Step 3", "The exchange, turn by turn",
    "img/flow.png", { x: 1.47, y: 1.62, w: 10.4, h: 5.08 },
    null);
  s.addNotes("Four turns. Note the guardrail band at the bottom.");
}

// ================================================================ 31 E3 inspect
{
  const s = newSlide("Phase E  ·  Step 4", "Inspect what was actually sent");
  s.addText("Because the models run locally, each CLI's own history reflects the run. Opening the Codex app shows the assembled prompt — the fastest way to diagnose an agent behaving unexpectedly.", {
    x: M, y: 1.45, w: CW, h: 0.5, fontSize: 12.5, color: MUT, fontFace: FB,
    margin: 0, lineSpacingMultiple: 1.15,
  });
  const layers = [
    ["Buzz usage instructions", "How to operate inside Buzz. Supplied automatically by the bundled buzz-cli skill."],
    ["Your agent instructions", "The system prompt you wrote in Phase D."],
    ["Core memory", "Per-agent notes Buzz accumulates over time and reloads on every run."],
    ["Channel context", "The message, the thread so far, and the mention IDs identifying each participant."],
  ];
  let ly = 2.15;
  layers.forEach((l, i) => {
    s.addShape(pres.ShapeType.roundRect, {
      x: M, y: ly, w: 7.6, h: 0.82, rectRadius: 0.06,
      fill: { color: i % 2 ? CARD : "F2F5EA" }, line: { color: i % 2 ? LINE : "C3CFA8", width: 1 },
    });
    s.addShape(pres.ShapeType.hexagon, {
      x: M + 0.22, y: ly + 0.22, w: 0.42, h: 0.37, fill: { color: ACC }, line: { color: INK, width: 1 },
    });
    s.addText(String(i + 1), {
      x: M + 0.22, y: ly + 0.22, w: 0.42, h: 0.37, align: "center", valign: "middle",
      fontSize: 11.5, bold: true, color: INK, fontFace: FB, margin: 0,
    });
    s.addText(l[0], {
      x: M + 0.8, y: ly + 0.08, w: 6.6, h: 0.3, fontSize: 13, bold: true, color: INK, fontFace: FB, margin: 0,
    });
    s.addText(l[1], {
      x: M + 0.8, y: ly + 0.38, w: 6.6, h: 0.36, fontSize: 11, color: MUT, fontFace: FB, margin: 0,
    });
    ly += 0.95;
  });
  s.addText("assembled prompt, top to bottom", {
    x: M, y: 6.05, w: 7.6, h: 0.3, fontSize: 10.5, italic: true, color: MUT, fontFace: FB, margin: 0,
  });
  card(s, 8.45, 2.15, 4.26, 1.85, "Why this view is useful",
    "If an agent ignores an instruction, this tells you whether the instruction ever reached it — or whether accumulated memory is contradicting it.",
    { bsize: 11.5 });
  card(s, 8.45, 4.15, 4.26, 1.95, "Files and approvals",
    "Agents can write result files. Attaching them to a Buzz message is not fully implemented yet, so check the output/ folder on disk directly.",
    { bsize: 11.5, fill: "FDF6E0", line: "E7C86A" });
  s.addNotes("Debugging tip that saves a lot of guesswork.");
}

// ================================================================ 32 OPTIONAL
{
  const s = newSlide("Optional extensions", "Local models, and bringing in other people");
  card(s, M, 1.6, 6.05, 2.5, "Running a local model for free",
    "Open Settings › Compute. Models marked green fit comfortably in your machine's resources. Select one and enable “Share this machine” — Buzz downloads and serves it automatically.\n\nThen create an agent whose harness is “Buzz shared compute” and select that model. Responses are noticeably slower than a hosted model, but cost nothing.",
    { num: 1, bsize: 11.5 });
  card(s, 7.0, 1.6, 5.71, 2.5, "Inviting teammates",
    "Under Settings › Invite, either share the invite link or add a person by their public key, which every Buzz user can copy from their own profile.\n\nInvited members can use the agents you configured, and can draw on a local model you are sharing — useful when one person has substantially better hardware than the rest of the team.",
    { num: 2, bsize: 11.5 });
  s.addShape(pres.ShapeType.roundRect, {
    x: M, y: 4.35, w: CW, h: 2.0, rectRadius: 0.08,
    fill: { color: "F2F5EA" }, line: { color: "C3CFA8", width: 1.4 },
  });
  s.addText("Where this goes next", {
    x: M + 0.35, y: 4.55, w: 5.0, h: 0.35, fontSize: 15, bold: true, color: INK, fontFace: FH, margin: 0,
  });
  s.addText("Once the pattern works for two agents it generalises immediately: a third agent for fact-checking, a fourth for formatting, each one nothing more than a name, a system prompt and a chosen harness. Because they all share the same channel, the record of who argued what stays in one place no matter how many participants you add — which is precisely the property that separate tools cannot offer.", {
    x: M + 0.35, y: 4.98, w: CW - 0.7, h: 1.15, fontSize: 12.5, color: INK2, fontFace: FB,
    margin: 0, valign: "top", lineSpacingMultiple: 1.2,
  });
  s.addNotes("Close the how-to portion by pointing at how the pattern scales.");
}

// ================================================================ 33 TROUBLE 1
{
  const s = newSlide("Troubleshooting  ·  1 of 2", "Installation and command-line problems");
  s.addText("Every entry below was encountered during a real Windows installation.", {
    x: M, y: 1.4, w: CW, h: 0.32, fontSize: 12, italic: true, color: MUT, fontFace: FB, margin: 0,
  });
  dataTable(s, M, 1.85, CW, [
    ["Symptom", "Cause and fix"],
    ["Buzz reports “Installation failed” with no further detail", "The in-app installer hit a machine-level block it cannot report. Install the CLIs manually via npm — that surfaces the real error."],
    ["npm.ps1 cannot be loaded because running scripts is disabled", "PowerShell's execution policy is blocking scripts, which disables npm entirely. Run Set-ExecutionPolicy -Scope CurrentUser RemoteSigned and confirm at the prompt."],
    ["profile.ps1 cannot be loaded, on every PowerShell launch", "The same policy applied to your profile script. The same fix silences it; until then it is noise rather than a fault."],
    ["bash: the term 'bash' is not recognized", "A macOS or Linux command was run on Windows. Use the PowerShell equivalent. Installing Git for Windows also provides Git Bash, which Buzz requires."],
    ["Failed to download binary — the file is in use by another process", "Buzz's installer and your manual install are writing the same file at once. Choose one: let Buzz finish, or quit Buzz entirely and install manually."],
    ["winget is not recognized", "The Windows package manager is absent on your build. Not required — download Node.js and Git from their websites instead."],
    ["npm warns about allow-scripts and claude is still unrecognised", "npm blocked the postinstall step that installs the binary. Run npm approve-scripts --allow-scripts-pending, approve the package, then reinstall."],
  ], [4.4, 7.67], { rowH: 0.55, size: 10.5 });
  s.addNotes("Half the audience will hit at least one of these. Point them here rather than to the internet.");
}

// ================================================================ 34 TROUBLE 2
{
  const s = newSlide("Troubleshooting  ·  2 of 2", "Buzz, harness and agent behaviour");
  dataTable(s, M, 1.6, CW, [
    ["Symptom", "Cause and fix"],
    ["Claude Code starts but its header names a non-Claude model", "An ANTHROPIC_API_KEY, ANTHROPIC_BASE_URL or ANTHROPIC_AUTH_TOKEN variable is redirecting the CLI to an external gateway. Clear them, or check the env block in .claude\\settings.json."],
    ["The harness dropdown still shows “not installed” or “adapter missing”", "Detection runs at startup only. Quit Buzz fully, including the system-tray icon, and relaunch. Then confirm claude --version and codex --version respond in a new shell."],
    ["Claude Code and Codex do not appear in the Channel Members dialog", "That dialog lists members, not harnesses. Harnesses are chosen per agent under Agents › Create Agent › AI configuration › Customize."],
    ["The agents keep replying to each other and will not stop", "Neither system prompt bounds the exchange. Add an explicit limit — one rebuttal, one revision, then hand back to the human."],
    ["An agent ignores an instruction you clearly gave it", "Open the CLI's own history and read the assembled prompt. Either the instruction never arrived, or accumulated agent memory is contradicting it."],
    ["The agents stop responding when you close your laptop", "Expected. The hosted community keeps rooms online, but the models run on your PC. Continuous availability requires self-hosting both."],
  ], [4.4, 7.67], { rowH: 0.68, size: 10.5 });
  s.addNotes("Second half of the troubleshooting reference.");
}

// ================================================================ 35 LIMITS
{
  const s = newSlide("Honest assessment", "Known limitations at the time of writing");
  s.addText("Buzz is early-access software. State these explicitly in any report built on top of it — several will be resolved in later releases.", {
    x: M, y: 1.42, w: CW, h: 0.32, fontSize: 12.5, italic: true, color: MUT, fontFace: FB, margin: 0,
  });
  const lims = [
    ["Mobile apps", "On both stores, but under heavy development. Expect bugs and far less polish than a mature chat client."],
    ["Approval prompts", "When a CLI asks permission mid-task, Buzz can relay the request as a message but offers no inline approve button."],
    ["File attachments", "Agents can generate files, but attaching them to a message is not fully implemented."],
    ["Continuous operation", "With a hosted community the models still run on your PC. 24/7 needs the relay and models self-hosted on a VPS."],
    ["Manual updates", "Updates are applied by hand and the in-app updater can fail. The reliable route is reinstalling from buzz.xyz."],
    ["Token consumption", "Multi-agent threads share substantial context every turn. Users report markedly higher usage than a single agent."],
  ];
  const cw = (CW - 0.5) / 3, ch = 1.7;
  lims.forEach((l, i) => {
    const x = M + (i % 3) * (cw + 0.25);
    const y = 1.95 + Math.floor(i / 3) * (ch + 0.25);
    card(s, x, y, cw, ch, l[0], l[1], { bsize: 11, tsize: 13.5 });
  });
  note(s, M, 5.88, CW,
    "Hosted-tier quotas on top of the above: five communities per account, storage caps, and roughly one year of content retention. Self-hosting the relay removes all three.",
    { h: 0.66 });
  s.addNotes("Being upfront about limitations is what makes the rest of the deck credible.");
}

// ================================================================ 36 CHECKLIST
{
  const s = newSlide("Wrap-up", "Your completion checklist");
  const checks = [
    ["A", "Execution policy set; node, npm and git all report versions"],
    ["B", "claude --version and codex --version both respond; both signed in"],
    ["B", "Claude Code's header shows a Claude model, not a third-party gateway"],
    ["C", "Identity private key saved somewhere safe and recoverable"],
    ["C", "Community created; Fizz, Honey and Bumble stopped"],
    ["C", "Both harnesses selectable in the agent form, not greyed out"],
    ["D", "Two agents created on two different harnesses"],
    ["D", "Both system prompts cap the exchange and name a human exit"],
    ["E", "Channel created with both agents added as members"],
    ["E", "One instruction produced assess → rebut → revise → hand back"],
  ];
  const cw = (CW - 0.4) / 2;
  checks.forEach((c, i) => {
    const x = M + (i % 2) * (cw + 0.4);
    const y = 1.62 + Math.floor(i / 2) * 0.62;
    s.addShape(pres.ShapeType.roundRect, {
      x, y, w: cw, h: 0.53, rectRadius: 0.06,
      fill: { color: CARD }, line: { color: LINE, width: 1 },
    });
    s.addShape(pres.ShapeType.hexagon, {
      x: x + 0.16, y: y + 0.08, w: 0.38, h: 0.34, fill: { color: ACC }, line: { color: INK, width: 1 },
    });
    s.addText(c[0], {
      x: x + 0.16, y: y + 0.08, w: 0.38, h: 0.34, align: "center", valign: "middle",
      fontSize: 11, bold: true, color: INK, fontFace: FB, margin: 0,
    });
    s.addText(c[1], {
      x: x + 0.68, y, w: cw - 0.85, h: 0.53, fontSize: 11.5, color: INK2,
      fontFace: FB, margin: 0, valign: "middle",
    });
  });
  note(s, M, 4.82, CW,
    "If every line above is true, you have reproduced the system: two locally-run agents on two different models, collaborating in one channel, with the full reasoning behind each decision preserved in a single searchable thread.",
    { h: 0.78, fill: "F2F5EA", line: "C3CFA8", size: 12.5 });
  dataTable(s, M, 5.72, CW, [
    ["Resource", "Address"],
    ["Buzz app download", "buzz.xyz"],
    ["Buzz source and releases", "github.com/block/buzz"],
  ], [4.4, 7.67], { rowH: 0.28, size: 11 });
  s.addNotes("End on a verifiable definition of done.");
}

// ================================================================ 37 CLOSING
{
  const s = pres.addSlide();
  s.background = { color: INK };
  chrome(s, { dark: true });
  s.addImage({ path: "img/motif.png", x: 10.3, y: 1.5, w: 2.7, h: 3.78, transparency: 45 });
  s.addText("IN ONE SENTENCE", {
    x: M + 0.15, y: 1.9, w: 9.0, h: 0.3, fontSize: 12, bold: true, color: ACC,
    fontFace: FB, charSpacing: 2, margin: 0,
  });
  s.addText("Buzz turns the CLI agents already on your machine into channel members, so several models can work on one problem in one thread — and the reasoning survives.", {
    x: M + 0.15, y: 2.35, w: 9.3, h: 2.0, fontSize: 25, bold: true, color: WHITE,
    fontFace: FH, margin: 0, lineSpacingMultiple: 1.18,
  });
  s.addText("The setup is a one-time cost of about forty minutes. What you get back is a record you can actually search — and a second opinion that has no reason to agree with the first.", {
    x: M + 0.15, y: 4.6, w: 8.9, h: 0.9, fontSize: 14, color: "A6A694",
    fontFace: FB, margin: 0, lineSpacingMultiple: 1.2,
  });
  const links = ["buzz.xyz", "github.com/block/buzz", "Windows 10 / 11"];
  let lx = M + 0.15;
  links.forEach((c) => {
    const w = 0.3 + c.length * 0.105;
    s.addShape(pres.ShapeType.roundRect, {
      x: lx, y: 5.75, w, h: 0.4, rectRadius: 0.2,
      fill: { color: INK }, line: { color: "4A4A33", width: 1.2 },
    });
    s.addText(c, {
      x: lx, y: 5.75, w, h: 0.4, align: "center", valign: "middle",
      fontSize: 11, color: ACC, fontFace: FB, margin: 0,
    });
    lx += w + 0.16;
  });
  s.addNotes("Close with the one-sentence summary and the two links.");
}

pres.writeFile({ fileName: "Buzz_Setup_Guide.pptx" }).then(() => console.log("deck written"));
