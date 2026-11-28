// Real 3D objects drawn by the app itself (no downloads): cars, trees, and things around a Kurdish house.
// Every object is at real size in metres, stands on the floor (y = 0), front towards +x.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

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
  // ---- inside the house (front faces +z; "back" = depth, sits against a wall; "wall" = hangs on a wall at y; "ceil" = hangs from the ceiling) ----
  sofa3: { c: "living", e: "🛋️", n: ["قەنەفەی ٣ کەسی", "3-seat sofa", "قەنەفا ٣ کەسی", "كنبة ثلاثية"], color: "#8b7d6b", back: 0.9, k: "sofa couch" },
  sofa_l: { c: "living", e: "🛋️", n: ["قەنەفەی L", "Corner sofa", "قەنەفا L", "كنبة زاوية"], color: "#5e6a75", back: 0.9, k: "sofa couch corner" },
  armchair: { c: "living", e: "💺", n: ["قەنەفەی تاک", "Armchair", "قەنەفا تاک", "كرسي بذراعين"], color: "#a0522d", back: 0.85, k: "chair sofa" },
  kurdish: { c: "living", e: "🧶", n: ["دۆشەکی کوردی", "Kurdish floor seating", "دۆشەکێن کوردی", "جلسة عربية"], color: "#8c1d2c", back: 0.75, k: "floor cushions majlis" },
  coffee: { c: "living", e: "🟫", n: ["مێزی ناوەڕاست", "Coffee table", "مێزا ناڤەڕاست", "طاولة وسط"], color: "#6b4a2f", k: "table" },
  tvunit: { c: "living", e: "📺", n: ["تەلەفزیۆن و مێزەکەی", "TV and stand", "تەلەفزیۆن", "تلفزيون وطاولة"], color: "#2b2b2b", back: 0.45, k: "tv television" },
  rug: { c: "living", e: "🟥", n: ["فەرش", "Rug / carpet", "فەرش", "سجادة"], color: "#8c2f39", k: "carpet rug" },
  bookcase: { c: "living", e: "📚", n: ["ڕەفی کتێب", "Bookcase", "ڕەفا کتێبان", "مكتبة"], color: "#7a5634", back: 0.35, k: "books shelf" },
  dining: { c: "living", e: "🍽️", n: ["مێزی نانخواردن (٦ کورسی)", "Dining table (6 chairs)", "مێزا خوارنێ", "طاولة طعام"], color: "#5c3d24", k: "dining table chairs" },
  bed2: { c: "bedroom", e: "🛏️", n: ["جێگای دوو کەسی", "Double bed", "جهێ دوو کەسی", "سرير مزدوج"], color: "#d9d2c5", back: 2.15, k: "bed double" },
  bed1: { c: "bedroom", e: "🛏️", n: ["جێگای یەک کەسی", "Single bed", "جهێ ئێک کەسی", "سرير مفرد"], color: "#c9d6e2", back: 2.05, k: "bed single" },
  wardrobe: { c: "bedroom", e: "🚪", n: ["دۆڵاب", "Wardrobe", "دۆلاب", "خزانة ملابس"], color: "#e8e2d6", back: 0.62, k: "closet cupboard" },
  dresser: { c: "bedroom", e: "🪞", n: ["مێزی ئارایش", "Dressing table", "مێزا خەملێ", "تسريحة"], color: "#f0ebe3", back: 0.45, k: "mirror makeup" },
  nightstand: { c: "bedroom", e: "🗄️", n: ["مێزی تەنیشت جێگا", "Nightstand", "مێزا تەنشت", "كومودينو"], color: "#e8e2d6", back: 0.42, k: "bedside" },
  bunk: { c: "kids", e: "🪜", n: ["جێگای دوو قات", "Bunk bed", "جهێ دوو قات", "سرير طابقين"], color: "#4a90d9", back: 2.05, k: "kids bed" },
  kidbed: { c: "kids", e: "🛏️", n: ["جێگای منداڵ", "Kids bed", "جهێ زارۆکان", "سرير أطفال"], color: "#f28cb1", back: 1.75, k: "kids bed" },
  desk: { c: "kids", e: "✏️", n: ["مێزی خوێندن", "Study desk", "مێزا خواندنێ", "مكتب دراسة"], color: "#f5f1e8", back: 0.6, k: "desk study chair" },
  toybox: { c: "kids", e: "🧸", n: ["یاری و بووکەڵە", "Toys", "یاری", "ألعاب"], color: "#f5c518", k: "toys teddy" },
  playmat: { c: "kids", e: "🟩", n: ["فەرشی یاری", "Play mat", "فەرشا یاریێ", "سجادة لعب"], color: "#7cc576", k: "kids rug" },
  kcab: { c: "kitchen", e: "🍳", n: ["کابینەی چێشتخانە", "Kitchen cabinets", "کابینێن مەتبەخێ", "خزائن مطبخ"], color: "#f2efe8", back: 0.62, k: "kitchen counter cabinet" },
  fridge: { c: "kitchen", e: "🧊", n: ["سەلاجە", "Fridge", "سەلاجە", "ثلاجة"], color: "#dfe3e6", back: 0.7, k: "refrigerator" },
  stove: { c: "kitchen", e: "🔥", n: ["تەباخ", "Cooker", "تەباخ", "طباخ"], color: "#2b2b2b", back: 0.62, k: "oven gas" },
  toilet: { c: "bath", e: "🚽", n: ["تەوالێت", "Toilet", "تەوالێت", "مرحاض"], color: "#fafafa", back: 0.7, k: "wc" },
  sink: { c: "bath", e: "🚰", n: ["دەستشۆر", "Washbasin", "دەستشۆ", "مغسلة"], color: "#fafafa", back: 0.5, k: "basin" },
  shower: { c: "bath", e: "🚿", n: ["دووش", "Shower", "دووش", "دش"], color: "#cfe8f3", back: 0.95, k: "shower" },
  bathtub: { c: "bath", e: "🛁", n: ["بانیۆ", "Bathtub", "بانیۆ", "بانيو"], color: "#fafafa", back: 0.8, k: "bath tub" },
  washer: { c: "bath", e: "🫧", n: ["جل شۆر", "Washing machine", "جلشۆ", "غسالة"], color: "#f2f2f2", back: 0.62, k: "washing laundry" },
  painting: { c: "decor", e: "🖼️", n: ["تابلۆ", "Painting", "تابلۆ", "لوحة"], color: "#c99a3a", wall: 1.35, k: "art picture frame" },
  mirror: { c: "decor", e: "🪞", n: ["ئاوێنە", "Mirror", "ئاوێنە", "مرآة"], color: "#c9a227", wall: 1.1, k: "mirror" },
  curtain: { c: "decor", e: "🪟", n: ["پەردە", "Curtains", "پەردە", "ستائر"], color: "#e8dcc8", wall: 0.05, k: "curtain drapes window" },
  shelf: { c: "decor", e: "🗂️", n: ["ڕەفی دیوار", "Wall shelf", "ڕەفا دیواری", "رف جداري"], color: "#7a5634", wall: 1.5, k: "shelf" },
  clock: { c: "decor", e: "🕰️", n: ["سەعاتی دیوار", "Wall clock", "سەعەتا دیواری", "ساعة حائط"], color: "#2b2b2b", wall: 1.9, k: "clock" },
  walltv: { c: "decor", e: "📺", n: ["تەلەفزیۆنی دیوار", "Wall TV", "تەلەفزیۆنا دیواری", "تلفزيون جداري"], color: "#111111", wall: 1.1, k: "tv television" },
  walllamp: { c: "decor", e: "💡", n: ["گڵۆپی دیوار", "Wall lamp", "گلۆپا دیواری", "مصباح جداري"], color: "#d4a849", wall: 1.8, k: "light sconce" },
  chandelier: { c: "decor", e: "✨", n: ["چلچرا", "Chandelier", "چلچرا", "ثريا"], color: "#e5c77a", ceil: 0.9, k: "light ceiling crystal" },
  ceillamp: { c: "decor", e: "🔆", n: ["گڵۆپی بنمیچ", "Ceiling light", "گلۆپا بنمیچێ", "إنارة سقف"], color: "#ffffff", ceil: 0.12, k: "light ceiling" },
  dishes: { c: "kitchen", e: "🍽️", n: ["قاپ و کەوچک و چەتاڵ", "Plates, spoons & forks", "قاپ و کەڤچک", "صحون وملاعق وشوك"], color: "#ffffff", top: 1, k: "plate spoon fork knife cutlery dish" },
  teaset: { c: "kitchen", e: "🫖", n: ["چادان و پەرداخی چا", "Tea pot & glasses", "چاینک و پەرداخ", "إبريق شاي وكاسات"], color: "#c9a227", top: 1, k: "tea kettle glass cup chai" },
  pots: { c: "kitchen", e: "🍲", n: ["مەنجەڵ و تاوە", "Pots & pan", "مەنجەل و تاوە", "قدور ومقلاة"], color: "#b9bcc0", top: 1, k: "pot pan cooking" },
  microwave: { c: "kitchen", e: "📦", n: ["مایکرۆوەیڤ", "Microwave", "مایکرۆوەیڤ", "ميكروويف"], color: "#2b2b2b", top: 1, k: "microwave oven" },
  fruitbowl: { c: "kitchen", e: "🍎", n: ["قاپی میوە", "Fruit bowl", "قاپا مێوێ", "صحن فواكه"], color: "#e8dcc8", top: 1, k: "fruit apple orange" },
  vase: { c: "decor", e: "💐", n: ["گوڵدانی مێز", "Flower vase", "گولدانا مێزێ", "مزهرية"], color: "#1f4e79", top: 1, k: "vase flowers" },
  books: { c: "decor", e: "📚", n: ["کتێب", "Books", "کتێب", "كتب"], color: "#8c2f39", top: 1, k: "book" },
  pc: { c: "kids", e: "💻", n: ["کۆمپیوتەر", "Computer", "کۆمپیوتەر", "حاسوب"], color: "#1b1b1b", top: 1, k: "laptop computer pc" },
  stairs: { c: "living", e: "🪜", n: ["قادرمە (بۆ نهۆمی سەرەوە)", "Stairs (to the floor above)", "پەیژە", "درج (للطابق العلوي)"], color: "#d9d3c7", back: 1.1, k: "stairs steps upstairs floor" },
  floorlamp: { c: "living", e: "🛋️", n: ["گڵۆپی پێوە", "Floor lamp", "گلۆپا پێڤە", "مصباح أرضي"], color: "#d4a849", k: "lamp light" },
  heater: { c: "living", e: "🔥", n: ["سۆبە", "Oil heater (sobba)", "سۆبە", "صوبة"], color: "#2f5d8a", k: "heater sobba stove winter" },
  fan: { c: "living", e: "🌀", n: ["پانکە", "Fan", "پانکە", "مروحة"], color: "#f2f2f2", k: "fan" },
  splitin: { c: "decor", e: "❄️", n: ["سپلیتی ناوەوە", "Indoor AC unit", "سپلیتا ناڤدا", "مكيف داخلي"], color: "#f7f7f7", wall: 2.3, k: "ac air conditioner split" },
  towel: { c: "bath", e: "🧺", n: ["خاولی", "Towels", "خاولی", "مناشف"], color: "#7fb3d5", wall: 1.2, k: "towel" },
  bin: { c: "bath", e: "🗑️", n: ["سەتڵی خۆڵ", "Waste bin", "سەتلا گەمارێ", "سلة مهملات"], color: "#9aa0a6", k: "bin trash" },
  shoecab: { c: "bedroom", e: "👟", n: ["دۆڵابی پێڵاو", "Shoe cabinet", "دۆلابا پێلاڤان", "جزامة"], color: "#e8e2d6", back: 0.35, k: "shoes" },
  coatrack: { c: "bedroom", e: "🧥", n: ["هەڵواسینی جل", "Coat stand", "هەلاویستنا جلان", "علاقة ملابس"], color: "#5c3d24", k: "coat hanger" },
  laundry: { c: "bath", e: "🧺", n: ["سەبەتەی جل", "Laundry basket", "سەبەتا جلان", "سلة غسيل"], color: "#c8a878", k: "laundry basket" },
  houseplant: { c: "decor", e: "🪴", n: ["ڕووەکی ناوماڵ", "House plant", "ڕووەکێ مالێ", "نبتة داخلية"], color: "#3f8a3a", k: "plant pot" },
};
export const INSIDE_CATS = [["living", "🛋️", ["دیوەخان و هۆڵ", "Living", "دیوەخان", "المعيشة"]], ["bedroom", "🛏️", ["ژووری نوستن", "Bedroom", "ژوورا نڤستنێ", "غرفة النوم"]], ["kids", "🧸", ["منداڵان", "Kids", "زارۆک", "الأطفال"]], ["kitchen", "🍳", ["چێشتخانە", "Kitchen", "مەتبەخ", "المطبخ"]], ["bath", "🚿", ["حەمام", "Bathroom", "حەمام", "الحمام"]], ["decor", "🖼️", ["دیوار و ڕووناکی", "Walls & lights", "دیوار و ڕووناهی", "الجدران والإضاءة"]]];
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
function profileBody(pts, width, mat, round = 0.12) {
  // corners are rounded (a car has no sharp corners), sides get a deep soft bevel
  const sh = new THREE.Shape(), n = pts.length;
  const P = (i) => pts[(i + n) % n];
  const cut = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.min(d, L / 2.2) / L; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  for (let i = 0; i < n; i++) {
    const p = P(i), s1 = cut(p, P(i - 1), round), s2 = cut(p, P(i + 1), round);
    if (i === 0) sh.moveTo(s1[0], s1[1]); else sh.lineTo(s1[0], s1[1]);
    sh.quadraticCurveTo(p[0], p[1], s2[0], s2[1]);
  }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: width - 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 5, curveSegments: 8 });
  geo.translate(0, 0, -(width - 0.2) / 2);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
function wheel(r, w) {
  const g = new THREE.Group();
  // a tyre with rounded shoulders (turned profile), a dished alloy rim, 5 spokes, a hub and a brake disc behind
  const prof = [], k = 10;
  for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 + (i / k) * Math.PI; prof.push(new THREE.Vector2(r * 0.66 + (r * 0.34) * (0.75 + 0.25 * Math.cos(a)), (w / 2) * Math.sin(a))); }
  const tyre = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), std("#161616", { roughness: 0.92 }));
  tyre.rotation.x = Math.PI / 2; tyre.castShadow = true; g.add(tyre);
  const alloy = std("#c9ccd1", { metalness: 0.95, roughness: 0.22 });
  for (const s of [-1, 1]) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 0.64, r * 0.035, 8, 32), alloy); lip.position.z = s * (w / 2 - 0.02); g.add(lip);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.14, r * 0.14, 0.03, 16), alloy); hub.rotation.x = Math.PI / 2; hub.position.z = s * (w / 2 - 0.04); g.add(hub);
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 0.52, r * 0.13, 0.03), alloy);
      const a = (i * Math.PI * 2) / 5; sp.position.set(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, s * (w / 2 - 0.05)); sp.rotation.z = a; g.add(sp);
    }
  }
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, w * 0.5, 24), std("#5a5d61", { metalness: 0.8, roughness: 0.5 })); disc.rotation.x = Math.PI / 2; g.add(disc);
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
  // details that make it read as a real car
  const black = std("#151617", { roughness: 0.6 }), chrome = std("#dfe3e6", { metalness: 1, roughness: 0.15 });
  const zs = S.W / 2 + 0.035;
  for (const sz of [-1, 1]) {
    for (const ax of [-S.wx, S.wx]) { // dark wheel arches around each wheel
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(S.wr + 0.07, S.wr + 0.07, 0.05, 24, 1, false, -Math.PI / 2, Math.PI), black);
      arch.rotation.x = Math.PI / 2; arch.position.set(ax, S.wr, sz * (zs - 0.02)); g.add(arch);
    }
    add(g, new THREE.Mesh(new THREE.BoxGeometry(fx - rx - 2 * S.wr - 0.4, 0.07, 0.03), black), (fx + rx) / 2, S.wr * 0.75 + 0.1, sz * zs).castShadow = false; // side skirt
    const doorX = kind === "car_van" || kind === "car_pickup" ? [0.15] : kind === "car_hatch" ? [-0.05] : [-0.2, 0.75];
    for (const dx of doorX) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.62, 0.012), black), dx, (ly + 0.2), sz * zs).castShadow = false; // door seams
    for (const dx of doorX) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.025), chrome), dx + 0.32, ly + 0.28, sz * (zs + 0.005)).castShadow = false; // handles
  }
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, S.W - 0.05), black), fx - 0.02, 0.42, 0).castShadow = false; // front bumper
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, S.W - 0.05), black), rx + 0.02, 0.44, 0).castShadow = false;  // rear bumper
  for (let i = 0; i < 4; i++) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.8), chrome), fx + 0.01, ly - 0.12 + i * 0.045, 0); // grille bars
  if (kind === "car_suv") for (const sz of [-1, 1]) add(g, new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 0.04), chrome), -0.8, S.body.reduce((a, p) => Math.max(a, p[1]), 0) + 0.05, sz * (S.W / 2 - 0.2)); // roof rails
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(fx - rx + 0.3, S.W + 0.2), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.35, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow); // soft contact shadow under the car
  return g;
}

// ---- nature: organic leaf clumps (bumpy, soft-shaded), real branching trunks, each tree a little different ----
const LEAF_GEO = (() => {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.16 * Math.sin(v.x * 5.1 + v.y * 3.3) * Math.cos(v.z * 4.7 - v.y * 2.1); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); g.userData.shared = true; return g;
})();
const bark = (c) => std(c, { roughness: 1 });
const leafMat = (c) => std(c, { roughness: 0.9 });
function rng(seed) { let s = (Math.abs(seed | 0) % 233280) || 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
// REAL FOLIAGE: a picture of many small leaves (transparent between them) on crossed cards around a dark core,
// so a crown has a ragged, see-through edge like a real tree instead of a smooth ball
let LEAF_TEX = null;
function leafTex() {
  if (LEAF_TEX || typeof document === "undefined") return LEAF_TEX;
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  let sd = 11; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 150; i++) {
    const px = 20 + r() * 216, py = 20 + r() * 216, a = r() * Math.PI * 2, L = 9 + r() * 13, l = 120 + r() * 135;
    x.save(); x.translate(px, py); x.rotate(a);
    x.fillStyle = `rgb(${l * 0.82},${l},${l * 0.72})`;
    x.beginPath(); x.moveTo(0, -L); x.quadraticCurveTo(L * 0.55, 0, 0, L); x.quadraticCurveTo(-L * 0.55, 0, 0, -L); x.fill();
    x.strokeStyle = `rgba(40,60,20,0.35)`; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -L); x.lineTo(0, L); x.stroke();
    x.restore();
  }
  LEAF_TEX = new THREE.CanvasTexture(c); LEAF_TEX.colorSpace = THREE.SRGBColorSpace; LEAF_TEX.anisotropy = 4;
  return LEAF_TEX;
}
const CARD_GEOS = [];
function cardGeo(v) { // 3 ready-made clusters of 9 leaf cards inside a unit ball
  if (CARD_GEOS[v]) return CARD_GEOS[v];
  let sd = 101 + v * 37; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
  const parts = [];
  for (let i = 0; i < 9; i++) {
    const p2 = new THREE.PlaneGeometry(1.15, 1.15);
    p2.rotateX((r() - 0.5) * Math.PI); p2.rotateY(r() * Math.PI); p2.rotateZ((r() - 0.5) * 0.8);
    p2.translate((r() - 0.5) * 0.7, (r() - 0.5) * 0.55, (r() - 0.5) * 0.7);
    parts.push(p2);
  }
  CARD_GEOS[v] = mergeGeometries(parts); CARD_GEOS[v].userData.shared = true;
  return CARD_GEOS[v];
}
const CARD_MATS = new Map();
function cardMat(color) {
  const k = new THREE.Color(color).getHexString();
  if (!CARD_MATS.has(k)) CARD_MATS.set(k, new THREE.MeshStandardMaterial({ color: "#" + k, map: leafTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85 }));
  return CARD_MATS.get(k);
}
function clump(g, x, y, z, r, color, rnd) {
  const c = new THREE.Color(color).offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.1);
  const grp = new THREE.Group();
  const core = new THREE.Mesh(LEAF_GEO, leafMat(c.clone().multiplyScalar(0.55))); core.scale.setScalar(0.62); core.castShadow = true; core.receiveShadow = true; grp.add(core);
  if (leafTex()) { const cards = new THREE.Mesh(cardGeo(Math.floor(rnd() * 3)), cardMat(c)); cards.castShadow = true; cards.receiveShadow = true; grp.add(cards); }
  grp.scale.set(r * (0.9 + rnd() * 0.3), r * (0.75 + rnd() * 0.3), r * (0.9 + rnd() * 0.3)); grp.rotation.y = rnd() * 6;
  grp.position.set(x, y, z); g.add(grp);
  return grp;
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
    default: if (!inside(g, kind, color || PROPS[kind]?.color || "#999", rnd)) foliage(g, 0.45, 0.6, "#4c7d39", 6, seed);
  }
  return g;
}

// ---------- furniture and fittings (front = +z, centred on x, back edge at z = -depth/2) ----------
const fab = (c) => std(c, { roughness: 0.95 });
const lac = (c) => std(c, { roughness: 0.35 });
const B = (g, w, h, d, x, y, z, m) => add(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z);
const R = (g, w, h, d, x, y, z, m, r = 0.04) => { // a rounded cushion-like box
  const sh = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
  sh.moveTo(-a, -h / 2); sh.lineTo(a, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -b); sh.lineTo(w / 2, b); sh.quadraticCurveTo(w / 2, h / 2, a, h / 2); sh.lineTo(-a, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, b); sh.lineTo(-w / 2, -b); sh.quadraticCurveTo(-w / 2, -h / 2, -a, -h / 2);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d - r * 2, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 6 });
  geo.translate(0, 0, -(d - r * 2) / 2); return add(g, new THREE.Mesh(geo, m), x, y, z);
};
function legs(g, w, d, h, m, inset = 0.06, r = 0.025) { for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 8), m), sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset)); }
function sofa(g, w, color, d = 0.9) {
  const f = fab(color), dark = std("#2a2420", { roughness: 0.6 });
  legs(g, w - 0.1, d - 0.1, 0.12, dark);
  R(g, w, 0.22, d, 0, 0.23, 0, f, 0.05);                                  // base
  const n = Math.max(1, Math.round((w - 0.4) / 0.62)), cw = (w - 0.4) / n;
  for (let i = 0; i < n; i++) { R(g, cw - 0.02, 0.16, d - 0.28, -w / 2 + 0.2 + cw * (i + 0.5), 0.42, 0.08, f, 0.06); R(g, cw - 0.04, 0.42, 0.2, -w / 2 + 0.2 + cw * (i + 0.5), 0.66, -d / 2 + 0.17, f, 0.07); }
  for (const s of [-1, 1]) R(g, 0.2, 0.5, d, s * (w / 2 - 0.1), 0.5, 0, f, 0.06);
  R(g, w, 0.55, 0.14, 0, 0.62, -d / 2 + 0.07, f, 0.05);                   // back
}
function bed(g, w, L, color, frame = "#7a5634") {
  const fm = std(frame, { roughness: 0.6 });
  B(g, w + 0.06, 0.28, L, 0, 0.2, 0, fm);                                 // frame
  R(g, w, 0.24, L - 0.06, 0, 0.45, 0.02, fab("#f6f4ef"), 0.06);           // mattress
  R(g, w - 0.02, 0.06, L * 0.62, 0, 0.59, L * 0.18, fab(color), 0.03);    // blanket
  for (const s of w > 1.2 ? [-1, 1] : [0]) R(g, w > 1.2 ? w / 2 - 0.12 : w - 0.2, 0.13, 0.36, s * (w / 4), 0.63, -L / 2 + 0.3, fab("#ffffff"), 0.06);
  R(g, w + 0.12, 1.0, 0.08, 0, 0.6, -L / 2 - 0.02, std(frame, { roughness: 0.5 }), 0.03);   // headboard
}
function inside(g, kind, color, rnd) {
  const wood = (c = "#7a5634") => std(c, { roughness: 0.55 }), white = lac("#f4f2ee"), chrome = std("#d9dde0", { metalness: 0.9, roughness: 0.2 }), ceramic = std("#fbfbfb", { roughness: 0.15 });
  switch (kind) {
    case "sofa3": sofa(g, 2.2, color); break;
    case "sofa_l": { sofa(g, 2.6, color); const side = new THREE.Group(); sofa(side, 1.7, color); side.rotation.y = Math.PI / 2; side.position.set(-1.3 + 0.45, 0, 0.45 + 0.85); g.add(side); break; }
    case "armchair": sofa(g, 0.95, color, 0.85); break;
    case "kurdish": { // floor mattresses along the wall with cushions, the Kurdish dîwexan
      const f = fab(color), pat = fab("#d4a849");
      R(g, 3.0, 0.12, 0.7, 0, 0.06, 0, f, 0.04); B(g, 3.0, 0.02, 0.06, 0, 0.12, 0.33, pat);
      for (let i = 0; i < 5; i++) R(g, 0.52, 0.45, 0.16, -1.2 + i * 0.6, 0.35, -0.27, i % 2 ? fab("#1f4e79") : f, 0.08);
      break; }
    case "coffee": B(g, 1.1, 0.05, 0.6, 0, 0.42, 0, wood(color)); B(g, 1.0, 0.03, 0.5, 0, 0.12, 0, wood(color)); legs(g, 1.06, 0.56, 0.42, wood("#3a2a1c"), 0.04, 0.02); break;
    case "tvunit":
      B(g, 1.8, 0.45, 0.42, 0, 0.25, 0, lac("#2f2f30")); B(g, 1.7, 0.02, 0.01, 0, 0.3, 0.21, wood("#7a5634"));
      B(g, 1.4, 0.8, 0.05, 0, 0.95, -0.05, std("#0b0b0c", { roughness: 0.15, metalness: 0.3 })); B(g, 1.34, 0.74, 0.01, 0, 0.95, -0.02, std("#141a24", { roughness: 0.05, emissive: "#0d1830", emissiveIntensity: 0.4 }));
      B(g, 0.3, 0.02, 0.2, 0, 0.53, -0.05, std("#111")); break;
    case "rug": { // a patterned rug, Kurdish style border
      const c = document.createElement("canvas"); c.width = 256; c.height = 384; const x = c.getContext("2d");
      x.fillStyle = color; x.fillRect(0, 0, 256, 384); x.strokeStyle = "#e9d9b0"; x.lineWidth = 10; x.strokeRect(14, 14, 228, 356); x.strokeStyle = "#1f3b5a"; x.lineWidth = 6; x.strokeRect(30, 30, 196, 324);
      x.fillStyle = "#e9d9b0"; for (let i = 0; i < 5; i++) { x.save(); x.translate(128, 72 + i * 60); x.rotate(Math.PI / 4); x.fillRect(-18, -18, 36, 36); x.restore(); }
      x.fillStyle = "#1f3b5a"; for (let i = 0; i < 5; i++) { x.save(); x.translate(128, 72 + i * 60); x.rotate(Math.PI / 4); x.fillRect(-8, -8, 16, 16); x.restore(); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const m = add(g, new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.012, 3.0), std("#ffffff", { map: tex, roughness: 1 })), 0, 0.006, 0); m.castShadow = false; break; }
    case "bookcase": {
      const w = wood(color); B(g, 0.9, 2.0, 0.03, 0, 1.0, -0.16, w); for (const s of [-1, 1]) B(g, 0.03, 2.0, 0.34, s * 0.45, 1.0, 0, w);
      for (let i = 0; i < 6; i++) B(g, 0.9, 0.03, 0.34, 0, 0.02 + i * 0.39, 0, w);
      for (let sh = 0; sh < 5; sh++) { let x = -0.4; while (x < 0.36) { const bw = 0.025 + rnd() * 0.035, bh = 0.2 + rnd() * 0.12; B(g, bw, bh, 0.24, x + bw / 2, 0.04 + sh * 0.39 + bh / 2, 0.02, std(["#8c2f39", "#1f4e79", "#2f6b3a", "#d4a849", "#3a3a3a", "#e9e2d0"][Math.floor(rnd() * 6)], { roughness: 0.8 })); x += bw + 0.004; } }
      break; }
    case "dining": {
      const w = wood(color); B(g, 1.8, 0.05, 0.95, 0, 0.75, 0, w); legs(g, 1.7, 0.85, 0.73, w, 0.05, 0.035);
      for (const [x, z, r] of [[-0.55, 0.7, Math.PI], [0, 0.7, Math.PI], [0.55, 0.7, Math.PI], [-0.55, -0.7, 0], [0, -0.7, 0], [0.55, -0.7, 0]]) {
        const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = r; B(ch, 0.44, 0.05, 0.44, 0, 0.46, 0, fab("#d9cbb5")); B(ch, 0.42, 0.5, 0.04, 0, 0.72, -0.2, w); legs(ch, 0.42, 0.42, 0.45, w, 0.03, 0.018); g.add(ch);
      } break; }
    case "bed2": bed(g, 1.6, 2.05, color); break;
    case "bed1": bed(g, 0.95, 2.0, color); break;
    case "kidbed": bed(g, 0.9, 1.7, color, "#f5f1e8"); B(g, 0.04, 0.25, 1.2, 0.47, 0.72, 0.1, lac("#f5f1e8")); break;
    case "bunk": {
      const fm = lac(color);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, 0.06, 1.75, 0.06, sx * 0.5, 0.875, sz * 0.98, fm);
      for (const y of [0.3, 1.25]) { B(g, 1.06, 0.06, 2.0, 0, y, 0, fm); R(g, 0.94, 0.16, 1.92, 0, y + 0.11, 0, fab("#ffffff"), 0.05); R(g, 0.92, 0.04, 1.2, 0, y + 0.21, 0.3, fab(["#f28cb1", "#7cc576"][y > 1 ? 0 : 1]), 0.02); }
      B(g, 1.06, 0.2, 0.04, 0, 1.5, 0.98, fm); B(g, 1.06, 0.2, 0.04, 0, 1.5, -0.98, fm);
      for (let i = 0; i < 5; i++) B(g, 0.04, 0.04, 0.3, 0.55, 0.3 + i * 0.28, 0.75, fm); break; }
    case "wardrobe": {
      const m = lac(color); B(g, 1.8, 2.3, 0.6, 0, 1.15, 0, m);
      for (let i = 0; i < 3; i++) { B(g, 0.58, 2.2, 0.01, -0.6 + i * 0.6, 1.15, 0.305, lac(color)); B(g, 0.02, 0.3, 0.03, -0.36 + i * 0.6 - (i === 2 ? 0.48 : 0), 1.15, 0.32, chrome); }
      break; }
    case "dresser": { const m = lac(color); B(g, 1.0, 0.75, 0.42, 0, 0.375, 0, m); for (const y of [0.25, 0.55]) B(g, 0.12, 0.02, 0.02, 0, y, 0.22, chrome);
      B(g, 0.7, 0.9, 0.03, 0, 1.25, -0.17, std("#c9a227", { metalness: 0.7, roughness: 0.3 })); B(g, 0.62, 0.82, 0.01, 0, 1.25, -0.15, std("#dfe8ee", { metalness: 1, roughness: 0.02 })); break; }
    case "nightstand": { B(g, 0.45, 0.5, 0.4, 0, 0.25, 0, lac(color)); B(g, 0.1, 0.02, 0.02, 0, 0.35, 0.21, chrome); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.25, 12), std("#d4a849")), 0, 0.62, 0); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.18, 16, 1, true), std("#fff4dc", { side: THREE.DoubleSide, emissive: "#ffe2a8", emissiveIntensity: 0.5 })), 0, 0.82, 0); break; }
    case "desk": { const m = lac(color); B(g, 1.2, 0.04, 0.6, 0, 0.74, 0, m); B(g, 0.4, 0.7, 0.55, 0.38, 0.36, 0, m); for (const s of [-1]) B(g, 0.04, 0.72, 0.55, s * 0.58, 0.36, 0, m);
      const ch = new THREE.Group(); ch.position.set(-0.1, 0, 0.55); ch.rotation.y = Math.PI; B(ch, 0.42, 0.05, 0.42, 0, 0.45, 0, fab("#4a90d9")); B(ch, 0.4, 0.42, 0.04, 0, 0.7, -0.2, fab("#4a90d9")); add(ch, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), chrome), 0, 0.22, 0); g.add(ch);
      B(g, 0.3, 0.02, 0.22, -0.2, 0.77, 0, std("#2b2b2b")); break; }
    case "toybox": {
      B(g, 0.6, 0.35, 0.4, 0, 0.175, 0, lac("#f5c518"));
      const bear = new THREE.Group(); bear.position.set(0.55, 0, 0.1); const fur = fab("#a0703c");
      add(bear, new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), fur), 0, 0.14, 0); add(bear, new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), fur), 0, 0.33, 0);
      for (const s of [-1, 1]) add(bear, new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), fur), s * 0.07, 0.41, 0); g.add(bear);
      for (let i = 0; i < 6; i++) add(g, new THREE.Mesh(i % 2 ? new THREE.BoxGeometry(0.08, 0.08, 0.08) : new THREE.SphereGeometry(0.06, 10, 8), lac(["#e5484d", "#2c6fb7", "#3ccf7a"][i % 3])), -0.4 + rnd() * 0.3, 0.05, 0.3 + rnd() * 0.3);
      break; }
    case "playmat": { const m = add(g, new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.015, 1.8), fab(color)), 0, 0.008, 0); m.castShadow = false;
      for (let i = 0; i < 9; i++) B(g, 0.5, 0.017, 0.5, -0.6 + (i % 3) * 0.6, 0.009, -0.6 + Math.floor(i / 3) * 0.6, fab(["#f5c518", "#e5484d", "#4a90d9", "#f28cb1"][i % 4])); break; }
    case "kcab": { // a 2.4 m run: base cabinets, worktop, sink, wall cabinets
      const m = lac(color), top = std("#2f2f30", { roughness: 0.25 });
      B(g, 2.4, 0.86, 0.6, 0, 0.43, 0, m); B(g, 2.44, 0.04, 0.64, 0, 0.88, 0.01, top);
      for (let i = 0; i < 4; i++) { B(g, 0.58, 0.7, 0.01, -0.9 + i * 0.6, 0.45, 0.305, lac(color)); B(g, 0.14, 0.015, 0.02, -0.9 + i * 0.6, 0.76, 0.32, chrome); }
      B(g, 0.5, 0.02, 0.4, 0.5, 0.905, 0.02, chrome); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8), chrome), 0.5, 1.05, -0.2);
      B(g, 2.4, 0.7, 0.35, 0, 1.85, -0.125, m); for (let i = 0; i < 4; i++) B(g, 0.58, 0.66, 0.01, -0.9 + i * 0.6, 1.85, 0.055, lac(color));
      B(g, 2.4, 0.5, 0.01, 0, 1.15, -0.295, std("#d8d2c8", { roughness: 0.3 })); break; }
    case "fridge": B(g, 0.7, 1.85, 0.68, 0, 0.925, 0, std(color, { metalness: 0.6, roughness: 0.3 })); B(g, 0.7, 0.01, 0.01, 0, 1.2, 0.345, std("#555")); for (const y of [0.8, 1.5]) B(g, 0.03, 0.35, 0.04, 0.3, y, 0.36, chrome); break;
    case "stove": B(g, 0.6, 0.86, 0.6, 0, 0.43, 0, std("#e9e9e6", { metalness: 0.4, roughness: 0.3 })); B(g, 0.6, 0.02, 0.6, 0, 0.87, 0, std("#151515", { roughness: 0.1 }));
      for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), std("#333")), x, 0.89, z);
      B(g, 0.5, 0.4, 0.01, 0, 0.45, 0.305, std("#1d1d1d", { roughness: 0.05 })); break;
    case "toilet": B(g, 0.38, 0.4, 0.2, 0, 0.6, -0.25, ceramic); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 20), ceramic), 0, 0.2, 0.05).scale.z = 1.3; B(g, 0.38, 0.03, 0.46, 0, 0.42, 0.05, ceramic); break;
    case "sink": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.8, 16), ceramic), 0, 0.4, -0.08); B(g, 0.55, 0.14, 0.42, 0, 0.86, 0, ceramic); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), chrome), 0, 1.0, -0.17);
      B(g, 0.5, 0.65, 0.02, 0, 1.45, -0.24, std("#dfe8ee", { metalness: 1, roughness: 0.03 })); break;
    case "shower": B(g, 0.9, 0.06, 0.9, 0, 0.03, 0, ceramic); B(g, 0.01, 2.0, 0.9, 0.45, 1.05, 0, new THREE.MeshPhysicalMaterial({ color: "#cfe8f3", transparent: true, opacity: 0.25, roughness: 0.05 })); B(g, 0.9, 2.0, 0.01, 0, 1.05, 0.45, new THREE.MeshPhysicalMaterial({ color: "#cfe8f3", transparent: true, opacity: 0.25, roughness: 0.05 }));
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.9, 8), chrome), -0.3, 1.0, -0.43); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16), chrome), -0.3, 1.95, -0.33); break;
    case "bathtub": R(g, 1.7, 0.55, 0.8, 0, 0.28, 0, ceramic, 0.08); B(g, 1.5, 0.05, 0.6, 0, 0.52, 0, new THREE.MeshPhysicalMaterial({ color: "#bfe6ff", roughness: 0.05, transparent: true, opacity: 0.7 })); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.25, 8), chrome), -0.7, 0.7, -0.32); break;
    case "washer": B(g, 0.6, 0.85, 0.6, 0, 0.425, 0, lac(color)); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 32), std("#2b3440", { roughness: 0.05, metalness: 0.5 })), 0, 0.42, 0.3).rotation.x = Math.PI / 2; B(g, 0.6, 0.12, 0.01, 0, 0.78, 0.3, std("#ddd")); break;
    case "painting": { // a framed landscape (mountains, sun) — drawn, not a copy of any artwork
      const c = document.createElement("canvas"); c.width = 256; c.height = 180; const x = c.getContext("2d");
      const sky = x.createLinearGradient(0, 0, 0, 180); sky.addColorStop(0, "#f6c27a"); sky.addColorStop(1, "#e98b5a"); x.fillStyle = sky; x.fillRect(0, 0, 256, 180);
      x.fillStyle = "#fff1c9"; x.beginPath(); x.arc(185, 60, 22, 0, 7); x.fill();
      x.fillStyle = "#6d4e6b"; x.beginPath(); x.moveTo(0, 140); x.lineTo(70, 60); x.lineTo(130, 130); x.lineTo(190, 80); x.lineTo(256, 140); x.lineTo(256, 180); x.lineTo(0, 180); x.fill();
      x.fillStyle = "#3e5f3a"; x.fillRect(0, 150, 256, 30);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      B(g, 1.0, 0.72, 0.04, 0, 0.36, 0.02, std(color, { metalness: 0.6, roughness: 0.35 })); B(g, 0.9, 0.62, 0.01, 0, 0.36, 0.045, std("#ffffff", { map: tex, roughness: 0.8 })); break; }
    case "mirror": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 40), std(color, { metalness: 0.7, roughness: 0.3 })), 0, 0.4, 0.015).rotation.x = Math.PI / 2;
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.01, 40), std("#e6eef2", { metalness: 1, roughness: 0.02 })), 0, 0.4, 0.035).rotation.x = Math.PI / 2; break;
    case "curtain": { // a rail with two folded curtains (2.2 m wide, floor length)
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.4, 8), chrome), 0, 2.45, 0.1).rotation.z = Math.PI / 2;
      const geo = new THREE.PlaneGeometry(0.8, 2.35, 24, 1), pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 40) * 0.035); geo.computeVertexNormals();
      for (const s of [-1, 1]) { const cm = add(g, new THREE.Mesh(geo, fab(color)), s * 0.75, 1.24, 0.1); cm.material.side = THREE.DoubleSide; }
      break; }
    case "shelf": { const w = wood(color); B(g, 1.0, 0.03, 0.22, 0, 0, 0.11, w); B(g, 1.0, 0.03, 0.22, 0, 0.4, 0.11, w);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 12), std("#e8dcc8")), -0.3, 0.085, 0.1); foliage(g, 0.21, 0.07, "#3f8a3a", 3, 3); g.children[g.children.length - 1].position.x = -0.3;
      for (let i = 0; i < 6; i++) B(g, 0.03, 0.22, 0.16, 0.1 + i * 0.04, 0.53, 0.1, std(["#8c2f39", "#1f4e79", "#d4a849"][i % 3])); break; }
    case "clock": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 32), std(color)), 0, 0, 0.02).rotation.x = Math.PI / 2;
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.01, 32), std("#fafafa")), 0, 0, 0.045).rotation.x = Math.PI / 2;
      B(g, 0.012, 0.11, 0.005, 0, 0.045, 0.052, std("#111")); B(g, 0.08, 0.012, 0.005, 0.035, 0, 0.052, std("#111")); break;
    case "walltv": B(g, 1.45, 0.84, 0.04, 0, 0.42, 0.02, std("#0b0b0c", { roughness: 0.15, metalness: 0.3 })); B(g, 1.4, 0.79, 0.005, 0, 0.42, 0.042, std("#141a24", { roughness: 0.05, emissive: "#0d1830", emissiveIntensity: 0.4 })); break;
    case "walllamp": B(g, 0.1, 0.16, 0.04, 0, 0, 0.02, std(color, { metalness: 0.7 })); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.18, 16, 1, true), std("#fff4dc", { side: THREE.DoubleSide, emissive: "#ffd98a", emissiveIntensity: 0.9 })), 0, 0.08, 0.14); break;
    case "chandelier": {
      const gold = std(color, { metalness: 0.9, roughness: 0.25 }), glass = std("#fffaf0", { emissive: "#ffe8b0", emissiveIntensity: 1.2 });
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6), gold), 0, 0.65, 0); add(g, new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 40), gold), 0, 0.38, 0).rotation.x = Math.PI / 2;
      add(g, new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), gold), 0, 0.42, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10), glass), Math.cos(a) * 0.4, 0.46, Math.sin(a) * 0.4); add(g, new THREE.Mesh(new THREE.OctahedronGeometry(0.035), std("#ffffff", { roughness: 0.02, metalness: 0.2 })), Math.cos(a) * 0.4, 0.28, Math.sin(a) * 0.4); }
      break; }
    case "ceillamp": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.08, 32), std("#ffffff", { emissive: "#fff2d6", emissiveIntensity: 1.3 })), 0, 0.04, 0); break;
    case "dishes": { // two place settings: plates, a bowl, spoon, fork, knife, a cup
      for (const s2 of [-0.3, 0.3]) {
        add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.02, 28), ceramic), s2, 0.01, 0);
        add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.05, 24, 1, true), std("#ffffff", { side: THREE.DoubleSide, roughness: 0.15 })), s2, 0.045, 0);
        B(g, 0.02, 0.006, 0.17, s2 - 0.17, 0.004, 0, chrome); add(g, new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 6), chrome), s2 - 0.17, 0.008, -0.085).scale.y = 0.3; // spoon
        B(g, 0.018, 0.006, 0.18, s2 + 0.17, 0.004, 0, chrome); for (let t = 0; t < 3; t++) B(g, 0.004, 0.006, 0.04, s2 + 0.163 + t * 0.007, 0.004, -0.1, chrome); // fork
        B(g, 0.015, 0.006, 0.2, s2 + 0.2, 0.004, 0, chrome); // knife
        add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.09, 18), ceramic), s2 + 0.12, 0.045, -0.13);
      } break; }
    case "teaset": { // a Kurdish tea set: double teapot on a tray, small glasses with saucers
      B(g, 0.5, 0.015, 0.34, 0, 0.008, 0, std(color, { metalness: 0.8, roughness: 0.3 }));
      const steel = std("#d9dde0", { metalness: 0.9, roughness: 0.2 });
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.14, 20), steel), -0.12, 0.085, 0); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.1, 20), steel), -0.12, 0.2, 0);
      add(g, new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), std("#222")), -0.12, 0.27, 0);
      for (let i = 0; i < 4; i++) { const x = 0.04 + (i % 2) * 0.1, z = i < 2 ? -0.07 : 0.07;
        add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 16), std("#c9a227", { metalness: 0.8 })), x, 0.018, z);
        add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.017, 0.07, 14), new THREE.MeshPhysicalMaterial({ color: "#a13d12", roughness: 0.05, transparent: true, opacity: 0.8 })), x, 0.055, z); }
      break; }
    case "pots": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.16, 24), std(color, { metalness: 0.85, roughness: 0.3 })), -0.15, 0.08, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 24), std("#c9ccd1", { metalness: 0.9, roughness: 0.25 })), -0.15, 0.17, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.05, 24), std("#1c1c1c", { roughness: 0.4 })), 0.17, 0.025, 0); B(g, 0.2, 0.02, 0.03, 0.37, 0.04, 0, std("#1c1c1c")); break;
    case "microwave": B(g, 0.5, 0.3, 0.38, 0, 0.15, 0, std(color, { roughness: 0.4 })); B(g, 0.32, 0.22, 0.01, -0.05, 0.15, 0.19, std("#0e0e0e", { roughness: 0.05 })); B(g, 0.08, 0.22, 0.01, 0.19, 0.15, 0.19, std("#444")); break;
    case "fruitbowl": add(g, new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(color, { side: THREE.DoubleSide, roughness: 0.3 })), 0, 0.12, 0).scale.y = 0.6;
      for (let i = 0; i < 7; i++) add(g, new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), std(["#c4342b", "#f39a1e", "#9bc53d", "#f5d000"][i % 4], { roughness: 0.4 })), (rnd() - 0.5) * 0.17, 0.08 + rnd() * 0.04, (rnd() - 0.5) * 0.17); break;
    case "vase": add(g, new THREE.Mesh(new THREE.LatheGeometry([0.001, 0.05, 0.07, 0.06, 0.035, 0.045].map((r2, i) => new THREE.Vector2(r2, i * 0.06)), 20), std(color, { roughness: 0.2 })), 0, 0, 0);
      for (let i = 0; i < 7; i++) { const a = rnd() * 6.3; add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 4), std("#3d7a2f")), Math.cos(a) * 0.02, 0.42, Math.sin(a) * 0.02); add(g, new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), std(["#e5484d", "#f5c518", "#ffffff", "#f28cb1"][i % 4])), Math.cos(a) * 0.06, 0.56 + rnd() * 0.06, Math.sin(a) * 0.06); }
      break;
    case "books": for (let i = 0; i < 4; i++) B(g, 0.22, 0.035, 0.16, (rnd() - 0.5) * 0.02, 0.018 + i * 0.036, 0, std(["#8c2f39", "#1f4e79", "#2f6b3a", "#d4a849"][i], { roughness: 0.7 })).rotation.y = (rnd() - 0.5) * 0.3; break;
    case "pc": { const bl = std(color, { metalness: 0.5, roughness: 0.3 }); B(g, 0.34, 0.015, 0.24, 0, 0.008, 0.05, bl); const scr = B(g, 0.34, 0.22, 0.01, 0, 0.12, -0.08, bl); scr.rotation.x = -0.25;
      B(g, 0.31, 0.19, 0.002, 0, 0.122, -0.074, std("#1a3a6a", { emissive: "#1a3a6a", emissiveIntensity: 0.6 })).rotation.x = -0.25; break; }
    case "stairs": { // a straight concrete flight rising one storey (3.2 m) along +x, with a steel handrail
      const n = 18, rise = 3.22 / n, run = 0.27, st = std(color, { roughness: 0.6 }), rail = std("#2b2b2d", { metalness: 0.7, roughness: 0.4 });
      for (let i = 0; i < n; i++) { B(g, run + 0.02, rise * (i + 1), 1.0, -n * run / 2 + run * (i + 0.5), rise * (i + 1) / 2, 0, st); B(g, run + 0.03, 0.025, 1.02, -n * run / 2 + run * (i + 0.5), rise * (i + 1) + 0.012, 0, std("#ede8de", { roughness: 0.3 })); }
      const L = Math.hypot(n * run, 3.22), ang = Math.atan2(3.22, n * run);
      const hr = B(g, L, 0.04, 0.04, 0, 1.61 + 0.95, 0.5, rail); hr.rotation.z = ang;
      for (let i = 0; i <= n; i += 3) B(g, 0.025, 0.95, 0.025, -n * run / 2 + run * i, rise * i + 0.475, 0.5, rail);
      break; }
    case "floorlamp": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 20), std("#2b2b2b", { metalness: 0.6 })), 0, 0.015, 0); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.55, 8), std("#2b2b2b", { metalness: 0.6 })), 0, 0.8, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 24, 1, true), std("#f6ecd6", { side: THREE.DoubleSide, emissive: "#ffe2a8", emissiveIntensity: 0.6 })), 0, 1.6, 0); break;
    case "heater": { // the classic blue Kurdish oil heater (sobba) with its round top
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.7, 24), std(color, { metalness: 0.5, roughness: 0.4 })), 0, 0.4, 0);
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 24, 1, true), std("#ff6a1a", { emissive: "#ff4a00", emissiveIntensity: 0.9, side: THREE.DoubleSide })), 0, 0.42, 0);
      for (let i = 0; i < 6; i++) B(g, 0.01, 0.2, 0.01, Math.cos((i / 6) * 6.28) * 0.21, 0.42, Math.sin((i / 6) * 6.28) * 0.21, std("#cfd3d6", { metalness: 0.9 }));
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.06, 24), std("#cfd3d6", { metalness: 0.9, roughness: 0.25 })), 0, 0.78, 0);
      for (const a of [0, 2.1, 4.2]) B(g, 0.03, 0.06, 0.03, Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.15, std("#222")); break; }
    case "fan": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 20), lac(color)), 0, 0.015, 0); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 8), lac(color)), 0, 0.57, 0);
      add(g, new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.008, 6, 32), lac(color)), 0, 1.25, 0.05); for (let i = 0; i < 3; i++) { const bl2 = B(g, 0.2, 0.08, 0.01, 0, 1.25, 0.05, std("#9ec9e8", { transparent: true, opacity: 0.8 })); bl2.geometry.translate(0.1, 0, 0); bl2.rotation.z = (i * Math.PI * 2) / 3; }
      add(g, new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), lac(color)), 0, 1.25, -0.02); break;
    case "splitin": R(g, 0.9, 0.3, 0.22, 0, 0, 0.11, lac(color), 0.05); B(g, 0.7, 0.02, 0.02, 0, -0.12, 0.22, std("#d0d0d0")); B(g, 0.06, 0.02, 0.005, 0.32, 0.06, 0.225, std("#3ccf7a", { emissive: "#3ccf7a", emissiveIntensity: 0.8 })); break;
    case "towel": B(g, 0.7, 0.02, 0.06, 0, 0.0, 0.04, chrome); for (const [x, c2] of [[-0.18, color], [0.18, "#f2f2f2"]]) R(g, 0.3, 0.55, 0.05, x, -0.25, 0.06, fab(c2), 0.02); break;
    case "bin": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.35, 20), std(color, { metalness: 0.8, roughness: 0.3 })), 0, 0.175, 0); add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 20), std("#3a3a3a")), 0, 0.36, 0); break;
    case "shoecab": B(g, 1.0, 0.9, 0.35, 0, 0.45, 0, lac(color)); for (const x of [-0.25, 0.25]) { B(g, 0.48, 0.86, 0.01, x, 0.45, 0.18, lac(color)); B(g, 0.02, 0.15, 0.02, x + (x < 0 ? 0.2 : -0.2), 0.6, 0.19, chrome); }
      for (let i = 0; i < 2; i++) { const sh2 = R(g, 0.11, 0.08, 0.28, -0.1 + i * 0.13, 0.94, 0, std(i ? "#2b2b2b" : "#7a4b2a", { roughness: 0.5 }), 0.03); sh2.rotation.y = 0.2; } break;
    case "coatrack": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 10), wood(color)), 0, 0.9, 0); for (const a of [0, 2.1, 4.2]) { B(g, 0.35, 0.03, 0.03, Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.15, wood(color)).rotation.y = -a; B(g, 0.15, 0.02, 0.02, Math.cos(a) * 0.07, 1.7, Math.sin(a) * 0.07, wood(color)).rotation.set(0, -a, 0.6); }
      R(g, 0.4, 0.7, 0.12, 0.12, 1.25, 0.1, fab("#3a4a5a"), 0.04); break;
    case "laundry": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.55, 20, 1, true), fab(color)), 0, 0.275, 0).material.side = THREE.DoubleSide;
      add(g, new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), fab("#e8e2d6")), 0, 0.5, 0).scale.y = 0.5; break;
    case "houseplant": add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 16), lac("#e8e2d6")), 0, 0.2, 0);
      for (let i = 0; i < 9; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6), std(color, { roughness: 0.7 })); lf.scale.set(0.5, 1.6, 0.18); const a = rnd() * 6.3; lf.position.set(Math.cos(a) * 0.15, 0.75 + rnd() * 0.35, Math.sin(a) * 0.15); lf.rotation.set(Math.cos(a) * 0.5, a, Math.sin(a) * 0.5); lf.castShadow = true; g.add(lf); }
      break;
    default: return false;
  }
  return true;
}
