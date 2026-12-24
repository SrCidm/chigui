export interface Turn {
  /** What the other person says. */ es: string; en: string;
  /** What the learner should try to do. */ goal: string;
  sample: string; sampleMx?: string;
  /** Matched against the normalised reply. Any hit counts. */ accept: RegExp[];
}
export interface Scene { id: string; title: string; who: string; intro: string; level: 1 | 2 | 3; turns: Turn[]; end: string }

export const SCENES: Scene[] = [
  { id: "bar", title: "Order at a tapas bar", who: "Paco, behind the bar", level: 1, intro: "It's loud, the floor is sticky and Paco has no time.",
    end: "Paco shouts «¡gracias, chavales!» and rings the tip bell. You can feed yourself in Spanish.",
    turns: [
      { es: "¡Buenas! ¿Qué te pongo?", en: "Hi! What can I get you?", goal: "Order a drink.", sample: "Hola, ¿me pones una caña?", sampleMx: "Hola, ¿me da una cerveza?", accept: [/\b(cana|cerveza|agua|vino|cafe|refresco|zumo|jugo|coca|tinto|chela|copa|clara|te)\b/] },
      { es: "Marchando. ¿Y para picar?", en: "Coming up. And a bite to eat?", goal: "Order some food, or ask what he recommends.", sample: "¿Qué me recomiendas?", accept: [/recomiend/, /\b(tortilla|jamon|queso|croquetas?|patatas|bravas|aceitunas|pan|racion|tapa|tapas|bocadillo|calamares|gambas|ensalada|nada)\b/] },
      { es: "La tortilla está de muerte. ¿Con cebolla o sin cebolla?", en: "The omelette is to die for. With or without onion?", goal: "Choose. Wars have started over this.", sample: "Con cebolla, por favor.", accept: [/\b(con|sin)\b/] },
      { es: "¡Bien dicho! ¿Algo más?", en: "Well said! Anything else?", goal: "Say no thanks, and ask for the bill.", sample: "Nada más, gracias. ¿Me cobras?", accept: [/\b(nada|no|cuenta|cobras?|otra|otro|debo)\b/] },
      { es: "Son ocho con cincuenta. ¿Efectivo o tarjeta?", en: "That's eight fifty. Cash or card?", goal: "Say how you'll pay.", sample: "Con tarjeta, por favor.", accept: [/\b(tarjeta|efectivo|movil|cash)\b/] },
    ]},
  { id: "meet", title: "Meet someone new", who: "Lucía, at a party", level: 1, intro: "You know nobody here. Lucía walks up.",
    end: "Lucía adds you to the group chat. In Spain that is basically a passport.",
    turns: [
      { es: "¡Hola! Soy Lucía. ¿Y tú?", en: "Hi! I'm Lucía. And you?", goal: "Say your name.", sample: "Hola, me llamo Sam. Encantado.", accept: [/\bme llamo \w+/, /\bsoy \w+/, /\bmi nombre es \w+/] },
      { es: "¡Encantada! ¿De dónde eres?", en: "Nice to meet you! Where are you from?", goal: "Say where you're from. Origin takes ser.", sample: "Soy de Irlanda.", accept: [/\bsoy (de )?\w+/, /\bvengo de \w+/] },
      { es: "¡Qué guay! ¿Y a qué te dedicas?", en: "Cool! And what do you do?", goal: "Say your job. No un or una in front of it.", sample: "Soy diseñador.", accept: [/\bsoy \w+/, /\btrabajo\b/, /\bestudio\b/, /\bme dedico\b/, /\bestoy (en paro|buscando)/] },
      { es: "¿Y qué te gusta hacer en tu tiempo libre?", en: "And what do you like doing in your free time?", goal: "Say something you like.", sample: "Me gusta bailar y ver películas.", accept: [/\bme (gusta|gustan|encanta|encantan|mola|molan)\b/] },
      { es: "¡A mí también! Oye, ¿tomamos algo?", en: "Me too! Hey, shall we get a drink?", goal: "Accept, or say no nicely.", sample: "¡Venga, vamos!", accept: [/\b(si|venga|vale|vamos|claro|perfecto|genial|lo siento|no puedo|gracias|sale|otro dia)\b/] },
    ]},
  { id: "way", title: "Ask for directions", who: "A lady with a shopping trolley", level: 1, intro: "Your phone just died. She knows every street.",
    end: "She walks you to the corner anyway. They always do.",
    turns: [
      { es: "¿Te puedo ayudar en algo?", en: "Can I help you with anything?", goal: "Say you're lost, or ask where something is.", sample: "Sí, ¿dónde está la estación?", accept: [/\bdonde (esta|queda|hay)\b/, /\bperdid[oa]\b/, /\bcomo (llego|voy)\b/, /\bbusco\b/, /\bhay (un|una)\b/] },
      { es: "Uy, está cerca. Sigue todo recto y gira a la izquierda.", en: "Oh, it's close. Go straight on and turn left.", goal: "Check you understood: straight, then left?", sample: "¿Todo recto y a la izquierda?", accept: [/\b(recto|izquierda|derecho)\b/, /\bpuedes? repetir\b/, /\bmas despacio\b/] },
      { es: "Eso es. Son diez minutos andando.", en: "That's it. It's ten minutes on foot.", goal: "Ask if there's a bus.", sample: "¿Hay algún autobús?", accept: [/\b(autobus|bus|metro|taxi|camion)\b/] },
      { es: "Sí, el cuarenta y dos, pero tarda más. ¿De dónde vienes?", en: "Yes, the 42, but it takes longer. Where do you come from?", goal: "Answer her. Small talk is the toll.", sample: "Vengo de Londres, estoy de vacaciones.", accept: [/\b(vengo|soy|de vacaciones)\b/] },
      { es: "¡Qué bonito! Pues que lo pases bien, cariño.", en: "How lovely! Well, have a good time, dear.", goal: "Thank her and say goodbye.", sample: "Muchas gracias, ¡hasta luego!", accept: [/\bgracias\b/, /\bhasta\b/, /\badios\b/, /\bigualmente\b/] },
    ]},
  { id: "shop", title: "Buy a shirt", who: "Marta, shop assistant", level: 2, intro: "You spilled wine at Paco's bar. You need a shirt.",
    end: "Marta says it suits you. She says that to everyone, but still.",
    turns: [
      { es: "Hola, ¿necesitas ayuda?", en: "Hi, do you need help?", goal: "Say you're looking for a shirt.", sample: "Sí, busco una camisa.", accept: [/\b(busco|quiero|necesito|quisiera|estoy buscando)\b/] },
      { es: "Claro. ¿De qué color la quieres?", en: "Sure. What colour do you want?", goal: "Give a colour. It agrees: blanca, negra.", sample: "La quiero blanca o azul.", accept: [/\b(blanc|negr|azul|roj|verde|gris|amarill|marron|rosa|naranja|cualquier|igual)/] },
      { es: "¿Y qué talla usas?", en: "And what size are you?", goal: "Give a size.", sample: "La mediana, creo.", accept: [/\b(mediana|pequena|grande|talla|ese|eme|ele|m|s|l|xl|\d\d|treinta|cuarenta|no (lo )?se)\b/] },
      { es: "Aquí la tienes. El probador está al fondo.", en: "Here you go. The fitting room is at the back.", goal: "You tried it: say it's too big, or that it fits.", sample: "Me queda un poco grande.", accept: [/\bme (queda|quedan|va|gusta|encanta|la llevo)\b/, /\b(grande|pequena|perfecta|bien)\b/] },
      { es: "Te queda genial. ¿Te la llevas?", en: "It looks great on you. Are you taking it?", goal: "Ask the price or say you'll take it.", sample: "Sí, me la llevo. ¿Cuánto cuesta?", accept: [/\bme la llevo\b/, /\bcuanto\b/, /\b(si|no|vale|cara)\b/] },
    ]},
  { id: "hotel", title: "Fix a hotel problem", who: "Andrés, front desk, 2 a.m.", level: 2, intro: "The shower is cold and next door is having a party.",
    end: "Andrés gives you a room on the quiet side and a mint. Complaining politely is an advanced skill.",
    turns: [
      { es: "Recepción, buenas noches. ¿En qué puedo ayudarle?", en: "Front desk, good evening. How can I help?", goal: "Say there's a problem in your room.", sample: "Hola, tengo un problema con la ducha.", accept: [/\bproblema\b/, /\bno (funciona|hay|sale|va)\b/, /\b(ruido|ducha|agua fria|roto|rota)\b/] },
      { es: "Vaya, lo siento. ¿Qué pasa exactamente?", en: "Oh, I'm sorry. What's happening exactly?", goal: "There's no hot water.", sample: "No hay agua caliente.", accept: [/\bagua\b/, /\bno (funciona|hay|sale)\b/, /\b(fria|caliente|ruido)\b/] },
      { es: "Entiendo. ¿Cuál es su número de habitación?", en: "I see. What's your room number?", goal: "Give a room number.", sample: "La doscientos cuatro.", accept: [/\d/, /\b(cien|ciento|doscientos|trescientos|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\b/] },
      { es: "Ahora no hay técnico. Puedo cambiarle de habitación.", en: "There's no technician now. I can move you to another room.", goal: "Accept, and ask for a quiet one.", sample: "Perfecto. ¿Puede ser una tranquila?", accept: [/\b(perfecto|si|vale|bien|tranquila|silenciosa|gracias|genial|de acuerdo)\b/] },
      { es: "Por supuesto. Le doy la trescientos diez. ¿Algo más?", en: "Of course. I'll give you 310. Anything else?", goal: "Ask what time breakfast is.", sample: "¿A qué hora es el desayuno?", accept: [/\bdesayuno\b/, /\bque hora\b/, /\bnada mas\b/, /\bgracias\b/] },
    ]},
  { id: "plans", title: "Make plans with a friend", who: "Dani, by voice note", level: 3, intro: "Dani answers in three seconds and agrees to everything. Pin him down.",
    end: "Plan made. Dani will be twenty minutes late, which counts as on time.",
    turns: [
      { es: "¡Eh! ¿Qué haces este finde?", en: "Hey! What are you up to this weekend?", goal: "Say what you're going to do: voy a…", sample: "No sé, voy a descansar. ¿Y tú?", accept: [/\bvoy a\b/, /\bnada\b/, /\bno (lo )?se\b/, /\btengo que\b/, /\bestoy libre\b/, /\bquiero\b/] },
      { es: "Podríamos ir a la playa el sábado. ¿Te apetece?", en: "We could go to the beach on Saturday. Fancy it?", goal: "Say you'd love to: me encantaría.", sample: "¡Me encantaría! ¿A qué hora quedamos?", accept: [/\bme (encantaria|apetece|parece|gustaria|encanta)\b/, /\b(si|claro|venga|vale|dale)\b/, /\bque hora\b/] },
      { es: "¿A las once en la estación?", en: "At eleven at the station?", goal: "Suggest a different time: ¿mejor a las…?", sample: "¿Mejor a las doce?", accept: [/\ba las? \w+/, /\bmejor\b/, /\bmas tarde\b/] },
      { es: "Hecho. Si llueve, ¿qué hacemos?", en: "Done. If it rains, what do we do?", goal: "Give a plan B: si llueve, vamos a…", sample: "Si llueve, vamos al cine.", accept: [/\bvamos\b/, /\bpodemos\b/, /\bpodriamos\b/, /\b(cine|casa|museo|bar)\b/] },
      { es: "Perfecto. ¿Quieres que lleve algo?", en: "Perfect. Do you want me to bring anything?", goal: "Use the subjunctive: quiero que traigas…", sample: "Sí, quiero que traigas la música.", accept: [/\bque traigas\b/, /\btrae\b/, /\bnada\b/, /\bno hace falta\b/, /\btraer\b/] },
    ]},
];
