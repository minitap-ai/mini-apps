import { translate, type Locale } from "./i18n";
import type { CartLine, Totals } from "./pricing";

export interface Address {
  line1: string;
  city: string;
  postcode: string;
}

export interface Order {
  id: string;
  number: string;
  placedAt: string;
  lines: CartLine[];
  totals: Totals;
  address: Address;
  slot: string;
}

export const STATUSES = ["Order placed", "Being packed", "Out for delivery", "Delivered"] as const;
export type OrderStatus = (typeof STATUSES)[number];

/** Minutes after placing the order at which each status after the first is reached. */
const STATUS_MINUTES = [0, 2, 5, 15];

export function statusAt(order: Order, now: Date): OrderStatus {
  const minutes = (now.getTime() - new Date(order.placedAt).getTime()) / 60000;
  let index = 0;
  STATUS_MINUTES.forEach((m, i) => {
    if (minutes >= m) index = i;
  });
  return STATUSES[index] as OrderStatus;
}

export function nextOrderNumber(orders: Order[]): string {
  return `PT-${1001 + orders.length}`;
}

export const DELIVERY_SLOTS = ["Today 18:00–19:00", "Today 19:00–20:00", "Tomorrow 08:00–09:00", "Tomorrow 12:00–13:00"];

/** How a slot reads in a language. Orders keep the English slot, so they do not depend on the language. */
export function slotLabel(slot: string, locale: Locale): string {
  return slot.replace("Today", translate(locale, "checkout.today")).replace("Tomorrow", translate(locale, "checkout.tomorrow"));
}

export function validCard(number: string, expiry: string, cvc: string, locale: Locale = "en"): string | null {
  const digits = number.replace(/\s+/g, "");
  if (!/^\d{16}$/.test(digits)) return translate(locale, "checkout.cardError");
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match || Number(match[1]) < 1 || Number(match[1]) > 12) return translate(locale, "checkout.expiryError");
  if (!/^\d{3}$/.test(cvc.trim())) return translate(locale, "checkout.cvcError");
  return null;
}

export function validAddress(address: Address, locale: Locale = "en"): string | null {
  if (!address.line1.trim()) return translate(locale, "checkout.streetError");
  if (!address.city.trim()) return translate(locale, "checkout.cityError");
  if (!/^\d{5}$/.test(address.postcode.trim())) return translate(locale, "checkout.postcodeError");
  return null;
}
