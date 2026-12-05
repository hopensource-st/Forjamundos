// Opciones del formulario (del documento del profesor) y datos heredados de Fabula (tarot, nombres prohibidos, tono).
"use strict";

const PAIS = "Inspirada en un país";

const GENEROS = ["Plataformas", "Metroidvania", "Visual Novel / Kinetic Novel", "Aventura gráfica / Point and click", "Simulación / gestión",
  "Beat 'em up", "Bullet hell", "Card games", "Card games RPG", "RPG", "Puzzle", "Rhythm", "Roguelike / Roguelite",
  "Farming", "Tower defence", "Management", "Idle game", "Top-down", "Shooter / acción", "Sigilo",
  "Tactics (estrategia por turnos)", "Lucha / Deportes"].map(nombre => ({ nombre }));

const ESTETICAS = [
  { nombre: PAIS, desc: "Mi ascendencia es «tal» y quiero hacer un videojuego inspirado en la cultura de mis antepasados." },
  { nombre: "Weirdcore / Dreamcore", desc: "Estéticas «nucleares» surgidas hacia 2020. Imágenes de baja calidad, escenarios oníricos y espacios liminales que generan extrañeza, nostalgia o inquietud. Se asocian a menudo con el procesamiento de traumas o la desconexión de la realidad." },
  { nombre: "Frutiger Aero", desc: "Estilo de diseño corporativo (aprox. 2004-2013): brillo, esqueuomorfismo y naturaleza (agua, cielos, peces). Ha resurgido en internet como objeto de nostalgia para la Generación Z." },
  { nombre: "Glitch Art / Databending", desc: "Corromper a propósito archivos digitales (imágenes, vídeos) para generar errores visuales. Es una técnica que alimenta muchas otras estéticas, como el Weirdcore." },
  { nombre: "Dark Academia", desc: "Nostalgia por la vida académica clásica, la literatura y el conocimiento, con una paleta otoñal: arquitectura gótica, libros antiguos, ropa de tweed." },
  { nombre: "Voidpunk", desc: "Subcultura que rechaza la «humanidad» impuesta por la sociedad (sobre todo a personas marginadas) y abraza identidades no humanas (voidsonas) como empoderamiento y resistencia." },
  { nombre: "Surveillance Aesthetic", desc: "Imita las interfaces de vigilancia (CCTV): imágenes granuladas, marcas de tiempo y superposiciones de interfaz. Critica la pérdida de privacidad o da un aire cyberpunk y distópico." },
  { nombre: "Technical Mono", desc: "Imita las interfaces de terminal: tipografías monoespaciadas y diseños minimalistas de alto contraste. Evoca autenticidad técnica y cultura de desarrolladores." },
  { nombre: "Cudalism (CuteGore)", desc: "Contraste extremo y shock visual: una base kawaii (pastel, formas redondeadas, peluches, personajes anime) sobre la que aparece horror explícito: sangre, heridas, jeringuillas, cuchillos." },
  { nombre: "Deep Web Core", desc: "Romantiza la idea de la «Deep Web»: interfaces oscuras, glitches, textos crípticos y una atmósfera de misterio o peligro, más ficción estética que realidad técnica." },
  { nombre: "Anime / Anime Core", desc: "Lenguaje visual del anime japonés: líneas limpias, ojos grandes expresivos, paletas saturadas, speed lines, cielos dramáticos con nubes volumétricas y momentos de silencio contemplativo. Vertientes: shonen (acción épica), slice of life (cotidianidad nostálgica) o cyberpunk anime (ciudades nocturnas con neones y lluvia)." },
  { nombre: "Animación americana contemporánea (Adult Swim)", desc: "Cartoon moderno con líneas gruesas irregulares, proporciones deformes y expresivas, colores planos pero vibrantes, y un tono que mezcla humor absurdo con existencialismo. Escenarios sci-fi cutres, portales, laboratorios caseros y un «universo caótico pero colorido»." },
  { nombre: "Pixel Art", desc: "Estética retro de píxeles visibles. Subestilos:\n8-bit / NES: paletas limitadas, sprites pequeños, nostalgia de consola.\n16-bit / SNES: más detalle, sombreado, animaciones ricas.\nHi-Bit (moderno): píxeles finos, iluminación dinámica, partículas; retro y contemporáneo a la vez.\nIsométrico: perspectiva diagonal, tipo Diablo o SimCity." },
  { nombre: "Low Poly / PS1 Core", desc: "Polígonos bajos con texturas borrosas, niebla densa, texturas que se deforman (affine texture warping) y paleta desaturada. Evoca los primeros 3D de PlayStation 1: inquietante, melancólico y misterioso. Muy usado en horror indie y juegos experimentales." },
  { nombre: "Vaporwave", desc: "Nostalgia de los 80/90: mármol blanco, palmeras, estatuas griegas, atardeceres rosados, rejillas neón, tipografías en cursiva japonesa, VHS y centros comerciales vacíos. Consumismo onírico y melancolía digital." },
  { nombre: "Synthwave / Outrun", desc: "Futurismo retro de los 80: carreteras infinitas al atardecer, rejillas de neón púrpura/cian, sol partido, coches deportivos, cromados y música sintetizada. Más energético y «cool» que el Vaporwave." },
  { nombre: "Solarpunk", desc: "Futuro optimista y ecológico: ciudades verdes integradas con la naturaleza, paneles solares orgánicos, arquitectura art nouveau, comunidades sostenibles, colores cálidos y luz natural. Contrapunto positivo al cyberpunk." },
  { nombre: "Biopunk / Organic Tech", desc: "Tecnología fusionada con lo biológico: carne, huesos, membranas, órganos como interfaces, naves vivas, cables que parecen venas. Inquietante y corporal, cercano al body horror pero funcional." },
  { nombre: "Cassette Futurism", desc: "El futuro imaginado desde los 70/80: pantallas CRT, botones físicos, cintas magnéticas, consolas analógicas, interfaces verdes/ámbar, cables gruesos y una tecnología «pesada» y tangible. Muy usado en sci-fi de naves y ordenadores retro." },
  { nombre: "Dieselpunk", desc: "Alternativa al steampunk con motores diésel, aviación de los 40, propaganda militar, arquitectura art déco industrial y tonos óxido y gris. Estética de entreguerras con tecnología pesada." },
  { nombre: "Gothic / Dark Academia Visual", desc: "Arquitectura gótica, bibliotecas antiguas, vitrales, niebla, velas, manuscritos y paleta otoñal (burdeos, verde bosque, dorado envejecido). Más atmosférico y contemplativo que el Dark Academia de redes." },
  { nombre: "Cottagecore / Folk Horror", desc: "Ruralidad idealizada: granjas, bosques, setas, telas de lino, luz dorada. En su vertiente folk horror se tiñe de rituales, máscaras, cosechas siniestras y paganismo inquietante." },
  { nombre: "Liminal Space / Backrooms Core", desc: "Espacios vacíos y transitorios (pasillos, piscinas, centros comerciales, oficinas) con luz fluorescente, alfombras húmedas, ausencia de gente y la sensación de que «algo va mal». Primo hermano del Weirdcore, pero centrado en la arquitectura." },
  { nombre: "Frutiger Metro / Y2K", desc: "Transición hacia los 2000: degradados metálicos, cromados azules, tipografías futuristas redondeadas, interfaces tipo Windows XP/Media Player, blobs y formas fluidas. Optimismo tecnológico pre-smartphone." },
  { nombre: "Webcore / Old Web", desc: "Nostalgia de la web de los 90/2000: GIFs animados, fondos repetidos, marquesinas, botones 3D, foros, GeoCities, Comic Sans, colores chillones y un internet «hecho a mano» y caótico." },
  { nombre: "Cyberprep / Bright Cyberpunk", desc: "Contrapunto luminoso al cyberpunk: tecnología avanzada en un mundo limpio, corporativo y aparentemente perfecto. Blancos clínicos, hologramas, cristal, publicidad amable, pero con una distopía latente debajo." },
  { nombre: "Grunge / Industrial", desc: "Texturas sucias, óxido, hormigón, cables expuestos, tipografías gastadas, iluminación dura. Fábrica abandonada o nave industrial, con un tono pesimista y visceral." },
  { nombre: "Art Déco Futurism", desc: "Elegancia geométrica de los años 20/30 mezclada con tecnología retrofuturista: cromados, motivos solares, mármol, latón, arquitectura monumental. Ciudad utópica con decadencia oculta (al estilo de Bioshock)." },
  { nombre: "Kawaii Pastel / Sanrio Core", desc: "Colores pastel, formas redondeadas, personajes adorables, lazos, estrellas, nubes. Puede jugarse en clave pura (cozy) o corromperse (ver Cudalism)." },
  { nombre: "Cozy / Wholesome Core", desc: "Estética de confort: interiores cálidos, mantas, tazas de té, luz de lámpara, lluvia en la ventana, animales pequeños. Transmite seguridad y calma (p. ej., Animal Crossing, Stardew Valley)." },
  { nombre: "Afrofuturismo", desc: "Fusión de culturas africanas y de la diáspora con tecnología futurista: patrones textiles tradicionales, colores vibrantes, arquitectura orgánica, música electrónica, mitología y sci-fi. Visualmente rica y política." },
  { nombre: "Sovietwave / Soviet Retro", desc: "Nostalgia estética de la URSS: arquitectura brutalista, paneles de hormigón, estética espacial soviética, tonos fríos, tipografías industriales, propaganda gráfica. Melancolía de un futuro que no llegó." },
  { nombre: "Brutalist Web / Neo-Brutalism", desc: "Diseño web crudo: bordes negros gruesos, colores planos saturados, sans-serif grandes, layouts que rompen la cuadrícula, sombras duras. Anti-diseño deliberado, muy actual." },
  { nombre: "Analog Horror", desc: "Imita grabaciones VHS, transmisiones de TV antiguas, cámaras de seguridad y mensajes de emergencia. Grano, tracking lines, textos parpadeantes y una amenaza implícita. Primo del Surveillance Aesthetic, con enfoque de terror analógico." },
  { nombre: "Suburban Gothic americano", desc: "Lo inquietante dentro de lo cotidiano en los suburbios de Estados Unidos: casas idénticas, céspedes perfectos, vallas blancas, centros comerciales, cenas familiares y vecinos sonrientes que esconden secretos tras las cortinas. Luz de farola, aspersores de noche y una normalidad que se resquebraja." },
  { nombre: "Nostalgic Dreamcore", desc: "Variante del Dreamcore: imágenes de infancia (parques, aulas, cumpleaños) distorsionadas con un velo de irrealidad y melancolía, más enfocada en la nostalgia que en el miedo." },
];

const TEMATICAS = ["Urbano contemporáneo", "Guerra", "Medieval", "Fantasía medieval", "Steampunk", "Cyberpunk",
  "Ciencia ficción futurista", "Postapocalíptica", "Terror / Horror", "Thriller / suspense", "Horror cósmico (lovecraftiano)", "Vampiros", "Romance",
  "LGTB+", "New Weird / Fantasía urbana moderna", "Vikingos", "Samuráis", "Solarpunk", "Animales", "Ciberespacio"]
  .map(nombre => ({ nombre }));

const ENFOQUES = [
  { nombre: "Mundo primero", desc: "Método: se empieza por el mundo y sus reglas; luego, personajes y tramas que solo podrían existir en ese mundo.\nVentaja: el mundo es coherente y único; la historia no podría trasladarse a otro entorno.\nEjemplos: Monstruos S.A., Cars.\nWorldbuilding duro: reglas y contexto sólidos antes de la trama." },
  { nombre: "Personaje primero", desc: "Método: se empieza por los personajes y su arco; luego se diseña el mundo para apoyarlos y potenciarlos.\nVentaja: personajes expresivos y memorables; el mundo se adapta a su carisma.\nEjemplos: Shrek, Kung Fu Panda.\nWorldbuilding blando: lo que no encaja con el personaje se omite o adapta." },
  { nombre: "Música primero", desc: "Método: la música marca el tono del mundo, y este da forma a las historias.\nVentaja: la partitura actúa como guion emocional y estructural; personajes y arcos ligados a sus temas musicales.\nEjemplo: Cowboy Bebop (Yoko Kanno y The Seatbelts compusieron antes de diseñar historias y personajes)." },
  { nombre: "Desde el conflicto", desc: "El mundo nace de un conflicto central.\nEjemplos: Dune (la especia), Los Juegos del Hambre (opresores y oprimidos)." },
  { nombre: "Desde el tema", desc: "El mundo nace de una pregunta o idea central.\nEjemplo: Blade Runner (¿qué es ser humano?)." },
  { nombre: "Desde un artefacto", desc: "Todo gira en torno a un objeto.\nEjemplo: el Anillo Único en El Señor de los Anillos." },
  { nombre: "Desde la geografía", desc: "Se empieza por el mapa: regiones, naciones y fronteras.\nEjemplos: Juego de Tronos, Avatar: la leyenda de Aang (cuatro naciones según sus elementos)." },
  { nombre: "Desde un sistema", desc: "El mundo gira en torno a un sistema o mecánica.\nEjemplo: Pokémon (entrenadores y capturas)." },
];

// Escala del conflicto según el tono (adaptado de SCALE en Fabula, world.py)
const TONOS = {
  amable: "Historia amable: calidez, humor y asombro. Problemas pequeños y cercanos, con motivos como orgullo, celos, timidez o miedo al cambio. Nadie muere; los antagonistas tienen sus razones.",
  drama: "La tensión y el peligro son reales, con motivos como poder, miedo, amor, culpa, venganza o supervivencia. Varía los conflictos: secretos, traiciones, crímenes, misterios, lo sobrenatural. Evita lo de siempre: escasez, cosechas, burocracia o plagas.",
  melancolico: "Historia melancólica: pérdida, nostalgia y belleza triste. El peligro existe, pero pesa más lo que ya se perdió o se está perdiendo; ritmo pausado, silencios y pequeños consuelos, sin llegar al horror.",
  oscuro: "Historia oscura: el peligro y la crueldad son reales y tienen consecuencias. Miedo, pérdida y decisiones con un precio terrible, contados con calidad y sin regodearse.",
};

// Nombres y palabras que los modelos repiten en todos los mundos (BANNED_NAMES y BANNED_WORDS de Fabula)
const BANNED_NAMES = ["Eldoria", "Elara", "Aelar", "Kael", "Lyra", "Seraphina", "Thorne", "Valoria", "Aetheria", "Elysia",
  "Mystara", "Shadowfell", "Vex", "Zephyr", "Luna", "Nyx", "Orion", "Aurora", "Draven", "Vultum", "Varkas", "Vorgas",
  "Grendel", "Valerius", "Vesperia", "Velasca", "Veldar"];
const BANNED_WORDS = ["Sombra", "Sombras", "Susurros", "Oscuridad", "Estrellas", "Luz", "Eterno", "Olvido", "Olvidados",
  "Perdido", "Cristal", "Dragón", "Místico", "Antiguo"];

// Baraja de tarot de Fabula (tarot.py): el navegador saca las cartas y la IA solo las interpreta, para que no salgan
// siempre los mismos tópicos. Significados tradicionales (dominio público) resumidos.
const SUITS = { Espadas: "la mente, la resolución y el conflicto", Bastos: "el cuerpo, la fuerza y la acción",
  Copas: "las emociones y los vínculos", Oros: "lo material y el saber práctico" };
const MAJORS = {
  "El Loco": ["un comienzo, un salto al vacío, libertad", "imprudencia, un riesgo absurdo, ir sin rumbo"],
  "El Mago": ["ingenio, recursos, voluntad que actúa", "engaño, manipulación, talento malgastado"],
  "La Sacerdotisa": ["un saber oculto, intuición, silencio", "secretos que se tuercen, apariencias, desconexión"],
  "La Emperatriz": ["abundancia, cuidado, lo que crece", "dependencia, asfixia, descuido"],
  "El Emperador": ["autoridad, orden, control", "tiranía, rigidez, un poder que se resquebraja"],
  "El Sumo Sacerdote": ["tradición, instituciones, una enseñanza", "dogma, hipocresía, romper las normas"],
  "Los Enamorados": ["un vínculo, una elección decisiva, deseo", "desacuerdo, una tentación, una mala elección"],
  "El Carro": ["avance, determinación, una victoria", "descontrol, obstáculos, fuerzas que tiran en contra"],
  "La Fuerza": ["coraje, paciencia, dominar lo salvaje", "miedo, debilidad, la ira que se desata"],
  "El Ermitaño": ["búsqueda, soledad, prudencia", "aislamiento, huida, cerrarse a los demás"],
  "La Rueda de la Fortuna": ["un cambio de suerte, un ciclo, el destino", "mala racha, resistirse al cambio"],
  "La Justicia": ["la verdad, una ley, causa y efecto", "injusticia, un juicio amañado, eludir las consecuencias"],
  "El Colgado": ["una pausa, un sacrificio, mirar desde otro lado", "estancamiento, un sacrificio inútil"],
  "La Muerte": ["un final, una transformación, dejar atrás", "aferrarse a lo que acabó, un cambio que se pudre"],
  "La Templanza": ["equilibrio, paciencia, mezclar lo opuesto", "excesos, desequilibrio, prisas"],
  "El Diablo": ["ataduras, tentación, deseo que domina", "liberarse, romper cadenas, ver la trampa"],
  "La Torre": ["un derrumbe, una verdad que estalla, caos", "un desastre evitado por poco, temer al cambio"],
  "La Estrella": ["esperanza, sanar, un rumbo", "desánimo, fe perdida"],
  "La Luna": ["ilusión, miedo, lo que no se ve claro", "un engaño que se disipa, la confusión que pasa"],
  "El Sol": ["éxito, claridad, alegría", "un triunfo a medias, el entusiasmo que ciega"],
  "El Juicio": ["un despertar, rendir cuentas, una segunda oportunidad", "dudas, culpa, negarse a cambiar"],
  "El Mundo": ["algo que se completa, logro, unión", "un asunto sin terminar, un cierre que se retrasa"],
};
const COURT = {
  Sota: ["una noticia, alguien joven, curiosidad", "inmadurez, un rumor, malas noticias"],
  Caballo: ["acción, un viaje, alguien impetuoso", "precipitación, irse sin acabar"],
  Reina: ["madurez, influencia, alguien que entiende", "frialdad, celos, influencia que manipula"],
  Rey: ["dominio, liderazgo, alguien con poder", "abuso de poder, inflexibilidad"],
};
const PIPS = {
  As: ["un comienzo, una oportunidad, la semilla de algo", "una oportunidad perdida, un comienzo que se bloquea"],
  Dos: ["una elección, un equilibrio, una alianza", "indecisión, una balanza rota, una ruptura"],
  Tres: ["crecimiento, colaboración, un primer fruto", "retrasos, desacuerdo, esfuerzo disperso"],
  Cuatro: ["estabilidad, cimientos, una tregua", "estancamiento, rigidez, inseguridad"],
  Cinco: ["conflicto, una pérdida, un cambio brusco", "recuperarse, aprender de la pérdida, una reconciliación"],
  Seis: ["armonía, ayuda, generosidad", "deudas, favores con precio, nostalgia que ata"],
  Siete: ["una prueba, dudas, estrategia", "engaño, desconfianza, rendirse"],
  Ocho: ["movimiento, esfuerzo, avance rápido", "atasco, restricciones, prisas"],
  Nueve: ["casi lo logras, resistencia, soledad", "agotamiento, angustia, tozudez"],
  Diez: ["algo que culmina, una carga, el final de un ciclo", "exceso, derrumbe, por fin soltar"],
};
const DECK = [...Object.keys(MAJORS),
  ...Object.keys(SUITS).flatMap(s => [...Object.keys(COURT), ...Object.keys(PIPS)].map(r => `${r} de ${s}`))];

function cardMeaning(card, reversed) {
  if (MAJORS[card]) return MAJORS[card][+reversed];
  const [rank, suit] = card.split(" de ");
  return `${(COURT[rank] || PIPS[rank])[+reversed]}; ${SUITS[suit]}`;
}

// n cartas distintas; una de cada tres sale invertida
function drawCards(n) {
  const deck = [...DECK];
  return Array.from({ length: n }, () => {
    const card = deck.splice(Math.floor(Math.random() * deck.length), 1)[0];
    const reversed = Math.random() < 1 / 3;
    return `${card}${reversed ? ", invertida" : ""} — ${cardMeaning(card, reversed)}`;
  });
}

// ---------- Página «Escribe tú» (escribe.html): campos que rellena el estudiante ----------
// k: clave en el documento (con puntos para anidar); desc: ayuda al pasar el ratón; largo: caja grande;
// lineas: un elemento por línea; repite: número fijo de tarjetas (raiz: el campo va en la sección; solo: solo en esa
// tarjeta); cantidad: [al empezar, máximo] tarjetas, que el estudiante elige;
// colores: [al empezar, máximo] colores con selector de color. Los títulos y ayudas de cada sección están en escribe.html.
const TALLER = [
  { id: "mundo", campos: [
    { k: "nombre", label: "Nombre del mundo", ph: "Por ejemplo: Brumal",
      desc: "El nombre propio de tu mundo, región o ciudad. Mejor corto, raro y fácil de recordar." },
    { k: "situacion", label: "Situación", largo: true,
      desc: "Cómo está el mundo cuando empieza el juego y por qué ha llegado a estar así. Dos o tres frases bastan." },
    { k: "reglas", label: "Reglas del mundo", lineas: true, ph: "Una regla por línea",
      desc: "Lo que funciona distinto en tu mundo (magia, tecnología, leyes, clima…) y cómo se nota al jugar. Por ejemplo: «La niebla borra el mapa: hay que orientarse por el sonido»." },
    { k: "amenaza_vigente", label: "Amenaza vigente",
      desc: "El conflicto que ya está aquí y marca la vida diaria. El jugador lo ve desde el principio." },
    { k: "amenaza_acecho", label: "Amenaza al acecho",
      desc: "Un peligro mayor que se acerca y todavía no ha estallado. Suele revelarse a mitad de la historia." },
    { k: "en_juego", label: "Qué está en juego",
      desc: "Qué se pierde si nadie hace nada. Cuanto más personal para el protagonista, mejor." },
    { k: "secreto", label: "Secreto",
      desc: "Una verdad oculta del mundo que el jugador descubrirá durante la partida." },
    { k: "lugares", label: "Lugares", cantidad: [2, 12], rotulo: "Lugar",
      desc: "Las zonas jugables: niveles, regiones o escenarios. Cada una con su ambiente y su propio reto.", campos: [
        { k: "nombre", label: "Nombre", desc: "Cómo se llama esta zona." },
        { k: "descripcion", label: "Descripción", desc: "Qué se ve, se oye y se siente al llegar. Piensa en el concept art." },
        { k: "reto", label: "Reto", desc: "El obstáculo o la mecánica que define esta zona: plataformas que se hunden, guardias, un puzle…" },
      ] },
  ] },
  { id: "trama", campos: [
    { k: "premisa", label: "Premisa", largo: true,
      desc: "Tu historia resumida en dos o tres frases: quién es el protagonista, qué quiere y qué se lo impide." },
    { k: "actos", label: "Estructura", repite: 3, rotulos: ["Introducción", "Nudo", "Desenlace"],
      desc: "Introducción: presenta el mundo y al protagonista. Nudo: el conflicto crece y se complica. Desenlace: el conflicto se resuelve.", campos: [
        { k: "titulo", label: "Título de esta parte", desc: "Un nombre corto para esta parte de la historia, como el título de un capítulo." },
        { k: "resumen", label: "Qué pasa", largo: true, desc: "Lo que ocurre en esta parte, en tres o cuatro frases." },
        { k: "catalizador", raiz: true, solo: 0, label: "Catalizador",
          desc: "El suceso que rompe la normalidad del protagonista y pone la historia en marcha. Sin él, no habría aventura." },
        { k: "giro_1", raiz: true, solo: 0, label: "Primer punto de giro",
          desc: "El momento que cierra la introducción y empuja al protagonista al nudo: ya no hay vuelta atrás." },
        { k: "giro_2", raiz: true, solo: 1, label: "Segundo punto de giro",
          desc: "Una revelación o un golpe que cierra el nudo y precipita el desenlace. Buen sitio para usar un secreto." },
        { k: "climax", raiz: true, solo: 2, label: "Clímax",
          desc: "El enfrentamiento o la decisión más intensa de la historia. Suele ser el jefe final o el reto definitivo." },
        { k: "zonas", label: "Zonas", desc: "En qué lugares de tu mundo transcurre esta parte." },
        { k: "reto_final", label: "Reto final", desc: "El jefe, puzle o desafío que cierra esta parte." },
        { k: "mecanica_nueva", label: "Mecánica nueva", desc: "Qué aprende o desbloquea el jugador en esta parte: un salto doble, una herramienta, un aliado…" },
      ] },
    { k: "final", label: "Final", largo: true, desc: "Cómo termina la historia." },
    { k: "final_alternativo", label: "Final alternativo", largo: true,
      desc: "Otro final posible según las decisiones o la forma de jugar. Opcional, pero da rejugabilidad." },
  ] },
  { id: "onepager", campos: [
    { k: "ambientacion", label: "Ambientación", largo: true,
      desc: "Tu mundo en dos frases, tal como se lo contarías a alguien que no sabe nada del juego." },
    { k: "core_loop", label: "Core loop", lineas: true, ph: "Un paso por línea",
      desc: "Lo que hace el jugador una y otra vez, minuto a minuto. Por ejemplo: explorar → encontrar recursos → mejorar el equipo → llegar más lejos." },
    { k: "usp", label: "Qué lo hace único", lineas: true, ph: "Una idea por línea",
      desc: "USP (Unique Selling Point): las dos o tres cosas que distinguen tu juego de los demás del mismo género." },
    { k: "publico", label: "Público objetivo",
      desc: "Para quién es el juego: edad y tipo de jugador (casual, competitivo, fan de las historias, del terror…)." },
    { k: "referencias", label: "Juegos de referencia", cantidad: [2, 8], rotulo: "Referencia",
      desc: "Juegos 2D reales que te inspiran y qué quieres tomar de cada uno.", campos: [
        { k: "juego", label: "Juego", desc: "El nombre del juego." },
        { k: "por_que", label: "Qué tomas de él", desc: "La mecánica, el estilo visual, el ritmo o el tono que te interesa." },
      ] },
    { k: "estetica.paleta", label: "Paleta de color", colores: [4, 12],
      desc: "Entre 3 y 6 colores principales de tu juego. Pulsa el cuadrado para elegir cada color y ponle nombre y uso (fondos, personajes, interfaz, acentos…)." },
    { k: "estetica.formas", label: "Formas", desc: "Cómo son las formas del juego: redondeadas y amables, angulosas y agresivas, orgánicas, geométricas…" },
    { k: "estetica.interfaz", label: "Interfaz", desc: "Cómo se ve el HUD y los menús: minimalista, diegética (dentro del mundo), retro…" },
    { k: "estetica.musica", label: "Música y sonido", desc: "Estilo musical, instrumentos y ambiente sonoro." },
  ] },
  // paso 9 de escribe.html (caja: dónde se pintan); la IA puede añadir más debajo
  { id: "onepager", caja: "ganchos", campos: [
    { k: "titulos", label: "Títulos", lineas: true, ph: "Un título por línea",
      desc: "Títulos posibles para tu juego, uno por línea. El primero será el título del documento. Prueba estilos distintos: corto, descriptivo, poético, con juego de palabras, en inglés…" },
    { k: "loglines", label: "Frase gancho (logline)", lineas: true, ph: "Una por línea",
      desc: "Tu historia en una sola frase: quién es el protagonista, qué quiere y qué se lo impide." },
    { k: "frases_gancho", label: "Frases para tráiler y Steam", lineas: true, ph: "Una por línea",
      desc: "Frases cortas para el tráiler, la página de Steam o un cartel. Que den ganas de jugar sin destripar la historia." },
  ] },
];

// Campos de cada personaje (los extras dependen del tipo)
const PJ_CAMPOS = [
  { k: "nombre", label: "Nombre", desc: "Cómo se llama. Que suene al estilo de tu mundo." },
  { k: "genero", label: "Género", lista: "generos-pj", ph: "él, ella, elle u otro",
    desc: "Con qué pronombre se le nombra: él, ella, elle u otro que escribas tú." },
  { k: "quien", label: "Quién es", largo: true, desc: "Su carácter en pocas palabras: cómo habla, cómo se comporta, alguna manía." },
  { k: "aspecto", label: "Aspecto", largo: true,
    desc: "Para el concept art: edad, complexión, ropa, colores y un rasgo que lo haga reconocible a distancia." },
  { k: "aparenta", label: "Aparenta", desc: "Lo que muestra a los demás, aunque no sea verdad." },
  { k: "quiere", label: "Quiere", desc: "Su objetivo concreto en la historia." },
  { k: "oculta", label: "Oculta", desc: "Un secreto o una intención que no confiesa." },
];
const PJ_EXTRA = {
  protagonistas: [
    { k: "eres", label: "Lo que es", desc: "Su oficio o su don. Mejor si tiene dos caras: algo que le ayuda y a la vez le complica la vida." },
    { k: "pesa", label: "Lo que le pesa", desc: "Su pasado o su herida: lo que le frena o le persigue." },
    { k: "buscas", label: "Lo que busca", desc: "Su deseo profundo, lo que de verdad necesita (a veces distinto de lo que quiere)." },
    { k: "habilidad", label: "Habilidad en el juego", desc: "Cómo se traduce el personaje en mecánicas: qué puede hacer el jugador gracias a él." },
  ],
  aliados: [
    { k: "relacion", label: "Relación", desc: "Qué le une al protagonista y qué podría romper esa relación." },
  ],
  enemigos: [
    { k: "relacion", label: "Relación", desc: "Su relación con el protagonista y con las amenazas del mundo." },
    { k: "combate", label: "Cómo se le enfrenta", desc: "Cómo se le vence en el juego: combate de jefe, mecánica especial, puzle, diálogo, sigilo…" },
  ],
};
