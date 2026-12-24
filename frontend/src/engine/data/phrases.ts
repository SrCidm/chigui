/**
 * english = alias = alias | spanish (Spain, or everywhere) | Latin America if different, or empty | note or empty | tags
 * tags: slang, basic, food, travel, feel, social
 */
export const PHRASES_SRC = `
hello = hi = hey|Hola|||basic
good morning|Buenos días||Until lunch, and in Spain lunch is late.|basic
good afternoon|Buenas tardes|||basic
good night = good evening|Buenas noches||Works as a greeting and as a goodbye.|basic
goodbye = bye|Adiós||Hasta luego sounds friendlier, even if you never see them again.|basic
see you later = see you|Hasta luego|Nos vemos||basic
see you tomorrow|Hasta mañana|||basic
how are you = how are you doing|¿Cómo estás?||With strangers and older people: ¿cómo está?|basic
what's up = how's it going = what is up = sup|¿Qué tal?|¿Cómo va?|¿Qué pasa, tío? among friends in Spain. Mexico: ¿qué onda? Colombia: ¿qué más?|basic slang
i'm fine = i am fine = i'm good = i'm doing well|Estoy bien||Never estoy bueno, which means I'm hot.|basic
nice to meet you = pleased to meet you|Encantado|Mucho gusto|Encantada if you are a woman.|basic
thank you = thanks|Gracias|||basic
thank you very much = thanks a lot = thank you so much|Muchas gracias|||basic
you're welcome = you are welcome = no problem|De nada|||basic
please|Por favor|||basic
it's okay = it's fine = no worries = don't worry about it|No pasa nada|||social basic
i need help = can you help me = help me|Necesito ayuda|||travel basic
excuse me|Perdona|Disculpa|Perdone if you want to be formal.|basic
i'm sorry = sorry = i am sorry|Lo siento||Perdona is enough for a small bump. Lo siento is for real apologies.|basic
i don't understand|No entiendo|||basic
i don't know|No lo sé|No sé|Ni idea is the casual one.|basic
do you speak english|¿Hablas inglés?|||basic travel
i speak a little spanish|Hablo un poco de español|||basic
can you repeat that = can you repeat = say that again|¿Puedes repetir?|¿Puede repetir?|Mexico: ¿mande?|basic
more slowly please = slower please = speak slower|Más despacio, por favor|||basic
what does that mean|¿Qué significa eso?|||basic
how do you say that in spanish|¿Cómo se dice eso en español?|||basic
what's your name = what is your name|¿Cómo te llamas?|||basic social
my name is|Me llamo…|||basic social
where are you from|¿De dónde eres?|||basic social
i'm from|Soy de…||Origin always takes ser.|basic social
how old are you|¿Cuántos años tienes?||You have years in Spanish, you are not them.|basic social
what do you do = what do you do for a living = what's your job|¿A qué te dedicas?||Far more natural than ¿cuál es tu trabajo?|social
i live in|Vivo en…|||basic social
congratulations = congrats|¡Enhorabuena!|¡Felicidades!|In Spain, felicidades is mostly for birthdays.|social
happy birthday|¡Feliz cumpleaños!|||social
merry christmas|¡Feliz Navidad!|||social
happy new year|¡Feliz Año Nuevo!|||social
good luck|¡Suerte!||To an actor: ¡mucha mierda!|social
bless you|¡Salud!||In Spain you also hear ¡Jesús!|social
cheers|¡Salud!|||food social
enjoy your meal = bon appetit|¡Que aproveche!|¡Buen provecho!||food
have a good trip|¡Buen viaje!|||travel
get well soon|¡Que te mejores!|||social
welcome|Bienvenido||Bienvenida to a woman, bienvenidos to a group.|basic
i love you|Te quiero|Te amo|Te quiero covers partners, family and friends. Te amo is heavier in Spain.|feel
i miss you|Te echo de menos|Te extraño||feel
i like it|Me gusta||For several things: me gustan.|feel
i like you|Me gustas||Romantic. For friends: me caes bien.|feel
i'm hungry = i am hungry|Tengo hambre||Starving is me muero de hambre.|feel food
i'm thirsty = i am thirsty|Tengo sed|||feel food
i'm hot = i am hot|Tengo calor||Estoy caliente means I'm horny. You have been warned.|feel
i'm cold = i am cold|Tengo frío|||feel
i'm sleepy = i am sleepy|Tengo sueño|||feel
i'm scared = i'm afraid = i am scared|Tengo miedo|||feel
i'm in a hurry = i'm in a rush|Tengo prisa|||feel
you're right = you are right|Tienes razón|||social
i'm embarrassed = i am embarrassed = how embarrassing|Qué vergüenza|Qué pena|Embarazada means pregnant. Classic trap.|feel
i'm excited = i am excited|Tengo muchas ganas||Never estoy excitado, unless you mean that.|feel
i'm looking forward to it = i can't wait|Tengo muchas ganas|||feel
i'm bored = i am bored|Me aburro||Estoy aburrido works. Soy aburrido says you are boring.|feel
i'm exhausted = i'm knackered = i'm dead tired = i'm really tired|Estoy hecho polvo|Estoy muerto|Hecha polvo if you are a woman.|slang feel
i'm broke = i am broke = i have no money|Estoy sin blanca|Ando sin plata|Also in Spain: no tengo un duro, from an old coin. Mexico: ando sin lana.|slang
where is the nearest pharmacy|¿Dónde está la farmacia más cercana?|||travel
i'm hungover = i am hungover = i have a hangover|Tengo resaca||Mexico: estoy crudo. Colombia: estoy enguayabado. Venezuela: estoy enratonado.|slang feel
i don't feel well = i feel sick|No me encuentro bien|No me siento bien||feel travel
i'm joking = i'm kidding = just kidding|Es broma|||social
i don't care|Me da igual||Ruder: me importa un pimiento.|slang
i don't feel like it|No me apetece|No tengo ganas|Mexico: no se me antoja.|social
i'm fed up = i've had enough|Estoy harto||Harta if you are a woman.|feel
don't worry|No te preocupes|||social
calm down = relax|Tranquilo|Cálmate|Tranquila to a woman.|social
hurry up|¡Date prisa!|¡Apúrate!||social
let's go|¡Vamos!|¡Vámonos!||basic
come on|¡Venga!|¡Dale!|Venga is also how Spaniards end phone calls. Mexico: ¡ándale!|slang
wait a moment = one moment = just a moment = hold on|Un momento|||basic
be careful = watch out|¡Cuidado!|||travel
help|¡Socorro!|¡Auxilio!||travel
call the police|Llama a la policía|||travel
call an ambulance|Llama a una ambulancia||The emergency number is 112 in Spain and 911 in Mexico.|travel
i need a doctor|Necesito un médico|||travel
i'm lost = i am lost|Me he perdido|Me perdí||travel
where is the bathroom = where's the bathroom = where is the toilet = where's the toilet|¿Dónde está el baño?|||travel basic
where is the station|¿Dónde está la estación?|||travel
how do i get to|¿Cómo llego a…?|||travel
is it far|¿Está lejos?|||travel
turn left|Gira a la izquierda|Dobla a la izquierda||travel
turn right|Gira a la derecha|Dobla a la derecha||travel
go straight = go straight on|Sigue todo recto|Sigue derecho||travel
a ticket to|Un billete para…|Un boleto para…||travel
i have a reservation = i have a booking|Tengo una reserva|Tengo una reservación||travel
how much is it = how much does it cost = how much is this|¿Cuánto cuesta?||In a bar: ¿qué te debo?|basic travel
it's too expensive = that's too expensive|Es demasiado caro|||travel
can i pay by card = do you take cards|¿Puedo pagar con tarjeta?|||travel food
i'm just looking|Solo estoy mirando|||travel
can i try it on|¿Me lo puedo probar?|||travel
the bill please = can i have the bill = check please = the check please = can i get the check|La cuenta, por favor|||food
a table for two|Una mesa para dos|||food
a beer please = can i have a beer = can i get a beer|¿Me pones una caña?|¿Me da una cerveza?|In Spain you ask them to put you one. Puedo tener sounds like English in disguise.|food slang
can i have = can i get = order food = how do i order food = how to order food = order at a bar = order in a restaurant|¿Me pones…?|¿Me da…?|Skip puedo tener. Nobody orders that way.|food
a coffee with milk please|Un café con leche, por favor|||food
what do you recommend|¿Qué me recomiendas?|||food
i'm vegetarian = i am vegetarian|Soy vegetariano||Vegetariana if you are a woman. Say sin jamón too, just in case.|food
i'm allergic to = i am allergic to|Soy alérgico a…||Alérgica if you are a woman.|food travel
it's delicious = this is delicious|Está buenísimo|Está riquísimo|Estar, because you mean this plate right now.|food
i'm full = i am full|Estoy lleno||Llena if you are a woman.|food
what time is it|¿Qué hora es?|||basic
i agree|Estoy de acuerdo|||social
of course|Claro|||basic
really|¿En serio?||Mexico: ¿neta?|slang
no way = you're kidding|¡Qué dices!|¡No puede ser!|Mexico: ¡no manches!|slang
what a shame = that's a shame = what a pity|Qué pena|Qué lástima||social
how cool = that's cool = cool = awesome = that's awesome = that's great|¡Qué guay!|¡Qué chévere!|Mexico: ¡qué padre! Argentina: ¡qué copado! Colombia: ¡qué bacano!|slang
it's amazing = that's amazing = it's fucking awesome = that's badass|¡Es la leche!|¡Está buenísimo!|The Spanish one is literally: it's the milk. Mexico, vulgar: ¡está poca madre!|slang
okay = ok = alright|Vale|Está bien|Vale means okay, got it, deal and stop. Often twice in a row. Mexico: sale. Colombia and Argentina: dale.|slang basic
dude = bro = mate = buddy = man|Tío|Amigo|Tía to a woman. Mexico: güey. Argentina: che, boludo. Colombia: parce. Venezuela: pana. Chile: weón, which is vulgar.|slang
friends = my friends = the lads = my crew|Los colegas|Los amigos|Mexico: los cuates. Venezuela: los panas.|slang
to party = going out = to go out partying|Salir de fiesta|Ir de fiesta|Colombia and Venezuela: ir de rumba. Mexico: ir de antro.|slang
let's have a drink = let's go for a drink = want to grab a drink|¿Tomamos algo?|¿Vamos por unas cervezas?|Mexico: ¿vamos por unas chelas?|slang social
what are you up to = what are you doing|¿Qué haces?|||social
are you free tonight = are you free later|¿Estás libre esta noche?|||social
i'm on my way = on my way = i'm coming|Voy para allá|Ya voy para allá|When someone calls you: ya voy. Never vengo.|social
i'm late = sorry i'm late|Llego tarde|||social
it doesn't matter = never mind|No importa|||social
it's up to you|Como quieras|||social
it depends|Depende|||social
that sucks = it sucks|Qué mierda|Qué mala onda|Vulgar. Milder: qué rollo.|slang
what a mess|Vaya lío|Qué lío|Mexico: qué desmadre.|slang
it's a piece of cake = it's easy = piece of cake|Está chupado|Es pan comido|The Spanish one is literally: it's sucked.|slang
that's bullshit = bullshit|Eso es una chorrada|Son puras mentiras|Mexico, vulgar: son puras mamadas.|slang
shut up|Cállate||Rude. With friends in disbelief: ¡anda ya!|slang
leave me alone|Déjame en paz|||social
damn = shit|¡Joder!|¡Carajo!|Both are vulgar. Every Spaniard says joder hourly.|slang
i screwed up = i messed up|La he cagado|Metí la pata|The one from Spain is vulgar. Milder there: he metido la pata. Mexico: la regué.|slang
i put my foot in it|He metido la pata|Metí la pata|Literally: I put the paw in.|slang
i'm freaking out|Estoy flipando|Estoy alucinando||slang
he's crazy = you're crazy = you are crazy|Estás como una cabra|Está loco|Literally: like a goat.|slang
it's raining cats and dogs = it's pouring|Está lloviendo a cántaros|||social
once in a blue moon|De Pascuas a Ramos|Cada muerte de obispo|Literally: every time a bishop dies.|slang
to stand someone up = he stood me up = she stood me up|Dejar plantado|||slang
to have a sweet tooth = i have a sweet tooth|Soy muy goloso||Golosa if you are a woman.|food
to pull an all nighter|Pasar la noche en vela|||slang
i'm going to bed|Me voy a la cama|||social
sweet dreams|Que sueñes con los angelitos|||feel
long time no see|¡Cuánto tiempo!|¡Tanto tiempo!||social
make yourself at home|Estás en tu casa|||social
what do you think|¿Qué te parece?||For an opinion: ¿qué opinas?|social
i have no idea = no idea = no clue|Ni idea||Stronger: no tengo ni puñetera idea.|slang
i work from home|Teletrabajo|Trabajo desde casa||social
i'm learning spanish = i am learning spanish|Estoy aprendiendo español|||basic
how do you spell it|¿Cómo se escribe?|||basic
the wifi password = what's the wifi password = what is the wifi password|¿Cuál es la clave del wifi?||Wifi is said güifi in Spain and guaifai in Mexico.|travel
`;
