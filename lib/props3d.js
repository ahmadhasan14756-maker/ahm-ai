// Real 3D objects drawn by the app itself (no downloads): cars, trees, and things around a Kurdish house.
// Every object is at real size in metres, stands on the floor (y = 0), front towards +x.
import * as THREE from "three";

export const PROPS = {
  // 🌳 trees
  tree: { c: "tree", e: "🌳", n: ["داری سێبەر", "Shade tree", "دارا سیبەرێ", "شجرة ظل"], k: "oak shade tree" },
  walnut: { c: "tree", e: "🌳", n: ["داری گوێز", "Walnut tree", "دارا گویزێ", "شجرة جوز"], k: "walnut" },
  olive: { c: "tree", e: "🫒", n: ["داری زەیتوون", "Olive tree", "دارا زەیتوونێ", "شجرة زيتون"], k: "olive" },
  pomegranate: { c: "tree", e: "🍎", n: ["داری هەنار", "Pomegranate tree", "دارا هناران", "شجرة رمان"], k: "pomegranate fruit" },
  apple: { c: "tree", e: "🍏", n: ["داری سێو", "Apple tree", "دارا سێڤان", "شجرة تفاح"], k: "apple fruit" },
  citrus: { c: "tree", e: "🍊", n: ["داری پرتەقاڵ", "Orange tree", "دارا پرتەقالان", "شجرة برتقال"], k: "orange lemon citrus fruit" },
  fig: { c: "tree", e: "🌳", n: ["داری هەنجیر", "Fig tree", "دارا هژیران", "شجرة تين"], k: "fig fruit" },
  willow: { c: "tree", e: "🌳", n: ["داری بی", "Willow tree", "دارا بیێ", "شجرة صفصاف"], k: "willow" },
  cypress: { c: "tree", e: "🌲", n: ["داری سەروو", "Cypress tree", "دارا سەرڤی", "شجرة سرو"], k: "cypress tall" },
  pine: { c: "tree", e: "🌲", n: ["داری کاژ", "Pine tree", "دارا کاژێ", "صنوبر"], k: "pine" },
  palm: { c: "tree", e: "🌴", n: ["دارخورما", "Palm tree", "دارا قەسپێ", "نخلة"], k: "palm date" },
  sapling: { c: "tree", e: "🌱", n: ["نەمام", "Young tree", "نەمام", "شتلة"], k: "sapling young small" },
  vine: { c: "tree", e: "🍇", n: ["کەپری مێو", "Grape vine arbor", "کەپرا مێوێ", "عريشة عنب"], k: "grape vine pergola" },
  // 🌿 plants
  bush: { c: "plant", e: "🌿", n: ["دەوەن", "Bush", "دەوەن", "شجيرة"], k: "shrub" },
  hedge: { c: "plant", e: "🟩", n: ["پەرژینی سەوز", "Hedge", "پەرژینا کەسک", "سياج نباتي"], k: "hedge green fence" },
  rose: { c: "plant", e: "🌹", n: ["گوڵی سوور", "Rose bush", "گولا سۆر", "ورد"], k: "rose flower" },
  flowers: { c: "plant", e: "🌷", n: ["گوڵدانی گەورە", "Flower bed", "گولدان", "أحواض زهور"], k: "flower bed" },
  potted: { c: "plant", e: "🪴", n: ["گوڵدان", "Potted plant", "گولدان", "نبتة بأصيص"], k: "pot plant" },
  cactus: { c: "plant", e: "🌵", n: ["کاکتوس", "Cactus", "کاکتوس", "صبار"], k: "cactus" },
  grass: { c: "plant", e: "🌾", n: ["گیا", "Tall grass", "گیا", "عشب"], k: "grass tuft" },
  // 🚗 vehicles
  car_sedan: { c: "car", e: "🚗", n: ["ئۆتۆمبێلی سیدان", "Sedan car", "ترومبێلا سیدان", "سيارة سيدان"], color: "#1e3a5f", k: "car toyota corolla camry avalon hyundai elantra sonata kia optima k5 bmw mercedes benz audi lexus honda accord civic nissan sunny chevrolet malibu تۆیۆتا تویوتا کامری کۆرۆلا هیوندای کیا مەرسیدس بی ئێم ئێم بەنز لێکسەس" },
  car_hatch: { c: "car", e: "🚘", n: ["ئۆتۆمبێلی بچووک", "Small hatchback", "ترومبێلا بچووک", "سيارة صغيرة"], color: "#c9cdd2", k: "car small kia picanto rio hyundai i10 i20 accent toyota yaris volkswagen golf polo پیکانتۆ یاریس" },
  car_suv: { c: "car", e: "🚙", n: ["ئۆتۆمبێلی گەورە (SUV)", "SUV", "ترومبێلا مەزن (SUV)", "سيارة دفع رباعي"], color: "#f2f2f2", k: "car jeep land cruiser prado toyota gmc yukon chevrolet tahoe nissan patrol range rover lexus lx mercedes g class bmw x5 kia sorento hyundai santa fe tucson لاندکروزەر لاند کروزەر پرادۆ پاترۆڵ جیب یوکۆن تاهۆ ڕەینج" },
  car_pickup: { c: "car", e: "🛻", n: ["پیکاپ", "Pickup truck", "پیکاپ", "بيك آب"], color: "#8a1c1c", k: "car truck toyota hilux ford f150 ram tundra nissan navara هایلوکس بیکاب" },
  car_van: { c: "car", e: "🚐", n: ["ڤان", "Van", "ڤان", "فان"], color: "#d9d9d9", k: "car minibus toyota hiace kia carnival coaster mercedes sprinter هایس کۆستەر پاس" },
  truck: { c: "car", e: "🚚", n: ["بارهەڵگر (لۆری)", "Lorry", "بارهەلگر", "شاحنة"], color: "#2c6fb7", k: "truck lorry isuzu mercedes actros volvo scania mitsubishi canter قەلابە کامیۆن" },
  motorbike: { c: "car", e: "🏍️", n: ["ماتۆڕ", "Motorbike", "ماتۆر", "دراجة نارية"], color: "#1b1b1b", k: "motorcycle honda yamaha suzuki harley ماتۆڕسکیل" },
  bicycle: { c: "car", e: "🚲", n: ["پاسکیل", "Bicycle", "پاسکیل", "دراجة"], color: "#c0392b", k: "bike cycle" },
  // 🛣️ street
  streetlamp: { c: "street", e: "🏮", n: ["گڵۆپی سەر جادە", "Street light", "گلۆپا سەر جادێ", "عمود إنارة شارع"], k: "street lamp light pole" },
  lamp: { c: "street", e: "💡", n: ["گڵۆپی حەوشە", "Garden lamp post", "گلۆپا حەوشێ", "مصباح حديقة"], k: "garden lamp light" },
  powerpole: { c: "street", e: "⚡", n: ["پایەی کارەبا", "Power pole", "ستوونا کارەبێ", "عمود كهرباء"], k: "electric pole wire" },
  trash: { c: "street", e: "🗑️", n: ["سەتڵی خۆڵ", "Rubbish bin", "سەتلا گەمارێ", "حاوية نفايات"], k: "bin garbage" },
  sign: { c: "street", e: "🛑", n: ["تابلۆی ڕاوەستان", "Stop sign", "تابلۆیا راوەستانێ", "إشارة قف"], k: "stop sign traffic" },
  cone: { c: "street", e: "🚧", n: ["کۆنی ڕێگا", "Traffic cone", "کۆنێ ڕێکێ", "مخروط مرور"], k: "cone road work" },
  bollard: { c: "street", e: "⬛", n: ["پایەی بچووک", "Bollard", "ستوونا بچووک", "عمود حاجز"], k: "post barrier" },
  bench: { c: "street", e: "🪑", n: ["کورسی باخچە", "Bench", "کورسیا باخچێ", "مقعد"], k: "seat" },
  // 🏡 yard and roof
  tank: { c: "yard", e: "🛢️", n: ["تانکی ئاو", "Water tank", "تانکا ئاڤێ", "خزان ماء"], k: "water" },
  solar: { c: "yard", e: "☀️", n: ["پانێڵی خۆر", "Solar panel", "پانێلا ڕۆژێ", "لوح شمسي"], k: "solar energy" },
  ac: { c: "yard", e: "❄️", n: ["سپلیت (کوولەر)", "AC unit", "سپلیت", "مكيف سبليت"], k: "air conditioner" },
  dish: { c: "yard", e: "📡", n: ["دەفری ستەلایت", "Satellite dish", "دەفرا ستەلایتێ", "صحن ستلايت"], k: "satellite tv" },
  gen: { c: "yard", e: "🔌", n: ["مۆلیدە", "Generator", "مۆلیدە", "مولدة"], k: "generator power" },
  bbq: { c: "yard", e: "🔥", n: ["مەنقەڵ", "Barbecue", "مەنقەل", "شواية"], k: "grill" },
  table: { c: "yard", e: "🍽️", n: ["مێز و کورسی حەوشە", "Garden table set", "مێز و کورسی", "طاولة حديقة"], k: "table chairs" },
  umbrella: { c: "yard", e: "⛱️", n: ["چەتر", "Garden umbrella", "چەتر", "مظلة"], k: "parasol shade" },
  swing: { c: "yard", e: "🎠", n: ["جۆلانە", "Swing", "جۆلانە", "أرجوحة"], k: "kids play" },
  fountain: { c: "yard", e: "⛲", n: ["فوارە", "Fountain", "فوارە", "نافورة"], k: "water fountain" },
  // 🧍 people (for real scale)
  man: { c: "people", e: "🧍‍♂️", n: ["پیاو", "Man", "زەلام", "رجل"], color: "#2f4a6d", k: "person human" },
  woman: { c: "people", e: "🧍‍♀️", n: ["ئافرەت", "Woman", "ژن", "امرأة"], color: "#7a3b5c", k: "person human" },
  child: { c: "people", e: "🧒", n: ["منداڵ", "Child", "زارۆک", "طفل"], color: "#d9822b", k: "kid person" },
};
export const PROP_CATS = [["tree", "🌳", ["دار", "Trees", "دار", "أشجار"]], ["plant", "🌿", ["ڕووەک", "Plants", "ڕووەک", "نباتات"]], ["car", "🚗", ["ئۆتۆمبێل", "Vehicles", "ترومبێل", "مركبات"]], ["street", "🛣️", ["شەقام", "Street", "جادە", "شارع"]], ["yard", "🏡", ["حەوشە", "Yard", "حەوش", "فناء"]], ["people", "🧍", ["خەڵک", "People", "خەلک", "أشخاص"]]];
// search the catalog in any of the 4 languages (and English keywords)
export function findProps(q) {
  const words = String(q || "").trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  return Object.entries(PROPS)
    .map(([k, v]) => { const hay = [k, v.k || "", ...v.n].join(" ").toLowerCase(); return [k, words.filter((w) => hay.includes(w)).length]; })
    .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

export const CAR_COLORS = ["#f2f2f2", "#1b1b1b", "#8c8f94", "#c9cdd2", "#1e3a5f", "#8a1c1c", "#2f5d3a", "#c79a3b", "#5b3a29", "#e5e0d0"];

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const add = (g, mesh, x = 0, y = 0, z = 0) => { mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh; };

// a car body = the side profile pushed out to the car's width, with soft (bevelled) edges
function profileBody(pts, width, mat) {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) sh.lineTo(x, y);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: width - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 6 });
  geo.translate(0, 0, -(width - 0.12) / 2);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
function wheel(r, w) {
  const g = new THREE.Group();
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 28), std("#141414", { roughness: 0.9 }));
  tyre.rotation.x = Math.PI / 2; tyre.castShadow = true; g.add(tyre);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, w + 0.01, 20), std("#c9ccd1", { metalness: 0.9, roughness: 0.25 }));
  rim.rotation.x = Math.PI / 2; g.add(rim);
  for (let i = 0; i < 5; i++) { // spokes
    const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 1.1, r * 0.12, w + 0.02), std("#9ea2a8", { metalness: 0.9, roughness: 0.3 }));
    sp.rotation.z = (i * Math.PI) / 5; g.add(sp);
  }
  return g;
}

function car(kind, color) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#16202b", metalness: 0.2, roughness: 0.05, clearcoat: 1 });
  const S = {
    car_sedan: { L: 4.65, W: 1.82, wr: 0.33, wx: 1.42,
      body: [[-2.32, 0.3], [-2.32, 0.82], [-2.05, 0.95], [-1.45, 0.98], [-0.8, 1.42], [0.5, 1.44], [1.25, 0.99], [2.12, 0.88], [2.33, 0.7], [2.33, 0.3]],
      win: [[-1.38, 0.99], [-0.8, 1.37], [0.47, 1.39], [1.17, 1.0]] },
    car_suv: { L: 4.8, W: 1.92, wr: 0.39, wx: 1.48,
      body: [[-2.4, 0.38], [-2.4, 1.12], [-2.3, 1.78], [0.75, 1.8], [1.35, 1.15], [2.32, 1.02], [2.42, 0.8], [2.42, 0.38]],
      win: [[-2.28, 1.16], [-2.2, 1.72], [0.72, 1.74], [1.27, 1.17]] },
    car_pickup: { L: 5.3, W: 1.9, wr: 0.38, wx: 1.65,
      body: [[-2.65, 0.4], [-2.65, 1.05], [-0.55, 1.05], [-0.5, 1.8], [0.75, 1.82], [1.35, 1.15], [2.52, 1.02], [2.65, 0.8], [2.65, 0.4]],
      win: [[-0.42, 1.16], [-0.42, 1.74], [0.72, 1.76], [1.27, 1.17]] },
    car_hatch: { L: 4.0, W: 1.75, wr: 0.31, wx: 1.25,
      body: [[-1.98, 0.3], [-2.0, 0.95], [-1.85, 1.42], [0.35, 1.46], [1.05, 0.98], [1.9, 0.86], [2.0, 0.68], [2.0, 0.3]],
      win: [[-1.85, 1.0], [-1.75, 1.38], [0.32, 1.41], [0.98, 1.0]] },
    car_van: { L: 5.0, W: 1.95, wr: 0.36, wx: 1.6,
      body: [[-2.5, 0.38], [-2.5, 2.0], [1.05, 2.02], [1.7, 1.2], [2.42, 1.05], [2.5, 0.8], [2.5, 0.38]],
      win: [[0.2, 1.25], [0.2, 1.9], [1.02, 1.92], [1.6, 1.25]] },
  }[kind];
  add(g, profileBody(S.body, S.W, paint));
  const w = profileBody(S.win, S.W + 0.02, glass); w.castShadow = false; g.add(w);
  if (kind === "car_van") { // side windows along the van
    const sw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, S.W + 0.03), glass); sw.position.set(-1.0, 1.55, 0); g.add(sw);
  }
  if (kind === "car_pickup") { // open cargo bed
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, S.W - 0.25), std("#2a2a2a", { roughness: 0.9 })); bed.position.set(-1.6, 0.98, 0); g.add(bed);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wh = wheel(S.wr, 0.24); wh.position.set(sx * S.wx, S.wr, sz * (S.W / 2 - 0.08)); g.add(wh);
  }
  // lights, grille, number plates, mirrors
  const head = std("#fffbe8", { emissive: "#fff3c4", emissiveIntensity: 0.6 }), tail = std("#b3121b", { emissive: "#6b0008", emissiveIntensity: 0.5 });
  const fx = S.body.reduce((a, p) => Math.max(a, p[0]), 0) + 0.05, rx = S.body.reduce((a, p) => Math.min(a, p[0]), 0) - 0.05;
  const ly = kind === "car_sedan" || kind === "car_hatch" ? 0.72 : 0.9;
  for (const sz of [-1, 1]) {
    add(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.34), head), fx, ly, sz * (S.W / 2 - 0.28));
    add(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.3), tail), rx, ly + 0.05, sz * (S.W / 2 - 0.26));
    const mir = add(g, new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.2), paint), kind === "car_sedan" || kind === "car_hatch" ? 0.85 : 1.2, kind === "car_sedan" || kind === "car_hatch" ? 1.05 : 1.25, sz * (S.W / 2 + 0.06));
    mir.castShadow = false;
  }
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.9), std("#222", { metalness: 0.4 })), fx, ly - 0.05, 0);
  for (const x of [fx + 0.01, rx - 0.01]) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.48), std("#f5f5f5")), x, 0.5, 0);
  return g;
}

// ---- nature: organic leaf clumps (bumpy, soft-shaded), real branching trunks, each tree a little different ----
const LEAF_GEO = (() => {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.16 * Math.sin(v.x * 5.1 + v.y * 3.3) * Math.cos(v.z * 4.7 - v.y * 2.1); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
})();
const bark = (c) => std(c, { roughness: 1 });
const leafMat = (c) => std(c, { roughness: 0.9 });
function rng(seed) { let s = (Math.abs(seed | 0) % 233280) || 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
function clump(g, x, y, z, r, color, rnd) {
  const m = new THREE.Mesh(LEAF_GEO, leafMat(new THREE.Color(color).offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.1)));
  m.scale.set(r * (0.9 + rnd() * 0.3), r * (0.75 + rnd() * 0.3), r * (0.9 + rnd() * 0.3)); m.rotation.y = rnd() * 6;
  return add(g, m, x, y, z);
}
function foliage(g, cy, r, color, n = 5, seed = 1) { const rnd = rng(seed); for (let i = 0; i < n; i++) clump(g, (rnd() - 0.5) * r * 1.2, cy + (rnd() - 0.4) * r * 0.8, (rnd() - 0.5) * r * 1.2, r * (0.5 + rnd() * 0.4), color, rnd); }
function limb(g, x0, y0, z0, x1, y1, z1, r0, r1, mat) {
  const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), L = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 8), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  m.castShadow = true; g.add(m); return m;
}
// a broad-leaved tree: trunk, 3-5 branches, a crown of clumps at the branch tips, optional fruit
function leafy(g, { h = 3, crown = 1.6, trunk = 0.18, color = "#3f7a35", barkC = "#6b4a2f", fruit = null, droop = false }, rnd) {
  const bm = bark(barkC);
  const tx = (rnd() - 0.5) * 0.25, tz = (rnd() - 0.5) * 0.25;
  limb(g, 0, 0, 0, tx, h * 0.55, tz, trunk, trunk * 0.75, bm);
  const n = 3 + Math.floor(rnd() * 3), tips = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.8, out = crown * (0.45 + rnd() * 0.35), up = h * (0.75 + rnd() * 0.25);
    const ex = tx + Math.cos(a) * out, ez = tz + Math.sin(a) * out;
    limb(g, tx, h * 0.5, tz, ex, up, ez, trunk * 0.6, trunk * 0.25, bm); tips.push([ex, up, ez]);
  }
  for (const [x, y, z] of tips) clump(g, x, y + crown * 0.15, z, crown * (0.55 + rnd() * 0.2), color, rnd);
  clump(g, tx, h + crown * 0.35, tz, crown * 0.75, color, rnd);
  for (let i = 0; i < 4; i++) { const a = rnd() * 6.3, rr = crown * 0.6; clump(g, tx + Math.cos(a) * rr, h * 0.85 + rnd() * crown * 0.5, tz + Math.sin(a) * rr, crown * 0.45, color, rnd); }
  if (droop) for (let i = 0; i < 14; i++) { // willow: hanging curtains of leaves
    const a = (i / 14) * 6.3, rr = crown * (0.8 + rnd() * 0.3);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.05, h * 0.75, 6), leafMat(new THREE.Color(color).offsetHSL(0, 0, (rnd() - 0.5) * 0.08)));
    add(g, c, tx + Math.cos(a) * rr, h * 0.72, tz + Math.sin(a) * rr);
  }
  if (fruit) {
    const fm = std(fruit, { roughness: 0.45 }), geo = new THREE.SphereGeometry(0.07, 8, 6);
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.3, rr = crown * (0.7 + rnd() * 0.45), f = new THREE.Mesh(geo, fm); f.position.set(tx + Math.cos(a) * rr, h * 0.7 + rnd() * crown * 1.1, tz + Math.sin(a) * rr); g.add(f); }
  }
}
function person(g, kind, color, rnd) {
  const H = kind === "child" ? 1.15 : kind === "woman" ? 1.65 : 1.76, k = H / 1.76;
  const skin = std(["#e0b48f", "#c99a72", "#a8774f"][Math.floor(rnd() * 3)], { roughness: 0.7 }), cloth = std(color, { roughness: 0.8 }), pants = std(kind === "woman" ? color : "#2b2f36", { roughness: 0.85 });
  for (const s of [-1, 1]) {
    limb(g, s * 0.1 * k, 0.05, 0, s * 0.1 * k, 0.88 * k, 0, 0.065 * k, 0.075 * k, pants);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(0.11 * k, 0.07, 0.24 * k), std("#1c1c1c")), s * 0.1 * k, 0.035, 0.04);
    limb(g, s * 0.23 * k, 1.42 * k, 0, s * 0.27 * k, 0.86 * k, 0.03, 0.05 * k, 0.04 * k, cloth);
    add(g, new THREE.Mesh(new THREE.SphereGeometry(0.045 * k, 8, 6), skin), s * 0.27 * k, 0.83 * k, 0.03);
  }
  if (kind === "woman") add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2 * k, 0.3 * k, 0.75 * k, 14), cloth), 0, 0.62 * k, 0);
  add(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.17 * k, 0.42 * k, 4, 12), cloth), 0, 1.2 * k, 0).scale.set(1, 1, 0.68);
  limb(g, 0, 1.45 * k, 0, 0, 1.55 * k, 0, 0.05 * k, 0.05 * k, skin);
  add(g, new THREE.Mesh(new THREE.SphereGeometry(0.11 * k, 16, 12), skin), 0, 1.65 * k, 0).scale.set(0.9, 1.08, 0.95);
  const hair = add(g, new THREE.Mesh(new THREE.SphereGeometry(0.115 * k, 16, 8, 0, Math.PI * 2, 0, kind === "woman" ? 2.0 : 1.3), std(kind === "woman" ? "#3a2418" : "#1e1713", { roughness: 0.9 })), 0, 1.67 * k, -0.01);
  hair.castShadow = false;
}
function wheelT(r, t, mat) { const w = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 24), mat); return w; }

export function makeProp(kind, color, seed = 1) {
  const g = new THREE.Group();
  const rnd = rng(seed * 7 + kind.length * 13);
  if (kind.startsWith("car_")) return car(kind, color || PROPS[kind].color);
  const leafC = (c) => new THREE.Color(c).offsetHSL(0, 0, (rnd() - 0.5) * 0.06).getStyle();
  switch (kind) {
    case "tree": leafy(g, { h: 2.8 + rnd() * 0.8, crown: 1.6 + rnd() * 0.4, trunk: 0.2, color: leafC("#3e7432") }, rnd); break;
    case "walnut": leafy(g, { h: 3.4 + rnd() * 0.8, crown: 2.2 + rnd() * 0.4, trunk: 0.26, color: leafC("#4a7a38"), barkC: "#857563" }, rnd); break;
    case "olive": leafy(g, { h: 1.8 + rnd() * 0.4, crown: 1.2, trunk: 0.2, color: leafC("#7d8f5a"), barkC: "#7a6650" }, rnd); break;
    case "pomegranate": leafy(g, { h: 1.6 + rnd() * 0.3, crown: 1.05, trunk: 0.1, color: leafC("#3f7a2e"), fruit: "#b3202c" }, rnd); break;
    case "apple": leafy(g, { h: 2.0 + rnd() * 0.4, crown: 1.3, trunk: 0.13, color: leafC("#4b8a37"), fruit: "#c4342b" }, rnd); break;
    case "citrus": leafy(g, { h: 1.7 + rnd() * 0.3, crown: 1.1, trunk: 0.1, color: leafC("#2f6a2a"), fruit: "#f39a1e" }, rnd); break;
    case "fig": leafy(g, { h: 1.9 + rnd() * 0.4, crown: 1.5, trunk: 0.14, color: leafC("#5b8c3a"), barkC: "#9b938a" }, rnd); break;
    case "willow": leafy(g, { h: 3.2 + rnd() * 0.5, crown: 1.9, trunk: 0.24, color: leafC("#7da34a"), droop: true }, rnd); break;
    case "sapling": leafy(g, { h: 1.2 + rnd() * 0.3, crown: 0.5, trunk: 0.04, color: leafC("#5c9a3c") }, rnd);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 5), std("#c8a878")), 0.12, 0.7, 0); break; // a support stake
    case "cypress": { // the tall slim Kurdish garden cypress: one dense spindle, slightly uneven
      limb(g, 0, 0, 0, 0, 0.7, 0, 0.13, 0.11, bark("#5b4030"));
      const h = 6 + rnd() * 2, col = leafC("#2b5230");
      const body = clump(g, 0, 0.6 + (h - 0.6) / 2, 0, 1, col, rnd); body.scale.set(0.72, (h - 0.6) / 2, 0.72);
      for (let i = 0; i < 5; i++) { const y = 1.4 + rnd() * (h - 2.6), r = 0.5 * (1 - (y / h) * 0.6); const c = clump(g, (rnd() - 0.5) * 0.3, y, (rnd() - 0.5) * 0.3, r, col, rnd); c.scale.y *= 1.5; }
      break; }
    case "pine":
      limb(g, 0, 0, 0, 0, 2.2, 0, 0.16, 0.08, bark("#5b4030"));
      for (let i = 0; i < 5; i++) { const c = add(g, new THREE.Mesh(new THREE.ConeGeometry(1.5 - i * 0.26, 1.5, 12), leafMat(leafC("#2e5b37"))), 0, 1.4 + i * 0.85, 0); c.rotation.y = rnd() * 6; } break;
    case "palm": {
      let x = 0, y = 0; const lean = (rnd() - 0.5) * 0.06;
      for (let i = 0; i < 9; i++) { const x2 = x + lean * (i + 1), y2 = y + 0.55; limb(g, x, y, 0, x2, y2, 0, 0.2 - i * 0.008, 0.19 - i * 0.008, bark("#8a6d4b")); x = x2; y = y2; }
      for (let i = 0; i < 11; i++) {
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.6, 1, 6), std(leafC("#4f7f2e"), { side: THREE.DoubleSide, roughness: 0.8 }));
        const pos = leaf.geometry.attributes.position; for (let j = 0; j < pos.count; j++) { const yy = pos.getY(j); pos.setZ(j, -((yy + 1.3) ** 2) * 0.12); pos.setX(j, pos.getX(j) * (1 - Math.abs(yy) / 1.6)); }
        leaf.geometry.translate(0, 1.3, 0); leaf.geometry.computeVertexNormals();
        const piv = new THREE.Group(); piv.position.set(x, y, 0); piv.rotation.y = (i / 11) * Math.PI * 2; leaf.rotation.x = 1.0 + rnd() * 0.4; leaf.castShadow = true; piv.add(leaf); g.add(piv);
      } break; }
    case "vine": { // a grape arbor: posts, beams and a leafy roof with bunches
      const wood = std("#7a5634", { roughness: 0.9 });
      for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.1), wood), x, 1.2, z);
      for (let i = -1.5; i <= 1.51; i += 0.5) add(g, new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.06), wood), 0, 2.4, i);
      for (let i = 0; i < 16; i++) { const c = clump(g, (rnd() - 0.5) * 3, 2.55, (rnd() - 0.5) * 3, 0.55, leafC("#4d7d2e"), rnd); c.scale.y *= 0.4; }
      for (let i = 0; i < 9; i++) add(g, new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 7), std("#4b1f4e", { roughness: 0.5 })), (rnd() - 0.5) * 2.6, 2.25, (rnd() - 0.5) * 2.6).rotation.x = Math.PI;
      break; }
    case "bush": foliage(g, 0.45, 0.65, leafC("#4c7d39"), 6, seed); break;
    case "hedge": for (let i = 0; i < 5; i++) { const c = clump(g, -1 + i * 0.5, 0.55, 0, 0.42, leafC("#2f6b33"), rnd); c.scale.y *= 1.4; } break;
    case "rose": foliage(g, 0.45, 0.45, leafC("#356b2c"), 5, seed);
      for (let i = 0; i < 12; i++) add(g, new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), std(["#c0182b", "#e5486b", "#f2f2f2"][Math.floor(rnd() * 3)])), (rnd() - 0.5) * 0.7, 0.45 + rnd() * 0.45, (rnd() - 0.5) * 0.7); break;
    case "flowers":
      add(g, new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 0.6), std("#b9b2a5", { roughness: 1 })), 0, 0.15, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.5), std("#5a3e2b", { roughness: 1 })), 0, 0.31, 0);
      for (let i = 0; i < 22; i++) {
        const x = -0.68 + (i % 11) * 0.135, z = i < 11 ? -0.12 : 0.12;
        add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.25, 4), std("#3d7a2f")), x, 0.45, z);
        add(g, new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), std(["#e5484d", "#f5c518", "#f28cb1", "#ffffff", "#9b59b6"][i % 5])), x, 0.58, z);
      } break;
    case "potted":
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.4, 16), std("#b4643c", { roughness: 0.8 })), 0, 0.2, 0);
      foliage(g, 0.7, 0.3, leafC("#3f8a3a"), 4, seed); break;
    case "cactus": {
      const cm = std("#4f8a43", { roughness: 0.7 });
      add(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.1, 4, 10), cm), 0, 0.7, 0);
      for (const s2 of [-1, 1]) { add(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.35, 4, 8), cm), s2 * 0.28, 0.95, 0); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 8), cm), s2 * 0.17, 0.72, 0).rotation.z = Math.PI / 2; }
      break; }
    case "grass": for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.5 + rnd() * 0.35, 3), leafMat(leafC("#7a9a45"))); b.rotation.set((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6); add(g, b, (rnd() - 0.5) * 0.6, 0.3, (rnd() - 0.5) * 0.6); } break;
    case "truck": {
      const paint = new THREE.MeshPhysicalMaterial({ color: color || PROPS.truck.color, metalness: 0.4, roughness: 0.35, clearcoat: 0.6 });
      add(g, new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.1, 2.3), paint), 2.6, 1.55, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.8, 2.0), std("#16202b", { roughness: 0.05, metalness: 0.3 })), 3.56, 2.0, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.5, 2.4), std("#e9e9e4", { roughness: 0.6 })), -0.9, 1.85, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 2.2), std("#2a2a2a")), 0.3, 0.55, 0);
      for (const x of [2.6, -1.6, -2.7]) for (const z of [-1, 1]) { const w = wheel(0.48, 0.32); w.position.set(x, 0.48, z * 1.0); g.add(w); }
      break; }
    case "motorbike": case "bicycle": {
      const moto = kind === "motorbike", r = moto ? 0.32 : 0.34, fr = std(color || PROPS[kind].color, { metalness: 0.5, roughness: 0.35 });
      for (const x of [-0.65, 0.65]) { const w = wheelT(r, moto ? 0.06 : 0.02, std("#141414", { roughness: 0.9 })); w.position.set(x, r, 0); w.castShadow = true; g.add(w); }
      if (moto) { add(g, new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.32, 0.3), fr), 0, 0.62, 0); add(g, new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.26), std("#111")), -0.25, 0.84, 0); add(g, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.22), std("#555", { metalness: 0.8, roughness: 0.3 })), 0.05, 0.38, 0); }
      limb(g, -0.65, r, 0, 0, 0.62, 0, 0.025, 0.025, fr); limb(g, 0.65, r, 0, 0.45, 1.0, 0, 0.025, 0.025, fr); limb(g, 0, 0.62, 0, 0.45, 0.9, 0, 0.025, 0.025, fr);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.6), std("#222")), 0.45, 1.0, 0);
      if (!moto) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.12), std("#111")), -0.1, 0.92, 0);
      break; }
    case "streetlamp": { // a tall street light, its arm reaching over the road
      const pm = std("#8d9196", { metalness: 0.7, roughness: 0.35 });
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.4, 12), std("#9a9893", { roughness: 0.9 })), 0, 0.2, 0);
      limb(g, 0, 0.3, 0, 0, 7.6, 0, 0.1, 0.065, pm);
      limb(g, 0, 7.4, 0, 0, 7.85, 1.4, 0.05, 0.045, pm);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.7), pm), 0, 7.82, 1.7);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.6), std("#fff7e0", { emissive: "#ffe2a8", emissiveIntensity: 1.6 })), 0, 7.75, 1.7);
      break; }
    case "lamp":
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.6, 10), std("#2b2b2b", { metalness: 0.6 })), 0, 1.3, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.3), std("#fff4d6", { emissive: "#ffd98a", emissiveIntensity: 1.2 })), 0, 2.75, 0);
      add(g, new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 4), std("#2b2b2b")), 0, 3.02, 0).rotation.y = Math.PI / 4;
      break;
    case "powerpole": {
      const pm = std("#a9a59c", { roughness: 0.9 });
      limb(g, 0, 0, 0, 0, 9, 0, 0.16, 0.11, pm);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 2.2), std("#5c5f63", { metalness: 0.6 })), 0, 8.6, 0);
      for (const z of [-0.95, -0.3, 0.3, 0.95]) add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.22, 8), std("#e8e8e0", { roughness: 0.3 })), 0, 8.78, z);
      for (const z of [-0.95, 0.3]) limb(g, -12, 8.6, z, 12, 8.6, z, 0.012, 0.012, std("#1a1a1a"));
      break; }
    case "trash":
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 0.75), std("#3a6b3f", { roughness: 0.5 })), 0, 0.55, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.8), std("#2c5130")), 0, 1.08, 0);
      for (const x of [-0.28, 0.28]) for (const z of [-0.28, 0.28]) add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), std("#111")), x, 0.05, z).rotation.x = Math.PI / 2;
      break;
    case "sign":
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), std("#9aa0a6", { metalness: 0.7 })), 0, 1.2, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 8), std("#c8102e", { roughness: 0.4 })), 0, 2.4, 0.03).rotation.x = Math.PI / 2;
      break;
    case "cone":
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.4), std("#e8590c")), 0, 0.015, 0);
      add(g, new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.7, 16), std("#f76707", { roughness: 0.5 })), 0, 0.37, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 16), std("#f8f9fa", { emissive: "#666", emissiveIntensity: 0.3 })), 0, 0.42, 0);
      break;
    case "bollard": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 12), std("#3a3d42", { metalness: 0.5, roughness: 0.4 })), 0, 0.45, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.06, 12), std("#f2c94c")), 0, 0.75, 0); break;
    case "bench":
      for (const x of [-0.7, 0.7]) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.45), std("#2b2b2b", { metalness: 0.6 })), x, 0.22, 0);
      for (let i = 0; i < 4; i++) add(g, new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.1), std("#8a5a32")), 0, 0.46, -0.16 + i * 0.11);
      for (let i = 0; i < 3; i++) add(g, new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.03), std("#8a5a32")), 0, 0.62 + i * 0.13, -0.24);
      break;
    case "tank": // the water tank on Kurdish roofs
      for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), std("#5a5a5a", { metalness: 0.6 })), x, 0.3, z);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 1.0), std("#5a5a5a", { metalness: 0.6 })), 0, 0.62, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.25, 28), std("#e9edf0", { roughness: 0.4 })), 0, 1.27, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16), std("#2c6fb7")), 0, 1.94, 0);
      break;
    case "solar": {
      const pnl = add(g, new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 1.0), new THREE.MeshPhysicalMaterial({ color: "#1d2a4a", metalness: 0.4, roughness: 0.15, clearcoat: 1 })), 0, 1.0, 0); pnl.rotation.x = -0.5;
      for (let i = 1; i < 6; i++) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.055, 1.0), std("#b8c2cc", { metalness: 0.8 })), -1 + i * 0.333, 1.0, 0).rotation.x = -0.5;
      for (const x of [-0.85, 0.85]) { add(g, new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), std("#9aa0a6", { metalness: 0.8 })), x, 0.65, -0.35); add(g, new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 0.05), std("#9aa0a6", { metalness: 0.8 })), x, 0.35, 0.35); }
      break; }
    case "ac":
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.3), std("#f0f0f0", { roughness: 0.4 })), 0, 0.3, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), std("#3a3a3a")), 0.1, 0.3, 0.16).rotation.x = Math.PI / 2;
      break;
    case "dish":
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), std("#777", { metalness: 0.7 })), 0, 0.45, 0);
      add(g, new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, Math.PI * 2, 0, 0.6), std("#eeeeee", { side: THREE.DoubleSide })), 0.05, 1.0, 0).rotation.z = 1.1;
      break;
    case "gen":
      add(g, new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.8), std("#2f6b3a", { roughness: 0.5 })), 0, 0.5, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.9), std("#333")), 0, 0.04, 0);
      for (let i = 0; i < 6; i++) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.6), std("#1d4426")), -0.6 + i * 0.05, 0.55, 0);
      break;
    case "bbq":
      for (const x of [-0.35, 0.35]) for (const z of [-0.18, 0.18]) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.75, 0.03), std("#333", { metalness: 0.6 })), x, 0.37, z);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.42), std("#2b2b2b", { metalness: 0.5 })), 0, 0.82, 0);
      add(g, new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.38), std("#d9541e", { emissive: "#a8330b", emissiveIntensity: 0.8 })), 0, 0.93, 0);
      break;
    case "table": {
      const wm = std("#f2f2f2", { roughness: 0.5 });
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 24), wm), 0, 0.74, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8), wm), 0, 0.37, 0);
      for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.28, x = Math.cos(a) * 0.9, z = Math.sin(a) * 0.9, cg = new THREE.Group(); cg.position.set(x, 0, z); cg.rotation.y = -a + Math.PI / 2;
        add(cg, new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), wm), 0, 0.45, 0); add(cg, new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.04), wm), 0, 0.68, 0.2);
        for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) add(cg, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 0.03), wm), lx, 0.22, lz); g.add(cg); }
      break; }
    case "umbrella": {
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 16), std("#555")), 0, 0.04, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), std("#ddd", { metalness: 0.5 })), 0, 1.2, 0);
      add(g, new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.5, 8, 1, true), std(color || "#e9e2d0", { side: THREE.DoubleSide, roughness: 0.8 })), 0, 2.35, 0);
      break; }
    case "swing": {
      const fm = std("#c0392b", { metalness: 0.5, roughness: 0.4 });
      for (const x of [-1, 1]) { limb(g, x, 0, -0.7, x, 2.1, 0, 0.04, 0.04, fm); limb(g, x, 0, 0.7, x, 2.1, 0, 0.04, 0.04, fm); }
      limb(g, -1, 2.1, 0, 1, 2.1, 0, 0.045, 0.045, fm);
      for (const x of [-0.45, 0.45]) { for (const dx of [-0.2, 0.2]) limb(g, x + dx, 2.1, 0, x + dx, 0.5, 0, 0.008, 0.008, std("#777")); add(g, new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.22), std("#2c6fb7")), x, 0.5, 0); }
      break; }
    case "fountain": {
      const st = std("#d9d3c7", { roughness: 0.8 });
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.25, 0.45, 32), st), 0, 0.22, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.05, 32), new THREE.MeshPhysicalMaterial({ color: "#3a9ad9", roughness: 0.05, clearcoat: 1 })), 0, 0.42, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.0, 16), st), 0, 0.9, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.35, 0.18, 24), st), 0, 1.45, 0);
      add(g, new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 8), new THREE.MeshPhysicalMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.6, roughness: 0.05 })), 0, 1.8, 0);
      break; }
    case "man": case "woman": case "child": person(g, kind, color || PROPS[kind].color, rnd); break;
    default: foliage(g, 0.45, 0.6, "#4c7d39", 6, seed);
  }
  return g;
}
