import type { Trip } from "@/lib/types";

export type Tier = [min: number, max: number, price: number, label?: string];
export type Addon = { id: string; name: string; description: string; price: number; perTraveler: boolean; max: number };
export type Promo = { code: string; pct?: number; off?: number; each?: boolean };   // each: the amount is off every traveller's price

export const r2 = (v: number) => Math.round(v * 100) / 100;
export const usd = (v: number, two = false) => {
  const n = Number(v);
  const s = two || !Number.isInteger(n) ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n.toLocaleString("en-US");
  return `USD ${s}`;
};

export function tripConfig(t: Trip) {
  const tiers: Tier[] = t.price.group_pricing ? t.price.tiers.map((x): Tier => [x.min_pax, x.max_pax ?? 99, x.price, x.label || undefined]) : [[1, 99, t.price.from ?? 0]];
  const min = Math.max(1, t.booking.min_participants ?? 1);   // the fewest travelers a booking can be for (set per trip in the admin)
  const addons: Addon[] = t.booking.addons.map((a) => ({ id: String(a.id), name: a.name, description: a.description ?? "", price: a.price, perTraveler: a.unit !== "per_booking", max: a.max_qty || 99 }));
  return { min, promo: !!t.booking.promo, name: t.title, days: t.facts.duration_days, img: t.gallery[0]?.url ?? t.card_image ?? null, dep: t.booking.deposit_percent / 100, fee: t.booking.fee_percent / 100, sources: t.booking.sources, groupPricing: t.price.group_pricing, tiers, addons };
}
export type Config = ReturnType<typeof tripConfig>;

/** The same booking form for a private trip date: named as one, and with the private trip's own prices when it has them. */
export function privateConfig(c: Config, t: Trip): Config {
  const p = t.private_price;
  const min = Math.max(1, t.booking.private_min_participants ?? 1);
  const own = p ? { groupPricing: p.group, tiers: p.tiers.map((x): Tier => [x.min_pax, x.max_pax ?? 99, x.price, x.label || undefined]) } : {};
  return { ...c, ...own, min, name: `${c.name} (private trip)` };
}

export const tierFor = (c: Config, pax: number): Tier => c.tiers.find((t) => pax >= t[0] && pax <= t[1]) ?? c.tiers[c.tiers.length - 1];
/** The most of an extra that can be added: the limit set for it in the admin, never tied to the number of travelers. */
export const maxAddon = (a: Addon) => a.max;
/** An add-on costs its price times the quantity chosen, whatever the number of travelers. */
export const addonAmount = (a: Addon, q: number) => a.price * q;

/** What the traveler sees. The server prices the booking again and is the only source of truth. */
export function calc(c: Config, pax: number, chosen: Record<string, number>, promo: Promo | null, fixed: number | null = null) {
  // a departure with its own price replaces the trip price (and the group tiers) for everyone on it
  const tier: Tier = fixed ? [1, 99, fixed] : tierFor(c, pax);
  const base = tier[2] * pax;
  let addT = 0;
  const lines: { t: string; amt: number }[] = [];
  for (const a of c.addons) {
    const q = chosen[a.id] || 0;
    if (!q) continue;
    const amt = addonAmount(a, q);
    addT += amt;
    lines.push({ t: `${a.name} x ${q}`, amt });
  }
  const promoAmt = promo ? r2(promo.pct ? (base * promo.pct) / 100 : (promo.off ?? 0) * (promo.each ? pax : 1)) : 0;
  const disc = Math.min(promoAmt, base);
  const label = promo ? `Promo ${promo.code}${promo.pct ? ` (-${promo.pct}%)` : ""}` : "";
  const total = r2(base - disc + addT);
  const deposit = r2(total * c.dep);
  const fee = r2(deposit * c.fee);
  return { unit: tier[2], tier, base, lines, addT, disc, label, promoAmt, total, deposit, fee, now: r2(deposit + fee), balance: r2(total - deposit) };
}
export type Calc = ReturnType<typeof calc>;
