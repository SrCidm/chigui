import { loose } from "../engine/text";
import type { Lang } from "./langs";
/** Fixed sign wording. Translators miss these: "Défense de fumer" is not about defending anything. kind | es | en | fr | de | it | pt */
const SRC = `
no|Prohibido fumar;No fumar|No smoking|Défense de fumer;Interdiction de fumer|Rauchen verboten|Vietato fumare|Proibido fumar
no|Prohibido aparcar;Prohibido estacionar|No parking|Défense de stationner;Stationnement interdit|Parken verboten;Parkverbot|Divieto di sosta;Vietato parcheggiare|Proibido estacionar
no|Prohibido el paso;No pasar|No entry;Do not enter;Keep out|Défense d'entrer;Entrée interdite;Accès interdit|Zutritt verboten;Betreten verboten;Durchgang verboten|Vietato l'ingresso;Divieto di accesso|Proibida a entrada;Entrada proibida
no|No tocar;Prohibido tocar|Do not touch|Ne pas toucher|Nicht berühren|Non toccare|Não tocar;Não mexer
no|Prohibido bañarse|No swimming|Baignade interdite|Baden verboten|Divieto di balneazione;Vietato bagnarsi|Proibido nadar
no|Prohibido hacer fotos;No hacer fotos|No photography;No photos|Photos interdites|Fotografieren verboten|Vietato fotografare|Proibido fotografar
no|Prohibido fijar carteles|Post no bills|Défense d'afficher|Plakate ankleben verboten|Divieto di affissione|Proibido afixar cartazes
no|Perros no;No se admiten perros|No dogs allowed|Chiens interdits;Interdit aux chiens|Hunde verboten|Vietato l'ingresso ai cani|Proibido cães
exit|Salida de emergencia|Emergency exit;Fire exit|Sortie de secours;Issue de secours|Notausgang|Uscita di sicurezza;Uscita di emergenza|Saída de emergência
exit|Salida|Exit;Way out|Sortie|Ausgang|Uscita|Saída
way|Entrada|Entrance;Way in|Entrée|Eingang|Entrata;Ingresso|Entrada
way|Empujar;Empuje|Push|Poussez;Pousser|Drücken|Spingere|Empurre
way|Tirar;Tire|Pull|Tirez;Tirer|Ziehen|Tirare|Puxe
hours|Abierto|Open|Ouvert|Geöffnet;Offen|Aperto|Aberto
hours|Cerrado|Closed|Fermé|Geschlossen|Chiuso|Fechado
hours|Cerrado por vacaciones|Closed for holidays;Closed for vacation|Fermeture annuelle;Fermé pour congés|Betriebsferien;Betriebsurlaub|Chiuso per ferie|Fechado para férias
warn|Peligro|Danger|Danger|Gefahr;Lebensgefahr|Pericolo|Perigo
warn|Cuidado;Precaución;Atención|Caution;Beware|Attention|Achtung;Vorsicht|Attenzione|Atenção;Cuidado
warn|Cuidado con el perro|Beware of the dog|Attention au chien;Chien méchant|Vorsicht Hund;Warnung vor dem Hunde|Attenti al cane|Cuidado com o cão
warn|Suelo mojado;Piso mojado|Wet floor|Sol glissant|Rutschgefahr|Pavimento bagnato|Piso molhado
warn|Alta tensión|High voltage|Haute tension|Hochspannung|Alta tensione|Alta tensão
warn|Agua no potable|Not drinking water;Non-potable water|Eau non potable|Kein Trinkwasser|Acqua non potabile|Água não potável
info|Fuera de servicio;No funciona|Out of order|Hors service;En panne|Außer Betrieb|Fuori servizio;Guasto|Fora de serviço;Avariado
info|Reservado|Reserved|Réservé|Reserviert|Riservato|Reservado
info|Se alquila|For rent;To let|À louer|Zu vermieten|Affittasi|Aluga-se
info|Se vende|For sale|À vendre|Zu verkaufen|Vendesi;In vendita|Vende-se
info|Aseos;Servicios;Baños|Toilets;Restrooms|Toilettes|Toiletten;WC|Bagni;Servizi igienici|Casas de banho;Sanitários
info|Privado|Private|Privé|Privat|Privato|Privado
sale|Rebajas;Ofertas|Sale|Soldes|Ausverkauf;Schlussverkauf|Saldi;Sconti|Saldos;Promoção
exit|Salida de vehículos|Vehicle exit||Ausfahrt||
way|Entrada de vehículos|Vehicle entrance||Einfahrt||
dish|Pulpo a la gallega|Galician-style octopus||||
dish|Patatas bravas|Fried potatoes in spicy sauce||||
dish|Tortilla española;Tortilla de patatas|Spanish potato omelette||||
dish|Ensaladilla rusa|Potato salad with tuna and mayonnaise||||
dish|Boquerones en vinagre|Anchovies in vinegar||||
dish|Calamares a la romana|Fried squid rings||||
dish|Gambas al ajillo|Garlic prawns||||
dish|Pan con tomate|Toast with tomato and olive oil||||
dish|Café con leche|Coffee with milk||||
dish|Sangría|Red wine punch with fruit||||
park|Vado permanente|Garage entrance, keep clear at all times|Sortie de garage;Sortie de véhicules|Einfahrt freihalten;Ausfahrt freihalten|Passo carrabile;Passo carraio|Vado permanente
`;
const COLS: Lang[] = ["es", "en", "fr", "de", "it", "pt"];
export interface Sign { kind: string; says: Partial<Record<Lang, string>> }
const map = new Map<string, { sign: Sign; langs: Lang[] }>();
for (const l of SRC.trim().split("\n")) {
  const [kind, ...cols] = l.split("|"), sign: Sign = { kind, says: {} };
  cols.forEach((c, i) => { if (!c) return; const forms = c.split(";"); sign.says[COLS[i]] = forms[0]; for (const f of forms) { const k = loose(f), hit = map.get(k); if (!hit) map.set(k, { sign, langs: [COLS[i]] }); else if (hit.sign === sign) hit.langs.push(COLS[i]); } });
}
/** Wording that a translator reads literally, rewritten first. */
const PLAIN: Partial<Record<Lang, [RegExp, string][]>> = { es: [[/\b(se avisa|aviso|llamamos|avisamos)( a la)? gr[uú]a\b/iu, "Los vehículos serán remolcados"], [/\bno se admiten devoluciones\b/iu, "No aceptamos devoluciones"], [/\bentrada libre\b/iu, "Entrada gratuita"]] };
export const plainer = (s: string, from: Lang) => (PLAIN[from] ?? []).reduce((t, [r, v]) => t.replace(r, v), s);
export const findSign = (s: string) => map.get(loose(s));

/** What a visitor should know, beyond the words. Matched on the original text. */
export const NOTES: { re: RegExp; en: string; es: string }[] = [
  { re: /vado permanente/i, en: "Vado permanente marks a garage entrance. Never park there, not even for a minute: they tow.", es: "«Vado permanente» marca la entrada de un garaje. No aparques ni un minuto: se lo lleva la grúa." },
  { re: /\bgr[uú]a\b/i, en: "Grúa here means a tow truck, not a crane.", es: "Aquí «grúa» es la que se lleva tu coche." },
  { re: /men[uú] del d[ií]a/i, en: "Menú del día is a fixed-price weekday lunch, usually starter, main, dessert or coffee, bread and a drink.", es: "El menú del día es una comida a precio cerrado: suele incluir primero, segundo, postre o café, pan y bebida." },
  { re: /zona azul|\bO\.?R\.?A\.?\b/i, en: "Zona azul or ORA: you pay for parking by the hour at a meter or in an app.", es: "Zona azul u ORA: aparcamiento de pago por horas, en parquímetro o aplicación." },
  { re: /cita previa/i, en: "Cita previa means you need to book an appointment before going.", es: "Hay que pedir cita antes de ir." },
  { re: /\baforo\b/i, en: "Aforo is the maximum number of people allowed inside.", es: "El aforo es el número máximo de personas que caben." },
  { re: /\bIVA\b/, en: "IVA is sales tax. Check whether the price already includes it.", es: "Mira si el precio ya incluye el IVA." },
  { re: /pulpo a la gallega|pulpo á feira/i, en: "Pulpo a la gallega: octopus with potato, paprika and olive oil.", es: "Pulpo a la gallega: pulpo con patata, pimentón y aceite de oliva." },
  { re: /gazpacho/i, en: "Gazpacho is a cold tomato and vegetable soup.", es: "El gazpacho es una sopa fría de tomate y verduras." },
  { re: /croquetas/i, en: "Croquetas are fried béchamel rolls, crisp outside and creamy inside. They contain gluten and milk.", es: "Las croquetas llevan bechamel: tienen gluten y leche." },
  { re: /\braci[oó]n(es)?\b/i, en: "Una ración is a big plate to share. Media ración is half. A tapa is the small one.", es: "Una ración es un plato para compartir; la media, la mitad; la tapa, la pequeña." },
  { re: /\b(24|veinticuatro) horas\b/i, en: "It applies day and night.", es: "Vale de día y de noche." },
];
