import type { AccountType, CategoryKey, DestKey, FeeKey, Mode, OriginKey } from "@/lib/types";
import { categoryMap, destMap, originMap } from "@/lib/data/reference";

export type CostInput = {
  goods: number;
  weightKg: number;
  cbm: number;
  origin: OriginKey;
  destination: DestKey;
  mode: Mode;
  category: CategoryKey;
  insurance: boolean;
  account: AccountType;
};

export type CostLine = { key: "product" | FeeKey; amount: number };
export type CostResult = {
  lines: CostLine[];
  total: number;
  fees: Record<FeeKey, number>;
  chargeableKg: number;
  transit: [number, number] | null;
  available: boolean;
  dutyRate: number;
  vatRate: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

export function modeAvailable(origin: OriginKey, mode: Mode) {
  return originMap[origin].transit[mode] != null;
}

export function calcLanded(i: CostInput): CostResult {
  const o = originMap[i.origin];
  const d = destMap[i.destination];
  const c = categoryMap[i.category];
  const goods = Math.max(0, i.goods || 0);
  const kg = Math.max(0, i.weightKg || 0);
  const cbm = Math.max(0, i.cbm || 0);
  const available = modeAvailable(i.origin, i.mode);
  const mode: Mode = available ? i.mode : "sea";

  let chargeableKg = kg;
  let freight = 0;
  switch (mode) {
    case "sea": {
      const wm = Math.max(cbm, kg / 1000, 1);
      chargeableKg = wm * 1000;
      freight = Math.max(250, wm * o.sea);
      break;
    }
    case "air": {
      chargeableKg = Math.max(kg, cbm * 167);
      freight = Math.max(120, chargeableKg * o.air);
      break;
    }
    case "express": {
      chargeableKg = Math.max(kg, cbm * 200);
      freight = Math.max(45, 8 + chargeableKg * o.air * 1.9);
      break;
    }
    case "land": {
      chargeableKg = Math.max(kg, cbm * 333);
      freight = Math.max(180, chargeableKg * (o.land ?? 0.6));
      break;
    }
  }
  freight *= d.factor;

  const insurance = i.insurance ? Math.max(25, (goods + freight) * 1.1 * 0.004) : 0;
  const cif = goods + freight + insurance;
  const duty = cif * c.duty;
  const vat = (cif + duty) * d.vat;
  const handling =
    mode === "sea" ? 180 + 25 * Math.max(cbm, 1) : mode === "air" ? 85 + 0.15 * chargeableKg : mode === "land" ? 120 + 0.05 * chargeableKg : 15;
  const service = i.account === "corporate" ? Math.max(150, goods * 0.04) : Math.max(15, goods * 0.07);

  const fees: Record<FeeKey, number> = {
    freight: r2(freight),
    insurance: r2(insurance),
    duty: r2(duty),
    vat: r2(vat),
    handling: r2(handling),
    service: r2(service),
  };
  const lines: CostLine[] = [
    { key: "product", amount: r2(goods) },
    { key: "freight", amount: fees.freight },
    { key: "insurance", amount: fees.insurance },
    { key: "duty", amount: fees.duty },
    { key: "vat", amount: fees.vat },
    { key: "handling", amount: fees.handling },
    { key: "service", amount: fees.service },
  ];
  const total = r2(lines.reduce((s, l) => s + l.amount, 0));
  return { lines, total, fees, chargeableKg: Math.round(chargeableKg), transit: o.transit[mode], available, dutyRate: c.duty, vatRate: d.vat };
}

export const feeTotal = (fees: Record<FeeKey, number>) => Object.values(fees).reduce((a, b) => a + b, 0);
