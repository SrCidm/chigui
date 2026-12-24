import { loose } from "../engine/text";
/** word = other spellings | origin en | origin es | meaning en | meaning es. Words people meet everywhere and no translator explains. */
const SRC = `
inshallah = inshalá = inshaallah = insha allah = insh'allah = إن شاء الله|Arabic|árabe|God willing, hopefully. Said about anything in the future, and sometimes as a polite no. Spanish ojalá comes from a similar Arabic expression.|Si Dios quiere, ojalá. Se dice de cualquier cosa futura, y a veces es un «no» educado. Nuestro «ojalá» viene de una expresión árabe parecida.
mashallah = mashalá = masha allah = ما شاء الله|Arabic|árabe|What God has willed. Said when you admire something or someone, so the praise doesn't bring bad luck.|Lo que Dios ha querido. Se dice al admirar algo o a alguien, para que el elogio no traiga mala suerte.
alhamdulillah = hamdulillah = الحمد لله|Arabic|árabe|Praise be to God, thank God. Also a normal answer to how are you.|Alabado sea Dios, gracias a Dios. También es una respuesta normal a «¿cómo estás?».
wallah = والله|Arabic|árabe|I swear, for real.|Te lo juro, de verdad.
yalla = yallah = يلا|Arabic|árabe|Come on, let's go.|Venga, vamos.
habibi = habibti = حبيبي|Arabic|árabe|My dear, my love. Also friendly between friends. Habibti to a woman.|Mi amor, cariño. También se usa entre amigos. Habibti a una mujer.
salam = salaam = salam aleikum = assalamu alaikum = السلام عليكم|Arabic|árabe|Peace be upon you: hello. The answer is wa aleikum salam.|La paz sea contigo: hola. Se responde wa aleikum salam.
shukran = شكرا|Arabic|árabe|Thank you.|Gracias.
khoya = khouya = خويا|Moroccan Arabic|árabe marroquí|My brother, used like bro.|Mi hermano, como «tío» o «bro».
halal = حلال|Arabic|árabe|Allowed under Islamic law. On food: prepared following its rules.|Permitido por la ley islámica. En comida: preparada según sus normas.
haram = حرام|Arabic|árabe|Forbidden under Islamic law.|Prohibido por la ley islámica.
ojalá = ojala|Spanish|español|Hopefully, if only. From Arabic. It takes the subjunctive: ojalá venga.|Expresa un deseo fuerte. Viene del árabe y pide subjuntivo: ojalá venga.
hygge|Danish|danés|Cosy comfort with people you like, candles optional.|Bienestar acogedor con gente querida, con velas si se puede.
schadenfreude|German|alemán|Joy at someone else's misfortune.|Alegría por la desgracia ajena.
wanderlust|German|alemán|A strong urge to travel.|Ganas intensas de viajar.
zeitgeist|German|alemán|The spirit of the times.|El espíritu de la época.
saudade|Portuguese|portugués|A deep longing for someone or something far away or gone.|Añoranza profunda de alguien o algo que está lejos o ya no está.
obrigado = obrigada|Portuguese|portugués|Thank you. Obrigada if you are a woman.|Gracias. Obrigada si eres mujer.
déjà vu = deja vu|French|francés|The feeling of having lived this moment before.|La sensación de haber vivido ya este momento.
rendez-vous = rendezvous|French|francés|A meeting or appointment.|Una cita o un encuentro.
bon voyage|French|francés|Have a good trip.|Buen viaje.
c'est la vie|French|francés|That's life.|Así es la vida.
rsvp = répondez s'il vous plaît|French|francés|Please reply: say whether you're coming.|Se ruega respuesta: di si vas a ir.
ciao|Italian|italiano|Hi and bye, both.|Hola y adiós, las dos cosas.
dolce far niente|Italian|italiano|The sweetness of doing nothing.|El placer de no hacer nada.
prego|Italian|italiano|You're welcome, go ahead, here you are.|De nada, adelante, aquí tiene.
ikigai = 生き甲斐|Japanese|japonés|A reason to get up in the morning.|Una razón para levantarse por la mañana.
wabi-sabi = wabi sabi|Japanese|japonés|Beauty in what is imperfect and worn.|La belleza de lo imperfecto y gastado.
senpai|Japanese|japonés|An older or more senior schoolmate or colleague.|Un compañero mayor o con más experiencia.
arigato = arigatou = ありがとう|Japanese|japonés|Thank you.|Gracias.
itadakimasu = いただきます|Japanese|japonés|Said before eating, to give thanks for the food.|Se dice antes de comer, para agradecer la comida.
omakase|Japanese|japonés|I leave it to you: the chef chooses your meal.|Lo dejo en tus manos: el chef elige lo que comes.
oppa|Korean|coreano|Older brother, said by a woman. Also to a boyfriend or an older male friend.|Hermano mayor, dicho por una mujer. También a su novio o a un amigo mayor.
aegyo|Korean|coreano|Acting cute on purpose.|Hacerse el adorable a propósito.
hakuna matata|Swahili|suajili|No problem, no worries.|No hay problema.
ubuntu|Zulu and Xhosa|zulú y xhosa|I am because we are: shared humanity.|Soy porque somos: humanidad compartida.
namaste|Hindi and Sanskrit|hindi y sánscrito|A respectful hello and goodbye.|Un saludo y una despedida respetuosos.
karma|Sanskrit|sánscrito|The idea that your actions come back to you.|La idea de que tus actos vuelven a ti.
shalom = שלום|Hebrew|hebreo|Peace. Also hello and goodbye.|Paz. También hola y adiós.
chutzpah|Yiddish|yidis|Nerve, sometimes admirable, sometimes not.|Descaro, a veces admirable y a veces no.
lagom|Swedish|sueco|Just the right amount.|Ni mucho ni poco: lo justo.
fomo|English|inglés|Fear of missing out.|Miedo a perderte algo.
asap|English|inglés|As soon as possible.|Lo antes posible.
fyi|English|inglés|For your information.|Para que lo sepas.
`;
export interface WorldWord { word: string; from: { en: string; es: string }; means: { en: string; es: string } }
const map = new Map<string, WorldWord>();
export const WORLD: WorldWord[] = SRC.trim().split("\n").map((l) => {
  const [w, fe, fs, me, ms] = l.split("|"), all = w.split(" = "), item = { word: all[0], from: { en: fe, es: fs }, means: { en: me, es: ms } };
  all.forEach((x) => map.set(loose(x), item)); return item;
});
export const worldWord = (s: string) => map.get(loose(s));
