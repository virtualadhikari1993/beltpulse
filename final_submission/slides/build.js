// Builds final_submission/BeltPulse_Slides.pptx: the 12-slide deck for the final evaluation.
// Sections follow the course instructions: motivation, problem statement, dataset, method,
// results, discussion/learning, future work. Numbers match final_submission/BeltPulse_Report.pdf.
// Run from the project root:  node final_submission/slides/build.js
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");
const NM = path.join(ROOT, "reports", "final_report", "node_modules");
const pptxgen = require(path.join(NM, "pptxgenjs"));
const sizeOf = require(path.join(NM, "image-size"));
const { applyTheme } = require(path.join(ROOT, "reports", "final_report", "apply_theme.js"));

const OUT = path.join(ROOT, "final_submission", "BeltPulse_Slides.pptx");
const P = (rel) => path.join(ROOT, rel);
const REPO = "https://github.com/virtualadhikari1993/beltpulse";

// ---------------------------------------------------------------- theme
const HEX = {
  ink: "1A2128", charcoal: "232A31", paper: "FFFFFF", mist: "F1F3F4",
  teal: "0D7A72", rust: "B4541E", amber: "A8650A", slate: "66717C", line: "C6CED5", paleTeal: "E1F1EF", paleRust: "F6E4DA", paleAmber: "F8EEDC",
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
pres.title = "BeltPulse-Net: Belt-Aligned Multi-Frame Foreign-Object Detection on Iron-Ore Conveyor Belts";
pres.author = "Rampukar Adhikari";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const SW = 13.333, M = 0.6, CW = SW - 2 * M;

// ---------------------------------------------------------------- layouts
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.9, w: 7.5, h: 2.0, fontSize: 36, bold: true, color: C.background1, valign: "bottom", fontFace: "Cambria", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 3.1, w: 7.3, h: 3.9, fontSize: 18, color: "C9D2D8", valign: "top", align: "left" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CLOSING_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: CW, h: 0.85, fontSize: 36, bold: true, color: C.background1, valign: "middle", fontFace: "Cambria", align: "left" }, text: "" } },
  ],
  slideNumber: { x: SW - 1.1, y: 6.98, w: 0.5, h: 0.3, fontSize: 10, color: "9BA7B1", align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.7, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: CW, h: 0.85, fontSize: 32, bold: true, color: C.text1, valign: "middle", fontFace: "Cambria", align: "left" }, text: "" } },
    { text: { text: "BeltPulse-Net · Rampukar Adhikari · AI26MTECH12002", options: { x: M, y: 6.98, w: 6, h: 0.3, fontSize: 10, color: HEX.slate } } },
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
// place an image inside a box, keeping its aspect ratio
function img(s, rel, x, y, w, h, opts = {}) {
  const d = sizeOf(P(rel));
  const k = Math.min(w / d.width, h / d.height);
  const pw = d.width * k, ph = d.height * k;
  const px = opts.align === "l" ? x : x + (w - pw) / 2;
  const py = opts.valign === "t" ? y : y + (h - ph) / 2;
  s.addImage({ path: P(rel), x: px, y: py, w: pw, h: ph, altText: opts.alt || "", objectName: opts.name });
  return { x: px, y: py, w: pw, h: ph };
}
function plate(s, x, y, w, h) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: C.background1 }, line: { color: HEX.line, width: 1 } });
}
function card(s, x, y, w, h, fill = C.background2) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { type: "none" } });
}
// bullet list; items: string or [boldLead, rest]
function bullets(s, items, x, y, w, h, size = 16, opts = {}) {
  const runs = [];
  const col = opts.color || C.text1;
  items.forEach((it, i) => {
    const last = i === items.length - 1;
    const base = { bullet: opts.bullet === false ? false : { indent: 16 }, paraSpaceAfter: opts.gap ?? 8, color: col };
    if (Array.isArray(it)) {
      runs.push({ text: it[0] + " ", options: { ...base, bold: true, color: opts.leadColor || col } });
      runs.push({ text: it[1], options: { breakLine: !last, color: col } });
    } else runs.push({ text: it, options: { ...base, breakLine: !last } });
  });
  s.addText(runs, { x, y, w, h, fontSize: size, valign: "top", margin: 0, isTextBox: true });
}
function label(s, text, x, y, w, h, o = {}) {
  s.addText(text, { x, y, w, h, fontSize: o.size || 14, color: o.color || HEX.ink, bold: !!o.bold, italic: !!o.italic, align: o.align || "left",
    valign: o.valign || "top", margin: 0, isTextBox: true, fontFace: o.font });
}
function stat(s, x, y, w, h, value, caption, color = C.accent1, fill = C.background2, vsize = 36) {
  card(s, x, y, w, h, fill);
  s.addText(value, { x: x + 0.25, y: y + 0.12, w: w - 0.5, h: h * 0.5, fontSize: vsize, bold: true, color, fontFace: "Cambria", valign: "bottom", margin: 0, isTextBox: true });
  s.addText(caption, { x: x + 0.25, y: y + h * 0.5 + 0.18, w: w - 0.5, h: h * 0.5 - 0.25, fontSize: 13, color: C.text1, valign: "top", margin: 0, isTextBox: true });
}
// numbered circle: the deck's motif
function num(s, n, x, y, d = 0.5, color = C.accent1) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: { type: "none" } });
  s.addText(String(n), { x, y, w: d, h: d, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
}
const AX = { catAxisLabelColor: HEX.ink, valAxisLabelColor: HEX.slate, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  catAxisLabelFontSize: 12, valAxisLabelFontSize: 10, dataLabelFontFace: "+mn-lt", dataLabelFontSize: 10, dataLabelColor: HEX.ink,
  valGridLine: { color: "E3E7EA", size: 0.75 }, catGridLine: { style: "none" }, titleFontFace: "+mn-lt", titleFontSize: 13, titleColor: HEX.ink,
  legendFontFace: "+mn-lt", legendFontSize: 12 };
function table(s, header, rows, x, y, w, colW, o = {}) {
  const fs = o.size || 12;
  const head = header.map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: fs, valign: "middle" } }));
  const body = rows.map((r, i) => r.map((c, j) => {
    const hl = o.highlight && o.highlight(i, j);
    return { text: String(c), options: { fontSize: fs, color: C.text1, bold: !!hl, fill: { color: hl ? HEX.paleTeal : (i % 2 ? "F7F8F9" : "FFFFFF") }, valign: "middle", align: (j === 0 || (o.left || []).includes(j)) ? "left" : "center" } };
  }));
  s.addTable([head, ...body], { x, y, w, colW, border: { type: "solid", pt: 0.5, color: HEX.line }, rowH: o.rowH || 0.32, margin: 0.05, fontFace: "Calibri" });
}
const TEAL = HEX.teal, LIGHT = "B9C2C9";

// ================================================================= SLIDES (12)

// 1 - title
section("Title");
{
  const s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: sectionName });
  s.addText("BeltPulse-Net: Belt-Aligned Multi-Frame Foreign-Object Detection on Iron-Ore Conveyor Belts", { placeholder: "title" });
  s.addText([
    { text: "Using the belt's own measured motion to see past glare and blur", options: { breakLine: true, fontSize: 18, italic: true, color: "FFFFFF" } },
    { text: " ", options: { breakLine: true, fontSize: 14 } },
    { text: "Rampukar Adhikari", options: { breakLine: true, fontSize: 22, bold: true, color: "FFFFFF" } },
    { text: "Roll No. AI26MTECH12002", options: { breakLine: true, fontSize: 16, color: "5CC8BD" } },
    { text: "Indian Institute of Technology Hyderabad", options: { breakLine: true, fontSize: 16 } },
    { text: " ", options: { breakLine: true, fontSize: 14 } },
    { text: "github.com/virtualadhikari1993/beltpulse", options: { breakLine: true, fontSize: 14, color: "5CC8BD", hyperlink: { url: REPO, tooltip: "Code, data labels, results and literature" } } },
    { text: "Term project 2026 · final evaluation", options: { fontSize: 13, color: "9BA7B1" } },
  ], { placeholder: "body" });
  const r = img(s, "outputs/04_samples/glare_examples.jpg", 8.4, 1.1, 4.33, 5.0, { alt: "Conveyor frames with glare spots and foreign objects among the ore" });
  label(s, "Belt frames with synthetic glare spots (as used in training); foreign objects among the ore", r.x, r.y + r.h + 0.12, r.w, 0.4, { size: 11, color: "9BA7B1", italic: true });
  s.addNotes("BeltPulse-Net detects foreign objects on an iron-ore conveyor belt from one overhead camera. A glare spot or motion blur can hide an object in one frame; the belt's measurable motion lets us line up several frames of the same object and combine them.");
}

// 2 - motivation
section("Motivation");
{
  const s = content("Motivation: what this project does",
    "A camera above an iron-ore conveyor films the ore going past. The job is to mark, in every frame, where foreign objects are. The difficulty is glare and blur, which can hide an object in a single frame. The key fact is that the belt moves at a speed we can measure, so the same object appears again a few frames later at a predictable place. BeltPulse-Net lines those frames up and combines them.");
  card(s, M, 1.35, CW, 1.05, HEX.paleTeal);
  s.addText([
    { text: "In one sentence: ", options: { bold: true, color: HEX.ink } },
    { text: "a camera above an iron-ore conveyor belt films the ore going past, and BeltPulse-Net marks, in every frame, where a foreign object is (wood, plastic, a lost tool, a rock of the wrong mineral), even when lamp glare hides it in that frame.", options: { color: HEX.ink } },
  ], { x: M + 0.3, y: 1.38, w: CW - 0.6, h: 1.0, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
  const steps = [
    ["What the camera sees", "ex_in_tminus.jpg", "Iron ore moving on the belt; a wood stick is just entering on the right.", C.accent4],
    ["The problem: glare", "ex_in_t_glare.jpg", "In the frame we must judge (t), a glare spot (here synthetic, as in training) washes out the stick. From this frame alone, a detector can miss it or mistake the glare for an object.", C.accent2],
    ["The key fact: the belt moves", "ex_in_tplus.jpg", "A few frames later the stick has moved left with the belt, clear of the glare, by a distance we can measure from the video itself.", C.accent3],
    ["The output: an impurity map", "ex_pred_beltpulse.jpg", "BeltPulse-Net lines the frames up, combines them and marks the stick (red) in the glared frame.", C.accent1],
  ];
  steps.forEach(([h, f, t, col], i) => {
    const x = M + i * 3.09, w = 2.85;
    num(s, i + 1, x, 2.62, 0.42, col);
    label(s, h, x + 0.52, 2.62, w - 0.52, 0.42, { size: 14, bold: true, valign: "middle" });
    img(s, "final_submission/slides/figs/" + f, x, 3.15, w, 1.57, { alt: h });
    label(s, t, x, 4.82, w, 1.2, { size: 12 });
  });
  card(s, M, 6.05, CW, 0.7);
  s.addText([
    { text: "Why it matters: ", options: { bold: true, color: HEX.ink } },
    { text: "foreign objects tear belts, jam crushers and contaminate the product, so plants want automatic detection that keeps up with the belt in real time.", options: { color: HEX.ink } },
  ], { x: M + 0.3, y: 6.08, w: CW - 0.6, h: 0.64, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
}

// 3 - prior work
{
  const s = content("Prior work and the gap",
    "Belt detectors from coal mining work one frame at a time. Video detectors combine frames but must learn motion. On a belt, motion is close to a known rigid shift; we are not aware of a belt foreign-object detector that uses it to align frames before fusing them.");
  const cols = [
    ["Belt foreign-object detection", C.accent4, [
      ["Luo 2023, Fan 2024:", "faster or tuned YOLOv5 for coal belts"],
      ["Chen 2022:", "low-light enhancement + YOLOv4"],
      ["Jin 2026:", "unsupervised anomaly maps on coal belts"],
    ], "All single-frame: occlusion is handled within one image."],
    ["Video object detection", C.accent4, [
      ["FGFA 2017:", "warp neighbour features by optical flow, average"],
      ["STSN 2018:", "learn where to sample in nearby frames"],
      ["SELSA 2019:", "fuse proposals by similarity across the video"],
    ], "Combine frames, but must learn or estimate motion."],
    ["Tools we build on", C.accent4, [
      ["Ren 2010:", "sub-pixel phase correlation, robust to noise"],
      ["ResNet 2016, PatchCore 2022:", "frozen ImageNet features"],
      ["M2-Net 2022:", "removes glare from the image itself"],
    ], "We work around glare with other frames instead of removing it."],
  ];
  cols.forEach(([h, col, items, foot], i) => {
    const x = M + i * 4.13, w = 3.87;
    card(s, x, 1.4, w, 3.1);
    label(s, h, x + 0.25, 1.55, w - 0.5, 0.4, { size: 16, bold: true });
    bullets(s, items, x + 0.25, 2.05, w - 0.5, 1.7, 13, { gap: 7 });
    label(s, foot, x + 0.25, 3.75, w - 0.5, 0.7, { size: 13, italic: true, color: HEX.teal });
  });
  card(s, M, 4.7, CW, 2.05, HEX.paleTeal);
  s.addText([
    { text: "The gap", options: { bold: true, color: HEX.teal, fontSize: 20, breakLine: true } },
    { text: "Belt detectors decide from one frame; video detectors fuse frames but must learn motion. ", options: { color: HEX.ink, bold: true } },
    { text: "We know of no belt foreign-object detector that aligns frames by the belt's measured motion before fusing them. On a belt, the alignment that FGFA and STSN learn can be computed by physics, leaving the network one decision: which views to trust.", options: { color: HEX.ink } },
  ], { x: M + 0.3, y: 4.8, w: CW - 0.6, h: 1.85, fontSize: 17, valign: "middle", margin: 0, isTextBox: true });
}

// 4 - problem statement
section("Problem statement");
{
  const s = content("Problem statement: input, output and goals",
    "Research question: can measured belt motion be used to align neighbouring frames so that a lightweight model detects foreign objects more reliably when the target frame is degraded? Input: the target frame plus its neighbouring frames, 3 or 8 in total. Output: a score for every square of the target frame saying whether it contains a foreign object. Each square is 16 pixels in the 640 by 352 image the network sees, about 32 pixels of the camera image; 22 by 40 squares per frame. Four goals: cope with glare and blur, cope with rolling objects, measure what alignment and attention add, and run in real time.");
  card(s, M, 1.3, CW, 1.15, HEX.paleTeal);
  s.addText([
    { text: "Research question: ", options: { bold: true, color: HEX.teal } },
    { text: "Can measured conveyor-belt motion be used to align neighbouring frames, allowing a lightweight model to detect foreign objects more reliably when the target frame is degraded?", options: { color: HEX.ink, italic: true, breakLine: true } },
    { text: "Task: ", options: { bold: true, color: HEX.ink, fontSize: 13 } },
    { text: "mark every square of target frame t that contains a foreign object, using t and its neighbouring frames.", options: { color: HEX.ink, fontSize: 13 } },
  ], { x: M + 0.3, y: 1.33, w: CW - 0.6, h: 1.09, fontSize: 17, valign: "middle", margin: 0, isTextBox: true });
  // input -> model -> output
  label(s, "Input: frame t and its neighbours (3 or 8 frames; 3 of 8 shown)", M, 2.55, 5.3, 0.35, { size: 14, bold: true });
  [["ex_in_tminus.jpg", "t − 3k (earlier)"], ["ex_in_t_glare.jpg", "t (glare)"], ["ex_in_tplus.jpg", "t + 4k (later)"]].forEach(([f, l], i) => {
    const x = M + i * 1.8;
    img(s, "final_submission/slides/figs/" + f, x, 3.05, 1.7, 0.94, { alt: "input frame " + l });
    label(s, l, x, 4.05, 1.7, 0.3, { size: 12, align: "center", color: HEX.slate });
  });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.0, y: 3.3, w: 0.45, h: 0.45, fill: { color: HEX.slate }, line: { type: "none" } });
  card(s, 6.55, 2.95, 2.45, 1.4, HEX.paleTeal);
  label(s, "BeltPulse-Net", 6.7, 3.02, 2.15, 0.35, { size: 15, bold: true, align: "center" });
  label(s, "align the frames by the belt's motion, combine them, score each square", 6.7, 3.4, 2.15, 0.9, { size: 12, align: "center" });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 9.1, y: 3.3, w: 0.45, h: 0.45, fill: { color: HEX.slate }, line: { type: "none" } });
  label(s, "Output: impurity map of frame t", 9.65, 2.55, 3.1, 0.35, { size: 14, bold: true });
  img(s, "final_submission/slides/figs/ex_pred_beltpulse.jpg", 9.65, 2.95, 3.08, 1.7, { alt: "Output impurity map with the wood stick marked in red", align: "l" });
  label(s, "a score per square (22 × 40 per frame; ≈ 32 px of the camera frame); red = foreign object", M + 9.05, 4.7, 3.08, 0.5, { size: 11, color: HEX.slate });
  const goals = [
    ["G1  Glare and blur", "Find the object even when the target frame is spoiled."],
    ["G2  Rolling objects", "Tolerate rocks that roll and sticks that turn, so they don't move exactly with the belt."],
    ["G3  What helps, and why", "Measure belt alignment and learned attention against simple averaging and voting."],
    ["G4  Real time", "Fast enough for a belt filmed at 120 frames per second."],
  ];
  goals.forEach(([h, t], i) => {
    const x = M + i * 3.09, w = 2.85, y = 5.3;
    card(s, x, y, w, 1.45);
    label(s, h, x + 0.2, y + 0.12, w - 0.4, 0.35, { size: 14, bold: true });
    label(s, t, x + 0.2, y + 0.52, w - 0.4, 0.88, { size: 12 });
  });
}

// 5 - dataset
section("Dataset");
{
  const s = content("Dataset: 19 belt videos, location labels built from scratch",
    "Public Mendeley dataset, CC BY 4.0. Frames are flagged as containing an object, but object positions are not given, so we built square-level labels in four steps. The split is by video, so test videos are never seen in training.");
  stat(s, M, 1.4, 2.85, 1.2, "19", "videos, 1280 × 720, 120 fps");
  stat(s, M + 3.09, 1.4, 2.85, 1.2, "26,460", "frames in total");
  stat(s, M + 6.18, 1.4, 2.85, 1.2, "2,990", "frames flagged 'has object'");
  stat(s, M + 9.27, 1.4, 2.86, 1.2, "0", "object locations provided", C.accent2, HEX.paleRust);
  table(s, ["split (by video)", "videos", "3-view samples", "8-view samples"], [
    ["train", "11 videos: iron_ore 1/2/5/6, 7_wood 1/2, canga2, jaspilito 1/3, things 1/2", "2,716", "2,644"],
    ["validation", "canga, jaspilito_2, iron_ore_3", "470", "458"],
    ["test (never seen)", "7_wood_3, canga3, jaspilito_4 (real glare + rolling), things_3, iron_ore_4 (ore only)", "508", "490"],
  ], M, 2.8, CW, [2.0, 6.53, 1.8, 1.8], { size: 12, rowH: 0.34, left: [1] });
  label(s, "Labels: LLM keyframes, belt physics, rolling correction, human review", M, 4.3, CW, 0.35, { size: 15, bold: true });
  const steps = [
    ["LLM keyframes", "An LLM drew boxes on 67 keyframes shown as contact sheets."],
    ["Belt physics", "Boxes copied to 2,858 more frames by the measured belt shift."],
    ["Rolling correction", "Two-keyframe blending + 24 more keyframes where objects roll: flagged intervals 14 → 7."],
    ["Human review", "Every label reviewed by eye and kept: 2,949 frames, 3,355 boxes."],
  ];
  steps.forEach(([h, t], i) => {
    const x = M + i * 3.09, y = 4.75, w = 2.85;
    card(s, x, y, w, 2.0);
    num(s, i + 1, x + 0.2, y + 0.2, 0.45, i === 1 ? C.accent3 : (i === 3 ? C.accent2 : C.accent1));
    label(s, h, x + 0.8, y + 0.2, w - 0.95, 0.45, { size: 14, bold: true, valign: "middle" });
    label(s, t, x + 0.2, y + 0.8, w - 0.4, 1.15, { size: 13 });
  });
}

// 6 - method: pipeline
section("Methodology");
{
  const s = content("Approach: measure the belt, align the views, fuse",
    "Amber boxes are fixed physics or rules, grey are data or the frozen network, teal is trained. Phase correlation gives the belt shift, used both to copy labels and to align views. Synthetic glare is painted on training views and on test views: on the target view of half the test samples, and with 8 views also on any view with probability 0.3.");
  plate(s, M, 1.4, CW, 3.75);
  img(s, "docs/report/img/pipeline.png", M + 0.15, 1.47, CW - 0.3, 3.6, { alt: "Pipeline: raw frames, belt motion, labels, samples, frozen ResNet features, training, evaluation, attention analysis, impurity map" });
  const cards = [
    ["1  Belt motion", "Phase correlation between consecutive frames: shift along X only, 0–48 px per frame. Sum of shifts = offset between any two frames."],
    ["2  Aligned samples", "3 views (t − k, t, t + k) or 8 views (t − 3k … t + 4k); k = smallest gap with ≥ 96 px (3 views) or ≥ 64 px (8 views) of belt motion, at most 12. Synthetic glare on random views."],
    ["3  Fuse and score", "Frozen ResNet-18 features → small network (≈ 270k parameters) → impurity score for each of the 880 squares."],
  ];
  cards.forEach(([h, t], i) => {
    const x = M + i * 4.13, w = 3.87;
    card(s, x, 5.3, w, 1.45);
    label(s, h, x + 0.2, 5.4, w - 0.4, 0.35, { size: 15, bold: true });
    label(s, t, x + 0.2, 5.77, w - 0.4, 0.95, { size: 12 });
  });
}

// 7 - method: network, alignment, attention
{
  const s = content("Model: belt alignment + cross-frame attention",
    "All six models share the same small network (about 270k parameters), loss and schedule; only the fusion differs. Alignment slides each view by the belt shift, with no parameters. Cross-frame attention lets each square weigh the views; a glared view should get a low weight. The trust figure uses illustrative numbers.");
  plate(s, M, 1.4, 7.45, 2.15);
  img(s, "docs/report/img/model.png", M + 0.1, 1.47, 7.25, 2.0, { alt: "Network: bottleneck, belt alignment, fixed fusion or cross-frame attention, spatial attention, head" });
  plate(s, M, 3.7, 7.45, 2.35);
  img(s, "docs/report/img/trust.png", M + 0.1, 3.77, 7.25, 2.2, { alt: "Cross-frame attention: match scores 4.0, 0.0 and 3.6 give weights 0.59, 0.01 and 0.40" });
  label(s, "Top: network. Bottom: attention gives each view a trust weight; the glared view gets a low weight (illustration, example numbers).", M, 6.15, 7.45, 0.6, { size: 12, italic: true, color: HEX.slate });
  table(s, ["model", "how the views are combined"], [
    ["single", "target frame only (reference)"],
    ["avg", "aligned feature average"],
    ["median", "aligned feature median"],
    ["glareskip", "average, skip washed-out views"],
    ["noalign", "attention, no belt alignment"],
    ["beltpulse", "attention with belt alignment"],
    ["votes", "single per view: OR / 2-of-N / majority / mean"],
  ], 8.3, 1.4, 4.43, [1.2, 3.23], { size: 12, rowH: 0.31, left: [1] });
  card(s, 8.3, 4.05, 4.43, 2.7);
  label(s, "Training", 8.5, 4.15, 4.0, 0.35, { size: 15, bold: true });
  bullets(s, [
    "Loss: weighted BCE (object × 5) + Dice",
    "AdamW, lr 5e-4, cosine schedule, 30 epochs; best validation IoU kept",
    "Laptop RTX 3050: 94 min (3 views), 6.2 h (8 views) for all six models",
    "3 seeds for avg and beltpulse (3 views)",
  ], 8.5, 4.55, 4.05, 2.15, 13, { gap: 5 });
}

// 8 - results 1
section("Results");
{
  const s = content("Result 1: belt-aligned fusion beats one frame",
    "Test set: five videos never seen in training. Object IoU is the overlap of predicted and true object squares, pooled over all test samples. The 3-view values for feature average and attention are three-seed means; the other bars are seed 0. Votes catch up with 8 views because the few glared views of a sample are outvoted by the clean ones. Without alignment, attention is only level with the single frame at 8 views.");
  const labels = ["single frame", "single + mean vote", "median", "glareskip", "noalign", "cross-frame attention", "feature average"];
  s.addChart(pres.charts.BAR, [
    { name: "3 views", labels, values: [0.583, 0.620, 0.621, 0.630, 0.615, 0.626, 0.620] },
    { name: "8 views", labels, values: [0.622, 0.671, 0.647, 0.640, 0.626, 0.666, 0.682] },
  ], {
    x: M, y: 1.4, w: 8.0, h: 5.4, barDir: "col", barGrouping: "clustered", chartColors: [LIGHT, TEAL], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisMinVal: 0.5, valAxisMaxVal: 0.72, valAxisMajorUnit: 0.05, valAxisLabelFormatCode: "0.00",
    showLegend: true, legendPos: "t", showTitle: true, title: "Test object IoU, 3 views vs 8 views", barGapWidthPct: 60, ...AX, catAxisLabelFontSize: 11,
  });
  stat(s, 8.85, 1.4, 3.88, 1.6, "0.682", "best test IoU (8 views, feature average) vs 0.622 for one frame");
  stat(s, 8.85, 3.15, 3.88, 1.6, "0.81 → 0.88", "recall under glare: single frame → feature average (8 views)", C.accent1, C.background2, 30);
  bullets(s, [
    "More views help every trained model; with 8 views the mean vote (0.671) beats every fusion except averaging.",
    "Without alignment (noalign) attention is only level with one frame at 8 views (0.626 vs 0.622).",
    "3-view bars for feature average and attention: 3-seed means; others: seed 0. 8 views: one seed, so small gaps are not meaningful.",
  ], 8.85, 4.95, 3.88, 1.85, 12, { gap: 5 });
}

// 9 - results 2
{
  const s = content("Result 2: alignment matters; real glare is encouraging",
    "The only difference between noalign and beltpulse is the physics shift. jaspilito_4 is the only test video with real glare, strong blur and two rolling intervals; about half its samples also carry synthetic glare. There, a mean vote on aligned views does as well as learned fusion, so the gain comes from aligning several views. The fixed whiteness rule of glareskip breaks down with 8 views, when several views are glared. The example strip shows a 3-view sample with synthetic glare.");
  img(s, "outputs/07_eval/full/examples_02.jpg", M, 1.4, CW, 1.15, { alt: "3-view example with synthetic glare on the target view" });
  ["view t − k", "view t (synthetic glare)", "view t + k", "truth", "single frame", "cross-frame attention"].forEach((h, i) =>
    label(s, h, M + i * 2.02, 2.62, 2.0, 0.3, { size: 12, bold: true, align: "center" }));
  stat(s, M, 3.15, 3.88, 1.55, "+0.04", "IoU from belt alignment (8 views: 0.666 vs 0.626 without it)");
  stat(s, M, 4.9, 3.88, 1.85, "+0.12", "on canga3 (8 views): 0.726 vs 0.607 IoU, and about 1,600 vs 3,800 false-alarm squares");
  table(s, ["jaspilito_4 (8 views)", "IoU"], [
    ["single frame", "0.705"],
    ["single + mean vote", "0.756"],
    ["feature average", "0.747"],
    ["cross-frame attention", "0.751"],
    ["median", "0.730"],
    ["glareskip (fixed rule)", "0.538"],
  ], 4.75, 3.15, 3.6, [2.6, 1.0], { size: 13, rowH: 0.42, highlight: (i) => i === 1 });
  card(s, 8.6, 3.15, 4.13, 3.6, HEX.paleTeal);
  label(s, "Real glare, blur and rolling", 8.8, 3.3, 3.8, 0.4, { size: 15, bold: true });
  bullets(s, [
    "Aligned fusion: 0.73–0.75 IoU on the hardest video (single frame 0.705); the mean vote does as well (0.756).",
    "3 views (seed 0): trained fusion 0.70–0.74 vs 0.628 for one frame.",
    "Half the samples also carry synthetic glare. Rolling-specific accuracy is not yet scored separately.",
    "The 'skip white views' rule (glareskip) breaks down with 8 views: 0.538 (0.716 with 3 views).",
  ], 8.8, 3.8, 3.75, 2.9, 13, { gap: 6 });
}

// 10 - results 3
{
  const s = content("Result 3: attention ≈ averaging in accuracy",
    "Same data and settings, three random seeds. Averaging swings by about 0.06 between seeds; attention stays within about 0.02. Three seeds are too few to prove stability. Attention weights are compared at the same square: at every glared object square, the glared view's weight vs the mean weight of the valid clean views there. Equal trust would be one third with 3 views and one eighth with 8 views. No glare label was ever given.");
  s.addChart(pres.charts.BAR, [
    { name: "feature average (sd 0.033)", labels: ["seed 0", "seed 1", "seed 2", "mean"], values: [0.658, 0.599, 0.604, 0.620] },
    { name: "cross-frame attention (sd 0.011)", labels: ["seed 0", "seed 1", "seed 2", "mean"], values: [0.635, 0.629, 0.614, 0.626] },
  ], {
    x: M, y: 1.4, w: 6.0, h: 4.0, barDir: "col", barGrouping: "clustered", chartColors: [LIGHT, TEAL], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisMinVal: 0.55, valAxisMaxVal: 0.68, valAxisMajorUnit: 0.02, valAxisLabelFormatCode: "0.00", barGapWidthPct: 60,
    showLegend: true, legendPos: "t", showTitle: true, title: "Test IoU by training seed (3 views)", ...AX,
  });
  s.addChart(pres.charts.BAR, [
    { name: "glared view", labels: ["3 views, seed 0", "3 views, seed 1", "3 views, seed 2", "8 views"], values: [0.160, 0.126, 0.194, 0.087] },
    { name: "clean view (same square)", labels: ["3 views, seed 0", "3 views, seed 1", "3 views, seed 2", "8 views"], values: [0.490, 0.510, 0.467, 0.158] },
  ], {
    x: 6.75, y: 1.4, w: 5.98, h: 4.0, barDir: "col", barGrouping: "clustered", chartColors: [HEX.rust, TEAL], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisMinVal: 0, valAxisMaxVal: 0.6, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0.0", showLegend: true, legendPos: "t",
    showTitle: true, title: "Attention weight at glared object squares", barGapWidthPct: 70, ...AX,
  });
  bullets(s, [
    ["Comparable accuracy:", "0.626 vs 0.620 mean IoU over 3 seeds; the gap is far inside the seed spread, so neither is shown better."],
    ["≈ 3× lower observed seed spread:", "sd 0.011 vs 0.033 over only 3 runs, not proof of stability. False alarms are not lower in general."],
    ["Learned to distrust glare without a glare label:", "at the same square a glared view gets about a third of a clean view's weight with 3 views, half with 8."],
  ], M, 5.6, CW, 1.2, 14, { gap: 5 });
}

// 11 - discussion and learning
section("Discussion and learning");
{
  const s = content("Discussion and what I learned",
    "Interpretation: in this conveyor-belt setting the dominant motion can be measured with a simple, parameter-free technique, so no general motion model has to be learned. Limitations are listed honestly, including that labels and alignment use the same belt shift. The four learning points are the main take-aways from the project.");
  card(s, M, 1.4, 4.6, 5.35);
  label(s, "Interpretation", M + 0.25, 1.55, 4.1, 0.35, { size: 16, bold: true });
  bullets(s, [
    "Belt motion is measured without parameters; alignment decides whether fusion clearly helps (beltpulse, +0.044) or barely helps (noalign, +0.004).",
    "Once aligned, a plain average is a very strong rule; with 8 views a mean vote comes close.",
    "Attention gives comparable accuracy and a readable trust weight, not fewer false alarms.",
  ], M + 0.25, 1.95, 4.1, 2.2, 12, { gap: 4 });
  label(s, "Limitations", M + 0.25, 3.75, 4.1, 0.35, { size: 16, bold: true, color: HEX.rust });
  bullets(s, [
    "Labels are copied with the same belt shift the models align with: possible bias toward aligned models",
    "LLM boxes ±30–50 px (visual estimate, reviewed by eye)",
    "8-view run is one seed; most glare is synthetic, also on the ore-only video (false alarms include glare spots)",
    "Future views add k (3 views) or 4k (8 views) frames of look-ahead latency",
  ], M + 0.25, 4.15, 4.1, 2.5, 12, { gap: 4 });
  const learn = [
    ["Exploit domain knowledge", "The belt's rigid shift, measured without parameters, replaced the motion that general video detectors must learn."],
    ["Establish strong baselines", "With the same network and budget for every model, plain feature averaging matched learned attention."],
    ["Validate experimental robustness", "One seed made averaging look 0.023 better; three seeds showed a tie. A video-level split with a hard test video exposed the glareskip breakdown."],
    ["Understand data limitations", "LLM + physics + review gave 3,355 boxes, but physics fails where objects roll, and labels copied with the model's own shift can bias the evaluation."],
  ];
  label(s, "What I learned", 5.45, 1.4, 7.28, 0.35, { size: 16, bold: true });
  learn.forEach(([h, t], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 5.45 + col * 3.7, y = 1.85 + row * 2.5, w = 3.58, ch = 2.4;
    card(s, x, y, w, ch, HEX.paleTeal);
    num(s, i + 1, x + 0.18, y + 0.2, 0.45);
    label(s, h, x + 0.75, y + 0.16, w - 0.9, 0.55, { size: 15, bold: true, valign: "middle" });
    label(s, t, x + 0.2, y + 0.85, w - 0.4, 1.45, { size: 13 });
  });
}

// 12 - conclusion and future work
section("Future work");
{
  const s = pres.addSlide({ masterName: "CLOSING_DARK", sectionTitle: sectionName });
  s.addText("Conclusion and future work", { placeholder: "title" });
  s.addNotes("Answer to the research question: yes, on this dataset. Aligning neighbouring frames by the measured belt motion lets a lightweight model recover objects hidden by glare and blur in the target frame; all trained belt-aligned fusion models beat the single frame on pooled test IoU. Alignment mattered more than how sophisticated the fusion was. The speed figure is model inference throughput, excluding preprocessing and the look-ahead latency of future frames. Future work in four groups: real-time deployment, robustness, model improvements and experimental validation. All materials are linked from the repository.");
  s.addText([
    { text: "Research question answered: ", options: { bold: true, color: "5CC8BD" } },
    { text: "yes, on this dataset. Belt alignment helps, and it mattered more than the fusion method.", options: { color: "FFFFFF" } },
  ], { x: M, y: 1.2, w: CW, h: 0.5, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
  const items = [
    ["0.682 vs 0.622", "Aligned fusion wins", "All trained belt-aligned fusion models beat the single frame on pooled test IoU; recall under glare 0.88 vs 0.81."],
    ["+0.04", "Belt alignment matters", "8 views, no extra parameters (+0.12 on canga3)."],
    ["0.626 ≈ 0.620", "Attention ≈ averaging", "Comparable accuracy over 3 seeds; lower observed seed spread; readable trust weights."],
    ["≈ 100 fps", "Model throughput", "3 views, RTX 3050 (8 views: 55–68); excludes preprocessing and look-ahead latency."],
  ];
  items.forEach(([big, head, text], i) => {
    const x = M + i * 3.09, y = 1.8, w = 2.85, ch = 2.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: ch, rectRadius: 0.1, fill: { color: "2F3943" }, line: { type: "none" } });
    s.addText(big, { x: x + 0.22, y: y + 0.12, w: w - 0.44, h: 0.6, fontSize: 24, bold: true, color: "5CC8BD", fontFace: "Cambria", valign: "middle", margin: 0, isTextBox: true });
    s.addText(head, { x: x + 0.22, y: y + 0.75, w: w - 0.44, h: 0.4, fontSize: 15, bold: true, color: "FFFFFF", valign: "top", margin: 0, isTextBox: true });
    s.addText(text, { x: x + 0.22, y: y + 1.15, w: w - 0.44, h: 0.85, fontSize: 12, color: "C9D2D8", valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("Future work", { x: M, y: 4.1, w: 7.0, h: 0.4, fontSize: 18, bold: true, color: "FFFFFF", margin: 0, isTextBox: true });
  bullets(s, [
    ["Real-time deployment:", "causal model using past frames only, so it never waits for future frames; faster model and end-to-end timing."],
    ["Robustness:", "separate score for rolling objects; validation on real plant video."],
    ["Model improvements:", "DINOv2 features; ablation of the spatial transformer."],
    ["Experimental validation:", "more 8-view seeds; threshold for a target recall and false-alarm rate; an independently annotated test subset."],
  ], M, 4.55, 7.0, 2.3, 14, { gap: 5, color: "C9D2D8", leadColor: "FFFFFF" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.95, y: 4.1, w: 4.78, h: 2.7, rectRadius: 0.1, fill: { color: "2F3943" }, line: { type: "none" } });
  s.addText("All materials (view access)", { x: 8.2, y: 4.2, w: 4.3, h: 0.4, fontSize: 16, bold: true, color: "FFFFFF", margin: 0, isTextBox: true });
  const links = [
    ["Code", REPO + "/tree/main/src"],
    ["Results", REPO + "/tree/main/outputs"],
    ["Trained weights", REPO + "/tree/main/data/models"],
    ["Literature (one-click PDFs)", REPO + "/tree/main/literature"],
    ["Dataset", "https://data.mendeley.com/datasets/s25x2bnshz/1"],
    ["Report (PDF)", REPO + "/blob/main/final_submission/BeltPulse_Report.pdf"],
  ];
  const runs = [];
  links.forEach(([t, u], i) => {
    runs.push({ text: t, options: { hyperlink: { url: u, tooltip: u }, color: "5CC8BD", bold: true, breakLine: i < links.length - 1, paraSpaceAfter: 5 } });
  });
  s.addText(runs, { x: 8.2, y: 4.62, w: 4.3, h: 1.8, fontSize: 14, valign: "top", margin: 0, isTextBox: true });
  s.addText("github.com/virtualadhikari1993/beltpulse", { x: 8.2, y: 6.42, w: 4.3, h: 0.3, fontSize: 13, color: "C9D2D8", margin: 0, isTextBox: true, hyperlink: { url: REPO, tooltip: REPO } });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
