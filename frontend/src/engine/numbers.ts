const ONES = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split(" ");
const TENS = "_ _ _ treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" ");
const HUNDREDS = "_ ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos".split(" ");

function below1000(n: number): string {
  if (n < 30) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` y ${ONES[n % 10]}` : "");
  if (n === 100) return "cien";
  return HUNDREDS[Math.floor(n / 100)] + (n % 100 ? ` ${below1000(n % 100)}` : "");
}
/** Uno shortens before mil: veintiún mil, treinta y un mil. */
const short = (s: string) => s.replace(/veintiuno$/, "veintiún").replace(/uno$/, "un");

/** "47", "1,500" or "47?" in words, from 0 to 999,999. Anything else is null: decimals, prices and dates are not guessed. */
export function spanishNumber(s: string): string | null {
  const m = s.trim().match(/^(?:the number )?(\d{1,6}|\d{1,3},\d{3})\s*\?*$/i); if (!m) return null;
  const n = +m[1].replace(",", ""), k = Math.floor(n / 1000), rest = n % 1000;
  if (!k) return below1000(rest);
  return `${k === 1 ? "" : `${short(below1000(k))} `}mil${rest ? ` ${below1000(rest)}` : ""}`;
}
