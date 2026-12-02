// 📄 "Page by page": every page of the user's file becomes one slide with ALL of its words — same order, same
// headings, lists and tables — and no AI rewriting. Pages that are only pictures (scans, photos) are read by the
// AI word for word on the server. Browser only.
import { openPdf, pdfLib, pdfPageImages, splitPage, isRtlText } from "./deck";

export const PAGES_MAX = 300;
const flat = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
// Arabic "presentation forms" (old PDFs) → normal letters
const normAr = (s) => String(s || "").replace(/[ﭐ-﷿ﹰ-﻿]+/g, (m) => m.normalize("NFKC")).replace(/\u0000/g, "");
const PAGE_NO = /^[\s\d٠-٩۰-۹\-–—/|.()]+$/;

export function deckLangOf(text) {
  const t = String(text || "").slice(0, 20000);
  if (!isRtlText(t)) return "en";
  return /[ڕڵێۆەگچپژڤ]/.test(t) ? "ckb" : "ar";
}

// text that came out of a PDF wrongly (letters reversed or split, wrong encoding) is better read from the picture
function looksBroken(text) {
  const t = text.slice(0, 30000);
  if ((t.match(/�/g) || []).length > 15) return true;
  if ((t.match(/[ØÙÚÛ][\u0080-¿]/g) || []).length > 20) return true; // UTF-8 read as Latin-1
  const words = t.split(/\s+/).filter(Boolean);
  const GOOD = ["لە", "بە", "بۆ", "کە", "ئەم", "ئەو", "لەگەڵ", "دەکات", "في", "من", "على", "إلى", "هذا", "التي", "الذي", "هذه"];
  const BAD = GOOD.map((w) => [...w].reverse().join(""));
  const set = (a) => new Set(a);
  const g = set(GOOD), b = set(BAD);
  let good = 0, bad = 0, single = 0, arw = 0;
  for (const w of words) {
    if (g.has(w)) good++; else if (b.has(w)) bad++;
    if (/[؀-ۿ]/.test(w)) { arw++; if (/^[؀-ۿ]$/.test(w) && w !== "و") single++; }
  }
  if (bad > 6 && bad > good) return true;
  if (arw > 60 && single / arw > 0.3) return true;
  return false;
}

// ---------- PDF ----------
// Lines are rebuilt from where each piece of text sits on the page, so it works whether the PDF stores
// letters one by one in visual order (Chrome, many printers) or whole words in reading order (Word).
const AR_LETTER = /[\u0620-\u065F\u066E-\u06D5\u06FA-\u06FF\u0750-\u077F]/;
const LTR_CHAR = /[A-Za-z0-9\u00C0-\u024F\u0400-\u04FF\u0660-\u0669\u06F0-\u06F9]/;
function pdfLines(items) {
  const its = [];
  for (const it of items) {
    // bullet symbols from Symbol/Wingdings fonts come out as private-use characters
    const str = normAr(it.str || "").replace(/[\uE000-\uF8FF]/g, "•");
    if (!str) continue;
    const tr = it.transform || [1, 0, 0, 1, 0, 0];
    const h = Math.abs(it.height) || Math.hypot(tr[2], tr[3]) || 10;
    its.push({ s: str, x: tr[4], w: Math.abs(it.width || 0), y: tr[5], h });
  }
  its.sort((a, b) => b.y - a.y || a.x - b.x);
  // the page's own direction decides lines that mix Kurdish/Arabic with Latin
  const allT = its.map((i) => i.s).join("");
  const pageRtl = (allT.match(new RegExp(AR_LETTER.source, "g")) || []).length >= (allT.match(/[A-Za-z]/g) || []).length;
  const rows = [];
  for (const it of its) {
    const r = rows[rows.length - 1];
    if (r && Math.abs(r.y - it.y) <= Math.max(r.h, it.h) * 0.5) { r.its.push(it); r.h = Math.max(r.h, it.h); }
    else rows.push({ y: it.y, h: it.h, its: [it] });
  }
  return rows.map((r) => {
    const txt = r.its.map((i) => i.s).join("");
    const hasAr = AR_LETTER.test(txt), hasLa = /[A-Za-z]/.test(txt);
    // a right-to-left line starts at its right edge: Kurdish/Arabic there means the line reads right to left
    const right = r.its.reduce((m, i) => (i.x + i.w > m.x + m.w && i.s.trim() ? i : m), r.its[0]);
    const rtl = hasAr && (!hasLa || pageRtl || AR_LETTER.test(right.s));
    let seq = [...r.its].sort((a, b) => a.x - b.x);
    if (rtl) {
      seq.reverse();
      // numbers and Latin words inside a right-to-left line keep their own left-to-right order
      const out = [];
      for (let i = 0; i < seq.length; ) {
        if (LTR_CHAR.test(seq[i].s) && !AR_LETTER.test(seq[i].s)) {
          let j = i;
          while (j + 1 < seq.length && !AR_LETTER.test(seq[j + 1].s) && (LTR_CHAR.test(seq[j + 1].s) || (j + 2 < seq.length && LTR_CHAR.test(seq[j + 2].s) && !AR_LETTER.test(seq[j + 2].s)))) j++;
          out.push(...seq.slice(i, j + 1).reverse()); i = j + 1;
        } else out.push(seq[i++]);
      }
      // a Latin piece stored in visual order carries the sentence's closing mark on its left: put it back at the end
      seq = out.map((i) => { const m = !AR_LETTER.test(i.s) && i.s.match(/^([.,:;!?،؛]+)\s*(.*[A-Za-z0-9].*)$/s); return m ? { ...i, s: m[2] + m[1] } : i; });
    }
    let t = "";
    for (let i = 0; i < seq.length; i++) {
      const a = seq[i - 1], b = seq[i];
      if (a) {
        const gap = Math.min(Math.abs(b.x - (a.x + a.w)), Math.abs(a.x - (b.x + b.w)));
        if (gap > r.h * 0.15 && !/\s$/.test(t) && !/^\s/.test(b.s)) t += " ";
      }
      t += b.s;
    }
    const x0 = Math.min(...r.its.map((i) => i.x)), x1 = Math.max(...r.its.map((i) => i.x + i.w));
    return { t: flat(t), y: r.y, h: r.h, x0, x1 };
  }).filter((l) => l.t);
}

function linesToBlocks(lines) {
  if (!lines.length) return [];
  // drop a lone page number at the top or bottom
  const L = lines.filter((l, i) => !((i === 0 || i === lines.length - 1) && PAGE_NO.test(l.t) && l.t.length <= 8));
  // the body size = the size most of the text is written in
  const bySize = {};
  for (const l of L) { const k = Math.round(l.h * 2) / 2; bySize[k] = (bySize[k] || 0) + l.t.length; }
  const body = +Object.entries(bySize).sort((a, b) => b[1] - a[1])[0]?.[0] || 10;
  const width = Math.max(...L.map((l) => l.x1 - l.x0));
  const blocks = [];
  let last = null, lastLine = null;
  for (let l of L) {
    const big = l.h >= body * 1.18 && l.t.length < 160;
    const symEnd = l.t.length > 2 && l.t.match(/\s*[•●▪■◦○◆►✓✔]$/); // a left-to-right list read right to left
    if (symEnd) l = { ...l, t: l.t.slice(0, -symEnd[0].length) };
    const sym = symEnd ? [""] : l.t.match(/^[•●▪■◦○◆►✓✔\-–*·]\s*/);
    const num = /^([0-9٠-٩۰-۹]{1,3}|[a-zA-Zا-ی])\s*[.)\-–]\s+/.test(l.t);
    const gap = lastLine ? Math.abs(lastLine.y - l.y) : 0;
    const near = lastLine && gap <= Math.max(l.h, lastLine.h) * 1.75;
    const sameSize = lastLine && Math.abs(l.h - lastLine.h) <= Math.max(l.h, lastLine.h) * 0.12;
    // the line before ended early (much shorter than a full line): a paragraph ended there
    const ended = lastLine && lastLine.x1 - lastLine.x0 < width * 0.72;
    if (big) {
      const kind = l.h >= body * 1.45 ? "h1" : "h2";
      if (last && last.t === kind && near && sameSize) last.text += " " + l.t;
      else blocks.push((last = { t: kind, text: l.t, y: l.y }));
    } else if (sym) blocks.push((last = { t: "li", text: l.t.slice(sym[0].length) || l.t, y: l.y }));
    else if (last && !num && near && sameSize && !ended && (last.t === "p" || last.t === "li")) last.text += " " + l.t;
    else blocks.push((last = { t: "p", text: l.t, y: l.y }));
    lastLine = l;
  }
  return blocks.filter((b) => flat(b.text));
}

// ---------- pictures ----------
// any picture (blob / canvas) → a JPEG data URL, at most max px on its long side (white behind see-through parts)
async function toJpeg(src, max = 1200, q = 0.85) {
  let im = src, url = null;
  if (src instanceof Blob) {
    url = URL.createObjectURL(src);
    im = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
  }
  try {
    if (!im || !im.width) return null;
    const k = Math.min(1, max / Math.max(im.width, im.height));
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    const out = { src: c.toDataURL("image/jpeg", q), ar: c.width / c.height };
    c.width = c.height = 0;
    return out;
  } finally { if (url) URL.revokeObjectURL(url); }
}

// a PDF page drawn on a canvas (white paper)
async function drawPage(page, maxPx) {
  const vp0 = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: Math.min(3, maxPx / Math.max(vp0.width, vp0.height)) });
  const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: g, viewport: vp }).promise;
  return { c, vp };
}

// where the pictures sit on a PDF page (from its drawing commands), cut out of the drawn page
async function pdfPictures(pdfjs, page) {
  const ops = await page.getOperatorList();
  const O = pdfjs.OPS, IMG = new Set([O.paintImageXObject, O.paintInlineImageXObject, O.paintJpegXObject].filter((x) => x !== undefined));
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  let m = [1, 0, 0, 1, 0, 0];
  const st = [], boxes = [];
  for (let i = 0; i < ops.fnArray.length; i++) {
    const fn = ops.fnArray[i], a = ops.argsArray[i];
    if (fn === O.save) st.push(m);
    else if (fn === O.restore) m = st.pop() || m;
    else if (fn === O.transform) m = mul(m, a);
    else if (fn === O.paintFormXObjectBegin) { st.push(m); if (Array.isArray(a?.[0]) && a[0].length === 6) m = mul(m, a[0]); }
    else if (fn === O.paintFormXObjectEnd) m = st.pop() || m;
    else if (IMG.has(fn)) {
      const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]]);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      boxes.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    }
  }
  const [vx0, vy0, vx1, vy1] = page.view, area = (vx1 - vx0) * (vy1 - vy0);
  const keep = boxes.filter(([x0, y0, x1, y1], i) => {
    const w = x1 - x0, h = y1 - y0;
    if (w < 36 || h < 36 || w * h < area * 0.006 || w * h > area * 0.85) return false; // icons / a whole-page background
    return !boxes.slice(0, i).some((b) => Math.abs(b[0] - x0) < 2 && Math.abs(b[1] - y0) < 2 && Math.abs(b[2] - x1) < 2 && Math.abs(b[3] - y1) < 2);
  });
  if (!keep.length) return [];
  const { c, vp } = await drawPage(page, 2000);
  const out = [];
  for (const b of keep.slice(0, 12)) {
    const [ax, ay, bx, by] = vp.convertToViewportRectangle(b);
    const x = Math.max(0, Math.min(ax, bx)), y = Math.max(0, Math.min(ay, by)), w = Math.min(c.width, Math.max(ax, bx)) - x, h = Math.min(c.height, Math.max(ay, by)) - y;
    if (w < 20 || h < 20) continue;
    const cut = document.createElement("canvas"); cut.width = Math.round(w); cut.height = Math.round(h);
    cut.getContext("2d").drawImage(c, x, y, w, h, 0, 0, cut.width, cut.height);
    const j = await toJpeg(cut, 1200);
    cut.width = cut.height = 0;
    if (j) out.push({ t: "img", src: j.src, ar: j.ar, y: b[3] });
  }
  c.width = c.height = 0;
  return out;
}

async function readPdf(file, onProgress) {
  const doc = await openPdf(file);
  const pdfjs = await pdfLib();
  const n = Math.min(doc.numPages, PAGES_MAX);
  const pages = [];
  let all = "";
  for (let i = 1; i <= n; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    let blocks = linesToBlocks(pdfLines(tc.items));
    const letters = (blocks.map((b) => b.text).join(" ").match(/\p{L}/gu) || []).length;
    if (letters >= 12) {
      // the page's pictures go in where they are on the page (top to bottom)
      let pics = [];
      try { pics = await pdfPictures(pdfjs, page); } catch {}
      if (pics.length) blocks = [...blocks, ...pics].map((b, k) => [b, k]).sort((a, b) => (b[0].y ?? 0) - (a[0].y ?? 0) || a[1] - b[1]).map((x) => x[0]);
    }
    pages.push(letters >= 12 ? { blocks } : { scan: i });
    all += " " + blocks.map((b) => b.text || "").join(" ");
    page.cleanup();
    if (onProgress && i % 5 === 0) onProgress(i, n);
  }
  // wrongly coded text: read every page from its picture instead
  if (looksBroken(all)) return { pages: pages.map((_, i) => ({ scan: i + 1 })), pdf: file, total: doc.numPages };
  // some PDF makers store the لا ligature so it comes out as "ال": in Kurdish text with no لا at all, put it back
  if (deckLangOf(all) === "ckb" && !/لا/.test(all) && (all.match(/ال/g) || []).length >= 3)
    for (const p of pages) for (const b of p.blocks || []) if (b.text) b.text = b.text.replace(/ال/g, "لا");
  return { pages, pdf: file, total: doc.numPages };
}

// ---------- Word (.docx): real pages where Word marked them ----------
const kids = (el, name) => [...el.childNodes].filter((c) => c.nodeName === name);
function wordText(node, out, onBreak, onImg) {
  for (const c of node.childNodes) {
    const nm = c.nodeName;
    if (nm === "mc:Fallback" || nm === "w:delText" || nm === "w:instrText" || nm === "w:pPr" || nm === "w:rPr") continue;
    if ((nm === "w:drawing" || nm === "w:pict") && onImg) {
      const blip = c.getElementsByTagName("a:blip")[0], vml = c.getElementsByTagName("v:imagedata")[0];
      const rid = blip?.getAttribute("r:embed") || vml?.getAttribute("r:id");
      const ext = c.getElementsByTagName("wp:extent")[0];
      if (rid) onImg({ rid, ar: ext ? (+ext.getAttribute("cx") || 1) / (+ext.getAttribute("cy") || 1) : 0 });
      continue;
    }
    if (nm === "w:t") out.s += c.textContent;
    else if (nm === "w:tab") out.s += " ";
    else if (nm === "w:br") { if (c.getAttribute("w:type") === "page") onBreak(); else out.s += " "; }
    else if (nm === "w:lastRenderedPageBreak") onBreak();
    else if (c.childNodes?.length) wordText(c, out, onBreak, onImg);
  }
}
async function readDocx(zip) {
  const xml = await zip.file("word/document.xml")?.async("string");
  if (!xml) throw new Error("bad_type");
  const P = new DOMParser();
  const doc = P.parseFromString(xml, "application/xml");
  const body = doc.getElementsByTagName("w:body")[0];
  if (!body) throw new Error("bad_type");
  // style ids → their names (Heading 1, Title…), so headings are found in any language version of Word
  const names = {};
  try {
    const st = P.parseFromString((await zip.file("word/styles.xml")?.async("string")) || "<a/>", "application/xml");
    for (const s of st.getElementsByTagName("w:style")) names[s.getAttribute("w:styleId")] = (s.getElementsByTagName("w:name")[0]?.getAttribute("w:val") || "").toLowerCase();
  } catch {}
  const marked = /lastRenderedPageBreak|w:type="page"/.test(xml);
  const pages = [[]];
  const newPage = () => { if (pages[pages.length - 1].length) pages.push([]); };
  const kindOf = (p, text) => {
    const pPr = kids(p, "w:pPr")[0];
    const sid = pPr && kids(pPr, "w:pStyle")[0]?.getAttribute("w:val");
    const nm = (names[sid] || sid || "").toLowerCase();
    if (/^title$|heading 1$|^heading1$|^1$/.test(nm)) return "h1";
    if (/subtitle|heading [2-9]|heading[2-9]|^[2-9]$/.test(nm)) return "h2";
    if ((pPr && pPr.getElementsByTagName("w:numPr").length) || /list|bullet|number/.test(nm)) return "li";
    // a short paragraph that is all bold reads as a heading
    const runs = [...p.getElementsByTagName("w:r")].filter((r) => r.getElementsByTagName("w:t").length);
    if (runs.length && text.length < 120 && runs.every((r) => { const b = r.getElementsByTagName("w:b")[0]; return b && b.getAttribute("w:val") !== "0" && b.getAttribute("w:val") !== "false"; })) return "h3";
    return "p";
  };
  const para = (p) => {
    const pPr = kids(p, "w:pPr")[0];
    if (pPr && pPr.getElementsByTagName("w:pageBreakBefore").length) newPage();
    const out = { s: "" };
    const parts = [];
    wordText(p, out, () => { parts.push(out.s); out.s = ""; parts.push(null); }, (im) => { parts.push(out.s); out.s = ""; parts.push(im); });
    parts.push(out.s);
    const whole = flat(parts.filter((x) => typeof x === "string").join(""));
    const kind = whole ? kindOf(p, whole) : "p";
    for (const x of parts) {
      if (x === null) { newPage(); continue; }
      if (typeof x === "object") { pages[pages.length - 1].push({ t: "img", rid: x.rid, ar: x.ar }); continue; }
      if (flat(x)) pages[pages.length - 1].push({ t: kind, text: flat(x) });
    }
  };
  const table = (tbl) => {
    const rows = kids(tbl, "w:tr").map((tr) => kids(tr, "w:tc").map((tc) => {
      const o = { s: "" };
      for (const p of kids(tc, "w:p")) { wordText(p, o, () => {}); o.s += " "; }
      return flat(o.s);
    })).filter((r) => r.some(Boolean));
    if (rows.length) pages[pages.length - 1].push({ t: "table", rows });
  };
  const walk = (el) => {
    for (const c of el.childNodes) {
      if (c.nodeName === "w:p") para(c);
      else if (c.nodeName === "w:tbl") table(c);
      else if (c.nodeName === "w:sdt") { const sc = kids(c, "w:sdtContent")[0]; if (sc) walk(sc); }
    }
  };
  walk(body);
  await loadPics(zip, "word/_rels/document.xml.rels", "word/", pages);
  let out = pages.map((p) => p.filter((b) => b.t !== "img" || b.src)).filter((p) => p.length);
  // no page marks saved in the file: about one printed page of text per slide
  if (!marked) out = chunkBlocks(out.flat(), 1900);
  return out;
}

// picture blocks { rid } → the real picture from the file (as a JPEG data URL)
async function loadPics(zip, relsPath, base, pages) {
  const want = pages.flat().filter((b) => b.t === "img" && b.rid && !b.src);
  if (!want.length) return;
  const rels = {};
  const xml = (await zip.file(relsPath)?.async("string")) || "";
  for (const m of xml.matchAll(/<Relationship\b[^>]*>/g)) {
    const id = m[0].match(/Id="([^"]+)"/)?.[1], t = m[0].match(/Target="([^"]+)"/)?.[1];
    if (id && t && !/TargetMode="External"/.test(m[0])) rels[id] = t;
  }
  const cache = {};
  for (const b of want) {
    const t = rels[b.rid]; if (!t) continue;
    let path = t.startsWith("/") ? t.slice(1) : base + t;
    while (/[^/]+\/\.\.\//.test(path)) path = path.replace(/[^/]+\/\.\.\//, "");
    if (!(path in cache)) {
      const f = zip.file(path);
      const type = /\.png$/i.test(path) ? "image/png" : /\.gif$/i.test(path) ? "image/gif" : /\.bmp$/i.test(path) ? "image/bmp" : /\.webp$/i.test(path) ? "image/webp" : /\.svg$/i.test(path) ? "image/svg+xml" : "image/jpeg";
      cache[path] = f && !/\.(emf|wmf|tiff?)$/i.test(path) ? await toJpeg(new Blob([await f.async("uint8array")], { type }), 1200) : null;
    }
    const j = cache[path];
    if (j) { b.src = j.src; b.ar = j.ar || b.ar; }
    delete b.rid;
  }
}

// split a long list of blocks into page-sized groups (a paragraph is never cut)
function chunkBlocks(blocks, size) {
  const out = [];
  let cur = [], n = 0;
  for (const b of blocks) {
    const len = b.t === "table" ? b.rows.flat().join(" ").length : b.t === "img" ? 500 : b.text.length;
    if (cur.length && n + len > size && !(cur[cur.length - 1].t[0] === "h" && cur.length === 1)) { out.push(cur); cur = []; n = 0; }
    // a heading at the very end of a page moves to the next page
    if (b.t[0] === "h" && cur.length && n > size * 0.8) { out.push(cur); cur = []; n = 0; }
    cur.push(b); n += len;
  }
  if (cur.length) out.push(cur);
  return out;
}

// ---------- PowerPoint (.pptx): one slide stays one slide ----------
async function readPptx(zip) {
  const files = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).sort((a, b) => +a.match(/\d+/)[0] - +b.match(/\d+/)[0]);
  if (!files.length) throw new Error("bad_type");
  const P = new DOMParser(), pages = [];
  for (const f of files.slice(0, PAGES_MAX)) {
    const doc = P.parseFromString(await zip.file(f).async("string"), "application/xml");
    const blocks = [];
    const shapes = [...doc.getElementsByTagName("p:sp"), ...doc.getElementsByTagName("p:graphicFrame"), ...doc.getElementsByTagName("p:pic")];
    // reading order: top to bottom
    const pos = (s) => { const o = s.getElementsByTagName("a:off")[0]; return o ? [+o.getAttribute("y") || 0, +o.getAttribute("x") || 0] : [0, 0]; };
    shapes.sort((a, b) => { const [ay, ax] = pos(a), [by, bx] = pos(b); return Math.abs(ay - by) > 200000 ? ay - by : ax - bx; });
    for (const sp of shapes) {
      if (sp.nodeName === "p:pic") {
        const rid = sp.getElementsByTagName("a:blip")[0]?.getAttribute("r:embed");
        const ext = sp.getElementsByTagName("a:ext")[0];
        if (rid) blocks.push({ t: "img", rid, ar: ext ? (+ext.getAttribute("cx") || 1) / (+ext.getAttribute("cy") || 1) : 0 });
        continue;
      }
      const tbl = sp.getElementsByTagName("a:tbl")[0];
      if (tbl) {
        const rows = [...tbl.getElementsByTagName("a:tr")].map((tr) => [...tr.getElementsByTagName("a:tc")].map((tc) => flat([...tc.getElementsByTagName("a:t")].map((t) => t.textContent).join(" "))));
        if (rows.length) blocks.push({ t: "table", rows });
        continue;
      }
      const ph = sp.getElementsByTagName("p:ph")[0]?.getAttribute("type") || "";
      const isTitle = /title|ctrTitle/i.test(ph);
      for (const ap of sp.getElementsByTagName("a:p")) {
        const text = flat([...ap.childNodes].map((r) => (r.nodeName === "a:r" || r.nodeName === "a:fld" ? r.getElementsByTagName("a:t")[0]?.textContent || "" : r.nodeName === "a:br" ? " " : "")).join(""));
        if (!text) continue;
        const pPr = ap.getElementsByTagName("a:pPr")[0];
        const inPh = !!sp.getElementsByTagName("p:ph")[0];
        const bullet = !isTitle && !/subTitle/i.test(ph) && !!(pPr?.getElementsByTagName("a:buChar").length || pPr?.getElementsByTagName("a:buAutoNum").length || (inPh && /^(body|obj|)$/.test(ph) && !pPr?.getElementsByTagName("a:buNone").length));
        blocks.push({ t: isTitle ? "h1" : /subTitle/i.test(ph) ? "h2" : bullet ? "li" : "p", text });
      }
    }
    await loadPics(zip, f.replace("slides/slide", "slides/_rels/slide") + ".rels", "ppt/slides/", [blocks]);
    pages.push(blocks.filter((b) => b.t !== "img" || b.src));
  }
  return pages;
}

// ---------- plain text ----------
function readText(txt) {
  const pages = txt.split("\f").map((pg) => pg.split(/\n\s*\n/).map((para) => {
    const t = para.trim();
    const h = t.match(/^(#{1,3})\s+(.*)$/s);
    if (h) return { t: h[1].length === 1 ? "h1" : "h2", text: flat(h[2]) };
    if (/^[-*•]\s+/.test(t) && !t.includes("\n")) return { t: "li", text: flat(t.replace(/^[-*•]\s+/, "")) };
    if (t.split("\n").every((l) => /^\s*[-*•]\s+/.test(l))) return t.split("\n").map((l) => ({ t: "li", text: flat(l.replace(/^\s*[-*•]\s+/, "")) }));
    return { t: "p", text: flat(t) };
  }).flat().filter((b) => b.text));
  return pages.length > 1 ? pages.filter((p) => p.length) : chunkBlocks(pages[0] || [], 1900);
}

// photos → small JPEGs the AI can read clearly
async function photoB64(file, max = 1600, q = 0.82) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("bad_type")); i.src = url; });
    const k = Math.min(1, max / Math.max(im.width, im.height));
    const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", q).split(",")[1];
  } finally { URL.revokeObjectURL(url); }
}

// Read the file(s) into pages. Returns { name, pages: [{ blocks } | { scan: pdfPageNo } | { photo: File }], pdf? }
export async function readPagesOf(files, onProgress) {
  const all = files.filter(Boolean);
  const f = all[0];
  if (!f) throw new Error("empty");
  const name = f.name.replace(/\.[^.]+$/, "");
  const low = f.name.toLowerCase();
  if (all.every((x) => x.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(x.name))) {
    return { name: all.length > 1 ? name.replace(/[\s_-]*\d+$/, "") || name : name, pages: all.slice(0, PAGES_MAX).map((x) => ({ photo: x })) };
  }
  if (/\.(ppt|doc|xls)$/.test(low)) throw new Error("old_format");
  if (f.size > 150_000_000) throw new Error("too_big");
  if (low.endsWith(".pdf")) return { name, ...(await readPdf(f, onProgress)) };
  if (/\.(txt|md)$/.test(low)) return { name, pages: readText(await f.text()).slice(0, PAGES_MAX).map((blocks) => ({ blocks })) };
  if (!/\.(pptx|docx)$/.test(low)) throw new Error("bad_type");
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(f);
  const pages = low.endsWith(".docx") ? await readDocx(zip) : await readPptx(zip);
  return { name, pages: pages.slice(0, PAGES_MAX).map((blocks) => ({ blocks })) };
}

// 🖼️ "exactly like the page": every PDF page / photo is put on its slide as it is (text, pictures, layout)
export async function readExactPages(files, onProgress) {
  const all = files.filter(Boolean), f = all[0];
  if (!f) throw new Error("empty");
  const name = f.name.replace(/\.[^.]+$/, "");
  const pages = [];
  if (f.name.toLowerCase().endsWith(".pdf")) {
    if (f.size > 150_000_000) throw new Error("too_big");
    const doc = await openPdf(f), n = Math.min(doc.numPages, PAGES_MAX);
    const px = n > 100 ? 1300 : n > 40 ? 1600 : 2000, q = n > 100 ? 0.8 : 0.86; // sharp, but a long book must still fit in memory
    for (let i = 1; i <= n; i++) {
      const page = await doc.getPage(i);
      const { c } = await drawPage(page, px);
      pages.push({ img: c.toDataURL("image/jpeg", q), ar: c.width / c.height, exact: true });
      c.width = c.height = 0; page.cleanup();
      if (onProgress) onProgress(i, n);
    }
  } else {
    for (const [i, x] of all.slice(0, PAGES_MAX).entries()) {
      const j = await toJpeg(x, 2000, 0.86);
      if (!j) throw new Error("bad_type");
      pages.push({ img: j.src, ar: j.ar, exact: true });
      if (onProgress) onProgress(i + 1, all.length);
    }
  }
  return { name: all.length > 1 && !f.name.toLowerCase().endsWith(".pdf") ? name.replace(/[\s_-]*\d+$/, "") || name : name, pages };
}

// pictures of the pages that must be read by the AI, a few at a time
export async function pageImagesFor(src, idx) {
  const out = [];
  for (const i of idx) {
    const p = src.pages[i];
    if (p.photo) out.push(await photoB64(p.photo));
    else if (p.scan) out.push((await pdfPageImages(src.pdf, p.scan, p.scan + 1, src.doc || (src.doc = await openPdf(src.pdf)), 1600, 0.8))[0]);
  }
  return out;
}

// pages → the deck: one slide per page (a page too full for one slide continues on the next)
export function pagesToDeck(src) {
  const text = src.pages.map((p) => (p.blocks || []).map((b) => (b.t === "table" ? b.rows.flat().join(" ") : b.text || "")).join(" ")).join(" ");
  const slides = [];
  src.pages.forEach((p, i) => {
    const parts = splitPage(p.blocks || []);
    if (!parts.length) { if (p.img) slides.push({ layout: "page", page: i + 1, blocks: [], img: p.img, ar: p.ar, exact: !!p.exact, notes: "" }); return; } // an empty page is left out
    parts.forEach((blocks) => slides.push({ layout: "page", page: i + 1, blocks, title: flat(blocks.find((b) => b.t[0] === "h")?.text || ""), notes: "" }));
  });
  return { title: src.name, subtitle: "", lang: deckLangOf(text), corrections: [], pages: true, slides };
}

// edit a page slide as plain lines: "# " heading, "## " sub-heading, "• " list item, "| a | b |" table row
export function blocksToText(blocks) {
  const out = [];
  for (const b of blocks || []) {
    if (b.t === "table") { for (const r of b.rows) out.push("| " + r.join(" | ") + " |"); out.push(""); continue; }
    if (b.t === "img") { out.push("🖼️"); continue; }
    out.push((b.t === "h1" ? "# " : b.t === "h2" || b.t === "h3" ? "## " : b.t === "li" ? "• " : "") + b.text);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
export function textToBlocks(txt, old = []) {
  const blocks = [], pics = (old || []).filter((b) => b.t === "img");
  for (const raw of String(txt || "").split("\n")) {
    const l = raw.trim();
    if (!l) continue;
    if (/^🖼️?$/u.test(l)) { const pic = pics.shift(); if (pic) blocks.push(pic); continue; } // a picture stays where its line is
    if (/^\|.*\|$/.test(l)) {
      const row = l.slice(1, -1).split("|").map(flat);
      const last = blocks[blocks.length - 1];
      if (last?.t === "table" && !raw.startsWith(" ")) last.rows.push(row); else blocks.push({ t: "table", rows: [row] });
      continue;
    }
    const m = l.match(/^(#{1,2})\s+(.*)$/);
    if (m) blocks.push({ t: m[1].length === 1 ? "h1" : "h2", text: flat(m[2]) });
    else if (/^[•\-*]\s+/.test(l)) blocks.push({ t: "li", text: flat(l.replace(/^[•\-*]\s+/, "")) });
    else blocks.push({ t: "p", text: flat(l) });
  }
  return blocks;
}
