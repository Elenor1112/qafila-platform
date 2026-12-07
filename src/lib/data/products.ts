import type { CategoryKey, OriginKey, Product, Supplier } from "@/lib/types";
import type { L, Locale } from "@/i18n/config";

const K = {
  power: { en: "Power", ar: "القدرة" },
  material: { en: "Material", ar: "الخامة" },
  dims: { en: "Dimensions", ar: "الأبعاد" },
  weight: { en: "Net weight", ar: "الوزن الصافي" },
  warranty: { en: "Warranty", ar: "الضمان" },
  connectivity: { en: "Connectivity", ar: "الاتصال" },
  battery: { en: "Battery", ar: "البطارية" },
  capacity: { en: "Capacity", ar: "السعة" },
  voltage: { en: "Voltage", ar: "الجهد" },
  finish: { en: "Finish", ar: "التشطيب" },
  grade: { en: "Grade", ar: "الدرجة" },
  size: { en: "Size", ar: "المقاس" },
  composition: { en: "Composition", ar: "التركيب" },
  gsm: { en: "Fabric weight", ar: "وزن القماش" },
  shelf: { en: "Shelf life", ar: "مدة الصلاحية" },
  packaging: { en: "Packaging", ar: "التعبئة" },
  compat: { en: "Compatibility", ar: "التوافق" },
  standard: { en: "Standard", ar: "المعيار" },
  sterile: { en: "Sterility", ar: "التعقيم" },
  colour: { en: "Colours", ar: "الألوان" },
  output: { en: "Output", ar: "الإنتاجية" },
  pressure: { en: "Pressure", ar: "الضغط" },
} satisfies Record<string, L>;

type Spec = [keyof typeof K, string];

const unit = {
  pc: { en: "piece", ar: "قطعة" },
  set: { en: "set", ar: "طقم" },
  m2: { en: "m²", ar: "م²" },
  ton: { en: "ton", ar: "طن" },
  carton: { en: "carton", ar: "كرتونة" },
  box: { en: "box", ar: "علبة" },
  pair: { en: "pair", ar: "زوج" },
  roll: { en: "roll", ar: "لفّة" },
} satisfies Record<string, L>;

/** Unit keys stored on requests (English) */
export const UNIT_KEYS = Object.values(unit).map((u) => u.en);
/** Localised label for a stored (English) unit key; unknown values pass through. */
export function unitLabel(u: string, locale: Locale): string {
  return Object.values(unit).find((x) => x.en === u)?.[locale] ?? u;
}

const pools: Record<CategoryKey, string[]> = {
  electronics: ["1505740420928-5e560c06d30e", "1498049794561-7780e7231661", "1523275335684-37898b6baf30", "1526170375885-4d8ecf77b99f", "1518770660439-4636190af475"],
  machinery: ["1513828583688-c52646db42da", "1537462715879-360eeb61a0ad", "1504917595217-d4dc5ebe6122", "1581091226825-a6a2a5aee158", "1581092160562-40aa08e78837"],
  building: ["1504307651254-35680f356dfd", "1541888946425-d81bb19240f5", "1589939705384-5185137a7f0f", "1600585154340-be6161a56a0c"],
  textiles: ["1558769132-cb1aea458c5e", "1490481651871-ab68de25d43d", "1542291026-7eec264c27ff", "1511556532299-8f662fc26c06"],
  food: ["1542838132-92c53300491e", "1488459716781-31db52582fe9", "1556909114-f6e7ad7d3136", "1602143407151-7111542de6e8"],
  auto: ["1486262715619-67b85e0b08d3", "1487754180451-c456f719a1fc", "1565043666747-69f6646db940"],
  medical: ["1585435557343-3b092031a831", "1576091160550-2173dba999ef", "1559757148-5c350d0d3c56"],
  furniture: ["1555041469-a586c61ea9bc", "1586023492125-27b2c045efd7", "1618220179428-22790b461013", "1600585154340-be6161a56a0c"],
};

const hsBy: Record<CategoryKey, string> = {
  electronics: "8518.30",
  machinery: "8413.70",
  building: "7308.90",
  textiles: "6203.42",
  food: "2106.90",
  auto: "8708.30",
  medical: "3005.90",
  furniture: "9401.61",
};

let n = 0;
function p(
  category: CategoryKey,
  slug: string,
  name: L,
  short: L,
  price: number,
  moq: number,
  u: L,
  leadDays: number,
  origin: OriginKey,
  supplierId: string,
  specs: Spec[],
  certs: string[],
  opts: { featured?: boolean; rating?: number; weightKg?: number; cbm?: number } = {},
): Product {
  n += 1;
  const pool = pools[category];
  const i = n % pool.length;
  return {
    id: `p${n}`,
    slug,
    sku: `QF-${category.slice(0, 3).toUpperCase()}-${String(1000 + n * 7)}`,
    category,
    name,
    short,
    images: [pool[i], pool[(i + 1) % pool.length], pool[(i + 2) % pool.length]],
    price,
    tiers: [
      { min: moq, price },
      { min: moq * 5, price: +(price * 0.92).toFixed(2) },
      { min: moq * 20, price: +(price * 0.85).toFixed(2) },
    ],
    moq,
    unit: u,
    leadDays,
    origin,
    supplierId,
    rating: opts.rating ?? +(4.4 + ((n * 37) % 6) / 10).toFixed(1),
    certs,
    hs: hsBy[category],
    specs: specs.map(([k, v]) => ({ k: K[k], v })),
    featured: opts.featured,
    weightKg: opts.weightKg ?? 1,
    cbmPerUnit: opts.cbm ?? 0.01,
  };
}

export const products: Product[] = [
  // Electronics
  p("electronics", "anc-wireless-headphones", { en: "Active Noise-Cancelling Wireless Headphones", ar: "سماعات لاسلكية بخاصية إلغاء الضوضاء" }, { en: "Over-ear ANC headphones with 40h battery, custom branding available.", ar: "سماعات فوق الأذن بإلغاء نشط للضوضاء وبطارية ٤٠ ساعة، مع إمكانية العلامة الخاصة." }, 18.5, 500, unit.pc, 25, "CN", "s1", [["connectivity", "Bluetooth 5.3, USB-C"], ["battery", "40 h playback, 650 mAh"], ["dims", "190 × 165 × 80 mm"], ["weight", "245 g"], ["warranty", "12 months"]], ["CE", "FCC", "RoHS"], { featured: true, weightKg: 0.45, cbm: 0.004 }),
  p("electronics", "smartwatch-amoled-pro", { en: "AMOLED Smartwatch Pro", ar: "ساعة ذكية برو بشاشة AMOLED" }, { en: "1.43\" AMOLED, GPS, SpO₂ and Arabic interface support.", ar: "شاشة AMOLED مقاس ١٫٤٣ بوصة، GPS وقياس الأكسجين ودعم الواجهة العربية." }, 22.0, 300, unit.pc, 30, "CN", "s1", [["connectivity", "BT 5.2, GPS, NFC"], ["battery", "10 days typical"], ["material", "Aluminium case, silicone strap"], ["standard", "IP68 / 5ATM"], ["warranty", "12 months"]], ["CE", "FCC", "SASO"], { weightKg: 0.12, cbm: 0.001 }),
  p("electronics", "instant-print-camera", { en: "Instant Print Camera", ar: "كاميرا طباعة فورية" }, { en: "Retro instant camera with zinc-free paper and selfie mirror.", ar: "كاميرا فورية بتصميم كلاسيكي وورق طباعة بدون حبر ومرآة سيلفي." }, 31.0, 200, unit.pc, 35, "JP", "s7", [["power", "Rechargeable Li-ion"], ["dims", "121 × 96 × 64 mm"], ["weight", "380 g"], ["colour", "White, Black, Sage"], ["warranty", "12 months"]], ["CE", "FCC"], { weightKg: 0.6, cbm: 0.003 }),
  p("electronics", "gan-charger-65w", { en: "65W GaN Fast Charger, 3-Port", ar: "شاحن سريع GaN بقدرة ٦٥ واط، ٣ منافذ" }, { en: "Compact GaN charger with PD 3.0 and interchangeable plugs.", ar: "شاحن GaN مدمج يدعم PD 3.0 مع مقابس قابلة للتبديل." }, 7.9, 1000, unit.pc, 20, "CN", "s1", [["power", "65 W max (USB-C PD 3.0)"], ["voltage", "100–240 V AC"], ["dims", "52 × 52 × 30 mm"], ["standard", "UK / EU / US plugs"], ["warranty", "18 months"]], ["CE", "SASO", "RoHS"], { weightKg: 0.15, cbm: 0.0005 }),
  p("electronics", "industrial-pcb-assembly", { en: "Custom PCB Assembly (PCBA)", ar: "تجميع لوحات إلكترونية مخصصة" }, { en: "Turnkey PCBA from Gerber files, SMT and through-hole, AOI tested.", ar: "تجميع متكامل للوحات من ملفات Gerber، تقنيات SMT والتثقيب، مع فحص بصري آلي." }, 4.2, 1000, unit.pc, 18, "CN", "s2", [["material", "FR-4, 1.6 mm, ENIG"], ["dims", "Up to 500 × 400 mm"], ["standard", "IPC-A-610 Class 2"], ["output", "AOI + X-ray inspected"], ["warranty", "Functional test report"]], ["ISO 9001", "UL"], { weightKg: 0.05, cbm: 0.0002 }),
  p("electronics", "smart-home-hub", { en: "Matter Smart Home Hub", ar: "وحدة تحكم منزل ذكي Matter" }, { en: "Zigbee, Thread and Wi-Fi hub with Matter certification.", ar: "وحدة تحكم تدعم Zigbee و Thread و Wi-Fi ومعتمدة Matter." }, 16.4, 500, unit.pc, 28, "KR", "s9", [["connectivity", "Wi-Fi 6, Zigbee 3.0, Thread"], ["power", "5 V / 2 A USB-C"], ["dims", "98 × 98 × 28 mm"], ["standard", "Matter 1.3"], ["warranty", "24 months"]], ["CE", "FCC", "Matter"], { weightKg: 0.25, cbm: 0.002 }),
  // Machinery
  p("machinery", "centrifugal-pump-stainless", { en: "Stainless Centrifugal Pump 7.5kW", ar: "مضخة طرد مركزي ستانلس ٧٫٥ كيلوواط" }, { en: "Multistage SS316 pump for water treatment and process lines.", ar: "مضخة متعددة المراحل من ستانلس 316 لمعالجة المياه وخطوط الإنتاج." }, 1450, 2, unit.set, 30, "IT", "s5", [["power", "7.5 kW, IE3 motor"], ["output", "45 m³/h"], ["pressure", "Max 16 bar"], ["material", "AISI 316"], ["warranty", "24 months"]], ["CE", "ISO 9906"], { featured: true, weightKg: 140, cbm: 0.45 }),
  p("machinery", "cnc-fiber-laser-3kw", { en: "CNC Fibre Laser Cutter 3kW", ar: "آلة قص ليزر فايبر CNC بقدرة ٣ كيلوواط" }, { en: "3015 bed fibre laser with exchange table and auto-focus head.", ar: "قاطعة ليزر فايبر بسرير 3015 مع طاولة تبديل ورأس تركيز آلي." }, 28500, 1, unit.set, 45, "CN", "s3", [["power", "3 kW Raycus source"], ["dims", "Working area 3000 × 1500 mm"], ["output", "Up to 120 m/min"], ["voltage", "380 V / 3-phase"], ["warranty", "36 months on source"]], ["CE", "FDA"], { weightKg: 4500, cbm: 28 }),
  p("machinery", "screw-air-compressor-37kw", { en: "Rotary Screw Air Compressor 37kW", ar: "ضاغط هواء لولبي ٣٧ كيلوواط" }, { en: "Variable-speed compressor with integrated dryer and tank.", ar: "ضاغط بسرعة متغيرة مع مجفف وخزان مدمجين." }, 8900, 1, unit.set, 35, "DE", "s4", [["power", "37 kW VSD"], ["output", "6.2 m³/min"], ["pressure", "8–13 bar"], ["standard", "ISO 8573-1 Class 4"], ["warranty", "24 months"]], ["CE", "TÜV"], { weightKg: 980, cbm: 2.4 }),
  p("machinery", "filling-capping-line", { en: "Automatic Bottle Filling & Capping Line", ar: "خط تعبئة وإغلاق عبوات آلي" }, { en: "Monoblock line for water and juice, 2,000 bottles per hour.", ar: "خط متكامل للمياه والعصائر بطاقة ٢٠٠٠ عبوة في الساعة." }, 24000, 1, unit.set, 50, "CN", "s3", [["output", "2,000 BPH (500 ml)"], ["material", "SUS304 contact parts"], ["power", "6.5 kW"], ["standard", "GMP design"], ["warranty", "12 months + remote support"]], ["CE", "ISO 9001"], { weightKg: 2200, cbm: 14 }),
  p("machinery", "industrial-sewing-machine", { en: "Direct-Drive Industrial Sewing Machine", ar: "ماكينة خياطة صناعية بمحرك مباشر" }, { en: "Computerised lockstitch with auto trimmer, ideal for garment lines.", ar: "ماكينة خياطة محوسبة بقص آلي للخيط، مثالية لخطوط الملابس." }, 385, 10, unit.set, 21, "CN", "s3", [["power", "550 W servo"], ["output", "5,000 SPM"], ["voltage", "220 V"], ["dims", "Table 1200 × 600 mm"], ["warranty", "12 months"]], ["CE"], { weightKg: 75, cbm: 0.6 }),
  // Building
  p("building", "structural-steel-beams", { en: "Structural Steel H-Beams S355", ar: "عوارض حديد إنشائي H درجة S355" }, { en: "Hot-rolled H-beams, mill certificates EN 10204 3.1 included.", ar: "عوارض مدرفلة على الساخن مع شهادات مصنع EN 10204 3.1." }, 720, 25, unit.ton, 30, "TR", "s6", [["grade", "S355JR / ASTM A572"], ["size", "HEA 100 – HEB 600"], ["standard", "EN 10025-2"], ["finish", "Black / shot-blasted"], ["packaging", "Bundled, 12 m lengths"]], ["CE", "ISO 9001"], { featured: true, weightKg: 1000, cbm: 0.13 }),
  p("building", "porcelain-tiles-120x60", { en: "Large-Format Porcelain Tiles 120×60", ar: "بلاط بورسلان كبير ١٢٠×٦٠" }, { en: "Rectified marble-look porcelain, matt and polished finishes.", ar: "بورسلان بمظهر رخامي، حواف مستقيمة، تشطيب مطفي ولامع." }, 11.8, 500, unit.m2, 25, "IT", "s5", [["dims", "1200 × 600 × 9 mm"], ["finish", "Matt / Polished"], ["standard", "ISO 13006 BIa"], ["grade", "R10 slip rating"], ["packaging", "1.44 m² per carton"]], ["CE", "LEED"], { weightKg: 21, cbm: 0.012 }),
  p("building", "aluminium-composite-panels", { en: "Fire-Rated Aluminium Composite Panels", ar: "ألواح ألمنيوم مركّبة مقاومة للحريق" }, { en: "A2 mineral-core ACP for façades, 4mm, PVDF coated.", ar: "ألواح ألمنيوم بنواة معدنية A2 للواجهات، ٤ مم، طلاء PVDF." }, 14.5, 800, unit.m2, 28, "CN", "s2", [["material", "0.5 mm Al skins, A2 core"], ["dims", "1220 × 2440 × 4 mm"], ["finish", "PVDF, 20+ colours"], ["standard", "EN 13501-1 A2-s1,d0"], ["warranty", "15 years coating"]], ["CE", "Civil Defense"], { weightKg: 7.5, cbm: 0.012 }),
  p("building", "sanitary-ware-set", { en: "Wall-Hung Sanitary Ware Set", ar: "طقم أدوات صحية معلّق" }, { en: "Rimless WC, basin and concealed cistern for hospitality projects.", ar: "مرحاض بدون حافة ومغسلة وخزان مخفي لمشاريع الضيافة." }, 165, 50, unit.set, 30, "TR", "s6", [["material", "Vitreous china, soft-close seat"], ["dims", "WC 530 × 360 mm"], ["standard", "EN 997 / EN 14055"], ["finish", "Gloss white, matt black"], ["warranty", "10 years ceramic"]], ["CE", "SASO"], { weightKg: 38, cbm: 0.18 }),
  p("building", "rebar-b500b", { en: "Deformed Steel Rebar B500B", ar: "حديد تسليح مضلّع B500B" }, { en: "Rebar 8–32mm with full traceability and third-party testing.", ar: "حديد تسليح من ٨ إلى ٣٢ مم مع تتبع كامل واختبارات طرف ثالث." }, 585, 50, unit.ton, 20, "TR", "s6", [["grade", "B500B / ASTM A615 Gr.60"], ["size", "Ø8 – Ø32 mm"], ["standard", "BS 4449"], ["packaging", "12 m bundles, 2 t"], ["finish", "Mill finish"]], ["CE", "SASO"], { weightKg: 1000, cbm: 0.13 }),
  // Textiles
  p("textiles", "cotton-twill-workwear", { en: "Cotton Twill Workwear Uniform", ar: "زيّ عمل من قطن تويل" }, { en: "Durable two-piece workwear, custom embroidery and colours.", ar: "زيّ عمل متين من قطعتين مع تطريز وألوان حسب الطلب." }, 9.6, 300, unit.set, 30, "IN", "s8", [["composition", "65% polyester / 35% cotton"], ["gsm", "240 gsm twill"], ["size", "XS – 4XL"], ["colour", "Navy, grey, khaki, custom"], ["packaging", "Individually poly-bagged"]], ["OEKO-TEX", "ISO 9001"], { featured: true, weightKg: 0.8, cbm: 0.004 }),
  p("textiles", "premium-thobe-fabric", { en: "Premium Thobe Fabric, Japanese Weave", ar: "قماش ثياب فاخر، نسيج ياباني" }, { en: "Fine high-twist polyester-viscose with soft drape and sheen.", ar: "قماش بوليستر وفسكوز عالي الفتل بانسدال ناعم ولمعة راقية." }, 3.4, 1000, unit.roll, 25, "JP", "s7", [["composition", "70% PE / 30% viscose"], ["gsm", "135 gsm"], ["size", "Width 150 cm"], ["colour", "White, ivory, 40+ shades"], ["packaging", "50 m rolls"]], ["OEKO-TEX"], { weightKg: 0.2, cbm: 0.001 }),
  p("textiles", "performance-running-shoe", { en: "Performance Running Shoe (OEM)", ar: "حذاء جري عالي الأداء (تصنيع خاص)" }, { en: "Engineered knit upper and EVA foam midsole, private label ready.", ar: "جزء علوي محاك هندسيًا ونعل أوسط من EVA، جاهز للعلامة الخاصة." }, 14.2, 600, unit.pair, 40, "VN", "s10", [["material", "Knit upper, EVA midsole, rubber outsole"], ["size", "EU 36 – 46"], ["weight", "260 g (EU 42)"], ["colour", "Custom Pantone"], ["packaging", "Branded box"]], ["REACH", "BSCI"], { weightKg: 0.9, cbm: 0.008 }),
  p("textiles", "hotel-linen-set", { en: "Hotel Bed Linen Set, 300TC Sateen", ar: "طقم مفارش فندقية، ساتان ٣٠٠ خيط" }, { en: "Percale & sateen hotel linen in king, queen and twin sizes.", ar: "مفارش فندقية بيركال وساتان بمقاسات كينغ وكوين وتوين." }, 21.0, 200, unit.set, 28, "IN", "s8", [["composition", "100% long-staple cotton"], ["gsm", "300 thread count"], ["size", "Twin / Queen / King"], ["finish", "Sateen weave, 1 cm stripe"], ["packaging", "Set of 4 pieces"]], ["OEKO-TEX", "GOTS"], { weightKg: 2.2, cbm: 0.008 }),
  p("textiles", "abaya-crepe-fabric", { en: "Nida Crepe Abaya Fabric", ar: "قماش عبايات كريب ندى" }, { en: "Matte, wrinkle-resistant crepe in deep black — the Gulf favourite.", ar: "كريب مطفي مقاوم للتجعد بلون أسود عميق — الخيار المفضل في الخليج." }, 2.9, 1500, unit.roll, 22, "KR", "s9", [["composition", "100% polyester"], ["gsm", "160 gsm"], ["size", "Width 150 cm"], ["colour", "Jet black, navy, mocha"], ["packaging", "100 m rolls"]], ["OEKO-TEX"], { weightKg: 0.18, cbm: 0.001 }),
  // Food
  p("food", "premium-dried-figs-apricots", { en: "Premium Dried Figs & Apricots", ar: "تين ومشمش مجفف فاخر" }, { en: "Sun-dried Aegean figs and Malatya apricots, gift-boxed or bulk.", ar: "تين إيجه ومشمش ملاطية مجففان بالشمس، في علب هدايا أو بالجملة." }, 6.8, 500, unit.carton, 14, "TR", "s6", [["grade", "Jumbo / Protoben No.1"], ["shelf", "12 months"], ["packaging", "5 kg cartons, 1 kg gift box"], ["standard", "HACCP, Halal"], ["weight", "5 kg net"]], ["Halal", "HACCP"], { weightKg: 5.5, cbm: 0.012 }),
  p("food", "basmati-rice-1121", { en: "1121 Extra-Long Basmati Rice", ar: "أرز بسمتي ١١٢١ طويل جدًا" }, { en: "Aged sella basmati, sortex-cleaned, private label available.", ar: "بسمتي سيلا معتّق ومنظّف آليًا، مع إمكانية العلامة الخاصة." }, 1.15, 10000, unit.pc, 21, "IN", "s8", [["grade", "8.35 mm avg. length"], ["shelf", "24 months"], ["packaging", "5 / 10 / 40 kg bags"], ["standard", "SFDA, Halal"], ["composition", "Moisture ≤ 12.5%"]], ["Halal", "ISO 22000"], { weightKg: 1.02, cbm: 0.0013 }),
  p("food", "arabica-coffee-beans", { en: "Specialty Arabica Coffee Beans", ar: "حبوب قهوة أرابيكا مختصة" }, { en: "Single-origin green and roasted beans, SCA 84+.", ar: "حبوب أحادية المنشأ خضراء ومحمصة، تقييم SCA 84+." }, 7.4, 600, unit.pc, 18, "VN", "s10", [["grade", "Screen 16+, SCA 84"], ["shelf", "12 months (green)"], ["packaging", "1 kg valve bags / 60 kg jute"], ["standard", "Rainforest Alliance"], ["weight", "1 kg"]], ["Halal", "Organic"], { weightKg: 1.05, cbm: 0.002 }),
  p("food", "stainless-water-bottle", { en: "Insulated Stainless Water Bottle", ar: "زجاجة ماء ستانلس معزولة" }, { en: "Double-wall vacuum bottle, 24h cold, custom logo printing.", ar: "زجاجة مزدوجة الجدار بعزل فراغي، تبرد ٢٤ ساعة، مع طباعة الشعار." }, 3.6, 1000, unit.pc, 25, "CN", "s2", [["material", "18/8 stainless steel"], ["capacity", "500 / 750 ml"], ["finish", "Powder coat, 12 colours"], ["standard", "BPA-free, LFGB"], ["packaging", "Gift box"]], ["LFGB", "FDA"], { weightKg: 0.42, cbm: 0.002 }),
  p("food", "extra-virgin-olive-oil", { en: "Extra Virgin Olive Oil, Cold-Pressed", ar: "زيت زيتون بكر ممتاز معصور على البارد" }, { en: "Early-harvest Ayvalık EVOO, acidity under 0.3%.", ar: "زيت زيتون بكر من حصاد مبكر في أيفالك، حموضة أقل من ٠٫٣٪." }, 8.9, 600, unit.pc, 15, "TR", "s6", [["grade", "Acidity ≤ 0.3%"], ["capacity", "500 ml / 1 L / 5 L"], ["shelf", "18 months"], ["packaging", "Dark glass / tin"], ["standard", "IOC compliant"]], ["Halal", "ISO 22000"], { weightKg: 1.3, cbm: 0.002 }),
  // Auto
  p("auto", "ceramic-brake-pads", { en: "Ceramic Brake Pad Sets", ar: "أطقم فحمات فرامل سيراميك" }, { en: "Low-dust ceramic pads for Toyota, Hyundai, Nissan and more.", ar: "فحمات سيراميك قليلة الغبار لتويوتا وهيونداي ونيسان وغيرها." }, 6.2, 500, unit.set, 25, "CN", "s3", [["compat", "2,000+ OE references"], ["material", "Ceramic, copper-free"], ["standard", "ECE R90"], ["packaging", "Branded box, 4 pcs"], ["warranty", "40,000 km"]], ["ECE R90", "IATF 16949"], { featured: true, weightKg: 1.8, cbm: 0.003 }),
  p("auto", "led-headlight-kit", { en: "LED Headlight Conversion Kit", ar: "طقم تحويل مصابيح أمامية LED" }, { en: "Plug-and-play LED bulbs, 6500K, CANbus compatible.", ar: "لمبات LED جاهزة للتركيب، ٦٥٠٠ كلفن، متوافقة مع CANbus." }, 9.8, 300, unit.pair, 20, "CN", "s3", [["power", "2 × 35 W"], ["output", "12,000 lm per pair"], ["voltage", "9–32 V DC"], ["standard", "IP68"], ["warranty", "24 months"]], ["CE", "E-mark"], { weightKg: 0.6, cbm: 0.002 }),
  p("auto", "synthetic-engine-oil", { en: "Fully Synthetic Engine Oil 5W-30", ar: "زيت محرك صناعي بالكامل 5W-30" }, { en: "API SP / ILSAC GF-6A, formulated for high ambient temperatures.", ar: "API SP / ILSAC GF-6A، مصمم لدرجات الحرارة المرتفعة." }, 4.1, 2000, unit.pc, 18, "DE", "s4", [["grade", "SAE 5W-30"], ["standard", "API SP, ACEA C3"], ["capacity", "1 L / 4 L / 208 L"], ["packaging", "HDPE bottles"], ["shelf", "60 months"]], ["API", "SASO"], { weightKg: 4.2, cbm: 0.006 }),
  p("auto", "all-terrain-tyres", { en: "All-Terrain SUV Tyres", ar: "إطارات SUV لجميع التضاريس" }, { en: "Heat-resistant compound for desert and highway driving.", ar: "مركّب مقاوم للحرارة للقيادة في الصحراء والطرق السريعة." }, 62, 100, unit.pc, 30, "KR", "s9", [["size", "15\" – 20\""], ["standard", "GSO / ECE R30"], ["grade", "Load index 112–121"], ["material", "Silica compound"], ["warranty", "5 years"]], ["SASO", "DOT"], { weightKg: 14, cbm: 0.12 }),
  // Medical
  p("medical", "nitrile-gloves", { en: "Nitrile Examination Gloves", ar: "قفازات فحص نيتريل" }, { en: "Powder-free, 3.5 mil, EN 455 and ASTM D6319 certified.", ar: "خالية من البودرة، ٣٫٥ مل، معتمدة EN 455 و ASTM D6319." }, 0.028, 100000, unit.pc, 14, "MY", "s11", [["material", "Nitrile, powder-free"], ["size", "XS – XL"], ["standard", "EN 455, ASTM D6319"], ["packaging", "100 per box, 10 boxes per carton"], ["sterile", "Non-sterile"]], ["CE", "FDA 510(k)", "SFDA"], { featured: true, weightKg: 0.004, cbm: 0.00001 }),
  p("medical", "patient-monitor-12", { en: "12\" Multi-Parameter Patient Monitor", ar: "جهاز مراقبة المريض متعدد الوظائف ١٢ بوصة" }, { en: "ECG, SpO₂, NIBP, temperature and respiration with central station link.", ar: "تخطيط قلب، أكسجين، ضغط، حرارة وتنفس مع ربط بالمحطة المركزية." }, 690, 5, unit.set, 30, "CN", "s12", [["dims", "12.1\" touch display"], ["battery", "4 h backup"], ["connectivity", "HL7, Wi-Fi, LAN"], ["standard", "IEC 60601-1"], ["warranty", "24 months"]], ["CE", "ISO 13485", "SFDA"], { weightKg: 6, cbm: 0.05 }),
  p("medical", "surgical-masks-3ply", { en: "3-Ply Surgical Face Masks Type IIR", ar: "كمامات جراحية ٣ طبقات نوع IIR" }, { en: "BFE ≥ 98%, fluid-resistant, individually or box packed.", ar: "كفاءة ترشيح ≥ ٩٨٪، مقاومة للسوائل، معبأة فرديًا أو في علب." }, 0.035, 100000, unit.pc, 10, "CN", "s12", [["standard", "EN 14683 Type IIR"], ["material", "SMS non-woven"], ["sterile", "Non-sterile"], ["packaging", "50 per box"], ["shelf", "36 months"]], ["CE", "SFDA"], { weightKg: 0.003, cbm: 0.00001 }),
  p("medical", "anatomy-models", { en: "Anatomical Teaching Models", ar: "مجسمات تشريحية تعليمية" }, { en: "Life-size brain, heart and skeleton models for medical schools.", ar: "مجسمات بالحجم الطبيعي للدماغ والقلب والهيكل العظمي لكليات الطب." }, 48, 20, unit.pc, 25, "DE", "s4", [["material", "Non-toxic PVC"], ["size", "1:1 life size"], ["packaging", "Protective case"], ["standard", "EN 71"], ["warranty", "36 months"]], ["CE", "ISO 9001"], { weightKg: 2.5, cbm: 0.03 }),
  // Furniture
  p("furniture", "velvet-sofa-3-seater", { en: "Velvet 3-Seater Sofa, Hospitality Grade", ar: "كنبة مخمل ٣ مقاعد، فئة الضيافة" }, { en: "Kiln-dried hardwood frame, high-resilience foam, FR fabric.", ar: "هيكل خشب صلب مجفف، إسفنج عالي المرونة، قماش مقاوم للحريق." }, 385, 10, unit.pc, 40, "CN", "s13", [["material", "Solid wood frame, HR foam"], ["dims", "2200 × 900 × 820 mm"], ["finish", "Performance velvet, 30 colours"], ["standard", "BS 5852 Crib 5"], ["warranty", "5 years frame"]], ["BS 5852", "FSC"], { featured: true, weightKg: 68, cbm: 1.8 }),
  p("furniture", "lounge-armchair", { en: "Mid-Century Lounge Armchair", ar: "كرسي استرخاء بتصميم منتصف القرن" }, { en: "Ash wood legs with bouclé or leather upholstery.", ar: "أرجل من خشب الدردار مع تنجيد بوكليه أو جلد." }, 142, 20, unit.pc, 35, "VN", "s10", [["material", "Ash wood, steel frame"], ["dims", "780 × 820 × 760 mm"], ["finish", "Bouclé / full-grain leather"], ["standard", "EN 16139"], ["warranty", "3 years"]], ["FSC", "BIFMA"], { weightKg: 18, cbm: 0.6 }),
  p("furniture", "executive-office-desk", { en: "Executive Office Desk Suite", ar: "طقم مكتب تنفيذي" }, { en: "Walnut veneer desk with credenza and cable management.", ar: "مكتب بقشرة الجوز مع خزانة جانبية وإدارة للكابلات." }, 640, 5, unit.set, 45, "IT", "s5", [["material", "Walnut veneer, E1 MDF"], ["dims", "2000 × 900 × 750 mm"], ["finish", "Matt lacquer"], ["standard", "EN 527"], ["warranty", "5 years"]], ["FSC", "E1"], { weightKg: 120, cbm: 1.4 }),
  p("furniture", "hotel-casegoods-package", { en: "Hotel Room Casegoods Package", ar: "حزمة أثاث غرف فندقية" }, { en: "Headboard, nightstands, wardrobe and desk — built to your design.", ar: "لوح سرير وطاولات جانبية وخزانة ومكتب — حسب تصميمك." }, 2150, 20, unit.set, 60, "TR", "s6", [["material", "HPL / veneer, E1 board"], ["dims", "Custom per drawing"], ["finish", "Brand-approved samples"], ["standard", "Fire-rated options"], ["warranty", "5 years"]], ["FSC", "ISO 9001"], { weightKg: 380, cbm: 4.5 }),
  p("furniture", "outdoor-teak-set", { en: "Outdoor Teak Dining Set", ar: "طقم طعام خارجي من خشب الساج" }, { en: "Grade-A teak with marine-grade hardware for resorts and villas.", ar: "ساج درجة أولى مع تجهيزات بحرية للمنتجعات والفلل." }, 1180, 4, unit.set, 50, "MY", "s11", [["material", "Grade-A teak, SS316 hardware"], ["dims", "Table 2400 × 1000 mm + 8 chairs"], ["finish", "Natural oil"], ["standard", "SVLK legal timber"], ["warranty", "3 years"]], ["FSC", "SVLK"], { weightKg: 160, cbm: 2.2 }),
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);

export const suppliers: Supplier[] = [
  { id: "s1", name: "Shenzhen Brightwave Electronics", city: { en: "Shenzhen", ar: "شنتشن" }, country: "CN", rating: 4.8, since: 2014, categories: ["electronics"], verified: true, contact: "Kevin Liu", onTime: 97 },
  { id: "s2", name: "Ningbo Everest Manufacturing", city: { en: "Ningbo", ar: "نينغبو" }, country: "CN", rating: 4.6, since: 2016, categories: ["electronics", "building", "food"], verified: true, contact: "Amy Zhang", onTime: 94 },
  { id: "s3", name: "Foshan Grandline Industrial", city: { en: "Foshan", ar: "فوشان" }, country: "CN", rating: 4.7, since: 2013, categories: ["machinery", "auto"], verified: true, contact: "David Chen", onTime: 95 },
  { id: "s4", name: "Rheinwerk Industrietechnik GmbH", city: { en: "Stuttgart", ar: "شتوتغارت" }, country: "DE", rating: 4.9, since: 2018, categories: ["machinery", "auto", "medical"], verified: true, contact: "Jonas Becker", onTime: 99 },
  { id: "s5", name: "Officine Lombarde S.p.A.", city: { en: "Milan", ar: "ميلانو" }, country: "IT", rating: 4.8, since: 2019, categories: ["machinery", "building", "furniture"], verified: true, contact: "Giulia Ferri", onTime: 96 },
  { id: "s6", name: "Anatolia Yapı & Gıda A.Ş.", city: { en: "Istanbul", ar: "إسطنبول" }, country: "TR", rating: 4.7, since: 2017, categories: ["building", "food", "furniture"], verified: true, contact: "Emre Yılmaz", onTime: 95 },
  { id: "s7", name: "Kansai Precision Works", city: { en: "Osaka", ar: "أوساكا" }, country: "JP", rating: 4.9, since: 2020, categories: ["electronics", "textiles"], verified: true, contact: "Haruto Sato", onTime: 99 },
  { id: "s8", name: "Coromandel Textiles Pvt. Ltd.", city: { en: "Tiruppur", ar: "تيروبور" }, country: "IN", rating: 4.5, since: 2015, categories: ["textiles", "food"], verified: true, contact: "Priya Raman", onTime: 92 },
  { id: "s9", name: "Hanbit Global Co.", city: { en: "Busan", ar: "بوسان" }, country: "KR", rating: 4.7, since: 2019, categories: ["electronics", "textiles", "auto"], verified: true, contact: "Min-jun Park", onTime: 96 },
  { id: "s10", name: "Saigon Craft & Footwear JSC", city: { en: "Ho Chi Minh City", ar: "هو تشي منه" }, country: "VN", rating: 4.6, since: 2018, categories: ["textiles", "food", "furniture"], verified: true, contact: "Linh Nguyen", onTime: 93 },
  { id: "s11", name: "Klang Valley Industries Sdn Bhd", city: { en: "Shah Alam", ar: "شاه علم" }, country: "MY", rating: 4.6, since: 2017, categories: ["medical", "furniture"], verified: true, contact: "Aisyah Rahman", onTime: 94 },
  { id: "s12", name: "Mindray-Line Medical Devices", city: { en: "Shenzhen", ar: "شنتشن" }, country: "CN", rating: 4.8, since: 2016, categories: ["medical"], verified: true, contact: "Wei Huang", onTime: 97 },
  { id: "s13", name: "Dongguan Hospitality Furniture", city: { en: "Dongguan", ar: "دونغقوان" }, country: "CN", rating: 4.5, since: 2015, categories: ["furniture"], verified: false, contact: "Jason Wu", onTime: 90 },
];
export const supplierMap = Object.fromEntries(suppliers.map((s) => [s.id, s]));
