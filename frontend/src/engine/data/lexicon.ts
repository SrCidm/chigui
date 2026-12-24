/**
 * english/alias | spanish | kind [| note]
 * Kinds: m, f nouns · fe feminine noun that takes "el" (el agua) · "!" suffix = person (takes personal "a")
 *        s adjective with ser · e adjective with estar · x anything else
 */
export const LEXICON_SRC = `
water|agua|fe|Feminine, but it takes el in the singular: el agua fría, las aguas.
beer|cerveza|f|In Spain order una caña for a small draught one. In Mexico, una chela.
wine|vino|m|Tinto is red, blanco is white.
coffee|café|m|In Spain: solo (black), cortado (a dash of milk), con leche.
tea|té|m
milk|leche|f
juice|zumo|m|Zumo in Spain, jugo in Latin America.
ice|hielo|m
bread|pan|m
cheese|queso|m
ham|jamón|m
meat|carne|f
chicken|pollo|m
fish|pescado|m|Pescado is fish on a plate. A fish that is still swimming is un pez.
egg|huevo|m
rice|arroz|m
potato|patata|f|Patata in Spain, papa in Latin America.
tomato|tomate|m
salad|ensalada|f
soup|sopa|f
fruit|fruta|f
apple|manzana|f
orange|naranja|f
lemon|limón|m
sugar|azúcar|m
salt|sal|f
oil|aceite|m
sandwich|bocadillo|m|Bocadillo is on a baguette. Sliced bread makes it un sándwich.
dessert|postre|m
ice cream|helado|m
chocolate|chocolate|m
breakfast|desayuno|m
lunch|comida|f|In Spain la comida is around 2 or 3 in the afternoon.
dinner|cena|f
food|comida|f
menu|carta|f|La carta is the menu. El menú is usually the fixed-price set lunch.
bill/check|cuenta|f
tip|propina|f
table|mesa|f
chair|silla|f
plate/dish|plato|m
glass|vaso|m|Vaso for water, copa for wine.
bottle|botella|f
fork|tenedor|m
knife|cuchillo|m
spoon|cuchara|f
waiter|camarero|m!|Camarero in Spain, mesero in Mexico.
kitchen|cocina|f
restaurant|restaurante|m
bar|bar|m
house|casa|f
flat/apartment|piso|m|Piso in Spain, departamento in much of Latin America.
room/bedroom|habitación|f
bathroom/toilet/restroom|baño|m
door|puerta|f
window|ventana|f
key|llave|f
bed|cama|f
shower|ducha|f
towel|toalla|f
floor|suelo|m
street|calle|f
square|plaza|f
city|ciudad|f
town/village|pueblo|m
country|país|m
beach|playa|f
sea|mar|m
mountain|montaña|f
river|río|m
sun|sol|m
moon|luna|f
rain|lluvia|f
weather|tiempo|m|Tiempo is both time and weather.
time|tiempo|m|Tiempo is time in general. Clock time is la hora.
hour|hora|f
day|día|m|Ends in -a and is still masculine.
night|noche|f
week|semana|f
month|mes|m
year|año|m|Mind the ñ. Ano without it means anus.
morning|mañana|f
afternoon|tarde|f
birthday|cumpleaños|m
party|fiesta|f
holiday/vacation|vacaciones|f|Always plural: estoy de vacaciones.
trip|viaje|m
airport|aeropuerto|m
plane|avión|m
train|tren|m
station|estación|f
bus|autobús|m
car|coche|m|Coche in Spain, carro in much of Latin America.
taxi|taxi|m
bike/bicycle|bici|f
ticket|billete|m|Billete for transport in Spain, boleto in Latin America. A show needs una entrada.
suitcase|maleta|f
passport|pasaporte|m
map|mapa|m|Ends in -a and is still masculine.
hotel|hotel|m
shop/store|tienda|f
market|mercado|m
supermarket|supermercado|m
money|dinero|m
cash|efectivo|m
credit card|tarjeta de crédito|f
card|tarjeta|f
price|precio|m
bank|banco|m
pharmacy|farmacia|f
hospital|hospital|m
doctor|médico|m!
police|policía|f
school|escuela|f
university|universidad|f
library|biblioteca|f|Librería is a bookshop.
work/job|trabajo|m
office|oficina|f
boss|jefe|m!
meeting|reunión|f
company|empresa|f
computer|ordenador|m|Ordenador in Spain, computadora in Latin America.
phone/mobile|móvil|m|Móvil in Spain, celular in Latin America.
message|mensaje|m
letter|carta|f
photo|foto|f|Short for fotografía, so it is feminine.
problem|problema|m|Greek -ma words are masculine: el problema, el tema, el idioma.
question|pregunta|f
answer|respuesta|f
word|palabra|f
language|idioma|m
book|libro|m
newspaper|periódico|m
film/movie|película|f
song|canción|f
music|música|f
game|juego|m
video game|videojuego|m
football/soccer|fútbol|m
gym|gimnasio|m
shirt|camisa|f
t-shirt|camiseta|f
trousers/pants|pantalones|m
dress|vestido|m
shoe|zapato|m
jacket|chaqueta|f
hat|sombrero|m
bag|bolsa|f
wallet|cartera|f
clothes|ropa|f|Singular in Spanish: la ropa es cara.
size|talla|f
gift/present|regalo|m
thing|cosa|f
idea|idea|f
friend|amigo|m!
girlfriend|novia|f!
boyfriend|novio|m!
husband|marido|m!
wife|mujer|f!|Mi mujer is my wife. Esposa works too, and esposas also means handcuffs.
woman|mujer|f!
man|hombre|m!
child/kid/boy|niño|m!
girl|niña|f!
baby|bebé|m!
people|gente|f!|Singular in Spanish: la gente es maja.
family|familia|f!
mother/mum/mom|madre|f!
father/dad|padre|m!
parents|padres|m!|Parientes are relatives, not parents.
brother|hermano|m!
sister|hermana|f!
son|hijo|m!
daughter|hija|f!
grandmother/grandma|abuela|f!
grandfather/grandpa|abuelo|m!
neighbour/neighbor|vecino|m!
teacher|profesor|m!
student|estudiante|m!
dog|perro|m
cat|gato|m
bird|pájaro|m
horse|caballo|m
capybara|chigüire|m|Chigüire in Venezuela and Colombia, which is where my name comes from. Capibara and carpincho elsewhere.
tree|árbol|m
flower|flor|f
garden|jardín|m
head|cabeza|f
hand|mano|f|Ends in -o and is still feminine.
foot|pie|m
leg|pierna|f
arm|brazo|m
eye|ojo|m
mouth|boca|f
tooth|diente|m
stomach|estómago|m
back|espalda|f
heart|corazón|m
name|nombre|m
life|vida|f
love|amor|m
world|mundo|m
dream|sueño|m
noise|ruido|m
light|luz|f
hangover|resaca|f|Resaca in Spain, cruda in Mexico, guayabo in Colombia, ratón in Venezuela.
big/large|grande|s
small/little|pequeño|s
tall|alto|s
short|bajo|s|Bajo for people, corto for length.
long|largo|s
new|nuevo|s
old|viejo|s
young|joven|s
good|bueno|s
bad|malo|s
pretty|bonito|s
beautiful|precioso|s
ugly|feo|s
handsome|guapo|s
cheap|barato|s
expensive|caro|s
easy|fácil|s
difficult/hard|difícil|s
important|importante|s
interesting|interesante|s
funny|gracioso|s|Divertido is fun, gracioso is funny.
fun|divertido|s
boring|aburrido|s|Ser aburrido is to be boring. Estar aburrido is to be bored.
fast/quick|rápido|s
slow|lento|s
rich|rico|s|With food, rico means tasty.
poor|pobre|s
strong|fuerte|s
nice/friendly|simpático|s
intelligent/smart|inteligente|s
crazy|loco|e
red|rojo|s
blue|azul|s
green|verde|s
black|negro|s
white|blanco|s
yellow|amarillo|s
grey/gray|gris|s
brown|marrón|s
tired|cansado|e
happy|contento|e|Estoy contento for right now. Soy feliz for life in general.
sad|triste|e
angry|enfadado|e|Enfadado in Spain, enojado in Latin America.
bored|aburrido|e
sick/ill|enfermo|e
nervous|nervioso|e
busy|ocupado|e
ready|listo|e|Estar listo is ready. Ser listo is clever.
drunk|borracho|e
lost|perdido|e
married|casado|e
single|soltero|e
broken|roto|e
open|abierto|e
closed|cerrado|e
full|lleno|e
empty|vacío|e
clean|limpio|e
dirty|sucio|e
cold|frío|e
hot|caliente|e|For things you touch or eat. For yourself say tengo calor.
excited|emocionado|e|Never excitado, which means sexually aroused.
worried|preocupado|e
delicious|delicioso|e
pregnant|embarazada|e|Not embarrassed. That one is me da vergüenza.
success|éxito|m|Exit is salida.
exit|salida|f
bookshop/bookstore|librería|f|A library is una biblioteca.
folder|carpeta|f|A carpet is una alfombra.
pizza|pizza|f
burger|hamburguesa|f
cake|tarta|f|Tarta in Spain, pastel in Mexico, torta in much of South America.
cookie/biscuit|galleta|f
taco|taco|m|In Spain, un taco is also a swear word.
prawn/shrimp|gamba|f|Camarón in Latin America.
potato omelette/omelette|tortilla|f|In Spain it's a potato omelette. In Mexico it's the flat corn kind.
pen|boli|m|Boli in Spain, pluma in Mexico.
help|ayuda|f
fear|miedo|m
umbrella|paraguas|m
cinema|cine|m
museum|museo|m
weekend|fin de semana|m|Finde for short.
yes|sí|x|With an accent. Si without one means if.
no|no|x
please|por favor|x
today|hoy|x
tomorrow|mañana|x
yesterday|ayer|x
tonight|esta noche|x
now|ahora|x|In Mexico ahorita can mean now, soon or never.
later|luego|x
soon|pronto|x
always|siempre|x
never|nunca|x
sometimes|a veces|x
early|temprano|x
late|tarde|x
here|aquí|x
there|allí|x
near/close|cerca|x
far|lejos|x
left|izquierda|x
right|derecha|x|A la derecha is to the right. Derecho or recto is straight on.
straight on/straight ahead|todo recto|x
with|con|x
without|sin|x
and|y|x
or|o|x
but|pero|x
because|porque|x
also/too|también|x
very|muy|x
a lot|mucho|x
a little|un poco|x
more|más|x
less|menos|x
well|bien|x
maybe/perhaps|quizás|x
only/just|solo|x
again|otra vez|x
together|juntos|x
alone|solo|x
everything|todo|x
nothing|nada|x
someone|alguien|x
nobody|nadie|x
something|algo|x
who|quién|x
what|qué|x
when|cuándo|x
where|dónde|x
why|por qué|x|Two words and an accent to ask, porque in one word to answer.
how|cómo|x
how much|cuánto|x
which|cuál|x
monday|lunes|x|Days are lower case: el lunes, never en lunes.
tuesday|martes|x
wednesday|miércoles|x
thursday|jueves|x
friday|viernes|x
saturday|sábado|x
sunday|domingo|x
one|uno|x
two|dos|x
three|tres|x
four|cuatro|x
five|cinco|x
six|seis|x
seven|siete|x
eight|ocho|x
nine|nueve|x
ten|diez|x
twenty|veinte|x
hundred|cien|x
thousand|mil|x
cool/great|guay|x|Pure Spain. Mexico says padre or chido, Colombia and Venezuela say chévere.
nice (person)|majo|x|Spain. A friendly, easy person: es muy majo.
posh|pijo|x|Spain. Fresa in Mexico.
tacky/shabby|cutre|x|Spain. Cheap and a bit sad, sometimes charmingly so.
work (slang)|curro|x|Spain. The verb is currar. Mexico says chamba.
money (slang)|pasta|x|Spain. Lana in Mexico, plata in South America.
kid (slang)|chaval|x|Spain. Chavo in Mexico.
drinking in the street|botellón|x|Spain. A big outdoor drinking session with friends.
the chat after a long meal|sobremesa|x|Staying at the table for hours after eating. English has no word for it.
to go for tapas|tapear|x
to like, to be cool (slang)|molar|x|Works like gustar: me mola, me molan.
to be amazed, to freak out|flipar|x|Spain. ¡Qué flipe!
cool (mexico)|chido|x|Mexico.
the truth, for real|neta|x|Mexico. ¿Es neta?
dude (mexico)|güey|x|Mexico. Often written wey.
cool (latin america)|chévere|x|Colombia, Venezuela, Peru and the Caribbean.
buddy (colombia)|parce|x|Colombia, short for parcero.
buddy (venezuela)|pana|x|Venezuela.
in a bit, now or never|ahorita|x|Mexico. It can mean this second, or not today.
to pick up, to take|coger|x|Normal in Spain. In much of Latin America it's a vulgar word for sex, so say tomar or agarrar.
hopefully|ojalá|x|From Arabic. Followed by the subjunctive: ojalá venga.
early hours|madrugada|x|From midnight to dawn.
`;
