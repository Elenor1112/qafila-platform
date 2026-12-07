"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import type {
  AdminRole,
  AdminSection,
  Faq,
  FeeKey,
  Incoterm,
  Mode,
  Notification,
  Order,
  OrderStatus,
  OriginKey,
  DestKey,
  Payment,
  PermAction,
  Post,
  Product,
  Quote,
  QuoteLine,
  StaffMember,
  TradeRequest,
  User,
} from "@/lib/types";
import { products as seedProducts } from "@/lib/data/products";
import { posts as seedPosts, faqs as seedFaqs } from "@/lib/data/content";
import { seedNotifications, seedOrders, seedPerms, seedQuotes, seedRequests, seedStaff, seedUsers } from "@/lib/data/seed";
import { destMap, originMap } from "@/lib/data/reference";
import { feeTotal } from "@/lib/cost";

export const ORDER_FLOW: OrderStatus[] = ["confirmed", "sourcing", "quality_check", "shipped", "customs", "delivered"];

type State = {
  sessionId: string | null;
  users: User[];
  requests: TradeRequest[];
  quotes: Quote[];
  orders: Order[];
  payments: Payment[];
  notifications: Notification[];
  products: Product[];
  posts: Post[];
  faqs: Faq[];
  staff: StaffMember[];
  perms: Record<AdminRole, Record<AdminSection, PermAction[]>>;
  adminRole: AdminRole;
  rfqCart: { productId: string; qty: number }[];
  seq: number;
};

type Actions = {
  login: (email: string) => User;
  register: (u: Omit<User, "id" | "joined" | "role">) => User;
  logout: () => void;
  updateProfile: (patch: Partial<User>) => void;
  submitRequest: (r: Omit<TradeRequest, "id" | "createdAt" | "status" | "customerId" | "customerName"> & { customerName?: string }) => TradeRequest;
  setRequestStatus: (id: string, status: TradeRequest["status"]) => void;
  createQuote: (requestId: string, q: { lines: QuoteLine[]; fees: Record<FeeKey, number>; incoterm: Incoterm; mode: Mode; origin: OriginKey; destination: DestKey; leadDays: number; validDays: number }) => Quote;
  approveQuote: (id: string) => Order | undefined;
  declineQuote: (id: string) => void;
  pay: (orderId: string, amount: number, method: Payment["method"]) => void;
  advanceOrder: (orderId: string) => void;
  markRead: (id?: string) => void;
  upsertProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  upsertPost: (p: Post) => void;
  deletePost: (slug: string) => void;
  upsertFaq: (f: Faq) => void;
  deleteFaq: (id: string) => void;
  setAdminRole: (r: AdminRole) => void;
  togglePerm: (r: AdminRole, s: AdminSection, a: PermAction) => void;
  addToCart: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  reset: () => void;
};

const initial = (): State => ({
  sessionId: null,
  users: seedUsers,
  requests: seedRequests,
  quotes: seedQuotes,
  orders: seedOrders,
  payments: [
    { id: "PY-9001", orderId: "OR-5531", amount: 8584.5, method: "card", date: "2026-11-02T08:05:00Z", ref: "ch_demo_5531a" },
    { id: "PY-8890", orderId: "OR-5488", amount: 13465.5, method: "bank", date: "2026-08-25T10:00:00Z", ref: "TRF-88310" },
    { id: "PY-8955", orderId: "OR-5488", amount: 13465.5, method: "bank", date: "2026-09-18T10:00:00Z", ref: "TRF-89022" },
    { id: "PY-9010", orderId: "OR-5540", amount: 48250, method: "bank", date: "2026-11-12T12:00:00Z", ref: "TRF-90110" },
    { id: "PY-9004", orderId: "OR-5536", amount: 18200, method: "card", date: "2026-11-08T09:00:00Z", ref: "ch_demo_5536a" },
    { id: "PY-8999", orderId: "OR-5529", amount: 30900, method: "bank", date: "2026-10-30T11:00:00Z", ref: "TRF-89980" },
    { id: "PY-8970", orderId: "OR-5521", amount: 47250, method: "bank", date: "2026-10-20T15:00:00Z", ref: "TRF-89701" },
    { id: "PY-8920", orderId: "OR-5502", amount: 2140, method: "card", date: "2026-09-07T08:10:00Z", ref: "ch_demo_5502" },
  ],
  notifications: seedNotifications,
  products: seedProducts,
  posts: seedPosts,
  faqs: seedFaqs,
  staff: seedStaff,
  perms: seedPerms,
  adminRole: "super",
  rfqCart: [],
  seq: 0,
});

const now = () => new Date().toISOString();
const rid = (prefix: string, seq: number, base: number) => `${prefix}-${base + seq}`;

function pickLane(origin: OriginKey, dest: DestKey, mode: Mode) {
  if (mode === "land") return "TR-SA-land";
  if (mode === "air") return "DE-AE-air";
  if (mode === "express") return "JP-SA-air";
  if (origin === "IN") return "IN-SA-sea";
  if (origin === "IT" || origin === "DE" || origin === "TR") return "IT-SA-sea";
  if (origin === "VN") return "VN-AE-sea";
  return dest === "SA" || dest === "EG" || dest === "JO" ? "CN-SA-sea" : "CN-AE-sea";
}

const STATUS_NOTE: Record<OrderStatus, { en: string; ar: string }> = {
  confirmed: { en: "Order confirmed.", ar: "تم تأكيد الطلبية." },
  sourcing: { en: "Production started with the supplier.", ar: "بدأ الإنتاج لدى المورّد." },
  quality_check: { en: "Pre-shipment inspection completed.", ar: "اكتمل فحص ما قبل الشحن." },
  shipped: { en: "Cargo departed origin.", ar: "غادرت الشحنة بلد المنشأ." },
  customs: { en: "Arrived — customs clearance in progress.", ar: "وصلت — التخليص الجمركي جارٍ." },
  delivered: { en: "Delivered to destination.", ar: "تم التسليم في الوجهة." },
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),

      login: (email) => {
        const e = email.trim().toLowerCase();
        let u = get().users.find((x) => x.email.toLowerCase() === e);
        if (!u) {
          const name = e.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          u = { id: `u${Date.now()}`, name, email: e, phone: "", type: "individual", role: "customer", country: "SA", city: "Riyadh", joined: now() };
          set((s) => ({ users: [...s.users, u!] }));
        }
        set({ sessionId: u.id });
        return u;
      },
      register: (data) => {
        const u: User = { ...data, id: `u${Date.now()}`, joined: now(), role: "customer", avatarHue: Math.floor(Math.random() * 360) };
        set((s) => ({
          users: [...s.users, u],
          sessionId: u.id,
          notifications: [
            { id: `n${Date.now()}`, userId: u.id, date: now(), title: { en: "Welcome to QAFILA", ar: "مرحبًا بك في قافلة" }, body: { en: "Your account is ready. Submit your first request to receive a quotation.", ar: "حسابك جاهز. أرسل أول طلب لتستلم عرض سعر." }, read: false, href: "/rfq" },
            ...s.notifications,
          ],
        }));
        return u;
      },
      logout: () => set({ sessionId: null }),
      updateProfile: (patch) => set((s) => ({ users: s.users.map((u) => (u.id === s.sessionId ? { ...u, ...patch } : u)) })),

      submitRequest: (r) => {
        const s = get();
        const me = s.users.find((u) => u.id === s.sessionId);
        const req: TradeRequest = {
          ...r,
          id: rid("RQ", s.seq, 1050),
          createdAt: now(),
          status: "new",
          customerId: me?.id ?? "guest",
          customerName: me?.name ?? r.customerName ?? "Guest",
        };
        set({ requests: [req, ...s.requests], seq: s.seq + 1 });
        return req;
      },
      setRequestStatus: (id, status) => set((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, status } : r)) })),

      createQuote: (requestId, q) => {
        const s = get();
        const req = s.requests.find((r) => r.id === requestId);
        const staffName = s.staff.find((m) => m.role === s.adminRole)?.name ?? "Noura Al-Rashid";
        const quote: Quote = {
          id: rid("QT", s.seq, 2220),
          requestId,
          customerId: req?.customerId ?? "guest",
          customerName: req?.customerName ?? "Guest",
          createdAt: now(),
          validUntil: new Date(Date.now() + q.validDays * 864e5).toISOString(),
          status: "sent",
          lines: q.lines,
          fees: q.fees,
          incoterm: q.incoterm,
          mode: q.mode,
          origin: q.origin,
          destination: q.destination,
          leadDays: q.leadDays,
          advisor: staffName,
        };
        set({
          quotes: [quote, ...s.quotes],
          requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: "quoted", quoteId: quote.id } : r)),
          notifications: [
            { id: `n${Date.now()}`, userId: quote.customerId, date: now(), title: { en: "New quotation ready", ar: "عرض سعر جديد جاهز" }, body: { en: `${quote.id} is awaiting your approval.`, ar: `عرض السعر ${quote.id} بانتظار اعتمادك.` }, read: false, href: `/account/quotations/${quote.id}` },
            ...s.notifications,
          ],
          seq: s.seq + 1,
        });
        return quote;
      },
      approveQuote: (id) => {
        const s = get();
        const q = s.quotes.find((x) => x.id === id);
        if (!q || q.status !== "sent") return;
        const total = quoteTotal(q);
        const o = originMap[q.origin];
        const d = destMap[q.destination];
        const prefix = q.mode === "air" ? "QF-AR" : q.mode === "express" ? "QF-EX" : "QF-SH";
        const order: Order = {
          id: rid("OR", s.seq, 5550),
          quoteId: q.id,
          customerId: q.customerId,
          customerName: q.customerName,
          createdAt: now(),
          status: "confirmed",
          total,
          paid: 0,
          paymentStatus: "unpaid",
          title: q.lines.length > 1 ? `${q.lines[0].name} +${q.lines.length - 1}` : `${q.lines[0]?.name ?? "Order"} ×${q.lines[0]?.qty ?? 1}`,
          category: s.products.find((p) => p.id === q.lines[0]?.productId)?.category ?? "electronics",
          shipment: {
            tracking: `${prefix}-${48300 + s.seq}`,
            mode: q.mode,
            lane: pickLane(q.origin, q.destination, q.mode),
            originName: { en: `${o.port.en}, ${o.name.en}`, ar: `${o.port.ar}، ${o.name.ar}` },
            destName: { en: `${d.port.en}, ${d.name.en}`, ar: `${d.port.ar}، ${d.name.ar}` },
            vessel: "TBA",
            container: "TBA",
            eta: new Date(Date.now() + q.leadDays * 864e5).toISOString(),
            events: [{ status: "confirmed", date: now(), location: d.name, note: STATUS_NOTE.confirmed }],
          },
        };
        set({
          orders: [order, ...s.orders],
          quotes: s.quotes.map((x) => (x.id === id ? { ...x, status: "approved", orderId: order.id } : x)),
          notifications: [
            { id: `n${Date.now()}`, userId: q.customerId, date: now(), title: { en: "Order confirmed", ar: "تم تأكيد الطلبية" }, body: { en: `${order.id} created. Pay the 50% deposit to start production.`, ar: `تم إنشاء ${order.id}. ادفع المقدّم ٥٠٪ لبدء الإنتاج.` }, read: false, href: `/account/orders/${order.id}` },
            ...s.notifications,
          ],
          seq: s.seq + 1,
        });
        return order;
      },
      declineQuote: (id) => set((s) => ({ quotes: s.quotes.map((x) => (x.id === id ? { ...x, status: "declined" } : x)) })),

      pay: (orderId, amount, method) => {
        const s = get();
        const payment: Payment = { id: rid("PY", s.seq, 9100), orderId, amount, method, date: now(), ref: method === "card" ? `ch_demo_${Date.now().toString(36)}` : `TRF-${Date.now().toString().slice(-5)}` };
        set({
          payments: [payment, ...s.payments],
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o;
            const paid = Math.min(o.total, +(o.paid + amount).toFixed(2));
            return { ...o, paid, paymentStatus: paid >= o.total - 0.01 ? "paid" : paid > 0 ? "partial" : "unpaid" };
          }),
          seq: s.seq + 1,
        });
      },
      advanceOrder: (orderId) => {
        const s = get();
        const o = s.orders.find((x) => x.id === orderId);
        if (!o) return;
        const idx = ORDER_FLOW.indexOf(o.status);
        if (idx >= ORDER_FLOW.length - 1) return;
        const next = ORDER_FLOW[idx + 1];
        const d = destMap[(Object.keys(destMap) as DestKey[]).find((k) => o.shipment.destName.en.includes(destMap[k].name.en)) ?? "SA"];
        const loc = next === "sourcing" || next === "quality_check" || next === "shipped" ? { en: o.shipment.originName.en.split(",")[0], ar: o.shipment.originName.ar.split("،")[0] } : next === "customs" ? d.port : { en: o.shipment.destName.en.split(",")[0], ar: o.shipment.destName.ar.split("،")[0] };
        set({
          orders: s.orders.map((x) =>
            x.id === orderId
              ? {
                  ...x,
                  status: next,
                  shipment: {
                    ...x.shipment,
                    vessel: next === "shipped" && x.shipment.vessel === "TBA" ? (x.shipment.mode === "sea" ? "MAERSK SELETAR · V.512W" : x.shipment.mode === "land" ? "Truck convoy QF-12" : "QR 8160 · Cargo") : x.shipment.vessel,
                    container: next === "shipped" && x.shipment.container === "TBA" ? (x.shipment.mode === "sea" ? "MSKU 903214-1" : "AWB 157-22018834") : x.shipment.container,
                    events: [...x.shipment.events, { status: next, date: now(), location: loc, note: STATUS_NOTE[next] }],
                  },
                }
              : x,
          ),
          notifications: [
            { id: `n${Date.now()}`, userId: o.customerId, date: now(), title: { en: `Order update: ${o.id}`, ar: `تحديث الطلبية: ${o.id}` }, body: STATUS_NOTE[next], read: false, href: `/account/orders/${o.id}` },
            ...s.notifications,
          ],
        });
      },
      markRead: (id) =>
        set((s) => ({ notifications: s.notifications.map((n) => (n.userId === s.sessionId && (!id || n.id === id) ? { ...n, read: true } : n)) })),

      upsertProduct: (p) => set((s) => ({ products: s.products.some((x) => x.id === p.id) ? s.products.map((x) => (x.id === p.id ? p : x)) : [p, ...s.products] })),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((x) => x.id !== id) })),
      upsertPost: (p) => set((s) => ({ posts: s.posts.some((x) => x.slug === p.slug) ? s.posts.map((x) => (x.slug === p.slug ? p : x)) : [p, ...s.posts] })),
      deletePost: (slug) => set((s) => ({ posts: s.posts.filter((x) => x.slug !== slug) })),
      upsertFaq: (f) => set((s) => ({ faqs: s.faqs.some((x) => x.id === f.id) ? s.faqs.map((x) => (x.id === f.id ? f : x)) : [...s.faqs, f] })),
      deleteFaq: (id) => set((s) => ({ faqs: s.faqs.filter((x) => x.id !== id) })),
      setAdminRole: (r) => set({ adminRole: r }),
      togglePerm: (r, sec, a) =>
        set((s) => {
          const cur = s.perms[r][sec];
          const next = cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a];
          return { perms: { ...s.perms, [r]: { ...s.perms[r], [sec]: next } } };
        }),
      addToCart: (productId, qty) =>
        set((s) => ({ rfqCart: s.rfqCart.some((c) => c.productId === productId) ? s.rfqCart : [...s.rfqCart, { productId, qty }] })),
      removeFromCart: (productId) => set((s) => ({ rfqCart: s.rfqCart.filter((c) => c.productId !== productId) })),
      clearCart: () => set({ rfqCart: [] }),
      reset: () => set({ ...initial() }),
    }),
    {
      name: "qafila-demo-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      version: 1,
    },
  ),
);

export const quoteSubtotal = (q: Pick<Quote, "lines">) => q.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
export const quoteTotal = (q: Pick<Quote, "lines" | "fees">) => Math.round((quoteSubtotal(q) + feeTotal(q.fees)) * 100) / 100;

/* ---------- hydration ---------- */
let hydratedOnce = false;
const listeners = new Set<() => void>();
export function hydrateStore() {
  if (hydratedOnce) return;
  hydratedOnce = true;
  Promise.resolve(useStore.persist.rehydrate()).then(() => {
    hydrated = true;
    listeners.forEach((l) => l());
  });
}
let hydrated = false;
function subscribeHydration(l: () => void) {
  listeners.add(l);
  hydrateStore();
  return () => {
    listeners.delete(l);
  };
}
export function useHydrated() {
  return useSyncExternalStore(subscribeHydration, () => hydrated, () => false);
}

export function useSession() {
  const id = useStore((s) => s.sessionId);
  const users = useStore((s) => s.users);
  return users.find((u) => u.id === id) ?? null;
}
