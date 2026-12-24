import type { Block } from "../types";

export interface Topic { id: string; title: string; match: RegExp; blocks: Block[]; /** Vocabulary list: also answers "how do I say the days of the week". */ list?: true }

const t = (v: string): Block => ({ t: "text", v });
const say = (es: string, en: string): Block => ({ t: "say", es, en });

/** The bare name of a list, or a request for it. Never a sentence that merely contains the word. */
const list = (names: string) => new RegExp(`^(?:(?:what are|list|tell me|teach me|give me|show me|learn) )?(?:all )?(?:the |some |basic )*(?:spanish )?(?:${names})(?: (?:in|en) (?:spanish|espanol))?$`);

/** `match` runs against the normalised question (lower case, no accents or punctuation). */
export const TOPICS: Topic[] = [
  { id: "ser-estar", title: "Ser or estar", match: /\bser\b.*\bestar\b|\bestar\b.*\bser\b|two verbs for to be|when.*\b(soy|estoy)\b.*\b(soy|estoy)\b/, blocks: [
    t("Both are to be. Ser says what something is. Estar says how or where it is right now."),
    say("Soy de Dublín y soy profesor.", "I'm from Dublin and I'm a teacher. Origin and job: ser."),
    say("Estoy en Madrid y estoy cansado.", "I'm in Madrid and I'm tired. Place and state: estar."),
    t("Swapping them changes the meaning:"),
    { t: "table", rows: [["es aburrido", "he's boring"], ["está aburrido", "he's bored"], ["es listo", "he's clever"], ["está listo", "he's ready"], ["es bueno", "he's a good person"], ["está bueno", "he's hot, or it's tasty"]] },
    t("The odd one out: events use ser for place. La fiesta es en mi casa."),
  ]},
  { id: "por-para", title: "Por or para", match: /\bpor\b.*\bpara\b|\bpara\b.*\bpor\b/, blocks: [
    t("Para points forward: goal, recipient, deadline, destination. Por looks at the cause or the way through."),
    { t: "table", rows: [["para aprender", "in order to learn"], ["para ti", "for you"], ["para el lunes", "by Monday"], ["por amor", "out of love"], ["por la calle", "along the street"], ["por diez euros", "in exchange for ten euros"]] },
    say("Gracias por venir.", "Thanks for coming. Gracias always takes por."),
  ]},
  { id: "preterite-imperfect", title: "Preterite or imperfect", match: /(preterite|preterito|past simple).*(imperfect)|(imperfect).*(preterite|preterito|past)|two past|fui.*\bera\b|which past/, blocks: [
    t("The preterite is a finished event. The imperfect is the background, the habit, or what was going on."),
    say("Cuando era niño, vivía en Cork.", "When I was a child I lived in Cork. Background: imperfect."),
    say("Ayer comí con Ana.", "Yesterday I had lunch with Ana. Done and dusted: preterite."),
    say("Dormía cuando sonó el teléfono.", "I was sleeping when the phone rang. Both in one go."),
  ]},
  { id: "subjunctive", title: "The subjunctive", match: /subjunctive|subjuntivo/, blocks: [
    t("The indicative states facts. The subjunctive follows que when the first half is a wish, a doubt, a feeling or an order about someone else."),
    say("Quiero que vengas.", "I want you to come."),
    say("Espero que estés bien.", "I hope you're well."),
    say("No creo que sea verdad.", "I don't think it's true."),
    t("If both halves share the subject, drop que and use the infinitive: quiero venir. To build it, take the yo form, drop the -o and swap the vowel: hablo gives hable, tengo gives tenga."),
  ]},
  { id: "gustar", title: "How gustar works", match: /\bgustar\b|me gusta.*(why|how|work|gustan)|how.*me gusta/, blocks: [
    t("Gustar works backwards. The thing you like is the subject, so the verb agrees with it."),
    say("Me gusta el café.", "I like coffee. One thing: gusta."),
    say("Me gustan los perros.", "I like dogs. Several: gustan."),
    say("Me gusta bailar.", "I like dancing. Any action: gusta."),
    t("Encantar, molestar, doler, interesar and apetecer work the same way."),
  ]},
  { id: "tu-usted", title: "Tú, usted, vos", match: /\busted\b|\bvosotros\b|\bvos\b|formal.*(you|spanish)|ways to say you/, blocks: [
    { t: "table", rows: [["tú", "one person, casual"], ["usted", "one person, formal, with él verb forms"], ["vosotros", "a group, casual, Spain only"], ["ustedes", "any group in Latin America, formal in Spain"], ["vos", "replaces tú in Argentina and Uruguay, common in Central America"]] },
    t("Spain goes casual very fast. In Colombia and Mexico, usted keeps you safe with strangers."),
  ]},
  { id: "accents", title: "Accent marks", match: /\baccents?\b|\btildes?\b|accent marks?/, blocks: [
    t("Words ending in a vowel, n or s are stressed on the second-last syllable: casa, hablan. All others on the last: hablar, ciudad. If a word breaks the rule, it wears an accent: café, inglés, fácil."),
    t("Some accents only tell twins apart:"),
    { t: "table", rows: [["si", "if"], ["sí", "yes"], ["tu", "your"], ["tú", "you"], ["el", "the"], ["él", "he"], ["como", "like, as"], ["cómo", "how"], ["esta", "this"], ["está", "is"]] },
  ]},
  { id: "gender", title: "Masculine and feminine", match: /\bgender\b|masculine|feminine|\bel\b.*\bla\b.*(when|difference|vs|or)|(when|difference).*\bel\b.*\bla\b/, blocks: [
    t("Most -o words are masculine and most -a words are feminine. Also feminine: -ción, -sión, -dad, -tad. Also masculine: Greek -ma words."),
    { t: "table", rows: [["el problema", "Greek -ma"], ["el día, el mapa", "rebels"], ["la mano", "rebel"], ["la foto, la moto", "short for fotografía, motocicleta"], ["el agua fría", "feminine, but el before a stressed a"]] },
    t("Learn each noun with its article and you won't need any of this."),
  ]},
  { id: "saber-conocer", title: "Saber or conocer", match: /\bsaber\b.*\bconocer\b|\bconocer\b.*\bsaber\b|say i know|to know/, blocks: [
    t("Saber is for facts and skills. Conocer is for people and places."),
    say("Sé nadar.", "I know how to swim."),
    say("Conozco a tu hermana.", "I know your sister. People take a."),
    say("No conozco Sevilla.", "I've never been to Seville."),
  ]},
  { id: "false-friends", title: "False friends", match: /false friends?|false cognates?|common (mistakes|traps)/, blocks: [
    t("They look like English and they are lying to you:"),
    { t: "table", rows: [["embarazada", "pregnant"], ["excitado", "aroused"], ["constipado", "having a cold"], ["éxito", "success"], ["actualmente", "currently"], ["asistir", "to attend"], ["realizar", "to carry out"], ["librería", "bookshop"], ["carpeta", "folder"], ["sensible", "sensitive"], ["largo", "long"]] },
  ]},
  { id: "personal-a", title: "The personal a", match: /personal a\b|why.*\ba\b.*(person|people)/, blocks: [
    t("When the object of a verb is a specific person or your pet, put a in front."),
    say("Veo a mi hermano.", "I see my brother."),
    say("Veo la tele.", "I watch TV. No person, no a."),
    t("Tener skips it: tengo dos hermanos."),
  ]},
  { id: "muy-mucho", title: "Muy or mucho", match: /\bmuy\b.*\bmucho\b|\bmucho\b.*\bmuy\b/, blocks: [
    t("Muy goes before adjectives and adverbs. Mucho goes with verbs and nouns, and agrees with nouns."),
    say("Es muy caro.", "It's very expensive."),
    say("Trabajo mucho.", "I work a lot."),
    say("Hay mucha gente.", "There are a lot of people."),
  ]},
  { id: "pronouns", title: "Lo, la, le", match: /\b(object|direct|indirect) pronouns?\b|\blo\b.*\ble\b|\ble\b.*\blo\b|se lo\b/, blocks: [
    t("Lo and la replace the thing. Le replaces the person who receives it. They go before the verb, or stuck to an infinitive."),
    say("Lo compro.", "I'm buying it."),
    say("Le doy el libro.", "I give him or her the book."),
    say("Se lo doy.", "I give it to him or her. Le turns into se before lo or la."),
    say("Quiero comprarlo.", "I want to buy it."),
  ]},
  { id: "pronunciation", title: "Pronunciation", match: /pronounc|pronunciation|roll.*\br\b|\brr\b|\b(theta|lisp)\b/, blocks: [
    { t: "table", rows: [["a e i o u", "always short and clean, one sound each"], ["h", "silent: hola is ola"], ["j, ge, gi", "a raspy h: jamón, gente"], ["ll, y", "like the y in yes, roughly"], ["ñ", "ny, as in canyon"], ["b, v", "the same sound"], ["z, ce, ci", "th in most of Spain, s in Latin America"], ["r", "one tap, like the tt in American butter"], ["rr", "a full roll"]] },
    say("El perro de San Roque no tiene rabo.", "The dog of San Roque has no tail. The classic rolled r drill."),
  ]},
  { id: "tenses", title: "The tenses that matter", match: /\btenses\b|which tense/, blocks: [
    t("With these you can hold any conversation. Using hablar, in the yo form:"),
    { t: "table", rows: [["hablo", "I speak"], ["estoy hablando", "I'm speaking now"], ["he hablado", "I have spoken"], ["hablé", "I spoke"], ["hablaba", "I used to speak"], ["voy a hablar", "I'm going to speak"], ["hablaría", "I would speak"]] },
    t("Ask me to conjugate any verb and I'll give you the full table."),
  ]},
  { id: "time", title: "Telling the time", match: /tell(ing)?( the)? time|say the time/, blocks: [
    say("Es la una.", "It's one o'clock."),
    say("Son las tres y media.", "It's half past three."),
    say("Son las ocho menos cuarto.", "It's a quarter to eight."),
    say("Quedamos a las nueve.", "Let's meet at nine."),
  ]},
  { id: "numbers", list: true, title: "Numbers", match: new RegExp(`${list("numbers|numeros|numbers (?:from )?(?:1|one) to (?:10|ten|20|twenty|100)").source}|^(?:how (?:do (?:i|you)|to) |teach me (?:how )?to )?count(?:ing)?(?: (?:from (?:1|one) )?to (?:10|ten|20|twenty|100|a hundred))?(?: in spanish)?$`), blocks: [
    { t: "table", title: "1 to 10", rows: [["uno", "1"], ["dos", "2"], ["tres", "3"], ["cuatro", "4"], ["cinco", "5"], ["seis", "6"], ["siete", "7"], ["ocho", "8"], ["nueve", "9"], ["diez", "10"]] },
    { t: "table", title: "11 to 20", rows: [["once", "11"], ["doce", "12"], ["trece", "13"], ["catorce", "14"], ["quince", "15"], ["dieciséis", "16"], ["diecisiete", "17"], ["dieciocho", "18"], ["diecinueve", "19"], ["veinte", "20"]] },
    t("From 21 to 29 it's one word: veintiuno. From 31 on, three: treinta y uno. Before a noun, uno shortens: un café, veintiún años."),
    t("Any other number, just ask: how do I say 47?"),
  ]},
  { id: "days", list: true, title: "Days of the week", match: list("days(?: of the week)?|weekdays|dias de la semana"), blocks: [
    { t: "table", rows: [["lunes", "Monday"], ["martes", "Tuesday"], ["miércoles", "Wednesday"], ["jueves", "Thursday"], ["viernes", "Friday"], ["sábado", "Saturday"], ["domingo", "Sunday"]] },
    t("No capital letter, and no en: on Monday is el lunes, on Mondays is los lunes."),
    say("Nos vemos el viernes.", "See you on Friday."),
  ]},
  { id: "months", list: true, title: "Months and seasons", match: list("months(?: of the year)?|seasons(?: of the year)?|months and seasons|meses(?: del ano)?|estaciones del ano"), blocks: [
    { t: "table", title: "Months", rows: [["enero", "January"], ["febrero", "February"], ["marzo", "March"], ["abril", "April"], ["mayo", "May"], ["junio", "June"], ["julio", "July"], ["agosto", "August"], ["septiembre", "September"], ["octubre", "October"], ["noviembre", "November"], ["diciembre", "December"]] },
    { t: "table", title: "Seasons", rows: [["la primavera", "spring"], ["el verano", "summer"], ["el otoño", "autumn, fall"], ["el invierno", "winter"]] },
    t("Months go without a capital letter. Dates take de twice: el 3 de mayo de 2026."),
  ]},
  { id: "colours", list: true, title: "Colours", match: list("colou?rs|colores"), blocks: [
    { t: "table", rows: [["rojo", "red"], ["azul", "blue"], ["verde", "green"], ["amarillo", "yellow"], ["negro", "black"], ["blanco", "white"], ["gris", "grey"], ["marrón", "brown"], ["naranja", "orange"], ["rosa", "pink"], ["morado", "purple"]] },
    t("They go after the noun, and the ones in -o change with it: un coche rojo, una camisa roja. In Mexico, brown is usually café."),
  ]},
];
