import type { AdminRole, AdminSection, Notification, Order, PermAction, Quote, StaffMember, TradeRequest, User } from "@/lib/types";

export const DEMO_CLIENT_EMAIL = "client@qafila.demo";
export const DEMO_ADMIN_EMAIL = "admin@qafila.demo";

export const seedUsers: User[] = [
  { id: "u1", name: "Khalid Al-Mutairi", email: DEMO_CLIENT_EMAIL, phone: "+966 55 123 4567", type: "corporate", role: "customer", company: "Najd Hospitality Supplies", cr: "1010458723", vat: "310245871200003", country: "SA", city: "Riyadh", street: "Prince Turki Road, Al Muhammadiyah", joined: "2025-03-14", avatarHue: 38 },
  { id: "admin", name: "Reem Al-Faisal", email: DEMO_ADMIN_EMAIL, phone: "+966 50 000 1111", type: "corporate", role: "admin", company: "QAFILA", country: "SA", city: "Riyadh", joined: "2019-01-01", avatarHue: 210 },
  { id: "u2", name: "Mona El-Sayed", email: "mona@luxehomes.example", phone: "+971 50 222 3344", type: "corporate", role: "customer", company: "Luxe Homes Interiors", country: "AE", city: "Dubai", joined: "2025-06-02", avatarHue: 330 },
  { id: "u3", name: "Yousef Al-Kandari", email: "yousef@gulfauto.example", phone: "+965 9 555 7788", type: "corporate", role: "customer", company: "Gulf Auto Parts Co.", country: "KW", city: "Kuwait City", joined: "2024-11-20", avatarHue: 200 },
  { id: "u4", name: "Hessa Al-Thani", email: "hessa@example.com", phone: "+974 55 111 222", type: "individual", role: "customer", country: "QA", city: "Doha", joined: "2026-01-09", avatarHue: 280 },
  { id: "u5", name: "Tariq Haddad", email: "tariq@medline-jo.example", phone: "+962 79 444 5566", type: "corporate", role: "customer", company: "MedLine Jordan", country: "JO", city: "Amman", joined: "2025-09-15", avatarHue: 150 },
  { id: "u6", name: "Abeer Al-Ghamdi", email: "abeer@example.com", phone: "+966 56 777 8899", type: "individual", role: "customer", country: "SA", city: "Jeddah", joined: "2026-04-22", avatarHue: 10 },
  { id: "u7", name: "Omar Siddiqui", email: "omar@example.com", phone: "+966 54 321 0000", type: "individual", role: "customer", country: "SA", city: "Jeddah", joined: "2025-12-01", avatarHue: 95 },
  { id: "u8", name: "Fahad Al-Balushi", email: "fahad@muscatbuild.example", phone: "+968 9 123 4567", type: "corporate", role: "customer", company: "Muscat Build Trading", country: "OM", city: "Muscat", joined: "2025-02-11", avatarHue: 55 },
  { id: "u9", name: "Dana Al-Khalifa", email: "dana@pearlretail.example", phone: "+973 3 456 7890", type: "corporate", role: "customer", company: "Pearl Retail Group", country: "BH", city: "Manama", joined: "2024-08-30", avatarHue: 300 },
];

export const seedRequests: TradeRequest[] = [
  { id: "RQ-1047", kind: "rfq", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-12-02T09:20:00Z", status: "quoted", items: [{ name: "Velvet 3-Seater Sofa, Hospitality Grade", productId: "p35", qty: 40, unit: "piece" }, { name: "Mid-Century Lounge Armchair", productId: "p36", qty: 80, unit: "piece" }], incoterm: "DDP", mode: "sea", destination: "SA", city: "Riyadh", requiredBy: "2027-02-15", inspection: true, accountType: "corporate", quoteId: "QT-2214" },
  { id: "RQ-1039", kind: "rfq", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-10-28T11:00:00Z", status: "quoted", items: [{ name: "Hotel Bed Linen Set, 300TC Sateen", productId: "p20", qty: 600, unit: "set" }], incoterm: "DDP", mode: "sea", destination: "SA", city: "Riyadh", inspection: true, accountType: "corporate", quoteId: "QT-2196" },
  { id: "RQ-1021", kind: "sourcing", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-08-19T08:00:00Z", status: "quoted", items: [{ name: "Wall-Hung Sanitary Ware Set", qty: 120, unit: "set" }], description: "Rimless WC + basin for 120 hotel rooms, matt black fittings.", mode: "land", destination: "SA", city: "Riyadh", accountType: "corporate", quoteId: "QT-2150" },
  { id: "RQ-1049", kind: "link", customerId: "u4", customerName: "Hessa Al-Thani", createdAt: "2026-12-05T17:40:00Z", status: "new", items: [{ name: "Leica Q3 camera", qty: 1, unit: "piece" }], url: "https://www.example-camera-store.com/leica-q3", mode: "express", destination: "QA", accountType: "individual" },
  { id: "RQ-1048", kind: "sourcing", customerId: "u5", customerName: "Tariq Haddad", createdAt: "2026-12-04T10:15:00Z", status: "reviewing", items: [{ name: "Portable ultrasound scanner", qty: 12, unit: "set" }], description: "Colour Doppler portable ultrasound with linear + convex probes, CE & FDA.", mode: "air", destination: "JO", accountType: "corporate" },
  { id: "RQ-1046", kind: "rfq", customerId: "u3", customerName: "Yousef Al-Kandari", createdAt: "2026-12-01T07:30:00Z", status: "reviewing", items: [{ name: "Ceramic Brake Pad Sets", productId: "p27", qty: 4000, unit: "set" }, { name: "LED Headlight Conversion Kit", productId: "p28", qty: 1500, unit: "pair" }], incoterm: "CIF", mode: "sea", destination: "KW", accountType: "corporate" },
  { id: "RQ-1044", kind: "rfq", customerId: "u8", customerName: "Fahad Al-Balushi", createdAt: "2026-11-27T13:00:00Z", status: "new", items: [{ name: "Structural Steel H-Beams S355", productId: "p12", qty: 220, unit: "ton" }], incoterm: "CIF", mode: "sea", destination: "OM", accountType: "corporate" },
  { id: "RQ-1042", kind: "link", customerId: "u6", customerName: "Abeer Al-Ghamdi", createdAt: "2026-11-24T19:05:00Z", status: "new", items: [{ name: "Dyson Airwrap (UK model)", qty: 1, unit: "piece" }], url: "https://www.example-uk-store.co.uk/airwrap", mode: "express", destination: "SA", accountType: "individual" },
];

export const seedQuotes: Quote[] = [
  { id: "QT-2214", requestId: "RQ-1047", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-12-04T10:00:00Z", validUntil: "2026-12-18T23:59:00Z", status: "sent", lines: [{ name: "Velvet 3-Seater Sofa, Hospitality Grade", qty: 40, unitPrice: 372, productId: "p35" }, { name: "Mid-Century Lounge Armchair", qty: 80, unitPrice: 136, productId: "p36" }], fees: { freight: 3150, insurance: 140, duty: 4362, vat: 5170, handling: 680, service: 1031 }, incoterm: "DDP", mode: "sea", origin: "CN", destination: "SA", leadDays: 62, advisor: "Noura Al-Rashid" },
  { id: "QT-2196", requestId: "RQ-1039", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-10-31T09:00:00Z", validUntil: "2026-11-14T23:59:00Z", status: "approved", lines: [{ name: "Hotel Bed Linen Set, 300TC Sateen", qty: 600, unitPrice: 19.4, productId: "p20" }], fees: { freight: 980, insurance: 55, duty: 1528, vat: 2180, handling: 320, service: 466 }, incoterm: "DDP", mode: "sea", origin: "IN", destination: "SA", leadDays: 40, orderId: "OR-5531", advisor: "Noura Al-Rashid" },
  { id: "QT-2150", requestId: "RQ-1021", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-08-22T09:00:00Z", validUntil: "2026-09-05T23:59:00Z", status: "approved", lines: [{ name: "Wall-Hung Sanitary Ware Set", qty: 120, unitPrice: 158 }], fees: { freight: 2280, insurance: 95, duty: 1068, vat: 3360, handling: 410, service: 758 }, incoterm: "DDP", mode: "land", origin: "TR", destination: "SA", leadDays: 38, orderId: "OR-5488", advisor: "Karim Haddad" },
];

const ev = (status: Order["status"], date: string, le: string, la: string, ne: string, na: string) => ({ status, date, location: { en: le, ar: la }, note: { en: ne, ar: na } });

export const seedOrders: Order[] = [
  {
    id: "OR-5531", quoteId: "QT-2196", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-11-02T08:00:00Z", status: "shipped", total: 17169, paid: 8584.5, paymentStatus: "partial", title: "Hotel Bed Linen Set ×600", category: "textiles",
    shipment: {
      tracking: "QF-SH-48213", mode: "sea", lane: "IN-SA-sea", originName: { en: "Mumbai, India", ar: "مومباي، الهند" }, destName: { en: "Riyadh, Saudi Arabia", ar: "الرياض، السعودية" }, vessel: "MSC AURORA · V.248W", container: "MSCU 482137-6", eta: "2026-12-14T00:00:00Z",
      events: [
        ev("confirmed", "2026-11-02T08:00:00Z", "Riyadh", "الرياض", "Order confirmed and deposit received.", "تم تأكيد الطلبية واستلام الدفعة المقدمة."),
        ev("sourcing", "2026-11-04T06:00:00Z", "Tiruppur", "تيروبور", "Production started at Coromandel Textiles.", "بدأ الإنتاج لدى كوروماندل للمنسوجات."),
        ev("quality_check", "2026-11-26T09:30:00Z", "Tiruppur", "تيروبور", "Pre-shipment inspection passed (AQL 2.5).", "اجتياز فحص ما قبل الشحن (AQL 2.5)."),
        ev("shipped", "2026-12-01T14:00:00Z", "Nhava Sheva Port", "ميناء نافا شيفا", "Container loaded on MSC AURORA.", "تحميل الحاوية على السفينة MSC AURORA."),
      ],
    },
  },
  {
    id: "OR-5488", quoteId: "QT-2150", customerId: "u1", customerName: "Khalid Al-Mutairi", createdAt: "2026-08-25T08:00:00Z", status: "delivered", total: 26931, paid: 26931, paymentStatus: "paid", title: "Wall-Hung Sanitary Ware Set ×120", category: "building",
    shipment: {
      tracking: "QF-SH-47120", mode: "land", lane: "TR-SA-land", originName: { en: "Istanbul, Türkiye", ar: "إسطنبول، تركيا" }, destName: { en: "Riyadh, Saudi Arabia", ar: "الرياض، السعودية" }, vessel: "Truck convoy TR-34-QF-88", container: "Trailer 13.6m", eta: "2026-10-02T00:00:00Z",
      events: [
        ev("confirmed", "2026-08-25T08:00:00Z", "Riyadh", "الرياض", "Order confirmed.", "تم تأكيد الطلبية."),
        ev("sourcing", "2026-08-27T08:00:00Z", "Istanbul", "إسطنبول", "Production started.", "بدأ الإنتاج."),
        ev("quality_check", "2026-09-17T08:00:00Z", "Istanbul", "إسطنبول", "Inspection passed.", "اجتياز الفحص."),
        ev("shipped", "2026-09-20T08:00:00Z", "Istanbul", "إسطنبول", "Departed by road.", "انطلقت الشحنة برًا."),
        ev("customs", "2026-09-28T08:00:00Z", "Al-Haditha border", "منفذ الحديثة", "Customs cleared — SABER verified.", "تم التخليص الجمركي — التحقق من سابر."),
        ev("delivered", "2026-10-01T12:00:00Z", "Riyadh", "الرياض", "Delivered and signed by receiver.", "تم التسليم والتوقيع من المستلم."),
      ],
    },
  },
  {
    id: "OR-5540", quoteId: "QT-2201", customerId: "u2", customerName: "Mona El-Sayed", createdAt: "2026-11-12T08:00:00Z", status: "customs", total: 48250, paid: 48250, paymentStatus: "paid", title: "Executive Office Desk Suite ×40", category: "furniture",
    shipment: {
      tracking: "QF-AR-90412", mode: "air", lane: "DE-AE-air", originName: { en: "Frankfurt, Germany", ar: "فرانكفورت، ألمانيا" }, destName: { en: "Dubai, UAE", ar: "دبي، الإمارات" }, vessel: "EK 046 · Cargo", container: "AWB 176-48213370", eta: "2026-12-08T00:00:00Z",
      events: [
        ev("confirmed", "2026-11-12T08:00:00Z", "Dubai", "دبي", "Order confirmed.", "تم تأكيد الطلبية."),
        ev("sourcing", "2026-11-13T08:00:00Z", "Milan", "ميلانو", "Production started.", "بدأ الإنتاج."),
        ev("quality_check", "2026-11-28T08:00:00Z", "Milan", "ميلانو", "Inspection passed.", "اجتياز الفحص."),
        ev("shipped", "2026-12-03T22:10:00Z", "Frankfurt FRA", "مطار فرانكفورت", "Departed on EK 046.", "أقلعت على الرحلة EK 046."),
        ev("customs", "2026-12-05T06:30:00Z", "Dubai DXB", "مطار دبي", "Arrived, under customs inspection.", "وصلت وهي قيد الفحص الجمركي."),
      ],
    },
  },
  {
    id: "OR-5536", quoteId: "QT-2199", customerId: "u3", customerName: "Yousef Al-Kandari", createdAt: "2026-11-08T08:00:00Z", status: "quality_check", total: 36400, paid: 18200, paymentStatus: "partial", title: "Synthetic Engine Oil 5W-30 ×6000", category: "auto",
    shipment: {
      tracking: "QF-SH-48190", mode: "sea", lane: "CN-AE-sea", originName: { en: "Shenzhen, China", ar: "شنتشن، الصين" }, destName: { en: "Kuwait City, Kuwait", ar: "مدينة الكويت" }, vessel: "TBA", container: "TBA", eta: "2027-01-12T00:00:00Z",
      events: [
        ev("confirmed", "2026-11-08T08:00:00Z", "Kuwait City", "الكويت", "Order confirmed.", "تم تأكيد الطلبية."),
        ev("sourcing", "2026-11-10T08:00:00Z", "Stuttgart", "شتوتغارت", "Production started.", "بدأ الإنتاج."),
        ev("quality_check", "2026-12-04T08:00:00Z", "Stuttgart", "شتوتغارت", "Inspection in progress.", "الفحص جارٍ."),
      ],
    },
  },
  {
    id: "OR-5529", quoteId: "QT-2190", customerId: "u9", customerName: "Dana Al-Khalifa", createdAt: "2026-10-30T08:00:00Z", status: "shipped", total: 61800, paid: 30900, paymentStatus: "partial", title: "AMOLED Smartwatch Pro ×2400", category: "electronics",
    shipment: {
      tracking: "QF-SH-48155", mode: "sea", lane: "CN-AE-sea", originName: { en: "Shenzhen, China", ar: "شنتشن، الصين" }, destName: { en: "Manama, Bahrain", ar: "المنامة، البحرين" }, vessel: "COSCO GALAXY · V.031W", container: "CSNU 771204-2", eta: "2026-12-11T00:00:00Z",
      events: [
        ev("confirmed", "2026-10-30T08:00:00Z", "Manama", "المنامة", "Order confirmed.", "تم تأكيد الطلبية."),
        ev("sourcing", "2026-11-01T08:00:00Z", "Shenzhen", "شنتشن", "Production started.", "بدأ الإنتاج."),
        ev("quality_check", "2026-11-14T08:00:00Z", "Shenzhen", "شنتشن", "Inspection passed.", "اجتياز الفحص."),
        ev("shipped", "2026-11-18T08:00:00Z", "Yantian Port", "ميناء يانتيان", "Vessel departed.", "غادرت السفينة."),
      ],
    },
  },
  {
    id: "OR-5521", quoteId: "QT-2185", customerId: "u8", customerName: "Fahad Al-Balushi", createdAt: "2026-10-20T08:00:00Z", status: "sourcing", total: 94500, paid: 47250, paymentStatus: "partial", title: "Deformed Steel Rebar B500B ×150t", category: "building",
    shipment: {
      tracking: "QF-SH-48101", mode: "sea", lane: "IT-SA-sea", originName: { en: "Iskenderun, Türkiye", ar: "الإسكندرونة، تركيا" }, destName: { en: "Sohar, Oman", ar: "صحار، عُمان" }, vessel: "TBA", container: "Break bulk", eta: "2027-01-05T00:00:00Z",
      events: [
        ev("confirmed", "2026-10-20T08:00:00Z", "Muscat", "مسقط", "Order confirmed.", "تم تأكيد الطلبية."),
        ev("sourcing", "2026-10-22T08:00:00Z", "Iskenderun", "الإسكندرونة", "Rolling scheduled at mill.", "جدولة الدرفلة في المصنع."),
      ],
    },
  },
  {
    id: "OR-5502", quoteId: "QT-2160", customerId: "u7", customerName: "Omar Siddiqui", createdAt: "2026-09-07T08:00:00Z", status: "delivered", total: 2140, paid: 2140, paymentStatus: "paid", title: "Camera lens (personal import)", category: "electronics",
    shipment: {
      tracking: "QF-EX-30877", mode: "express", lane: "JP-SA-air", originName: { en: "Tokyo, Japan", ar: "طوكيو، اليابان" }, destName: { en: "Jeddah, Saudi Arabia", ar: "جدة، السعودية" }, vessel: "Express courier", container: "Parcel 1/1", eta: "2026-09-16T00:00:00Z",
      events: [
        ev("confirmed", "2026-09-07T08:00:00Z", "Jeddah", "جدة", "Order confirmed.", "تم تأكيد الطلب."),
        ev("sourcing", "2026-09-08T08:00:00Z", "Tokyo", "طوكيو", "Purchased from store.", "تم الشراء من المتجر."),
        ev("shipped", "2026-09-10T08:00:00Z", "Tokyo NRT", "مطار ناريتا", "Shipped by express.", "شُحن بالبريد السريع."),
        ev("customs", "2026-09-14T08:00:00Z", "Jeddah", "جدة", "Cleared.", "تم التخليص."),
        ev("delivered", "2026-09-16T08:00:00Z", "Jeddah", "جدة", "Delivered.", "تم التسليم."),
      ],
    },
  },
];

export const seedNotifications: Notification[] = [
  { id: "n1", userId: "u1", date: "2026-12-04T10:00:00Z", title: { en: "New quotation ready", ar: "عرض سعر جديد جاهز" }, body: { en: "QT-2214 for 40 sofas and 80 armchairs is awaiting your approval.", ar: "عرض السعر QT-2214 لـ ٤٠ كنبة و٨٠ كرسيًا بانتظار اعتمادك." }, read: false, href: "/account/quotations/QT-2214" },
  { id: "n2", userId: "u1", date: "2026-12-01T14:00:00Z", title: { en: "Shipment departed", ar: "غادرت الشحنة" }, body: { en: "OR-5531 is on board MSC AURORA. ETA 14 Dec.", ar: "الطلبية OR-5531 على متن MSC AURORA. الوصول المتوقع ١٤ ديسمبر." }, read: false, href: "/account/orders/OR-5531" },
  { id: "n3", userId: "u1", date: "2026-11-26T09:30:00Z", title: { en: "Inspection passed", ar: "اجتياز الفحص" }, body: { en: "Pre-shipment inspection report for OR-5531 is available in Documents.", ar: "تقرير فحص ما قبل الشحن للطلبية OR-5531 متاح في المستندات." }, read: true, href: "/account/documents" },
  { id: "n4", userId: "u1", date: "2026-10-01T12:00:00Z", title: { en: "Order delivered", ar: "تم تسليم الطلبية" }, body: { en: "OR-5488 was delivered to Riyadh.", ar: "تم تسليم الطلبية OR-5488 في الرياض." }, read: true, href: "/account/orders/OR-5488" },
];

export const seedStaff: StaffMember[] = [
  { id: "a1", name: "Reem Al-Faisal", email: DEMO_ADMIN_EMAIL, role: "super", lastActive: "2026-12-07T08:12:00Z" },
  { id: "a2", name: "Noura Al-Rashid", email: "noura@qafila.demo", role: "sales", lastActive: "2026-12-07T07:40:00Z" },
  { id: "a3", name: "Karim Haddad", email: "karim@qafila.demo", role: "operations", lastActive: "2026-12-06T16:05:00Z" },
  { id: "a4", name: "Mei Lin", email: "mei@qafila.demo", role: "operations", lastActive: "2026-12-07T03:22:00Z" },
  { id: "a5", name: "Sara Al-Otaibi", email: "sara@qafila.demo", role: "content", lastActive: "2026-12-05T11:48:00Z" },
  { id: "a6", name: "Abdullah Al-Saeed", email: "abdullah@qafila.demo", role: "sales", lastActive: "2026-12-06T13:30:00Z" },
];

const ALL: PermAction[] = ["view", "create", "edit", "approve", "delete"];
const sections: AdminSection[] = ["dashboard", "customers", "products", "suppliers", "requests", "quotations", "orders", "payments", "shipments", "content", "users", "reports"];

export const seedPerms: Record<AdminRole, Record<AdminSection, PermAction[]>> = {
  super: Object.fromEntries(sections.map((s) => [s, ALL])) as Record<AdminSection, PermAction[]>,
  sales: Object.fromEntries(
    sections.map((s) => [s, ["dashboard", "reports"].includes(s) ? ["view"] : ["customers", "requests", "quotations"].includes(s) ? ["view", "create", "edit", "approve"] : ["products", "suppliers", "orders", "payments"].includes(s) ? ["view"] : []]),
  ) as Record<AdminSection, PermAction[]>,
  operations: Object.fromEntries(
    sections.map((s) => [s, ["dashboard", "reports", "customers", "requests", "quotations"].includes(s) ? ["view"] : ["orders", "payments", "shipments", "suppliers", "products"].includes(s) ? ["view", "create", "edit", "approve"] : []]),
  ) as Record<AdminSection, PermAction[]>,
  content: Object.fromEntries(
    sections.map((s) => [s, s === "content" ? ["view", "create", "edit", "approve", "delete"] : s === "products" ? ["view", "edit"] : s === "dashboard" ? ["view"] : []]),
  ) as Record<AdminSection, PermAction[]>,
};
export const adminSections = sections;

export const analytics = {
  revenue: [
    { m: "2025-12", v: 287000 }, { m: "2026-01", v: 312000 }, { m: "2026-02", v: 298000 }, { m: "2026-03", v: 344000 }, { m: "2026-04", v: 361000 },
    { m: "2026-05", v: 389000 }, { m: "2026-06", v: 352000 }, { m: "2026-07", v: 377000 }, { m: "2026-08", v: 418000 },
    { m: "2026-09", v: 446000 }, { m: "2026-10", v: 471000 }, { m: "2026-11", v: 512000 },
  ],
  orders: [
    { m: "2025-12", v: 36 }, { m: "2026-01", v: 41 }, { m: "2026-02", v: 38 }, { m: "2026-03", v: 47 }, { m: "2026-04", v: 49 }, { m: "2026-05", v: 55 }, { m: "2026-06", v: 50 },
    { m: "2026-07", v: 53 }, { m: "2026-08", v: 61 }, { m: "2026-09", v: 66 }, { m: "2026-10", v: 70 }, { m: "2026-11", v: 76 },
  ],
  byCategory: [
    { k: "building", v: 1240000 }, { k: "furniture", v: 980000 }, { k: "electronics", v: 860000 }, { k: "machinery", v: 640000 },
    { k: "auto", v: 420000 }, { k: "textiles", v: 390000 }, { k: "medical", v: 260000 }, { k: "food", v: 190000 },
  ],
  lanes: [
    { k: "CN-SA-sea", v: 38 }, { k: "CN-AE-sea", v: 24 }, { k: "TR-SA-land", v: 14 }, { k: "IN-SA-sea", v: 11 }, { k: "DE-AE-air", v: 7 }, { k: "IT-SA-sea", v: 6 },
  ],
  funnel: { requests: 412, quoted: 318, approved: 196, delivered: 171 },
  customsDays: [
    { k: "SA", v: 2.8 }, { k: "AE", v: 1.4 }, { k: "KW", v: 3.1 }, { k: "QA", v: 2.2 }, { k: "BH", v: 1.9 }, { k: "OM", v: 2.5 },
  ],
};
