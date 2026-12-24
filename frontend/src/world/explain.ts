import { findSign, NOTES } from "./signs";

type Two = { en: string; es: string };
export interface Seen { text: string; en: string }
const KINDS: { id: string; re: RegExp; need: number; says: Two }[] = [
  { id: "medicine", re: /\b(tablets?|capsules?|dos(e|age)|\d+ ?mg\b|ml\b|side effects?|leaflet|prescription|paracetamol|ibuprofen|amoxicillin|syrup|pharmacist)\b/gi, need: 2, says: { en: "This looks like a medicine label.", es: "Parece la etiqueta de un medicamento." } },
  { id: "food", re: /\b(ingredients?|allergens?|may contain|gluten|nutrition|best before|kcal|saturated|contains (milk|eggs?|nuts|soy))\b/gi, need: 2, says: { en: "This looks like a food label.", es: "Parece la etiqueta de un alimento." } },
  { id: "receipt", re: /\b(total|subtotal|vat|tax|invoice|receipt|change|cash|card|amount)\b/gi, need: 3, says: { en: "This looks like a receipt or a bill.", es: "Parece un ticket o una factura." } },
  { id: "menu", re: /\b(menu|starters?|desserts?|salad|soup|chicken|fish|croquettes?|ham|cheese|wine|bread|coffee|beer|tapas|loin|octopus|cake|rice|potato(es)?|steak|omelet(te)?)\b/gi, need: 3, says: { en: "This looks like a restaurant menu.", es: "Parece la carta de un restaurante." } },
  { id: "park", re: /\b(park(ing)?|tow(ed)?|crane|driveway|garage|ford|vehicles?|loading)\b/gi, need: 1, says: { en: "This is a parking sign.", es: "Es una señal de aparcamiento." } },
  { id: "no", re: /\b(forbidden|prohibited|no (smoking|entry|parking|swimming|dogs|photo\w*)|do not|not allowed|verboten)\b/gi, need: 1, says: { en: "This is a sign that forbids something.", es: "Es un cartel de prohibición." } },
  { id: "warn", re: /\b(danger|caution|warning|beware|careful|hazard|risk)\b/gi, need: 1, says: { en: "This is a warning.", es: "Es un aviso de peligro o precaución." } },
  { id: "exit", re: /\b(emergency exit|fire exit|exit)\b/gi, need: 1, says: { en: "This shows the way out.", es: "Indica la salida." } },
  { id: "sale", re: /\b(sales?|discounts?|offers?|off|clearance|\d+ ?%)\b/gi, need: 2, says: { en: "This is about a sale or an offer.", es: "Anuncia rebajas o una oferta." } },
  { id: "hours", re: /\b(open(ing)?|closed|hours|monday|tuesday|wednesday|thursday|friday|saturday|sunday|holidays)\b/gi, need: 1, says: { en: "This tells you when it's open.", es: "Informa del horario." } },
  { id: "travel", re: /\b(platform|train|bus|flight|gate|boarding|departures?|arrivals?|ticket|seat|station)\b/gi, need: 2, says: { en: "This is travel information.", es: "Es información de viaje." } },
];
const SIGN_KIND: Record<string, string> = { no: "no", exit: "exit", hours: "hours", warn: "warn", sale: "sale", park: "park" };

/** Says what the thing in the photo is, from its words, and pulls out what matters. */
export function explain(lines: Seen[]): { kind: string; text: Two[] } {
  const en = lines.map((l) => l.en).join("\n"), all = lines.map((l) => l.text).join("\n"), out: Two[] = [];
  const signs = lines.map((l) => findSign(l.text)?.sign.kind).filter(Boolean) as string[];
  const hits = (r: RegExp) => new Set((en.match(r) ?? []).map((x) => x.toLowerCase())).size;
  const bySign = signs.some((s) => s === "park") ? "park" : signs.map((s) => SIGN_KIND[s]).find(Boolean);
  const found = (lines.length > 6 ? undefined : KINDS.find((k) => k.id === bySign)) ?? KINDS.find((k) => hits(k.re) >= k.need);
  if (found) out.push(found.says);
  const prices = [...all.matchAll(/(\d{1,4}(?:[.,]\d{2})?) ?(?:€|euros?)|[$£] ?(\d{1,4}(?:[.,]\d{2})?)/gi)].map((m) => parseFloat((m[1] ?? m[2]).replace(",", ".")));
  if (prices.length > 1) { const f = (n: number) => n.toFixed(2), g = (n: number) => f(n).replace(".", ","), [a, b] = [Math.min(...prices), Math.max(...prices)]; if (a !== b) out.push({ en: `Prices go from ${f(a)} to ${f(b)}.`, es: `Los precios van de ${g(a)} a ${g(b)}.` }); }
  const hours = all.match(/\b\d{1,2}[:.h]\d{2}\s*(?:-|–|a|to|à|bis|alle|às)\s*\d{1,2}[:.h]\d{2}/g);
  if (hours) out.push({ en: `Times: ${hours.join(", ")}.`, es: `Horas: ${hours.join(", ")}.` });
  const tel = all.match(/(?:\+\d{1,3}[ .]?)?\b\d{3}(?:[ .]?\d{2,3}){2,3}\b/);
  if (tel && /tel|phone|☎|call|llam/i.test(all + en)) out.push({ en: `The phone number is ${tel[0]}.`, es: `El teléfono es ${tel[0]}.` });
  for (const n of NOTES) if (n.re.test(all) && out.length < 6) out.push(n);
  if (found && ["medicine", "food"].includes(found.id)) out.push({ en: "Don't rely on this translation for doses or allergies. Check with a pharmacist or the staff.", es: "No te fíes de esta traducción para dosis o alergias. Confírmalo con un farmacéutico o con el personal." });
  return { kind: found?.id ?? "", text: out };
}
