import { describe, expect, it } from "vitest";
import { CATEGORIES } from "./catalog";
import { en, fr, translate, type TKey } from "./i18n";
import { DELIVERY_SLOTS, slotLabel, validAddress, validCard } from "./orders";
import { euros, PROMOS } from "./pricing";

const keys = Object.keys(en) as TKey[];
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

/** Strings that are rightly the same in both languages. */
const SAME_IN_BOTH: TKey[] = ["category.fruits", "cart.promoCode", "totals.total", "checkout.cvc"];

describe("French strings", () => {
  it("cover exactly the English keys, none of them blank", () => {
    expect(Object.keys(fr).sort()).toEqual([...keys].sort());
    expect(keys.filter((k) => !fr[k].trim())).toEqual([]);
  });

  it("are not left in English", () => {
    expect(keys.filter((k) => fr[k] === en[k])).toEqual(SAME_IN_BOTH);
  });

  it.each(keys)("%s keeps the English placeholders", (key) => {
    expect(placeholders(fr[key])).toEqual(placeholders(en[key]));
  });

  it("put a no-break space, never a plain one, before French double punctuation and units", () => {
    expect(keys.filter((k) => / [:;?!%€]/.test(fr[k]) || /[^\u00a0][:;?!%€]/.test(fr[k]))).toEqual([]);
  });

  it.each([
    ["home.categories", "Nos rayons"],
    ["cart.emptyTitle", "Votre panier est vide"],
    ["checkout.placeOrder", "Passer la commande"],
  ] as const)("%s reads %s", (key, expected) => {
    expect(translate("fr", key)).toBe(expected);
  });

  it("name every category and promo, whose English matches the catalog", () => {
    for (const c of CATEGORIES) expect(en[`category.${c.id}` as TKey]).toBe(c.name);
    for (const p of PROMOS) expect(en[`promo.${p.code}` as TKey]).toBe(p.label);
  });
});

describe("translate", () => {
  it("fills params, as is, and leaves a missing one visible", () => {
    expect(translate("fr", "home.greetingName", { name: "Ana" })).toBe("Bonjour Ana");
    expect(translate("en", "home.greetingName", { name: "$& {name}" })).toBe("Hello $& {name}");
    expect(translate("fr", "home.greetingName")).toBe("Bonjour {name}");
  });
});

describe("French formats", () => {
  it("writes prices with a decimal comma and the euro sign last", () => {
    expect(euros(299, "fr")).toBe("2,99\u00a0€");
    expect(euros(3500, "fr")).toBe("35,00\u00a0€");
    expect(euros(299)).toBe("€2.99");
  });

  it("translates the day of every delivery slot", () => {
    expect(DELIVERY_SLOTS.map((s) => slotLabel(s, "fr"))).toEqual([
      "Aujourd'hui 18:00–19:00",
      "Aujourd'hui 19:00–20:00",
      "Demain 08:00–09:00",
      "Demain 12:00–13:00",
    ]);
    expect(DELIVERY_SLOTS.map((s) => slotLabel(s, "en"))).toEqual(DELIVERY_SLOTS);
  });
});

describe("French checkout errors", () => {
  const address = { line1: "1 rue de Rivoli", city: "Paris", postcode: "75001" };

  it.each([
    [{ line1: " " }, "Saisissez votre numéro et votre rue."],
    [{ city: "" }, "Saisissez votre ville."],
    [{ postcode: "750" }, "Saisissez un code postal à 5 chiffres."],
    [{}, null],
  ])("address with %o", (change, expected) => {
    expect(validAddress({ ...address, ...change }, "fr")).toBe(expected);
  });

  it.each([
    ["4242", "12/29", "123", "Saisissez les 16 chiffres de votre carte."],
    ["4242424242424242", "13/29", "123", "Saisissez la date d'expiration au format MM/AA."],
    ["4242424242424242", "12/29", "12", "Saisissez le code de sécurité à 3 chiffres."],
    ["4242424242424242", "12/29", "123", null],
  ])("card %s %s %s", (number, expiry, cvc, expected) => {
    expect(validCard(number, expiry, cvc, "fr")).toBe(expected);
  });
});
