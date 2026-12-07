/**
 * Single source of truth for the brand. Rename the company here.
 * Colors live in src/app/globals.css (@theme) as --color-gold, --color-navy-*, etc.
 */
export const brand = {
  name: "QAFILA",
  nameAr: "قافلة",
  tagline: { en: "Global Sourcing House", ar: "بيت التوريد العالمي" },
  legalName: { en: "Qafila Global Trading Co.", ar: "شركة قافلة للتجارة العالمية" },
  founded: 2009,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://qafila-platform.vercel.app",
  email: "concierge@qafila.example",
  phone: "+966 11 000 0000",
  whatsapp: "+966 50 000 0000",
  address: {
    en: "King Fahd Road, Al Olaya District, Riyadh, Saudi Arabia",
    ar: "طريق الملك فهد، حي العليا، الرياض، المملكة العربية السعودية",
  },
  offices: [
    { city: { en: "Riyadh", ar: "الرياض" }, role: { en: "Headquarters", ar: "المقر الرئيسي" }, coords: [24.7136, 46.6753] as [number, number] },
    { city: { en: "Dubai", ar: "دبي" }, role: { en: "Gulf Logistics Hub", ar: "مركز الخليج اللوجستي" }, coords: [25.2048, 55.2708] as [number, number] },
    { city: { en: "Guangzhou", ar: "قوانغتشو" }, role: { en: "Asia Sourcing Office", ar: "مكتب التوريد الآسيوي" }, coords: [23.1291, 113.2644] as [number, number] },
    { city: { en: "Istanbul", ar: "إسطنبول" }, role: { en: "Europe Gateway", ar: "بوابة أوروبا" }, coords: [41.0082, 28.9784] as [number, number] },
  ],
  social: {
    linkedin: "#",
    instagram: "#",
    x: "#",
  },
} as const;

export type Brand = typeof brand;
