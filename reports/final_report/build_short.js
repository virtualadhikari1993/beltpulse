// Builds reports/BeltPulse_Final_Report_Concise.pptx (11-slide submission version of the final report).
// Run from the project root:  node reports/final_report/build_short.js
// Architecture figures come from docs/pipeline_architecture.html (render_figs.py); results from outputs/.
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.PPTX_SKILL_DIR
  ? path.join(process.env.PPTX_SKILL_DIR, "scripts", "apply_theme.js")
  : path.join(__dirname, "apply_theme.js"));

const ROOT = path.resolve(__dirname, "..", "..");
const OUT = path.join(ROOT, "reports", "BeltPulse_Final_Report_Concise.pptx");
const DIMS = JSON.parse(fs.readFileSync(path.join(__dirname, "img_dims.json"), "utf8"));
const P = (rel) => path.join(ROOT, rel);

// ---------------------------------------------------------------- theme
const HEX = {
  ink: "1A2128", charcoal: "232A31", paper: "FFFFFF", mist: "F1F3F4",
  teal: "0D7A72", rust: "B4541E", amber: "A8650A", slate: "66717C", line: "C6CED5", paleTeal: "E1F1EF", paleRust: "F6E4DA",
};
const THEME = {
  name: "BeltPulse Iron",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: HEX.ink, lt1: HEX.paper, dk2: HEX.charcoal, lt2: HEX.mist,
    accent1: HEX.teal, accent2: HEX.rust, accent3: HEX.amber, accent4: HEX.slate, accent5: "3B6E8F", accent6: "8A9A5B",
    hlink: HEX.teal, folHlink: HEX.slate,
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "BeltPulse-Net v1: final report";
pres.author = "IITH MTech project";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const SW = 13.333, M = 0.6;

// ---------------------------------------------------------------- layouts
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 1.0, w: 7.4, h: 1.3, fontSize: 44, bold: true, color: C.background1, valign: "bottom", fontFace: "Cambria", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 2.5, w: 7.2, h: 4.2, fontSize: 18, color: "C9D2D8", valign: "top", align: "left" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.6, w: 9, h: 1.2, fontSize: 40, bold: true, color: C.background1, fontFace: "Cambria", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 3.85, w: 9, h: 1.0, fontSize: 18, color: "C9D2D8", align: "left" }, text: "" } },
  ],
  slideNumber: { x: SW - 1.1, y: 6.95, w: 0.6, h: 0.3, fontSize: 10, color: "9BA7B1", align: "right" },
});
pres.defineSlideMaster({
  title: "CLOSING_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: SW - 2 * M, h: 0.85, fontSize: 36, bold: true, color: C.background1, valign: "middle", fontFace: "Cambria", align: "left" }, text: "" } },
  ],
  slideNumber: { x: SW - 1.1, y: 6.98, w: 0.5, h: 0.3, fontSize: 10, color: "9BA7B1", align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.7, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: SW - 2 * M, h: 0.85, fontSize: 32, bold: true, color: C.text1, valign: "middle", fontFace: "Cambria", align: "left" }, text: "" } },
    { text: { text: "BeltPulse-Net v1 · Rampukar Adhikari · final report", options: { x: M, y: 6.98, w: 6, h: 0.3, fontSize: 10, color: HEX.slate } } },
  ],
  slideNumber: { x: SW - 1.1, y: 6.98, w: 0.5, h: 0.3, fontSize: 10, color: HEX.slate, align: "right" },
});

// ---------------------------------------------------------------- helpers
let sectionName = "";
function section(title) { sectionName = title; pres.addSection({ title }); }
function content(title, notes) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sectionName });
  s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
}
function divider(title, sub, notes) {
  const s = pres.addSlide({ masterName: "SECTION_DARK", sectionTitle: sectionName });
  s.addText(title, { placeholder: "title" });
  if (sub) s.addText(sub, { placeholder: "body" });
  if (notes) s.addNotes(notes);
  return s;
}
// place an image inside a box, keeping its aspect ratio; align: "c" centre, "l" left/top
function img(s, rel, x, y, w, h, opts = {}) {
  const [iw, ih] = DIMS[rel];
  const k = Math.min(w / iw, h / ih);
  const pw = iw * k, ph = ih * k;
  const px = opts.align === "l" ? x : x + (w - pw) / 2;
  const py = opts.valign === "t" ? y : y + (h - ph) / 2;
  s.addImage({ path: P(rel), x: px, y: py, w: pw, h: ph, altText: opts.alt || "", objectName: opts.name });
  return { x: px, y: py, w: pw, h: ph };
}
// a figure plate (thin border, white) like the HTML page
function plate(s, x, y, w, h, name) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: C.background1 }, line: { color: HEX.line, width: 1 }, objectName: name });
}
// bullet list; items: string or [boldLead, rest]
function bullets(s, items, x, y, w, h, size = 16, opts = {}) {
  const runs = [];
  items.forEach((it, i) => {
    const last = i === items.length - 1;
    const base = { bullet: opts.bullet === false ? false : { indent: 16 }, paraSpaceAfter: opts.gap ?? 8, color: opts.color || C.text1 };
    if (Array.isArray(it)) {
      runs.push({ text: it[0] + " ", options: { ...base, bold: true } });
      runs.push({ text: it[1], options: { breakLine: !last, color: opts.color || C.text1 } });
    } else runs.push({ text: it, options: { ...base, breakLine: !last } });
  });
  s.addText(runs, { x, y, w, h, fontSize: size, valign: "top", margin: 0, isTextBox: true, objectName: opts.name });
}
function label(s, text, x, y, w, h, o = {}) {
  s.addText(text, { x, y, w, h, fontSize: o.size || 12, color: o.color || HEX.slate, bold: !!o.bold, italic: !!o.italic, align: o.align || "left",
    valign: o.valign || "top", margin: 0, isTextBox: true, fontFace: o.font, objectName: o.name });
}
// big-number callout card
function stat(s, x, y, w, h, value, caption, color = C.accent1, fill = C.background2) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { type: "none" } });
  s.addText(value, { x: x + 0.25, y: y + 0.15, w: w - 0.5, h: h * 0.52, fontSize: 40, bold: true, color, fontFace: "Cambria", valign: "bottom", margin: 0, isTextBox: true });
  s.addText(caption, { x: x + 0.25, y: y + h * 0.56 + 0.1, w: w - 0.5, h: h * 0.44 - 0.2, fontSize: 13, color: C.text1, valign: "top", margin: 0, isTextBox: true });
}
// numbered circle (the deck's motif)
function num(s, n, x, y, d = 0.5, color = C.accent1) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: { type: "none" } });
  s.addText(String(n), { x, y, w: d, h: d, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
}
function card(s, x, y, w, h, fill = C.background2) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { type: "none" } });
}
// shared chart styling (same label look on every chart)
const AX = { catAxisLabelColor: HEX.ink, valAxisLabelColor: HEX.slate, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  catAxisLabelFontSize: 12, valAxisLabelFontSize: 10, dataLabelFontFace: "+mn-lt", dataLabelFontSize: 11, dataLabelColor: HEX.ink,
  valGridLine: { color: "E3E7EA", size: 0.75 }, catGridLine: { style: "none" }, titleFontFace: "+mn-lt", titleFontSize: 13, titleColor: HEX.ink };
function hbar(s, labels, values, colors, x, y, w, h, title, extra = {}) {
  s.addChart(pres.charts.BAR, [{ name: "object IoU", labels, values }], {
    x, y, w, h, barDir: "bar", catAxisOrientation: "maxMin", chartColors: colors, showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisMinVal: extra.min ?? 0.5, valAxisMaxVal: extra.max ?? 0.72, valAxisMajorUnit: 0.05,
    valAxisLabelFormatCode: "0.00", showLegend: false, showTitle: !!title, title, barGapWidthPct: 45, ...AX, ...extra.opts,
  });
}
// simple table with header row
function table(s, header, rows, x, y, w, colW, o = {}) {
  const fs = o.size || 12;
  const head = header.map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: fs, valign: "middle" } }));
  const body = rows.map((r, i) => r.map((c, j) => {
    const hl = o.highlight && o.highlight(i, j);
    return { text: String(c), options: { fontSize: fs, color: C.text1, bold: !!hl, fill: { color: hl ? HEX.paleTeal : (i % 2 ? "F7F8F9" : "FFFFFF") }, valign: "middle", align: (j === 0 || (o.left || []).includes(j)) ? "left" : "center" } };
  }));
  s.addTable([head, ...body], { x, y, w, colW, border: { type: "solid", pt: 0.5, color: HEX.line }, rowH: o.rowH || 0.32, margin: 0.05, fontFace: "Calibri" });
}

// ================================================================= SLIDES (concise deck, 11 slides)
const TEAL = HEX.teal, GREY = "9AA4AD", LIGHT = "B9C2C9";

// 1 - title
section("BeltPulse-Net v1");
{
  const s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: sectionName });
  s.addText("BeltPulse-Net v1", { placeholder: "title" });
  s.addText([
    { text: "Context-Aware Industrial Impurity Segmentation on Conveyor Streams Using Kinematics-Informed Hybrid CNN-Transformers", options: { breakLine: true, fontSize: 20, color: "FFFFFF" } },
    { text: " ", options: { breakLine: true, fontSize: 10 } },
    { text: "Finding foreign objects under glare and rolling on an iron-ore conveyor belt, using the belt's own motion", options: { breakLine: true, fontSize: 15 } },
    { text: " ", options: { breakLine: true, fontSize: 18 } },
    { text: "Rampukar Adhikari", options: { breakLine: true, fontSize: 20, bold: true, color: "FFFFFF" } },
    { text: "AI26MTECH12002", options: { breakLine: true, fontSize: 16, color: "5CC8BD" } },
    { text: " ", options: { breakLine: true, fontSize: 10 } },
    { text: "github.com/virtualadhikari1993/beltpulse", options: { breakLine: true, fontSize: 14, color: "5CC8BD", hyperlink: { url: "https://github.com/virtualadhikari1993/beltpulse", tooltip: "Project code and report on GitHub" } } },
    { text: " ", options: { breakLine: true, fontSize: 8 } },
    { text: "Industrial Automated Sorting · Final project report · IITH MTech · November 2026", options: { fontSize: 13, color: "9BA7B1" } },
  ], { placeholder: "body" });
  const r = img(s, "outputs/04_samples/glare_examples.jpg", 8.25, 1.2, 4.5, 5.1, { alt: "Six conveyor frames with glare spots and foreign objects among the ore" });
  label(s, "Conveyor frames with glare spots; foreign rocks and sticks among the ore", r.x, r.y + r.h + 0.12, r.w, 0.4, { size: 11, color: "9BA7B1", italic: true });
  s.addNotes("BeltPulse-Net v1: detecting impurities on an iron-ore conveyor from one top camera. Glare and motion blur hide objects in single frames; the belt's known motion lets us line up and combine several views of the same object.");
}

// 2 - problem statement
section("Problem and data");
{
  const s = content("Problem statement and objective",
    "Frame-by-frame sorting systems see each image in isolation. A glare spot or motion blur can hide an impurity in that frame. The belt itself moves predictably, so earlier and later frames show the same object at a known position.");
  bullets(s, [
    ["Problem:", "automated sorting looks at each frame in isolation. Glare, motion blur and unusual orientation hide or mimic impurities, causing contaminated batches and manual re-sorting."],
    ["Targets:", "wood, plastic, tools and wrong ore types (canga, jaspilito) on an iron-ore belt, seen by one overhead camera."],
    ["Key idea:", "the belt moves along X at a measurable speed, so the same object appears in many frames at a predictable position. Line those views up with belt physics, then fuse them."],
    ["Complication:", "rocks roll and sticks rotate, so they don't move exactly with the belt."],
    ["Output:", "square-level (coarse) segmentation: which ~32-px squares of each frame contain an impurity (22 × 40 grid)."],
  ], M, 1.45, 6.1, 4.3, 15, { gap: 10 });
  card(s, M, 5.85, 12.13, 0.95, HEX.paleTeal);
  s.addText([
    { text: "Objective (proposal): ", options: { bold: true, color: HEX.ink } },
    { text: "a four-stage decoupled pipeline that combines local convolutional texture extraction with low-compute cross-frame transformer attention to identify material impurities on the conveyor belt.", options: { italic: true, color: HEX.ink } },
  ], { x: M + 0.25, y: 5.9, w: 11.65, h: 0.85, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  plate(s, 7.0, 1.45, 5.73, 4.2);
  img(s, "outputs/04_samples/glare_examples.jpg", 7.1, 1.6, 5.53, 2.1, { alt: "Conveyor frames with glare spots" });
  label(s, "Glare spots wash out parts of the frame. Objects ride with the belt, so another view of the same object is often clean.", 7.15, 3.8, 5.45, 0.6, { size: 12, italic: true });
  label(s, "Glare in this project: simulated blobs on random views for training and testing, plus real glare and motion blur in the test video jaspilito_4.", 7.15, 4.55, 5.45, 0.9, { size: 12, color: HEX.ink });
}

// 3 - dataset and labels
{
  const s = content("Dataset: 19 belt videos, labels built from scratch",
    "Mendeley iron-ore conveyor dataset (CC BY 4.0). The authors flag which frames contain an object but not where, so location labels were built: LLM keyframes, belt-physics propagation, rolling correction and human review.");
  stat(s, M, 1.4, 2.85, 1.25, "19", "videos, 120 fps, 1280 × 720");
  stat(s, M + 3.05, 1.4, 2.85, 1.25, "26,460", "frames, Jetson TX2 camera");
  stat(s, M + 6.1, 1.4, 2.85, 1.25, "2,990", "frames flagged 'has object'");
  stat(s, M + 9.15, 1.4, 2.98, 1.25, "0", "object locations provided", C.accent2, HEX.paleRust);
  table(s, ["split (by video)", "videos", "3-view samples", "8-view samples"], [
    ["train", "11 videos (iron_ore, 7_wood, canga, jaspilito, things)", "2,716", "2,644"],
    ["validation", "canga, jaspilito_2, iron_ore_3", "470", "458"],
    ["test (never seen)", "7_wood_3, canga3, jaspilito_4 (real glare + rolling), things_3, iron_ore_4 (ore only)", "508", "490"],
  ], M, 2.85, 12.13, [2.0, 6.53, 1.8, 1.8], { size: 12, rowH: 0.36, left: [1] });
  label(s, "Labels: drawn by an LLM, corrected and reviewed by a human", M, 4.4, 12.13, 0.35, { size: 15, bold: true, color: HEX.ink });
  const steps = [
    ["LLM keyframes", "An LLM drew boxes on 67 keyframes from contact sheets."],
    ["Belt physics", "Boxes copied to 2,858 more frames by the measured belt shift."],
    ["Rolling correction", "Two-keyframe blending + 24 extra LLM keyframes where objects roll."],
    ["Human review", "All labels reviewed and corrected by hand: 2,949 frames, 3,355 boxes."],
  ];
  steps.forEach(([h, t], i) => {
    const x = M + i * 3.07, y = 4.85, w = 2.85;
    card(s, x, y, w, 1.95);
    num(s, i + 1, x + 0.2, y + 0.2, 0.45, i === 3 ? C.accent2 : C.accent1);
    label(s, h, x + 0.8, y + 0.2, w - 0.95, 0.45, { size: 14, bold: true, color: HEX.ink, valign: "middle" });
    label(s, t, x + 0.2, y + 0.8, w - 0.4, 1.1, { size: 12, color: HEX.ink });
  });
}

// 4 - architecture
section("Method");
{
  const s = content("Architecture: a four-stage hybrid CNN-transformer",
    "Each of the proposal's four stages maps to one block. ResNet-18 is frozen; the bottleneck, both attention blocks and the head are trained: 269k parameters, the same in all six models.");
  plate(s, M, 1.35, 12.13, 2.75);
  img(s, "reports/final_report/figs/model.png", M + 0.15, 1.42, 11.83, 2.6, { alt: "Bottleneck and belt alignment, then fixed fusion plus local attention (avg, median, glareskip, single) or cross-frame attention over all views (beltpulse, noalign); both continue into spatial attention and the head" });
  const stages = [
    ["CNN texture scanner", "Frozen ResNet-18 (to layer3)", "256 numbers per 32-px square; computed once and cached"],
    ["Compact summary", "1×1 bottleneck, 256 → 96", "the transformer only sees these 96-number summaries"],
    ["Physics translation", "Kinematic alignment", "each view slid by the measured belt shift; fixed physics, no learning"],
    ["Cross-frame attention", "Two attention blocks", "Block 1: cross-frame over the views (beltpulse), or local after a fixed average (avg). Block 2: spatial, whole frame; same in all models, effect untested"],
  ];
  stages.forEach(([h, impl, detail], i) => {
    const x = M + i * 3.07, y = 4.3, w = 2.85;
    card(s, x, y, w, 2.5);
    num(s, i + 1, x + 0.2, y + 0.2, 0.45, i === 2 ? C.accent3 : C.accent1);
    label(s, h, x + 0.8, y + 0.2, w - 0.95, 0.45, { size: 14, bold: true, color: HEX.ink, valign: "middle" });
    label(s, impl, x + 0.2, y + 0.85, w - 0.4, 0.5, { size: 13, bold: true, color: HEX.teal });
    label(s, detail, x + 0.2, y + 1.35, w - 0.4, 1.1, { size: 12, color: HEX.ink });
  });
}

// 5 - flow
{
  const s = content("End-to-end flow: from camera frames to an impurity map",
    "Teal = trained, amber = fixed physics or rule, grey = data or frozen network.");
  plate(s, M, 1.35, 12.13, 3.85);
  img(s, "reports/final_report/figs/pipeline.png", M + 0.15, 1.42, 11.83, 3.7, { alt: "Pipeline diagram" });
  const cards = [
    ["Measure the belt", "Phase correlation between frames gives the belt shift: along X only, 0–48 px per frame depending on the video."],
    ["Build aligned samples", "3 views (t − k, t, t + k) or 8 views (t − 3k … t + 4k); k = smallest gap where the belt moved ≥ 96 px. Glare blobs are added for training."],
    ["Fuse and decide", "Views are aligned by the belt shift, fused per square, and the head scores every square of the 22 × 40 grid."],
  ];
  cards.forEach(([h, t], i) => {
    const x = M + i * 4.13, w = 3.87;
    card(s, x, 5.35, w, 1.45);
    label(s, h, x + 0.2, 5.45, w - 0.4, 0.35, { size: 14, bold: true, color: HEX.ink });
    label(s, t, x + 0.2, 5.82, w - 0.4, 0.95, { size: 12, color: HEX.ink });
  });
}

// 6 - fusion + training
{
  const s = content("Fusion: cross-frame attention against simple baselines",
    "All six trained models share everything except the fusion step (the spatial transformer is the same block in all of them, its own effect untested), so differences come from fusion alone. Votes reuse the single-frame model on each view and combine its answers.");
  plate(s, M, 1.35, 7.5, 2.4);
  img(s, "reports/final_report/figs/trust.png", M + 0.1, 1.42, 7.3, 2.26, { alt: "Attention weights: scores 4.0, 0.0, 3.6 become weights 0.59, 0.01, 0.40" });
  plate(s, M, 3.9, 7.5, 1.85);
  img(s, "reports/final_report/figs/baselines.png", M + 0.1, 3.97, 7.3, 1.7, { alt: "Combine-then-decide versus decide-then-combine" });
  label(s, "Top: attention gives each view a trust weight; the glared view gets 0.01. Bottom: fused models combine features before deciding; votes decide per view, then combine.", M, 5.85, 7.5, 0.9, { size: 12, italic: true });
  table(s, ["model", "how views are combined"], [
    ["single", "target frame only (reference)"],
    ["avg", "aligned feature average"],
    ["median", "aligned feature median"],
    ["glareskip", "average, skipping washed-out views"],
    ["noalign", "attention, no belt alignment"],
    ["beltpulse", "attention with belt alignment"],
    ["votes", "OR / 2-of-N / majority / mean"],
  ], 8.35, 1.35, 4.38, [1.25, 3.13], { size: 12, rowH: 0.3, left: [1] });
  card(s, 8.35, 4.0, 4.38, 2.8);
  label(s, "Training", 8.55, 4.1, 4.0, 0.35, { size: 14, bold: true, color: HEX.ink });
  bullets(s, [
    "BCE (object squares × 5) + Dice loss",
    "AdamW, lr 5e-4, cosine, 30 epochs; best validation epoch kept",
    "Laptop RTX 3050: 94 min (3 views) and 6.2 h (8 views) for six models",
    "Speed ≈ 7 ms per frame: fits a 120 fps camera",
  ], 8.55, 4.5, 4.0, 2.25, 12, { gap: 5 });
}

// 7 - results: views
section("Findings");
{
  const s = content("Finding 1: more aligned views, better detection",
    "Test set: 5 videos never seen in training. Object IoU = overlap between predicted and true impurity squares, pooled over the test set. 3-view numbers for feature average and attention are 3-seed means.");
  const labels = ["single frame", "single + mean vote", "median", "glareskip", "noalign", "cross-frame attention", "feature average"];
  s.addChart(pres.charts.BAR, [
    { name: "3 views", labels, values: [0.583, 0.620, 0.621, 0.630, 0.615, 0.626, 0.620] },
    { name: "8 views", labels, values: [0.622, 0.671, 0.647, 0.640, 0.626, 0.666, 0.682] },
  ], {
    x: M, y: 1.35, w: 8.0, h: 5.45, barDir: "col", barGrouping: "clustered", chartColors: [LIGHT, TEAL], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisMinVal: 0.5, valAxisMaxVal: 0.72, valAxisMajorUnit: 0.05, valAxisLabelFormatCode: "0.00",
    showLegend: true, legendPos: "t", legendFontFace: "+mn-lt", legendFontSize: 12, showTitle: true, title: "Test object IoU, 3 views vs 8 views", barGapWidthPct: 60, ...AX, catAxisLabelFontSize: 11, dataLabelFontSize: 10,
  });
  stat(s, 8.85, 1.4, 3.88, 1.6, "0.682", "best test IoU (8 views, feature average) vs 0.622 for one frame");
  stat(s, 8.85, 3.2, 3.88, 1.6, "+0.04", "IoU from belt alignment (attention 0.666 vs noalign 0.626; +0.12 on canga3)");
  bullets(s, [
    "Every trained multi-view model beats the single frame.",
    "Feature fusion beats voting at 3 views; with 8 views voting catches up.",
  ], 8.85, 5.0, 3.88, 1.8, 13, { gap: 6 });
}

// 8 - results: glare + rolling
{
  const s = content("Finding 2: objects are found under glare, blur and rolling",
    "Recall under glare = share of object squares hidden by glare in the target frame that are still found. jaspilito_4 is the only test video with real glare, strong motion blur and two rolling intervals.");
  img(s, "outputs/07_eval/full/examples_05.jpg", M, 1.4, 12.13, 1.12, { alt: "Example under glare" });
  img(s, "outputs/07_eval/full_T8w7/examples_03.jpg", M, 2.6, 12.13, 1.12, { alt: "Example under glare, 8 views" });
  ["view t − k", "view t (glare)", "view t + k", "truth", "single frame", "multi-view (attention)"].forEach((h, i) =>
    label(s, h, M + i * 2.02, 3.8, 2.0, 0.3, { size: 12, bold: true, color: HEX.ink, align: "center" }));
  stat(s, M, 4.35, 3.9, 1.5, "0.81 → 0.88", "recall under glare, single frame → feature average (8 views)");
  stat(s, M + 4.12, 4.35, 3.9, 1.5, "+0.11", "IoU on real glare + rolling (jaspilito_4, 3 views: 0.628 → 0.735)");
  stat(s, M + 8.24, 4.35, 3.89, 1.5, "0.73–0.76", "IoU of aligned fusion and mean vote on jaspilito_4 (8 views)");
  label(s, "The 7 × 7 search window lets attention follow objects that roll off the belt path. Without alignment (noalign), canga3 drops from 0.726 to 0.607 IoU and false alarms more than double.",
    M, 6.05, 12.13, 0.7, { size: 13, color: HEX.ink });
}

// 9 - results: attention
{
  const s = content("Finding 3: attention ≈ averaging, 3× more stable",
    "Same data and settings, three random starts. Averaging swings by 0.06 between seeds; cross-frame attention stays within 0.02. Attention weights: uniform would be 1/3 (3 views) or 1/8 (8 views).");
  s.addChart(pres.charts.BAR, [
    { name: "feature average (sd 0.033)", labels: ["seed 0", "seed 1", "seed 2", "mean"], values: [0.658, 0.599, 0.604, 0.620] },
    { name: "cross-frame attention (sd 0.011)", labels: ["seed 0", "seed 1", "seed 2", "mean"], values: [0.635, 0.629, 0.614, 0.626] },
  ], {
    x: M, y: 1.35, w: 6.0, h: 4.0, barDir: "col", barGrouping: "clustered", chartColors: [LIGHT, TEAL], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisMinVal: 0.55, valAxisMaxVal: 0.68, valAxisMajorUnit: 0.02, valAxisLabelFormatCode: "0.00", barGapWidthPct: 60,
    showLegend: true, legendPos: "t", legendFontFace: "+mn-lt", legendFontSize: 11, showTitle: true, title: "Test IoU by training seed (3 views)", ...AX, dataLabelFontSize: 10,
  });
  s.addChart(pres.charts.BAR, [
    { name: "glared view", labels: ["3 views, seed 0", "3 views, seed 1", "8 views"], values: [0.160, 0.126, 0.088] },
    { name: "clean view", labels: ["3 views, seed 0", "3 views, seed 1", "8 views"], values: [0.340, 0.342, 0.128] },
  ], {
    x: 6.75, y: 1.35, w: 5.98, h: 4.0, barDir: "col", barGrouping: "clustered", chartColors: [HEX.rust, TEAL], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisMinVal: 0, valAxisMaxVal: 0.4, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0.0", showLegend: true, legendPos: "t",
    legendFontFace: "+mn-lt", legendFontSize: 11, showTitle: true, title: "Average attention weight per view (object squares)", barGapWidthPct: 70, ...AX, dataLabelFontSize: 10,
  });
  bullets(s, [
    ["Equivalent accuracy:", "0.626 vs 0.620 mean IoU over 3 seeds; the gap is far inside the spread."],
    ["More reliable to train:", "seed-to-seed sd 0.011 vs 0.033, and fewer false alarms on most test videos."],
    ["Learned to distrust glare, without a glare label:", "a glared view gets about half the weight of a clean one (3 views)."],
  ], M, 5.55, 12.13, 1.3, 13, { gap: 5 });
}

// 10 - against the proposal
{
  const s = content("Against the proposal: challenges met, and what changed",
    "Challenges are the three the proposal anticipated. Changes came from what the data and measurements showed; the core idea (align with belt physics, then fuse) is unchanged.");
  const ch = [
    ["High speed", "≈ 7 ms", "per frame (ResNet 4.2 + model 3.0 ms); a 120 fps camera allows 8.3 ms. Laptop RTX 3050, not yet an edge device."],
    ["Belt slip and vibration", "+0.04", "IoU from alignment; belt shift measured every frame, and the 3×3 / 7×7 window absorbs the wobble."],
    ["Glare and buried objects", "0.81 → 0.88", "recall under glare. Partly buried objects were not scored separately."],
  ];
  label(s, "Challenges", M, 1.35, 5.4, 0.35, { size: 15, bold: true, color: HEX.ink });
  ch.forEach(([h, big, t], i) => {
    const y = 1.8 + i * 1.7;
    card(s, M, y, 5.4, 1.55);
    label(s, h, M + 0.2, y + 0.12, 2.6, 0.35, { size: 13, bold: true, color: HEX.ink });
    s.addText(big, { x: M + 0.2, y: y + 0.5, w: 2.0, h: 0.75, fontSize: 26, bold: true, color: C.accent1, fontFace: "Cambria", valign: "middle", margin: 0, isTextBox: true });
    label(s, t, M + 2.3, y + 0.15, 2.95, 1.3, { size: 12, color: HEX.ink, valign: "middle" });
  });
  label(s, "What changed, and why", 6.3, 1.35, 6.43, 0.35, { size: 15, bold: true, color: HEX.ink });
  table(s, ["proposal said", "what was done and why"], [
    ["CNN scans only the first frame", "CNN runs on every frame: simpler and already fast enough"],
    ["Hard-coded physics, constant speed", "Shift measured per frame: speed varies and the belt stops"],
    ["Dataset adequate as-is", "Labels built (LLM + physics + human review): no locations given"],
    ["Fake glare, dropped frames, hidden objects", "Fake glare only; dropout and occlusion left for future work"],
    ["Low-compute edge hardware", "Laptop GPU; no edge device tested"],
    ["Correct the item's material type", "Impurity vs ore per square; material type left for future work"],
  ], 6.3, 1.8, 6.43, [2.6, 3.83], { size: 12, rowH: 0.66, left: [1] });
}

// 11 - conclusions
section("Conclusion");
{
  const s = pres.addSlide({ masterName: "CLOSING_DARK", sectionTitle: sectionName });
  s.addText("Conclusion: the objective is met", { placeholder: "title" });
  s.addNotes("The four-stage pipeline was delivered and detects impurities under glare, motion blur and rolling. Belt alignment and more views both help. Cross-frame attention performs like averaging and is the most stable choice across training runs, with a readable per-view trust weight.");
  const items = [
    ["0.682 vs 0.622", "Impurities found under glare, blur and rolling", "Every trained multi-view model beats the single frame; recall under glare 0.88 vs 0.81 (8 views)."],
    ["+0.04", "Belt alignment works", "+0.02 (3 views) to +0.04 (8 views) IoU, and +0.12 on canga3, at no training cost."],
    ["3 → 8 views", "More views help", "Feature average 0.620 → 0.682, attention 0.626 → 0.666, mean vote 0.620 → 0.671."],
    ["≈ and 3×", "Attention: same accuracy, steadier", "Matches averaging (0.626 vs 0.620) with 3× smaller seed spread and a readable trust weight per view."],
  ];
  items.forEach(([big, head, text], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = M + col * 6.18, y = 1.4 + row * 2.2;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.95, h: 2.0, rectRadius: 0.1, fill: { color: "2F3943" }, line: { type: "none" } });
    s.addText(big, { x: x + 0.3, y: y + 0.15, w: 5.35, h: 0.7, fontSize: 30, bold: true, color: "5CC8BD", fontFace: "Cambria", valign: "middle", margin: 0, isTextBox: true });
    s.addText(head, { x: x + 0.3, y: y + 0.9, w: 5.35, h: 0.35, fontSize: 16, bold: true, color: "FFFFFF", valign: "top", margin: 0, isTextBox: true });
    s.addText(text, { x: x + 0.3, y: y + 1.28, w: 5.35, h: 0.65, fontSize: 13, color: "C9D2D8", valign: "top", margin: 0, isTextBox: true });
  });
  s.addText([
    { text: "Limitations: ", options: { bold: true, color: "FFFFFF" } },
    { text: "LLM boxes ±30–50 px (human-corrected) · 8-view run is one seed · most glare is simulated (jaspilito_4 is real) · no separate rolling or buried-object score.", options: { color: "C9D2D8", breakLine: true } },
    { text: "Next: ", options: { bold: true, color: "FFFFFF" } },
    { text: "live (past-frames-only) belt shift · rolling-interval score · test without the spatial transformer · more 8-view seeds · edge device.", options: { color: "C9D2D8" } },
  ], { x: M, y: 5.85, w: 12.13, h: 0.95, fontSize: 13, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 6 });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
