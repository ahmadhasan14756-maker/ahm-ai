// Many photos / long PDFs in chat: helpers for sending them part by part.
// a photo made into a clean black-and-white "scan" — sent again when Google's filter wrongly stops a normal page
export async function docShot(x) {
  let img = x.img;
  if (!img) { img = new Image(); img.src = "data:" + x.mimeType + ";base64," + x.data; await img.decode().catch(() => {}); }
  const k = Math.min(1, 1400 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round((img.naturalWidth || 1) * k)); c.height = Math.max(1, Math.round((img.naturalHeight || 1) * k));
  const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const l = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2], v = Math.max(0, Math.min(255, (l - 128) * 1.45 + 150)); p[i] = p[i + 1] = p[i + 2] = v; }
  g.putImageData(d, 0, 0);
  return { ...x, mimeType: "image/jpeg", data: c.toDataURL("image/jpeg", 0.82).split(",")[1] };
}
export const b64text = (t) => btoa(unescape(encodeURIComponent(t)));
// a long PDF (or many photos) becomes parts that are explained one after another in the same answer
export async function bookParts(bk, L) {
  const lab = (a, b) => ({ ckb: `لاپەڕە ${a}–${b}`, kmr: `لاپەڕ ${a}–${b}`, ar: `الصفحات ${a}–${b}`, en: `Pages ${a}–${b}` })[L] || `${a}–${b}`;
  const src = bk.src;
  if (src.scan) {
    const { pdfPageImages } = await import("./deck");
    const per = 6, n = Math.min(150, Math.ceil(src.pages / per)), out = [];
    for (let i = 0; i < n; i++) { const a = 1 + i * per, b = Math.min(src.pages, a + per - 1);
      out.push({ label: lab(a, b), lazy: async () => (await pdfPageImages(src.scan, a, b + 1)).map((d) => ({ mimeType: "image/jpeg", data: d })),
        note: `PART ${i + 1} of ${n} of the document "${bk.docName}" — these photos are its pages ${a} to ${b}. Explain EVERY page of this part in detail, in order, one heading per page ("Page ${a}", …). Do not skip pages and do not summarise other parts.` }); }
    return out;
  }
  const { splitBook } = await import("./deck");
  const chunks = splitBook(src.text, 50000).slice(0, 150);
  return chunks.map((t, i) => {
    const pg = [...t.matchAll(/--- Page (\d+) ---/g)].map((x) => +x[1]);
    const a = pg[0], b = pg[pg.length - 1];
    return { label: a ? lab(a, b) : `${i + 1} / ${chunks.length}`, files: [{ mimeType: "text/plain", data: b64text(t) }],
      note: `PART ${i + 1} of ${chunks.length} of the document "${bk.docName}"${a ? ` (pages ${a} to ${b})` : ""} — its text is attached. Explain EVERYTHING in this part in detail, in order${a ? ", one heading per page" : ""}. Do not skip anything and do not summarise other parts.` };
  });
}
