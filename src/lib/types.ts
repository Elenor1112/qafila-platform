import type { L } from "@/i18n/config";

export type CategoryKey =
  | "electronics"
  | "machinery"
  | "building"
  | "textiles"
  | "food"
  | "auto"
  | "medical"
  | "furniture";

export type OriginKey = "CN" | "TR" | "DE" | "IT" | "IN" | "VN" | "JP" | "US" | "KR" | "MY";
export type DestKey = "SA" | "AE" | "KW" | "QA" | "BH" | "OM" | "EG" | "JO";
export type Mode = "sea" | "air" | "land" | "express";
export type Incoterm = "EXW" | "FOB" | "CIF" | "DDP";
export type AccountType = "individual" | "corporate";

export type Category = {
  key: CategoryKey;
  name: L;
  desc: L;
  image: string;
  duty: number;
  hs: string;
};

export type Product = {
  id: string;
  slug: string;
  sku: string;
  category: CategoryKey;
  name: L;
  short: L;
  images: string[];
  price: number;
  tiers: { min: number; price: number }[];
  moq: number;
  unit: L;
  leadDays: number;
  origin: OriginKey;
  supplierId: string;
  rating: number;
  certs: string[];
  hs: string;
  specs: { k: L; v: string }[];
  featured?: boolean;
  weightKg: number;
  cbmPerUnit: number;
};

export type Supplier = {
  id: string;
  name: string;
  city: L;
  country: OriginKey;
  rating: number;
  since: number;
  categories: CategoryKey[];
  verified: boolean;
  contact: string;
  onTime: number;
};

export type Role = "customer" | "admin";
export type AdminRole = "super" | "sales" | "operations" | "content";

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: AccountType;
  role: Role;
  company?: string;
  cr?: string;
  vat?: string;
  country: DestKey;
  city: string;
  street?: string;
  joined: string;
  twoFactor?: boolean;
  avatarHue?: number;
};

export type RequestKind = "rfq" | "sourcing" | "link";
export type RequestStatus = "new" | "reviewing" | "quoted" | "closed";

export type RequestItem = { name: string; productId?: string; qty: number; unit: string; target?: number; notes?: string };

export type TradeRequest = {
  id: string;
  kind: RequestKind;
  customerId: string;
  customerName: string;
  createdAt: string;
  status: RequestStatus;
  items: RequestItem[];
  url?: string;
  description?: string;
  incoterm?: Incoterm;
  mode: Mode;
  destination: DestKey;
  city?: string;
  requiredBy?: string;
  inspection?: boolean;
  accountType: AccountType;
  quoteId?: string;
};

export type QuoteStatus = "draft" | "sent" | "approved" | "declined" | "expired";
export type QuoteLine = { name: string; qty: number; unitPrice: number; productId?: string };
export type FeeKey = "freight" | "insurance" | "duty" | "vat" | "handling" | "service";

export type Quote = {
  id: string;
  requestId: string;
  customerId: string;
  customerName: string;
  createdAt: string;
  validUntil: string;
  status: QuoteStatus;
  lines: QuoteLine[];
  fees: Record<FeeKey, number>;
  incoterm: Incoterm;
  mode: Mode;
  origin: OriginKey;
  destination: DestKey;
  leadDays: number;
  orderId?: string;
  advisor: string;
};

export type OrderStatus = "confirmed" | "sourcing" | "quality_check" | "shipped" | "customs" | "delivered";
export type PaymentStatus = "unpaid" | "partial" | "paid" | "refunded";

export type Payment = { id: string; orderId: string; amount: number; method: "card" | "bank"; date: string; ref: string };

export type ShipEvent = { status: OrderStatus; date: string; location: L; note: L };

export type Shipment = {
  tracking: string;
  mode: Mode;
  lane: string;
  originName: L;
  destName: L;
  vessel: string;
  container: string;
  eta: string;
  events: ShipEvent[];
};

export type Order = {
  id: string;
  quoteId: string;
  customerId: string;
  customerName: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  paid: number;
  paymentStatus: PaymentStatus;
  title: string;
  category: CategoryKey;
  shipment: Shipment;
};

export type Notification = { id: string; userId: string; date: string; title: L; body: L; read: boolean; href?: string };

export type Post = {
  slug: string;
  title: L;
  excerpt: L;
  category: L;
  date: string;
  readMin: number;
  image: string;
  author: string;
  published: boolean;
  body: { h?: L; p: L }[];
};

export type Faq = { id: string; cat: "sourcing" | "shipping" | "payments" | "customs" | "account"; q: L; a: L };

export type StaffMember = { id: string; name: string; email: string; role: AdminRole; lastActive: string };

export type PermAction = "view" | "create" | "edit" | "approve" | "delete";
export type AdminSection =
  | "dashboard"
  | "customers"
  | "products"
  | "suppliers"
  | "requests"
  | "quotations"
  | "orders"
  | "payments"
  | "shipments"
  | "content"
  | "users"
  | "reports";
