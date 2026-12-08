// Sign compatibility (PLAN §19): score and texts for any pair of signs in four kinds of relationship.
// The score comes from three traditional factors: the distance between the signs (aspect), the elements and a shared ruler.
import { SIGNS, ELEMENTS } from './signs.js';

export const RELS = ['love', 'friendship', 'business', 'family'];
export const REL_NAMES = {
  es: { love: 'Amor', friendship: 'Amistad', business: 'Negocios', family: 'Familia' },
  en: { love: 'Love', friendship: 'Friendship', business: 'Business', family: 'Family' },
};
// distance in signs 0..6
export const DIST_NAMES = {
  es: ['Mismo signo', 'Signos vecinos', 'Sextil', 'Cuadratura', 'Trígono', 'Quincuncio', 'Signos opuestos'],
  en: ['Same sign', 'Neighbouring signs', 'Sextile', 'Square', 'Trine', 'Quincunx', 'Opposite signs'],
};
const BASE = {
  love: [72, 55, 80, 52, 88, 48, 76],
  friendship: [80, 60, 88, 52, 90, 50, 64],
  business: [66, 62, 82, 62, 80, 54, 70],
  family: [76, 58, 78, 48, 86, 52, 62],
};
const ELEM_MOD = {
  love: { '0-0': 1, '0-1': -2, '0-2': 3, '0-3': -1, '1-1': 0, '1-2': -2, '1-3': 4, '2-2': -1, '2-3': -1, '3-3': 2 },
  friendship: { '0-0': 2, '0-1': -1, '0-2': 5, '0-3': -1, '1-1': 1, '1-2': 0, '1-3': 2, '2-2': 3, '2-3': -1, '3-3': 1 },
  business: { '0-0': -2, '0-1': 3, '0-2': 0, '0-3': -1, '1-1': 6, '1-2': 1, '1-3': 2, '2-2': -2, '2-3': -1, '3-3': -3 },
  family: { '0-0': -1, '0-1': 0, '0-2': 1, '0-3': -1, '1-1': 3, '1-2': -1, '1-3': 5, '2-2': -1, '2-3': 0, '3-3': 4 },
};

export const signDist = (a, b) => { const d = Math.abs(a - b) % 12; return Math.min(d, 12 - d); };
export const elemKey = (a, b) => [SIGNS[a].element, SIGNS[b].element].sort().join('-');
export function signScore(a, b, rel) {
  const d = signDist(a, b);
  let s = BASE[rel][d] + ELEM_MOD[rel][elemKey(a, b)];
  if (a !== b && SIGNS[a].ruler === SIGNS[b].ruler) s += 4;
  return Math.max(30, Math.min(97, s));
}
export const allScores = (a, b) => Object.fromEntries(RELS.map(r => [r, signScore(a, b, r)]));

export const VERDICT = {
  es: [[85, 'Conexión muy fluida'], [74, 'Buena química'], [62, 'Funciona con esfuerzo'], [50, 'Reto que enseña'], [0, 'Choque de ritmos']],
  en: [[85, 'A very easy bond'], [74, 'Good chemistry'], [62, 'Works with effort'], [50, 'A challenge that teaches'], [0, 'Clashing rhythms']],
};
export const verdict = (s, lang) => VERDICT[lang].find(([min]) => s >= min)[1];

// ---------- pair slugs: always in zodiac order (aries-y-leo, never leo-y-aries)
export const pairSlug = (a, b, lang) => { const [x, y] = a <= b ? [a, b] : [b, a]; return `${SIGNS[x].slug[lang]}-${lang === 'es' ? 'y' : 'and'}-${SIGNS[y].slug[lang]}`; };
export const PAIRS = [];
for (let a = 0; a < 12; a++) for (let b = a; b < 12; b++) PAIRS.push([a, b]);

// ---------- texts: [text, tip] per distance and relationship
const DIST = {
  es: [
    { love: ['Al compartir signo os reconocéis enseguida: mismos gustos, mismo ritmo y la sensación de que el otro te entiende sin explicarte. El riesgo es que también compartís los defectos y nadie compensa al otro.', 'Buscad fuera de la pareja lo que a ninguno de los dos le sale solo.'],
      friendship: ['Una amistad de espejo: os reís de lo mismo y os defendéis como si fuerais uno. Funciona muy bien mientras no compitáis por el mismo sitio.', 'Celebrad los logros del otro en lugar de compararlos con los vuestros.'],
      business: ['Pensáis igual, así que las decisiones salen rápido. Pero un equipo de dos personas idénticas tiene los mismos puntos ciegos.', 'Repartid funciones y pedid a alguien que piense distinto que revise lo importante.'],
      family: ['Os parecéis tanto que cualquiera lo nota en casa. La complicidad es natural, aunque los choques son fuertes cuando los dos se atrincheran en lo mismo.', 'Cuando discutáis, recordad que estáis viendo vuestro propio reflejo.'] },
    { love: ['Sois signos vecinos: compartís frontera pero no lenguaje. Lo que a uno le sobra al otro le falta, y eso puede enamorar o desconcertar.', 'Preguntad en lugar de suponer: lo obvio para uno no lo es para el otro.'],
      friendship: ['Una amistad que enseña: cada uno sabe hacer lo que el otro no. Al principio cuesta encontrar planes comunes.', 'Turnaos para elegir el plan; os descubriréis cosas mutuamente.'],
      business: ['Habilidades complementarias que pueden cubrir todo el ciclo de un proyecto, si cada uno respeta el terreno del otro.', 'Dejad por escrito quién decide qué.'],
      family: ['Convivís bien en lo cotidiano pero os cuesta entenderos en lo emocional: habláis idiomas parecidos con acentos distintos.', 'Decid qué necesitáis sin esperar que el otro lo adivine.'] },
    { love: ['Elementos compatibles y trato fácil: hay conversación, complicidad y ganas de hacer cosas juntos. La pasión crece con la amistad.', 'No deis la relación por hecha; proponed planes nuevos de vez en cuando.'],
      friendship: ['Una de las mejores combinaciones para la amistad: os estimuláis, os animáis y casi nunca os aburrís juntos.', 'Aprovechad esa energía para un proyecto compartido.'],
      business: ['Buena sintonía de trabajo: comunicación fluida y oportunidades que surgen cuando unís contactos e ideas.', 'Convertid las ideas en un plan con fechas; la facilidad puede quedarse en charla.'],
      family: ['Relación cómoda y cariñosa, con espacio para que cada uno sea como es.', 'Mantened rituales compartidos para que la buena relación no dependa de la casualidad.'] },
    { love: ['Hay atracción y chispa, pero también fricción: queréis cosas distintas al mismo tiempo. Es una relación intensa que obliga a crecer.', 'Negociad en lugar de ganar; la cuadratura se resuelve con acuerdos concretos.'],
      friendship: ['Una amistad con roces: os retáis, discutís y aun así os buscáis. Os hace más fuertes, no más cómodos.', 'Acordad qué temas dejáis fuera cuando no queréis discutir.'],
      business: ['Tensión productiva: los dos queréis mandar y lo hacéis de forma distinta. Bien canalizada, empuja resultados.', 'Separad áreas de responsabilidad y decidid de antemano cómo se desempata.'],
      family: ['Choques de carácter frecuentes, sobre todo por normas y formas de hacer. Detrás suele haber mucho cariño mal expresado.', 'Hablad de lo que os molesta en frío, no en mitad del conflicto.'] },
    { love: ['Mismo elemento: os entendéis en lo esencial y la relación fluye con naturalidad. Compartís valores y forma de querer.', 'Cuidado con la rutina: la comodidad también necesita sorpresas.'],
      friendship: ['Amistad fácil y duradera: os entendéis con media frase y os sentís en casa el uno con el otro.', 'Abrid el círculo a gente distinta para no encerraros.'],
      business: ['Visión compartida y confianza: trabajáis al mismo ritmo y con prioridades parecidas.', 'Buscad a alguien que os lleve la contraria en las decisiones grandes.'],
      family: ['Mucha armonía en casa: valores parecidos y apoyo natural en los momentos difíciles.', 'No evitéis los temas incómodos solo por mantener la paz.'] },
    { love: ['Signos sin nada en común: ni elemento ni ritmo. La relación pide ajustes constantes y mucha curiosidad por el otro.', 'Aprended cómo quiere el otro que le quieran, en lugar de exigir vuestra forma.'],
      friendship: ['Una amistad poco previsible: os cuesta coincidir, pero cuando lo hacéis descubrís mundos nuevos.', 'Quedad para cosas concretas; lo improvisado se os da peor.'],
      business: ['Formas de trabajar que no encajan solas: hace falta método y buena comunicación para no pisarse.', 'Revisiones cortas y frecuentes evitan malentendidos.'],
      family: ['Os queréis pero no siempre os entendéis; lo que uno da por supuesto el otro ni lo ve.', 'Paciencia y preguntas: el malentendido suele ser de forma, no de fondo.'] },
    { love: ['Signos opuestos: os atraéis porque cada uno tiene lo que el otro no. Hay magnetismo y, a la vez, tira y afloja.', 'Buscad el punto medio entre vuestras formas de ver la vida; ahí está la relación.'],
      friendship: ['Amistad complementaria: os veis desde fuera y os decís lo que nadie más se atreve.', 'Escuchad la crítica del otro como una perspectiva, no como un ataque.'],
      business: ['Un equipo completo si sumáis en lugar de oponeros: uno cubre lo que el otro no ve.', 'Definid juntos el objetivo y dejad que cada uno aporte desde su lado.'],
      family: ['Relación de polos: chocáis por ser muy distintos y a la vez os equilibráis.', 'Reconoced en voz alta lo que el otro aporta a la familia.'] },
  ],
  en: [
    { love: ['Sharing a sign, you recognise each other at once: same tastes, same pace and the feeling of being understood without explaining. The risk is that you also share the flaws and nobody balances them.', 'Look outside the couple for what neither of you does naturally.'],
      friendship: ['A mirror friendship: you laugh at the same things and defend each other as one. It works well as long as you don’t compete for the same spot.', 'Celebrate each other’s wins instead of comparing them with your own.'],
      business: ['You think alike, so decisions come fast. But a team of two identical people has the same blind spots.', 'Split roles and ask someone who thinks differently to review what matters.'],
      family: ['You are so alike that everyone at home notices. Closeness comes naturally, though clashes are strong when you both dig in on the same thing.', 'When you argue, remember you are looking at your own reflection.'] },
    { love: ['You are neighbouring signs: you share a border but not a language. What one has too much of, the other lacks, which can either charm or puzzle.', 'Ask instead of assuming: what is obvious to one is not to the other.'],
      friendship: ['A friendship that teaches: each can do what the other can’t. Finding common plans takes time at first.', 'Take turns choosing the plan; you will discover things through each other.'],
      business: ['Complementary skills that can cover a project’s whole cycle, if each respects the other’s ground.', 'Write down who decides what.'],
      family: ['You get on well day to day but find it hard to understand each other emotionally: similar languages, different accents.', 'Say what you need instead of expecting the other to guess.'] },
    { love: ['Compatible elements and an easy rapport: conversation, complicity and a wish to do things together. Passion grows out of friendship.', 'Don’t take the relationship for granted; suggest new plans now and then.'],
      friendship: ['One of the best combinations for friendship: you spark and encourage each other and are rarely bored together.', 'Use that energy for a shared project.'],
      business: ['Good working rapport: smooth communication and opportunities that arise when you pool contacts and ideas.', 'Turn ideas into a plan with dates; ease can stay as talk.'],
      family: ['A comfortable, affectionate bond with room for each to be who they are.', 'Keep shared rituals so the good relationship doesn’t depend on chance.'] },
    { love: ['There is attraction and spark, but also friction: you want different things at the same time. An intense relationship that makes you grow.', 'Negotiate rather than win; a square is solved with concrete agreements.'],
      friendship: ['A friendship with edges: you challenge each other, argue and still seek each other out. It makes you stronger, not more comfortable.', 'Agree on which topics you leave aside when you don’t want to argue.'],
      business: ['Productive tension: you both want to lead and do it differently. Well channelled, it drives results.', 'Separate areas of responsibility and decide in advance how ties are broken.'],
      family: ['Frequent clashes of character, especially over rules and ways of doing things. Behind them there is usually a lot of badly expressed love.', 'Talk about what bothers you when calm, not in the middle of a row.'] },
    { love: ['Same element: you agree on what matters and the relationship flows naturally. You share values and a way of loving.', 'Watch out for routine: comfort needs surprises too.'],
      friendship: ['An easy, lasting friendship: half a sentence is enough and you feel at home with each other.', 'Open the circle to different people so you don’t close in.'],
      business: ['Shared vision and trust: you work at the same pace with similar priorities.', 'Find someone to argue the other side on big decisions.'],
      family: ['Lots of harmony at home: similar values and natural support in hard times.', 'Don’t avoid awkward subjects just to keep the peace.'] },
    { love: ['Signs with nothing in common: neither element nor pace. The relationship needs constant adjustment and real curiosity about the other.', 'Learn how the other wants to be loved instead of insisting on your way.'],
      friendship: ['An unpredictable friendship: it is hard to coincide, but when you do you discover new worlds.', 'Make concrete plans; improvising works less well for you.'],
      business: ['Ways of working that don’t fit on their own: you need method and good communication not to tread on each other.', 'Short, frequent check-ins prevent misunderstandings.'],
      family: ['You love each other but don’t always understand each other; what one takes for granted the other doesn’t even see.', 'Patience and questions: the misunderstanding is usually about form, not substance.'] },
    { love: ['Opposite signs: you attract because each has what the other lacks. There is magnetism and, at the same time, a tug of war.', 'Look for the middle ground between your views of life; that is where the relationship lives.'],
      friendship: ['A complementary friendship: you see each other from outside and say what nobody else dares to.', 'Hear the other’s criticism as a perspective, not an attack.'],
      business: ['A complete team if you add up instead of opposing: one covers what the other can’t see.', 'Set the goal together and let each contribute from their own side.'],
      family: ['A relationship of poles: you clash for being so different and balance each other at the same time.', 'Say out loud what the other brings to the family.'] },
  ],
};

const ELEM = {
  es: {
    '0-0': { love: 'Dos fuegos: pasión, entusiasmo y algo de competencia. Mucha energía y poca paciencia.', friendship: 'Aventuras, planes improvisados y risas; también algún choque de egos.', business: 'Iniciativa de sobra; falta quien remate los detalles.', family: 'Casa animada y ruidosa, con enfados que estallan y se pasan rápido.' },
    '0-1': { love: 'El fuego quiere ir rápido y la tierra ir sobre seguro: atracción por lo distinto y fricción por el ritmo.', friendship: 'Uno propone y el otro aterriza; se complementan si no se juzgan.', business: 'Visión y ejecución: buena pareja si el fuego acepta los plazos de la tierra.', family: 'La tierra aporta estabilidad y el fuego ilusión; chocan por gastos y prisas.' },
    '0-2': { love: 'El aire aviva el fuego: conversación, juego y deseo. Una relación estimulante y poco aburrida.', friendship: 'Combinación ideal para la amistad: ideas, planes y energía para hacerlos.', business: 'Creatividad y comunicación; conviene alguien que lleve números y plazos.', family: 'Ambiente alegre, sociable y abierto; la rutina cuesta.' },
    '0-3': { love: 'El fuego calienta y el agua apaga: intensidad emocional, atracción y heridas si no se cuidan las formas.', friendship: 'El fuego anima al agua y el agua enseña empatía al fuego; hay que cuidar la sensibilidad.', business: 'Impulso frente a intuición: buen olfato si se escuchan, decisiones lentas si no.', family: 'Cariño intenso con choques de tono: lo que para uno es franqueza, para el otro es dureza.' },
    '1-1': { love: 'Dos tierras: lealtad, estabilidad y proyectos a largo plazo. Falta un poco de juego.', friendship: 'Amistad fiable, de las que duran décadas: planes tranquilos y apoyo práctico.', business: 'Excelente para los negocios: prudencia, método y constancia.', family: 'Hogar ordenado y seguro; cuesta hablar de emociones.' },
    '1-2': { love: 'La tierra quiere hechos y el aire palabras: se atraen por la novedad y se cansan por el ritmo.', friendship: 'El aire saca a la tierra de la rutina y la tierra da raíces al aire.', business: 'Ideas con base práctica, si el aire cumple lo que propone.', family: 'Choque entre lo práctico y lo social; mejor con espacio propio.' },
    '1-3': { love: 'La tierra da seguridad y el agua ternura: una de las uniones más estables y tiernas.', friendship: 'Confianza profunda y apoyo en los malos momentos.', business: 'Intuición y sentido práctico: buena base para proyectos que cuidan a personas.', family: 'Hogar cálido, protector y muy unido.' },
    '2-2': { love: 'Dos aires: conversación sin fin, libertad y mente abierta; a veces poca profundidad emocional.', friendship: 'Charlas eternas, planes sociales y curiosidad compartida.', business: 'Muchas ideas y contactos; necesitan a alguien que ejecute.', family: 'Ambiente abierto y tolerante, a veces disperso.' },
    '2-3': { love: 'El aire razona y el agua siente: fascinación mutua y malentendidos frecuentes.', friendship: 'El agua aporta profundidad y el aire perspectiva; hay que cuidar la sensibilidad.', business: 'Comunicación y empatía: bien con clientes, flojo en estructura.', family: 'Uno necesita hablar y el otro sentirse comprendido: paciencia con los tiempos.' },
    '3-3': { love: 'Dos aguas: conexión emocional profunda, intuición y entrega. Cuidado con los dramas y los celos.', friendship: 'Os leéis sin hablar: amistad íntima y protectora.', business: 'Mucha intuición y lealtad; falta frialdad para las decisiones duras.', family: 'Vínculo muy fuerte y protector, con tendencia a sobreproteger.' },
  },
  en: {
    '0-0': { love: 'Two fires: passion, enthusiasm and some rivalry. Lots of energy, little patience.', friendship: 'Adventures, spur-of-the-moment plans and laughter; the odd clash of egos too.', business: 'More than enough initiative; someone needs to finish the details.', family: 'A lively, loud home, with tempers that flare and pass quickly.' },
    '0-1': { love: 'Fire wants to go fast and earth wants to go safe: attraction to the difference, friction over pace.', friendship: 'One proposes, the other grounds it; they complement each other if they don’t judge.', business: 'Vision and execution: a good pair if fire accepts earth’s timelines.', family: 'Earth brings stability and fire brings hope; they clash over spending and rushing.' },
    '0-2': { love: 'Air fans fire: conversation, play and desire. A stimulating relationship that is rarely dull.', friendship: 'An ideal mix for friendship: ideas, plans and the energy to carry them out.', business: 'Creativity and communication; someone should handle numbers and deadlines.', family: 'A cheerful, sociable, open home; routine is the hard part.' },
    '0-3': { love: 'Fire heats and water puts it out: emotional intensity, attraction and hurt if tone isn’t watched.', friendship: 'Fire cheers water up and water teaches fire empathy; sensitivity needs care.', business: 'Drive versus intuition: good instincts if they listen, slow decisions if not.', family: 'Strong affection with clashes of tone: what one calls honesty the other calls harshness.' },
    '1-1': { love: 'Two earths: loyalty, stability and long-term plans. A little play is missing.', friendship: 'A reliable friendship that lasts decades: quiet plans and practical support.', business: 'Excellent for business: prudence, method and persistence.', family: 'An orderly, safe home; talking about feelings is harder.' },
    '1-2': { love: 'Earth wants deeds and air wants words: drawn by novelty, tired by the pace.', friendship: 'Air pulls earth out of routine and earth gives air roots.', business: 'Ideas with a practical base, if air delivers on what it proposes.', family: 'Practical versus social; best with space of their own.' },
    '1-3': { love: 'Earth gives security and water tenderness: one of the most stable and tender unions.', friendship: 'Deep trust and support in bad times.', business: 'Intuition plus common sense: a good base for projects that care for people.', family: 'A warm, protective, close-knit home.' },
    '2-2': { love: 'Two airs: endless conversation, freedom and open minds; sometimes little emotional depth.', friendship: 'Endless talks, social plans and shared curiosity.', business: 'Lots of ideas and contacts; they need someone to execute.', family: 'An open, tolerant home, sometimes scattered.' },
    '2-3': { love: 'Air reasons and water feels: mutual fascination and frequent misunderstandings.', friendship: 'Water brings depth and air perspective; sensitivity needs care.', business: 'Communication and empathy: good with clients, weak on structure.', family: 'One needs to talk, the other to feel understood: patience with timing.' },
    '3-3': { love: 'Two waters: deep emotional connection, intuition and devotion. Watch out for drama and jealousy.', friendship: 'You read each other without words: an intimate, protective friendship.', business: 'Plenty of intuition and loyalty; not enough coolness for hard decisions.', family: 'A very strong, protective bond that tends to overprotect.' },
  },
};

// What each sign brings to each kind of relationship (verb phrase after the sign's name)
const ROLE = {
  es: [
    { love: 'pone la chispa, la iniciativa y las ganas de conquistar', friendship: 'propone planes, defiende a los suyos y anima a lanzarse', business: 'abre camino, decide rápido y lidera los arranques', family: 'contagia energía y protege con franqueza' },
    { love: 'da estabilidad, lealtad y un cariño muy físico', friendship: 'está siempre, con paciencia y planes tranquilos', business: 'cuida el dinero, los recursos y la constancia', family: 'crea un hogar seguro y cómodo' },
    { love: 'trae conversación, humor y curiosidad', friendship: 'conecta gente, cuenta historias y nunca aburre', business: 'negocia, comunica y encuentra contactos', family: 'aligera el ambiente y mantiene a todos informados' },
    { love: 'ofrece ternura, cuidado y memoria afectiva', friendship: 'escucha, acoge y recuerda cada detalle', business: 'cuida al equipo y lee bien a los clientes', family: 'es el corazón de la casa y protege a los suyos' },
    { love: 'da generosidad, romanticismo y orgullo de pareja', friendship: 'celebra, anima y es leal hasta el final', business: 'da la cara, motiva y cuida la imagen', family: 'reúne a todos y da calidez' },
    { love: 'demuestra el amor con detalles prácticos y cuidados', friendship: 'ayuda, aconseja y resuelve problemas', business: 'organiza, revisa y mejora los procesos', family: 'cuida la salud, el orden y lo cotidiano' },
    { love: 'aporta armonía, encanto y sentido de pareja', friendship: 'media, suaviza y siempre tiene una palabra amable', business: 'cierra acuerdos y cuida las relaciones', family: 'busca la paz y el equilibrio en casa' },
    { love: 'da intensidad, entrega y una lealtad profunda', friendship: 'guarda secretos y aparece en los momentos difíciles', business: 'investiga, aguanta la presión y ve lo que no se dice', family: 'protege a fondo y no olvida' },
    { love: 'trae aventura, optimismo y libertad', friendship: 'propone viajes, risas e ideas nuevas', business: 'expande, vende la visión y abre mercados', family: 'aporta humor y horizontes amplios' },
    { love: 'ofrece compromiso, seriedad y planes de futuro', friendship: 'es fiable y da consejos realistas', business: 'estructura, planifica y lleva el proyecto a la meta', family: 'asume responsabilidades y da estructura' },
    { love: 'aporta amistad, originalidad y respeto por el espacio propio', friendship: 'es leal a su manera, abierto y distinto', business: 'innova, piensa a largo plazo y trae tecnología', family: 'da libertad y aire nuevo' },
    { love: 'da romanticismo, empatía y entrega', friendship: 'comprende sin juzgar y acompaña', business: 'aporta intuición, creatividad y sensibilidad', family: 'acoge, consuela y une con cariño' },
  ],
  en: [
    { love: 'brings the spark, initiative and the urge to win the other over', friendship: 'suggests plans, defends their people and encourages risk', business: 'opens the way, decides fast and leads launches', family: 'spreads energy and protects with frankness' },
    { love: 'gives stability, loyalty and very physical affection', friendship: 'is always there, with patience and quiet plans', business: 'looks after money, resources and consistency', family: 'creates a safe, comfortable home' },
    { love: 'brings conversation, humour and curiosity', friendship: 'connects people, tells stories and is never dull', business: 'negotiates, communicates and finds contacts', family: 'lightens the mood and keeps everyone informed' },
    { love: 'offers tenderness, care and emotional memory', friendship: 'listens, welcomes and remembers every detail', business: 'looks after the team and reads clients well', family: 'is the heart of the home and protects their own' },
    { love: 'gives generosity, romance and pride in the couple', friendship: 'celebrates, cheers on and stays loyal to the end', business: 'fronts the project, motivates and looks after image', family: 'brings everyone together and gives warmth' },
    { love: 'shows love through practical details and care', friendship: 'helps, advises and solves problems', business: 'organises, checks and improves processes', family: 'looks after health, order and daily life' },
    { love: 'brings harmony, charm and a sense of partnership', friendship: 'mediates, smooths things over and always has a kind word', business: 'closes deals and looks after relationships', family: 'seeks peace and balance at home' },
    { love: 'gives intensity, devotion and deep loyalty', friendship: 'keeps secrets and shows up in hard times', business: 'investigates, handles pressure and sees what goes unsaid', family: 'protects fiercely and never forgets' },
    { love: 'brings adventure, optimism and freedom', friendship: 'suggests trips, laughter and new ideas', business: 'expands, sells the vision and opens markets', family: 'brings humour and wide horizons' },
    { love: 'offers commitment, seriousness and plans for the future', friendship: 'is reliable and gives realistic advice', business: 'structures, plans and takes the project to the finish', family: 'takes on responsibility and gives structure' },
    { love: 'brings friendship, originality and respect for personal space', friendship: 'is loyal in their own way, open and different', business: 'innovates, thinks long term and brings technology', family: 'gives freedom and fresh air' },
    { love: 'gives romance, empathy and devotion', friendship: 'understands without judging and keeps you company', business: 'brings intuition, creativity and sensitivity', family: 'welcomes, comforts and unites with affection' },
  ],
};

// Everything a page or the island needs for one pair and one relationship
export function pairReading(a, b, rel, lang) {
  const d = signDist(a, b), [text, tip] = DIST[lang][d][rel], score = signScore(a, b, rel);
  const A = SIGNS[a].name[lang], B = SIGNS[b].name[lang];
  const roles = a === b ? [`${A} ${ROLE[lang][a][rel]}, ${lang === 'es' ? 'por partida doble' : 'twice over'}.`] : [`${A} ${ROLE[lang][a][rel]}.`, `${B} ${ROLE[lang][b][rel]}.`];
  return { rel, score, verdict: verdict(score, lang), dist: d, distName: DIST_NAMES[lang][d], text, elem: ELEM[lang][elemKey(a, b)][rel], roles, tip };
}

// One-paragraph answer for the pair page (GEO: answers "are X and Y compatible?" directly)
const REL_PHRASE = {
  es: ['comparten signo', 'son signos vecinos', 'forman un sextil', 'forman una cuadratura', 'forman un trígono', 'forman un quincuncio', 'son signos opuestos'],
  en: ['share a sign', 'are neighbouring signs', 'form a sextile', 'form a square', 'form a trine', 'form a quincunx', 'are opposite signs'],
};
export function pairSummary(a, b, lang) {
  const s = allScores(a, b), A = SIGNS[a].name[lang], B = SIGNS[b].name[lang], R = REL_NAMES[lang];
  const order = RELS.slice().sort((x, y) => s[y] - s[x]), best = order[0], worst = order[3];
  const ea = ELEMENTS[lang][SIGNS[a].element].toLowerCase(), eb = ELEMENTS[lang][SIGNS[b].element].toLowerCase();
  const avg = Math.round(RELS.reduce((n, r) => n + s[r], 0) / 4), ph = REL_PHRASE[lang][signDist(a, b)];
  if (lang === 'es') return `${a === b ? `Dos ${A}` : `${A} y ${B}`} ${ph} (${ea === eb ? `los dos de ${ea}` : `${ea} y ${eb}`}). Compatibilidad media: ${avg}/100. Su mejor terreno es ${R[best].toLowerCase()} (${s[best]}) y el más delicado, ${R[worst].toLowerCase()} (${s[worst]}).`;
  return `${a === b ? `Two ${A} people` : `${A} and ${B}`} ${ph} (${ea === eb ? `both ${ea}` : `${ea} and ${eb}`}). Average compatibility: ${avg}/100. Their best ground is ${R[best].toLowerCase()} (${s[best]}) and the most delicate is ${R[worst].toLowerCase()} (${s[worst]}).`;
}
