// FAQs for every public page (GEO, PLAN §17). Each answer is written to stand alone: it names its subject and
// answers in the first sentence, so an AI assistant can quote it without the rest of the page.
import { SIGNS, ELEMENTS, MODALITIES, PLANET_NAMES, dateRange } from './signs.js';
import { SUITS } from './tarot/index.js';

const lc = s => s.toLowerCase();
const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);
// sign texts sometimes open with "En el amor…" / "In love…": drop it, the question already says so
const strip = (s, re) => { const m = s.match(re); return m ? s.slice(m[0].length).replace(/^\s*/, '') : s; };
const list = (xs, lang) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${lang === 'es' ? 'y' : 'and'} ${xs[xs.length - 1]}`;

// ---------- static pages
const STATIC = {
  home: {
    es: [
      ['¿Qué es ARCANUM?', 'ARCANUM es una web gratuita de astrología y tarot en español e inglés. Calcula la carta astral completa a partir de la fecha, la hora y el lugar de nacimiento, publica cada día el horóscopo de los doce signos, permite hacer tiradas de tarot de 1, 3 y 10 cartas y compara la compatibilidad entre signos o entre dos cartas natales.'],
      ['¿Qué necesito para calcular mi carta astral?', 'Tu fecha, hora y lugar de nacimiento. Con la fecha se obtienen las posiciones de los planetas; la hora y el lugar fijan el ascendente y las doce casas. Si no sabes la hora, calculamos una carta parcial sin ascendente ni casas.'],
      ['¿La carta astral es gratis?', 'Sí. Calcular la carta astral, leer el horóscopo del día, consultar la compatibilidad y hacer tiradas de tarot es gratis. Algunas tiradas tienen un límite por día o por semana, y una cuenta gratuita permite guardar tus cartas y tu historial.'],
      ['¿Qué es el ascendente?', 'El ascendente es el signo del zodiaco que salía por el horizonte este en el momento y lugar exactos de tu nacimiento. Cambia aproximadamente cada dos horas, por eso hace falta la hora de nacimiento para conocerlo. Describe cómo te presentas y cómo te ven al principio.'],
      ['¿Qué diferencia hay entre signo solar, lunar y ascendente?', 'El signo solar es donde estaba el Sol al nacer y describe tu identidad; el lunar es donde estaba la Luna y habla de tus emociones y necesidades; el ascendente es el signo que salía por el horizonte y muestra tu forma de presentarte. Los tres aparecen en la carta astral.'],
      ['¿Cada cuánto se actualiza el horóscopo?', 'Cada día de madrugada (hora de España) se publica un texto nuevo para cada uno de los doce signos, con el amor, el trabajo, la fase de la Luna del día y un consejo.'],
      ['¿Cuántas cartas tiene el tarot?', 'El tarot tiene 78 cartas: 22 Arcanos Mayores, que hablan de grandes etapas de la vida, y 56 Arcanos Menores repartidos en cuatro palos (Bastos, Copas, Espadas y Oros) que describen el día a día.'],
      ['¿Cómo se interpreta una tirada de tres cartas?', 'La primera carta habla del pasado, la segunda del presente y la tercera de lo que viene. Cada carta se lee según su significado, si sale normal o invertida, y la posición que ocupa en la tirada.'],
      ['¿Es fiable la astrología?', 'La astrología y el tarot no son ciencias. En ARCANUM los cálculos astronómicos son precisos (posiciones reales de los planetas), pero las interpretaciones se ofrecen con fines de entretenimiento y reflexión personal, no como consejo médico, legal ni financiero.'],
    ],
    en: [
      ['What is ARCANUM?', 'ARCANUM is a free astrology and tarot website in Spanish and English. It calculates the full birth chart from date, time and place of birth, publishes a daily horoscope for all twelve signs, offers 1, 3 and 10-card tarot readings and compares compatibility between signs or between two birth charts.'],
      ['What do I need to calculate my birth chart?', 'Your date, time and place of birth. The date gives the planets’ positions; the time and place fix the rising sign and the twelve houses. If you don’t know the time, we calculate a partial chart without rising sign or houses.'],
      ['Is the birth chart free?', 'Yes. Calculating your birth chart, reading the daily horoscope, checking compatibility and doing tarot readings is free. Some spreads have a daily or weekly limit, and a free account lets you save your charts and your reading history.'],
      ['What is the rising sign?', 'The rising sign (ascendant) is the zodiac sign rising on the eastern horizon at the exact time and place of your birth. It changes roughly every two hours, which is why the birth time is needed. It describes how you come across and how people first see you.'],
      ['What is the difference between Sun, Moon and rising sign?', 'The Sun sign is where the Sun was when you were born and describes your identity; the Moon sign is where the Moon was and speaks of your emotions and needs; the rising sign is the sign on the horizon and shows how you present yourself. All three appear in the birth chart.'],
      ['How often is the horoscope updated?', 'Every day before dawn (Spanish time) a new text is published for each of the twelve signs, with love, work, the day’s Moon phase and one piece of advice.'],
      ['How many cards are in a tarot deck?', 'A tarot deck has 78 cards: 22 Major Arcana, which speak of life’s great stages, and 56 Minor Arcana in four suits (Wands, Cups, Swords and Pentacles) that describe everyday life.'],
      ['How do you read a three-card spread?', 'The first card speaks of the past, the second of the present and the third of what is coming. Each card is read by its meaning, whether it comes out upright or reversed, and the position it takes in the spread.'],
      ['Is astrology reliable?', 'Astrology and tarot are not sciences. At ARCANUM the astronomical calculations are accurate (real planet positions), but the interpretations are offered for entertainment and personal reflection, not as medical, legal or financial advice.'],
    ],
  },
  chart: {
    es: [
      ['¿Qué es una carta astral?', 'Una carta astral (o carta natal) es un mapa del cielo en el momento y lugar exactos de tu nacimiento. Muestra en qué signo y casa estaban el Sol, la Luna y los planetas, cuál era tu ascendente y qué ángulos (aspectos) formaban entre ellos.'],
      ['¿Qué necesito para calcular mi carta astral?', 'Fecha, hora y lugar de nacimiento. Sin la hora calculamos los planetas, pero no el ascendente ni las casas, y la Luna puede ser aproximada si ese día cambió de signo.'],
      ['¿Cómo sé cuál es mi ascendente?', 'Tu ascendente aparece en la carta junto al Sol y la Luna. Es el signo que salía por el horizonte este cuando naciste y cambia cada dos horas aproximadamente, así que necesita la hora y el lugar exactos.'],
      ['¿Qué pasa si no sé mi hora de nacimiento?', 'Puedes marcar «No sé la hora» y calcularemos una carta parcial con el Sol y los planetas en sus signos, sin ascendente ni casas. Busca la hora en tu partida de nacimiento o pregunta en tu familia para completarla.'],
      ['¿Qué son las casas de la carta astral?', 'Las casas son doce áreas de la vida (identidad, dinero, comunicación, hogar, amor, trabajo, pareja, cambios, viajes, carrera, amistades y mundo interior). El planeta que cae en cada casa indica dónde se expresa su energía.'],
      ['¿Qué sistema de casas usáis?', 'Whole Sign (signo entero): cada casa ocupa un signo completo empezando por el del ascendente. Es el sistema más antiguo y el más estable, porque no se deforma en latitudes altas.'],
      ['¿Qué son los aspectos?', 'Los aspectos son los ángulos que forman los planetas entre sí. Medimos los cinco mayores: conjunción (0°), sextil (60°), cuadratura (90°), trígono (120°) y oposición (180°). Los trígonos y sextiles fluyen; las cuadraturas y oposiciones generan tensión.'],
      ['¿Es precisa la carta astral de ARCANUM?', 'Sí. Usamos efemérides astronómicas y la zona horaria histórica de tu ciudad, con el horario de verano de esa fecha. Las posiciones coinciden con las de los programas profesionales al minuto de arco.'],
      ['¿Mis datos se guardan?', 'El cálculo se hace en tu navegador. Solo se guarda si creas una cuenta y lo decides tú; puedes borrarlo cuando quieras.'],
    ],
    en: [
      ['What is a birth chart?', 'A birth chart (natal chart) is a map of the sky at the exact time and place of your birth. It shows which sign and house the Sun, Moon and planets were in, your rising sign and the angles (aspects) they formed with each other.'],
      ['What do I need to calculate my birth chart?', 'Date, time and place of birth. Without the time we calculate the planets but not the rising sign or houses, and the Moon may be approximate if it changed sign that day.'],
      ['How do I find my rising sign?', 'Your rising sign appears in the chart next to the Sun and Moon. It is the sign rising on the eastern horizon when you were born and changes roughly every two hours, so it needs the exact time and place.'],
      ['What if I don’t know my birth time?', 'Tick “I don’t know the time” and we calculate a partial chart with the Sun and planets in their signs, without rising sign or houses. Check your birth certificate or ask your family to complete it.'],
      ['What are the houses in a birth chart?', 'The houses are twelve areas of life (self, money, communication, home, love, work, partnership, change, travel, career, friends and inner life). The planet in each house shows where its energy is expressed.'],
      ['Which house system do you use?', 'Whole Sign: each house is a whole sign, starting with the rising sign. It is the oldest and most stable system, because it does not distort at high latitudes.'],
      ['What are aspects?', 'Aspects are the angles planets form with each other. We measure the five major ones: conjunction (0°), sextile (60°), square (90°), trine (120°) and opposition (180°). Trines and sextiles flow; squares and oppositions create tension.'],
      ['How accurate is the ARCANUM birth chart?', 'Very. We use astronomical ephemerides and your city’s historical time zone, including daylight saving for that date. Positions match professional software to the arc minute.'],
      ['Is my data stored?', 'The calculation runs in your browser. It is only saved if you create an account and choose to; you can delete it at any time.'],
    ],
  },
  method: {
    es: [
      ['¿Qué efemérides usa ARCANUM?', 'Las de la librería astronómica astronomy-engine, que calcula la posición aparente del Sol, la Luna y los planetas con precisión de minutos de arco para cualquier fecha histórica.'],
      ['¿Por qué importa la zona horaria histórica?', 'Porque la hora oficial de una ciudad ha cambiado a lo largo de los años (horario de verano, cambios de huso). Usar la zona horaria vigente el día de tu nacimiento evita errores de una hora que pueden cambiar el ascendente.'],
      ['¿Cómo se calcula el ascendente?', 'A partir del tiempo sidéreo local, que depende de la hora universal de tu nacimiento y de la longitud geográfica de tu ciudad, junto con la latitud. Con esos datos se obtiene el grado del zodiaco que salía por el horizonte este.'],
      ['¿El horóscopo diario es personal?', 'No: el horóscopo diario es por signo solar y depende de la posición de la Luna ese día. Para una lectura personal, calcula tu carta astral completa.'],
      ['¿Cómo se barajan las cartas del tarot?', 'El servidor baraja las 78 cartas con un generador criptográfico antes de cada tirada, y cada carta puede salir normal o invertida. Tú eliges las cartas del abanico, pero el orden del mazo ya está fijado.'],
    ],
    en: [
      ['Which ephemerides does ARCANUM use?', 'Those of the astronomy-engine library, which calculates the apparent position of the Sun, Moon and planets to arc-minute precision for any historical date.'],
      ['Why does the historical time zone matter?', 'Because a city’s official time has changed over the years (daylight saving, zone changes). Using the time zone in force on your birth date avoids one-hour errors that can change the rising sign.'],
      ['How is the rising sign calculated?', 'From local sidereal time, which depends on the universal time of your birth and your city’s longitude, together with its latitude. From these we get the zodiac degree rising on the eastern horizon.'],
      ['Is the daily horoscope personal?', 'No: the daily horoscope is by Sun sign and depends on the Moon’s position that day. For a personal reading, calculate your full birth chart.'],
      ['How are the tarot cards shuffled?', 'The server shuffles the 78 cards with a cryptographic generator before each reading, and each card can come out upright or reversed. You pick the cards from the fan, but the deck order is already set.'],
    ],
  },
  tarot: {
    es: [
      ['¿Cómo funciona la tirada de tarot online?', 'Eliges el tipo de tirada y, si quieres, escribes tu pregunta. El servidor baraja las 78 cartas antes de empezar; tú las sacas del abanico una a una y cada carta se coloca en su posición. Al final recibes la lectura completa.'],
      ['¿Qué tiradas de tarot puedo hacer?', 'Tres: la carta del día (una carta para orientar la jornada), la tirada de tres cartas (pasado, presente y futuro) y la Cruz Celta de diez cartas, la más completa, para analizar una situación a fondo.'],
      ['¿Cuántas tiradas gratis puedo hacer?', 'Una carta del día cada día y una tirada de tres cartas cada semana. Al crear una cuenta tienes además una Cruz Celta de diez cartas y un historial con todas tus lecturas.'],
      ['¿Qué significa una carta invertida?', 'Que su energía está bloqueada, retrasada o vuelta hacia dentro. No es necesariamente negativa: matiza el significado de la carta y suele señalar lo que depende más de ti.'],
      ['¿Cómo formular una buena pregunta al tarot?', 'Mejor preguntas abiertas y sobre ti («¿qué necesito saber sobre mi trabajo?») que preguntas de sí o no o sobre lo que harán otros. El tarot sirve para reflexionar sobre una situación, no para predecir hechos exactos.'],
      ['¿Qué importancia tienen los Arcanos Mayores en una tirada?', 'Muchos Arcanos Mayores en una tirada indican un momento importante o un cambio de etapa. Si predominan los Menores, la situación es más cotidiana y depende de decisiones del día a día.'],
      ['¿Se guardan mis tiradas?', 'Si tienes cuenta, cada lectura se guarda en tu historial con la fecha, la pregunta, las cartas y su interpretación, y puedes borrarla cuando quieras.'],
    ],
    en: [
      ['How does the online tarot reading work?', 'You choose the spread and, if you like, write your question. The server shuffles the 78 cards before you start; you draw them from the fan one by one and each card goes to its position. At the end you get the full reading.'],
      ['Which tarot spreads can I do?', 'Three: the card of the day (one card to guide the day), the three-card spread (past, present and future) and the ten-card Celtic Cross, the most complete, to look at a situation in depth.'],
      ['How many free readings can I do?', 'One card of the day every day and one three-card spread every week. Creating an account also gives you one ten-card Celtic Cross and a history of all your readings.'],
      ['What does a reversed card mean?', 'That its energy is blocked, delayed or turned inward. It is not necessarily negative: it shades the card’s meaning and usually points to what depends more on you.'],
      ['How do I ask the tarot a good question?', 'Open questions about yourself (“what do I need to know about my work?”) work better than yes-or-no questions or questions about what others will do. Tarot helps you reflect on a situation, not predict exact events.'],
      ['Why do Major Arcana matter in a spread?', 'Many Major Arcana in a spread point to an important moment or a change of stage. If Minor Arcana dominate, the situation is more everyday and depends on daily decisions.'],
      ['Are my readings saved?', 'With an account, each reading is saved in your history with the date, question, cards and interpretation, and you can delete it at any time.'],
    ],
  },
  cards: {
    es: [
      ['¿Cuántas cartas tiene el tarot y cómo se dividen?', 'El tarot tiene 78 cartas: 22 Arcanos Mayores, numerados del 0 (El Loco) al XXI (El Mundo), y 56 Arcanos Menores en cuatro palos de 14 cartas: del As al Diez, más Sota, Caballo, Reina y Rey.'],
      ['¿Qué diferencia hay entre Arcanos Mayores y Menores?', 'Los Arcanos Mayores representan grandes temas y etapas de la vida; los Menores describen situaciones cotidianas. En una tirada, un Arcano Mayor pesa más que uno Menor.'],
      ['¿Qué significa cada palo del tarot?', 'Bastos (fuego) habla de acción, deseo y proyectos; Copas (agua), de emociones y vínculos; Espadas (aire), de pensamiento, palabra y conflicto; y Oros (tierra), de dinero, trabajo, cuerpo y hogar.'],
      ['¿Qué significan las cartas de la corte?', 'Sota, Caballo, Reina y Rey pueden representar personas o actitudes. La Sota es el aprendizaje, el Caballo el movimiento, la Reina el dominio interior del palo y el Rey su dominio exterior.'],
      ['¿Cambia el significado si la carta sale invertida?', 'Sí. Normal, la carta muestra su sentido pleno; invertida, su influencia se debilita, se retrasa o se vuelve hacia dentro. Cada página de carta explica los dos significados.'],
      ['¿Qué carta del tarot es la más positiva?', 'Tradicionalmente El Sol, La Estrella y el Diez de Copas son las cartas más favorables. Las que más impresionan, como La Muerte o La Torre, hablan de cambios y finales más que de desgracias.'],
    ],
    en: [
      ['How many cards are in tarot and how are they divided?', 'Tarot has 78 cards: 22 Major Arcana, numbered from 0 (The Fool) to XXI (The World), and 56 Minor Arcana in four suits of 14 cards: Ace to Ten, plus Page, Knight, Queen and King.'],
      ['What is the difference between Major and Minor Arcana?', 'Major Arcana represent life’s great themes and stages; Minor Arcana describe everyday situations. In a spread, a Major Arcana card weighs more than a Minor one.'],
      ['What does each tarot suit mean?', 'Wands (fire) speak of action, desire and projects; Cups (water) of feelings and relationships; Swords (air) of thought, words and conflict; and Pentacles (earth) of money, work, body and home.'],
      ['What do the court cards mean?', 'Page, Knight, Queen and King can stand for people or attitudes. The Page is learning, the Knight is movement, the Queen the suit’s inner mastery and the King its outer mastery.'],
      ['Does the meaning change if the card is reversed?', 'Yes. Upright, the card shows its full sense; reversed, its influence weakens, is delayed or turns inward. Each card page explains both meanings.'],
      ['Which tarot card is the most positive?', 'Traditionally The Sun, The Star and the Ten of Cups are the most favourable cards. The most striking ones, like Death or The Tower, speak of change and endings rather than misfortune.'],
    ],
  },
  signs: {
    es: [
      ['¿Cuáles son los 12 signos del zodiaco?', `Aries, Tauro, Géminis, Cáncer, Leo, Virgo, Libra, Escorpio, Sagitario, Capricornio, Acuario y Piscis. El zodiaco tropical empieza en Aries con el equinoccio de marzo y cada signo ocupa 30° de la eclíptica.`],
      ['¿Cómo sé cuál es mi signo?', 'Tu signo solar depende de tu fecha de nacimiento. Si naciste en el límite entre dos signos (la cúspide), calcula tu carta astral: usa la posición real del Sol, porque las fechas de cambio varían un día de un año a otro.'],
      ['¿Qué son los elementos del zodiaco?', 'Los signos se reparten en cuatro elementos: fuego (Aries, Leo, Sagitario), tierra (Tauro, Virgo, Capricornio), aire (Géminis, Libra, Acuario) y agua (Cáncer, Escorpio, Piscis). Los del mismo elemento suelen entenderse mejor.'],
      ['¿Qué son las modalidades?', 'Cardinal, fija y mutable describen cómo actúa un signo: los cardinales (Aries, Cáncer, Libra, Capricornio) inician; los fijos (Tauro, Leo, Escorpio, Acuario) sostienen; y los mutables (Géminis, Virgo, Sagitario, Piscis) se adaptan.'],
      ['¿Qué es el planeta regente de un signo?', 'Es el planeta que más se asocia con el carácter del signo. Por ejemplo, Marte rige Aries, Venus rige Tauro y Libra, y Júpiter rige Sagitario. En la carta astral, el regente de tu ascendente tiene un peso especial.'],
      ['¿Es lo mismo el zodiaco que las constelaciones?', 'No. El zodiaco tropical divide el cielo en 12 partes iguales a partir del equinoccio; las constelaciones tienen tamaños distintos y, por la precesión, ya no coinciden con los signos del mismo nombre.'],
    ],
    en: [
      ['What are the 12 zodiac signs?', 'Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius and Pisces. The tropical zodiac starts at Aries with the March equinox and each sign covers 30° of the ecliptic.'],
      ['How do I know my sign?', 'Your Sun sign depends on your date of birth. If you were born on the boundary between two signs (the cusp), calculate your birth chart: it uses the Sun’s real position, because the change dates vary by a day from year to year.'],
      ['What are the zodiac elements?', 'The signs fall into four elements: fire (Aries, Leo, Sagittarius), earth (Taurus, Virgo, Capricorn), air (Gemini, Libra, Aquarius) and water (Cancer, Scorpio, Pisces). Signs of the same element usually get on best.'],
      ['What are modalities?', 'Cardinal, fixed and mutable describe how a sign acts: cardinal signs (Aries, Cancer, Libra, Capricorn) start things; fixed signs (Taurus, Leo, Scorpio, Aquarius) sustain; mutable signs (Gemini, Virgo, Sagittarius, Pisces) adapt.'],
      ['What is a sign’s ruling planet?', 'It is the planet most linked to the sign’s character. For example, Mars rules Aries, Venus rules Taurus and Libra, and Jupiter rules Sagittarius. In a birth chart, the ruler of your rising sign carries special weight.'],
      ['Is the zodiac the same as the constellations?', 'No. The tropical zodiac divides the sky into 12 equal parts from the equinox; the constellations have different sizes and, because of precession, no longer line up with the signs of the same name.'],
    ],
  },
  horoscope: {
    es: [
      ['¿Cómo se escribe el horóscopo de hoy?', 'Cada madrugada calculamos en qué signo está la Luna y su fase. El texto de cada signo depende del ángulo entre la Luna y ese signo (mismo signo, trígono, sextil, cuadratura u oposición), de la fase y del elemento del signo.'],
      ['¿A qué hora se actualiza el horóscopo?', 'Cada día de madrugada, hora de España. Los doce signos se renuevan a la vez y la fecha aparece en la parte superior de cada página.'],
      ['¿Qué signo soy?', 'Tu signo solar depende de tu fecha de nacimiento. Si naciste en el cambio de un signo a otro, calcula tu carta astral: usa la posición real del Sol.'],
      ['¿Sirve para mi ascendente?', 'Sí: muchos astrólogos recomiendan leer también el horóscopo de tu ascendente, porque describe cómo vives el día hacia fuera.'],
      ['¿Por qué el horóscopo se basa en la Luna?', 'Porque la Luna es el astro que más rápido se mueve: cambia de signo cada dos días y medio y marca el tono emocional de cada jornada. Los planetas lentos describen tendencias de meses o años.'],
      ['¿El horóscopo de hoy es igual para todos los de mi signo?', 'Sí, el horóscopo diario es general para tu signo solar. Para algo personal, tu carta astral muestra cómo te afectan los planetas según tu hora y lugar de nacimiento.'],
    ],
    en: [
      ['How is today’s horoscope written?', 'Every morning we calculate which sign the Moon is in and its phase. Each sign’s text depends on the angle between the Moon and that sign (same sign, trine, sextile, square or opposition), on the phase and on the sign’s element.'],
      ['When is the horoscope updated?', 'Every day before dawn, Spanish time. All twelve signs are renewed together and the date appears at the top of each page.'],
      ['What is my sign?', 'Your Sun sign depends on your date of birth. If you were born on a cusp, calculate your birth chart: it uses the Sun’s real position.'],
      ['Does it work for my rising sign?', 'Yes: many astrologers suggest also reading your rising sign’s horoscope, since it describes how you meet the day outwardly.'],
      ['Why is the horoscope based on the Moon?', 'Because the Moon is the fastest-moving body: it changes sign every two and a half days and sets the emotional tone of each day. The slow planets describe trends over months or years.'],
      ['Is today’s horoscope the same for everyone of my sign?', 'Yes, the daily horoscope is general for your Sun sign. For something personal, your birth chart shows how the planets affect you according to your birth time and place.'],
    ],
  },
  compat: {
    es: [
      ['¿Cómo se calcula la compatibilidad entre signos?', 'Con tres factores tradicionales: la distancia entre los signos en el zodiaco (mismo signo, sextil, cuadratura, trígono, oposición…), la combinación de sus elementos y si comparten planeta regente. Cada tipo de relación pesa esos factores de forma distinta.'],
      ['¿Qué es la sinastría?', 'Es la comparación de dos cartas natales completas. En lugar de mirar solo el signo solar, mide los ángulos entre los planetas de una persona y los de la otra: por ejemplo, la Venus de una con el Marte de la otra en el amor, o los Mercurios en los negocios.'],
      ['¿Qué signos son más compatibles?', 'Los del mismo elemento (trígono) y los de elementos afines, fuego con aire y tierra con agua (sextil), suelen entenderse con más facilidad. Los opuestos se atraen y se complementan.'],
      ['¿Qué signos son menos compatibles?', 'Los que forman cuadratura (separados por tres signos, como Aries y Cáncer) tienen más fricción, porque sus elementos chocan. No significa que no funcionen: obligan a negociar y a crecer.'],
      ['¿Una puntuación baja significa que no funcionará?', 'No. Indica dónde habrá más fricción y qué hay que trabajar. Muchas relaciones duraderas tienen cuadraturas: obligan a hablar y a crecer.'],
      ['¿Por qué cambia la compatibilidad entre amor, amistad, negocios y familia?', 'Porque cada relación necesita cosas distintas. En el amor pesan la atracción y la complementariedad; en la amistad, compartir ideas; en los negocios, la organización y los objetivos comunes; y en la familia, la estabilidad emocional.'],
      ['¿Es mejor comparar signos o cartas natales?', 'Comparar cartas natales (sinastría) es mucho más preciso, porque tiene en cuenta la Luna, Venus, Marte y el resto de planetas de cada persona. La compatibilidad por signos solares es una primera aproximación.'],
    ],
    en: [
      ['How is sign compatibility calculated?', 'With three traditional factors: the distance between the signs on the zodiac (same sign, sextile, square, trine, opposition…), how their elements combine and whether they share a ruling planet. Each kind of relationship weighs those factors differently.'],
      ['What is synastry?', 'It is the comparison of two full birth charts. Instead of looking only at Sun signs, it measures the angles between one person’s planets and the other’s: for example one’s Venus with the other’s Mars for love, or both Mercuries for business.'],
      ['Which signs are most compatible?', 'Signs of the same element (trine) and of friendly elements, fire with air and earth with water (sextile), usually understand each other more easily. Opposites attract and complement each other.'],
      ['Which signs are least compatible?', 'Signs in square (three signs apart, like Aries and Cancer) have more friction, because their elements clash. It does not mean they cannot work: they force you to negotiate and grow.'],
      ['Does a low score mean it won’t work?', 'No. It shows where there will be more friction and what needs work. Many lasting relationships have squares: they force you to talk and grow.'],
      ['Why does compatibility change between love, friendship, business and family?', 'Because each relationship needs different things. Love weighs attraction and complementarity; friendship, shared ideas; business, organisation and common goals; and family, emotional stability.'],
      ['Is it better to compare signs or birth charts?', 'Comparing birth charts (synastry) is far more accurate, because it takes into account each person’s Moon, Venus, Mars and other planets. Sun-sign compatibility is a first approximation.'],
    ],
  },
  library: {
    es: [
      ['¿Qué es la Biblioteca Arcana?', 'La Biblioteca Arcana es la sección de referencia de ARCANUM: reúne el significado de las 78 cartas del tarot, cómo se lee una tirada, los 12 signos del zodiaco, cómo se calcula la carta astral, cómo se escribe el horóscopo y cómo se mide la compatibilidad.'],
      ['¿Por dónde empiezo si no sé nada de astrología?', 'Empieza por tu signo solar en la sección de los 12 signos y después calcula tu carta astral: verás tu Sol, tu Luna y tu ascendente, que son las tres piezas básicas de cualquier lectura.'],
      ['¿Por dónde empiezo si no sé nada de tarot?', 'Lee primero los 22 Arcanos Mayores y prueba la carta del día: una sola carta es la forma más sencilla de aprender. Después pasa a la tirada de tres cartas.'],
      ['¿Quién escribe los textos?', 'Los textos de ARCANUM están escritos por el equipo, siguiendo la tradición del tarot y de la astrología occidental, y se revisan para que cada significado sea claro y útil.'],
    ],
    en: [
      ['What is the Arcane Library?', 'The Arcane Library is ARCANUM’s reference section: it gathers the meaning of the 78 tarot cards, how to read a spread, the 12 zodiac signs, how the birth chart is calculated, how the horoscope is written and how compatibility is measured.'],
      ['Where do I start if I know nothing about astrology?', 'Start with your Sun sign in the 12 signs section, then calculate your birth chart: you will see your Sun, Moon and rising sign, the three basic pieces of any reading.'],
      ['Where do I start if I know nothing about tarot?', 'Read the 22 Major Arcana first and try the card of the day: a single card is the easiest way to learn. Then move on to the three-card spread.'],
      ['Who writes the texts?', 'ARCANUM’s texts are written by the team, following the tradition of tarot and Western astrology, and reviewed so that each meaning is clear and useful.'],
    ],
  },
};
export const faqFor = (page, lang) => STATIC[page][lang];

// ---------- one tarot card
const YESNO = { es: { yes: 'positiva', no: 'negativa', maybe: 'neutra' }, en: { yes: 'positive', no: 'negative', maybe: 'neutral' } };
export function cardFaq(c, lang) {
  const es = lang === 'es', n = c.name[lang], suit = c.suit && SUITS.find(s => s.id === c.suit);
  const el = lc(ELEMENTS[lang][c.element]);
  const astro = c.astro && (PLANET_NAMES[lang][c.astro] || SIGNS.find(s => s.id === c.astro)?.name[lang]);
  const yn = YESNO[lang][c.yesno];
  return es ? [
    [`¿Qué significa ${n} en el tarot?`, `${n} significa ${c.kw.up.es}. ${c.up.es}`],
    [`¿Qué significa ${n} invertida?`, `Invertida, ${n} habla de ${c.kw.rev.es}. ${c.rev.es}`],
    [`¿Qué significa ${n} en el amor?`, `${n} en el amor: ${low1(c.love.es)}`],
    [`¿Qué significa ${n} en el trabajo y el dinero?`, `${n} en el trabajo y el dinero: ${low1(c.work.es)}`],
    [`¿${n} es sí o no?`, `${n} tiene una influencia ${yn} en una pregunta de sí o no${c.yesno === 'yes' ? ', así que se lee como un sí' : c.yesno === 'no' ? ', así que se lee como un no' : ': ni sí ni no, depende de otros factores'}. Invertida, su influencia se debilita o se retrasa.`],
    [`¿Qué consejo da ${n}?`, `El consejo de ${n}: «${c.advice.es}»`],
    [`¿A qué elemento${astro ? ' y astro' : ''} se asocia ${n}?`, `${n} es ${c.arcana === 'major' ? `el Arcano Mayor número ${c.numeral.es}` : `una carta del palo de ${suit.name.es}, en los Arcanos Menores`}, asociada al elemento ${el}${astro ? ` y a ${astro}` : ''}.`],
  ] : [
    [`What does ${n} mean in tarot?`, `${n} means ${c.kw.up.en}. ${c.up.en}`],
    [`What does ${n} reversed mean?`, `Reversed, ${n} speaks of ${c.kw.rev.en}. ${c.rev.en}`],
    [`What does ${n} mean in love?`, `${n} in love: ${low1(c.love.en)}`],
    [`What does ${n} mean for work and money?`, `${n} for work and money: ${low1(c.work.en)}`],
    [`Is ${n} a yes or no?`, `${n} has a ${yn} influence in a yes-or-no question${c.yesno === 'yes' ? ', so it reads as a yes' : c.yesno === 'no' ? ', so it reads as a no' : ': neither yes nor no, it depends on other factors'}. Reversed, its influence weakens or is delayed.`],
    [`What advice does ${n} give?`, `The advice of ${n}: “${c.advice.en}”`],
    [`Which element${astro ? ' and planet or sign' : ''} is ${n} linked to?`, `${n} is ${c.arcana === 'major' ? `Major Arcana number ${c.numeral.en}` : `a card of the suit of ${suit.name.en}, in the Minor Arcana`}, linked to the element of ${el}${astro ? ` and to ${astro}` : ''}.`],
  ];
}

// ---------- one sign (sign page) and its daily horoscope page
export function signFaq(s, lang) {
  const es = lang === 'es', n = s.name[lang], d = dateRange(s, lang);
  const el = lc(ELEMENTS[lang][s.element]), mo = lc(MODALITIES[lang][s.modality]), ru = PLANET_NAMES[lang][s.ruler];
  const comp = list(s.compat.map(i => SIGNS[i].name[lang]), lang), opp = SIGNS[s.opposite].name[lang];
  const low = st => st.charAt(0).toLowerCase() + st.slice(1);
  return es ? [
    [`¿Cómo es ${n}?`, s.summary.es],
    [`¿Qué fechas abarca ${n}?`, `${n} abarca aproximadamente del ${d.replace(' – ', ' al ')}. Las fechas de cambio varían un día de un año a otro; si naciste en el límite, tu carta astral te dirá con exactitud si eres ${n}.`],
    [`¿Cuál es el elemento y el planeta regente de ${n}?`, `${n} es un signo de ${el}, de modalidad ${mo}, regido por ${ru}.`],
    [`¿Con qué signos es más compatible ${n}?`, `${n} es más compatible con ${comp}. Su signo opuesto, ${opp}, le atrae y le complementa, aunque pide más equilibrio.`],
    [`¿Cómo es ${n} en el amor?`, `${n} en el amor: ${low1(strip(s.love.es, /^en el amor,?/i))}`],
    [`¿Cómo es ${n} en el trabajo?`, `${n} en el trabajo: ${low1(strip(s.work.es, /^en el trabajo,?/i))}`],
    [`¿Cuáles son las virtudes y los defectos de ${n}?`, `Virtudes de ${n}: ${list(s.strengths.es.map(low), 'es')}. Retos: ${list(s.challenges.es.map(low), 'es')}.`],
  ] : [
    [`What is ${n} like?`, s.summary.en],
    [`What are the dates of ${n}?`, `${n} runs roughly from ${d.replace(' – ', ' to ')}. The change dates vary by a day from year to year; if you were born on the cusp, your birth chart will tell you exactly whether you are ${n}.`],
    [`What is ${n}’s element and ruling planet?`, `${n} is a ${el} sign, of ${mo} modality, ruled by ${ru}.`],
    [`Which signs is ${n} most compatible with?`, `${n} is most compatible with ${comp}. Its opposite sign, ${opp}, attracts and complements it, though it asks for more balance.`],
    [`What is ${n} like in love?`, `${n} in love: ${low1(strip(s.love.en, /^in love,?/i))}`],
    [`What is ${n} like at work?`, `${n} at work: ${low1(strip(s.work.en, /^at work,?/i))}`],
    [`What are ${n}’s strengths and weaknesses?`, `${n}’s strengths: ${list(s.strengths.en.map(low), 'en')}. Challenges: ${list(s.challenges.en.map(low), 'en')}.`],
  ];
}
export function horoSignFaq(s, lang) {
  const es = lang === 'es', n = s.name[lang], d = dateRange(s, lang);
  return es ? [
    [`¿Cuándo se actualiza el horóscopo de ${n}?`, `El horóscopo de ${n} se renueva cada día de madrugada (hora de España), con un texto nuevo sobre el amor, el trabajo, la Luna del día y un consejo.`],
    [`¿Cómo se calcula el horóscopo de ${n}?`, `Partimos del signo en el que está la Luna ese día y de su fase, y medimos su ángulo con ${n}: si forman trígono o sextil el día fluye, y si forman cuadratura u oposición pide más paciencia.`],
    [`¿Soy ${n}?`, `Eres ${n} si naciste aproximadamente del ${d.replace(' – ', ' al ')}. Si naciste en el límite con otro signo, calcula tu carta astral para saberlo con exactitud.`],
    [`¿Debo leer también el horóscopo de mi ascendente?`, `Sí. El horóscopo de tu signo solar describe cómo vives el día por dentro y el de tu ascendente, cómo lo vives hacia fuera. Puedes conocer tu ascendente calculando tu carta astral.`],
  ] : [
    [`When is the ${n} horoscope updated?`, `The ${n} horoscope is renewed every day before dawn (Spanish time), with a new text on love, work, the day’s Moon and one piece of advice.`],
    [`How is the ${n} horoscope calculated?`, `We start from the sign the Moon is in that day and its phase, and measure its angle to ${n}: a trine or sextile means the day flows, while a square or opposition asks for more patience.`],
    [`Am I ${n}?`, `You are ${n} if you were born roughly from ${d.replace(' – ', ' to ')}. If you were born on the cusp with another sign, calculate your birth chart to know exactly.`],
    [`Should I also read my rising sign’s horoscope?`, `Yes. Your Sun sign’s horoscope describes how you live the day inside, and your rising sign’s, how you meet it outwardly. You can find your rising sign by calculating your birth chart.`],
  ];
}
