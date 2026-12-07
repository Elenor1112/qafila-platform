import type { Category, CategoryKey, DestKey, Mode, OriginKey } from "@/lib/types";
import type { L } from "@/i18n/config";

export const img = (id: string, w = 1200, q = 75) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const IMAGES = {
  portAerial: "1494412574643-ff11b0a5c1c3",
  ship: "1578575437130-527eed3abbec",
  portGrid: "1494412651409-8963ce7935a7",
  dubai: "1512453979798-5ea266f8880c",
  warehouse: "1553413077-190dd305871c",
  warehouseYellow: "1586528116311-ad8dd3c8310d",
  truck: "1601584115197-04ecc0da31d7",
  truckRoad: "1519003722824-194d4455a60c",
  plane: "1436491865332-7a61a109cc05",
  jet: "1474302770737-173ee21bab63",
  handshake: "1521791136064-7986c2920216",
  meeting: "1517048676732-d65bc937f952",
  towers: "1486406146926-c627a92ad1ab",
  parcels: "1580674285054-bed31e145f59",
  forklift: "1616401784845-180882ba9ba8",
  engineer: "1581091226825-a6a2a5aee158",
  pipes: "1513828583688-c52646db42da",
  parcelHand: "1566576721346-d4a3b4eaeb55",
  office: "1497366216548-37526070297c",
  docs: "1454165804606-c3d57bc86b40",
  shopping: "1607082348824-0a96f2a4b9da",
  boxes: "1595246140625-573b715d11dc",
  payment: "1620714223084-8fcacc6dfd8d",
  workshop: "1606857521015-7f9fcf423740",
};

export const categories: Category[] = [
  { key: "electronics", name: { en: "Electronics & Tech", ar: "الإلكترونيات والتقنية" }, desc: { en: "Consumer electronics, components, audio and smart devices.", ar: "إلكترونيات استهلاكية ومكوّنات وصوتيات وأجهزة ذكية." }, image: "1518770660439-4636190af475", duty: 0.05, hs: "85" },
  { key: "machinery", name: { en: "Industrial Machinery", ar: "المعدات الصناعية" }, desc: { en: "Production lines, pumps, compressors and tooling.", ar: "خطوط إنتاج ومضخات وضواغط وأدوات." }, image: "1513828583688-c52646db42da", duty: 0.05, hs: "84" },
  { key: "building", name: { en: "Building Materials", ar: "مواد البناء" }, desc: { en: "Steel, cladding, sanitary ware, tiles and fit-out.", ar: "حديد وواجهات وأدوات صحية وبلاط وتشطيبات." }, image: "1504307651254-35680f356dfd", duty: 0.05, hs: "72" },
  { key: "textiles", name: { en: "Textiles & Apparel", ar: "المنسوجات والملابس" }, desc: { en: "Fabrics, uniforms, footwear and private-label fashion.", ar: "أقمشة وأزياء موحّدة وأحذية وأزياء بعلامة خاصة." }, image: "1558769132-cb1aea458c5e", duty: 0.12, hs: "62" },
  { key: "food", name: { en: "Food & FMCG", ar: "الأغذية والسلع الاستهلاكية" }, desc: { en: "Packaged foods, ingredients, beverages and household goods.", ar: "أغذية معبأة ومكوّنات ومشروبات ومستلزمات منزلية." }, image: "1542838132-92c53300491e", duty: 0, hs: "21" },
  { key: "auto", name: { en: "Auto Parts", ar: "قطع غيار السيارات" }, desc: { en: "OEM and aftermarket parts, tyres, lubricants and tools.", ar: "قطع أصلية وبديلة وإطارات وزيوت وأدوات." }, image: "1486262715619-67b85e0b08d3", duty: 0.05, hs: "87" },
  { key: "medical", name: { en: "Medical Supplies", ar: "المستلزمات الطبية" }, desc: { en: "Consumables, diagnostics and clinic equipment.", ar: "مستهلكات وأجهزة تشخيص وتجهيزات عيادات." }, image: "1585435557343-3b092031a831", duty: 0, hs: "90" },
  { key: "furniture", name: { en: "Furniture & Interiors", ar: "الأثاث والتصميم الداخلي" }, desc: { en: "Hospitality, office and residential furniture and décor.", ar: "أثاث فندقي ومكتبي وسكني وديكور." }, image: "1555041469-a586c61ea9bc", duty: 0.15, hs: "94" },
];

export const categoryMap = Object.fromEntries(categories.map((c) => [c.key, c])) as Record<CategoryKey, Category>;

export type Origin = {
  key: OriginKey;
  name: L;
  port: L;
  coords: [number, number];
  sea: number; // USD per W/M (CBM)
  air: number; // USD per chargeable kg
  land?: number; // USD per kg
  transit: Record<Mode, [number, number] | null>;
};

export const origins: Origin[] = [
  { key: "CN", name: { en: "China", ar: "الصين" }, port: { en: "Shenzhen", ar: "شنتشن" }, coords: [22.54, 114.06], sea: 85, air: 4.2, transit: { sea: [24, 30], air: [3, 5], express: [3, 5], land: null } },
  { key: "TR", name: { en: "Türkiye", ar: "تركيا" }, port: { en: "Istanbul", ar: "إسطنبول" }, coords: [41.01, 28.98], sea: 110, air: 3.2, land: 0.48, transit: { sea: [12, 16], air: [2, 4], express: [2, 4], land: [7, 10] } },
  { key: "DE", name: { en: "Germany", ar: "ألمانيا" }, port: { en: "Hamburg", ar: "هامبورغ" }, coords: [53.55, 9.99], sea: 140, air: 4.8, transit: { sea: [20, 26], air: [3, 5], express: [3, 5], land: null } },
  { key: "IT", name: { en: "Italy", ar: "إيطاليا" }, port: { en: "Genoa", ar: "جنوة" }, coords: [44.41, 8.93], sea: 135, air: 4.6, transit: { sea: [14, 20], air: [3, 5], express: [3, 5], land: null } },
  { key: "IN", name: { en: "India", ar: "الهند" }, port: { en: "Mumbai", ar: "مومباي" }, coords: [18.95, 72.84], sea: 70, air: 3.4, transit: { sea: [8, 12], air: [2, 4], express: [2, 4], land: null } },
  { key: "VN", name: { en: "Vietnam", ar: "فيتنام" }, port: { en: "Ho Chi Minh City", ar: "هو تشي منه" }, coords: [10.82, 106.63], sea: 95, air: 4.6, transit: { sea: [20, 26], air: [3, 5], express: [3, 6], land: null } },
  { key: "JP", name: { en: "Japan", ar: "اليابان" }, port: { en: "Yokohama", ar: "يوكوهاما" }, coords: [35.44, 139.64], sea: 120, air: 5.4, transit: { sea: [26, 32], air: [3, 5], express: [3, 5], land: null } },
  { key: "US", name: { en: "United States", ar: "الولايات المتحدة" }, port: { en: "New York", ar: "نيويورك" }, coords: [40.71, -74.0], sea: 165, air: 6.2, transit: { sea: [28, 36], air: [4, 6], express: [3, 6], land: null } },
  { key: "KR", name: { en: "South Korea", ar: "كوريا الجنوبية" }, port: { en: "Busan", ar: "بوسان" }, coords: [35.1, 129.04], sea: 110, air: 5.0, transit: { sea: [24, 30], air: [3, 5], express: [3, 5], land: null } },
  { key: "MY", name: { en: "Malaysia", ar: "ماليزيا" }, port: { en: "Port Klang", ar: "بورت كلانغ" }, coords: [3.0, 101.39], sea: 90, air: 4.4, transit: { sea: [16, 22], air: [3, 5], express: [3, 5], land: null } },
];
export const originMap = Object.fromEntries(origins.map((o) => [o.key, o])) as Record<OriginKey, Origin>;

export type Destination = { key: DestKey; name: L; port: L; coords: [number, number]; vat: number; factor: number };
export const destinations: Destination[] = [
  { key: "SA", name: { en: "Saudi Arabia", ar: "السعودية" }, port: { en: "Jeddah", ar: "جدة" }, coords: [21.48, 39.18], vat: 0.15, factor: 1 },
  { key: "AE", name: { en: "United Arab Emirates", ar: "الإمارات" }, port: { en: "Jebel Ali", ar: "جبل علي" }, coords: [25.01, 55.06], vat: 0.05, factor: 0.92 },
  { key: "KW", name: { en: "Kuwait", ar: "الكويت" }, port: { en: "Shuwaikh", ar: "الشويخ" }, coords: [29.35, 47.93], vat: 0, factor: 1.05 },
  { key: "QA", name: { en: "Qatar", ar: "قطر" }, port: { en: "Hamad Port", ar: "ميناء حمد" }, coords: [25.01, 51.6], vat: 0, factor: 1.04 },
  { key: "BH", name: { en: "Bahrain", ar: "البحرين" }, port: { en: "Khalifa Bin Salman", ar: "ميناء خليفة بن سلمان" }, coords: [26.16, 50.66], vat: 0.1, factor: 1.03 },
  { key: "OM", name: { en: "Oman", ar: "عُمان" }, port: { en: "Sohar", ar: "صحار" }, coords: [24.5, 56.62], vat: 0.05, factor: 1 },
  { key: "EG", name: { en: "Egypt", ar: "مصر" }, port: { en: "Port Said", ar: "بورسعيد" }, coords: [31.26, 32.3], vat: 0.14, factor: 0.95 },
  { key: "JO", name: { en: "Jordan", ar: "الأردن" }, port: { en: "Aqaba", ar: "العقبة" }, coords: [29.53, 35.0], vat: 0.16, factor: 1.02 },
];
export const destMap = Object.fromEntries(destinations.map((d) => [d.key, d])) as Record<DestKey, Destination>;

/** Map routes for the tracking map (lat, lng waypoints that follow real sea lanes). */
export const lanes: Record<string, { name: L; points: [number, number][]; curved?: boolean }> = {
  "CN-SA-sea": {
    name: { en: "Shenzhen → Jeddah", ar: "شنتشن ← جدة" },
    points: [[22.5, 114.1], [18, 112], [10, 109], [1.3, 104.2], [5.9, 95], [5.8, 80.5], [11, 62], [12.4, 48], [12.6, 43.5], [16, 41.5], [21.48, 39.18]],
  },
  "CN-AE-sea": {
    name: { en: "Shenzhen → Jebel Ali", ar: "شنتشن ← جبل علي" },
    points: [[22.5, 114.1], [18, 112], [10, 109], [1.3, 104.2], [5.9, 95], [5.8, 80.5], [14, 66], [22.6, 60.5], [26.4, 56.6], [25.01, 55.06]],
  },
  "VN-AE-sea": {
    name: { en: "Ho Chi Minh → Jebel Ali", ar: "هو تشي منه ← جبل علي" },
    points: [[10.6, 106.8], [6, 104.5], [1.3, 104.2], [5.9, 95], [5.8, 80.5], [14, 66], [22.6, 60.5], [26.4, 56.6], [25.01, 55.06]],
  },
  "TR-SA-land": {
    name: { en: "Istanbul → Riyadh", ar: "إسطنبول ← الرياض" },
    points: [[41.01, 28.98], [39.9, 32.85], [37.0, 35.32], [36.2, 37.15], [33.5, 36.3], [31.95, 35.93], [29.9, 38.0], [27.5, 41.7], [24.71, 46.68]],
  },
  "DE-AE-air": {
    name: { en: "Frankfurt → Dubai", ar: "فرانكفورت ← دبي" },
    points: [[50.03, 8.56], [25.25, 55.36]],
    curved: true,
  },
  "IT-SA-sea": {
    name: { en: "Genoa → Jeddah", ar: "جنوة ← جدة" },
    points: [[44.3, 8.9], [41.5, 9.6], [38.2, 11.8], [34.5, 22], [31.6, 32.3], [30.0, 32.55], [27.8, 33.7], [24.5, 36.1], [21.48, 39.18]],
  },
  "IN-SA-sea": {
    name: { en: "Mumbai → Dammam", ar: "مومباي ← الدمام" },
    points: [[18.9, 72.8], [21.5, 64], [23.8, 59.5], [26.4, 56.6], [26.6, 53], [26.5, 50.2]],
  },
  "JP-SA-air": {
    name: { en: "Tokyo → Jeddah", ar: "طوكيو ← جدة" },
    points: [[35.55, 139.78], [21.68, 39.15]],
    curved: true,
  },
};

/** Globe arcs on the home hero (lat, lng). */
export const globeRoutes: { from: [number, number]; to: [number, number] }[] = [
  { from: [22.54, 114.06], to: [21.48, 39.18] },
  { from: [41.01, 28.98], to: [24.71, 46.68] },
  { from: [53.55, 9.99], to: [25.2, 55.27] },
  { from: [18.95, 72.84], to: [26.43, 50.1] },
  { from: [35.44, 139.64], to: [25.2, 55.27] },
  { from: [40.71, -74.0], to: [24.71, 46.68] },
  { from: [10.82, 106.63], to: [25.2, 55.27] },
  { from: [44.41, 8.93], to: [21.48, 39.18] },
];

export const modeLabelKey: Record<Mode, "sea" | "air" | "land" | "express"> = { sea: "sea", air: "air", land: "land", express: "express" };
