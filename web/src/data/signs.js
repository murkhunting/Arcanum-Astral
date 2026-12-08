// The 12 tropical signs, ES/EN. Shared by Astro pages, the client scripts and (as JSON, via scripts/data.mjs) the PHP API.
// start: [month, day] of the usual cusp. element: 0 fire, 1 earth, 2 air, 3 water. modality: 0 cardinal, 1 fixed, 2 mutable.

export const ELEMENTS = {
  es: ['Fuego', 'Tierra', 'Aire', 'Agua'],
  en: ['Fire', 'Earth', 'Air', 'Water'],
};
export const MODALITIES = {
  es: ['Cardinal', 'Fijo', 'Mutable'],
  en: ['Cardinal', 'Fixed', 'Mutable'],
};
export const PLANET_NAMES = {
  es: { sun: 'Sol', moon: 'Luna', mercury: 'Mercurio', venus: 'Venus', mars: 'Marte', jupiter: 'Júpiter', saturn: 'Saturno', uranus: 'Urano', neptune: 'Neptuno', pluto: 'Plutón', node: 'Nodo norte', asc: 'Ascendente', mc: 'Medio cielo' },
  en: { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto', node: 'North Node', asc: 'Ascendant', mc: 'Midheaven' },
};

const MONTHS = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export const SIGNS = [
  {
    id: 'aries', slug: { es: 'aries', en: 'aries' }, name: { es: 'Aries', en: 'Aries' }, glyph: '♈', start: [3, 21], end: [4, 19],
    element: 0, modality: 0, ruler: 'mars', opposite: 6, compat: [4, 8, 2, 10],
    kw: { es: ['iniciativa', 'valor', 'impulso'], en: ['initiative', 'courage', 'drive'] },
    summary: {
      es: 'Aries abre el zodiaco y se nota: es el signo del primer paso. Actúa antes de dudar, se aburre con la espera y rinde mejor cuando tiene un reto delante. Su franqueza puede sonar brusca, pero rara vez esconde segundas intenciones.',
      en: 'Aries opens the zodiac and it shows: this is the sign of the first step. It acts before it doubts, gets bored with waiting and does its best work with a challenge ahead. Its bluntness can sound harsh, but it rarely hides a second agenda.',
    },
    strengths: { es: ['Arranca proyectos que otros solo piensan', 'Directo y sin rencor', 'Se recupera rápido de los tropiezos'], en: ['Starts projects others only think about', 'Direct and quick to forgive', 'Bounces back fast from setbacks'] },
    challenges: { es: ['Impaciencia con los ritmos ajenos', 'Deja cosas a medias cuando pierden novedad', 'Reacciona antes de escuchar'], en: ['Impatient with other people’s pace', 'Leaves things half done once the novelty fades', 'Reacts before listening'] },
    love: { es: 'En el amor conquista con entusiasmo y necesita sentir que la relación sigue viva. Le sienta bien una pareja con carácter propio que no se deje arrastrar.', en: 'In love it courts with enthusiasm and needs to feel the relationship is still alive. It does well with a partner who has a will of their own and won’t just follow.' },
    work: { es: 'Destaca donde hay que decidir rápido, abrir mercado o liderar un arranque. Sufre en tareas repetitivas sin un objetivo visible.', en: 'It shines where decisions are fast, markets need opening or a launch needs leading. It suffers in repetitive tasks with no visible goal.' },
  },
  {
    id: 'taurus', slug: { es: 'tauro', en: 'taurus' }, name: { es: 'Tauro', en: 'Taurus' }, glyph: '♉', start: [4, 20], end: [5, 20],
    element: 1, modality: 1, ruler: 'venus', opposite: 7, compat: [5, 9, 3, 11],
    kw: { es: ['constancia', 'sensualidad', 'seguridad'], en: ['steadiness', 'sensuality', 'security'] },
    summary: {
      es: 'Tauro construye despacio y para que dure. Disfruta de lo concreto: la buena mesa, el tacto, un sueldo estable, una casa cómoda. Cuando decide algo es difícil moverlo, para bien y para mal.',
      en: 'Taurus builds slowly and to last. It enjoys the concrete: good food, touch, a steady income, a comfortable home. Once it makes up its mind it is hard to move, for better and for worse.',
    },
    strengths: { es: ['Paciencia y resistencia', 'Leal con quien se lo gana', 'Sentido práctico del dinero'], en: ['Patience and stamina', 'Loyal to those who earn it', 'Practical with money'] },
    challenges: { es: ['Terquedad ante los cambios', 'Apego a la comodidad', 'Le cuesta soltar lo que ya no sirve'], en: ['Stubborn about change', 'Attached to comfort', 'Finds it hard to let go of what no longer works'] },
    love: { es: 'Ama con calma y con el cuerpo: gestos, cuidados, tiempo compartido. Busca estabilidad y se resiente con los vaivenes.', en: 'It loves calmly and physically: gestures, care, time together. It looks for stability and resents ups and downs.' },
    work: { es: 'Rinde en trabajos con resultados tangibles: finanzas, diseño, gastronomía, construcción. Prefiere avanzar seguro a avanzar deprisa.', en: 'It thrives in work with tangible results: finance, design, food, building. It prefers moving safely to moving fast.' },
  },
  {
    id: 'gemini', slug: { es: 'geminis', en: 'gemini' }, name: { es: 'Géminis', en: 'Gemini' }, glyph: '♊', start: [5, 21], end: [6, 20],
    element: 2, modality: 2, ruler: 'mercury', opposite: 8, compat: [6, 10, 0, 4],
    kw: { es: ['curiosidad', 'palabra', 'versatilidad'], en: ['curiosity', 'words', 'versatility'] },
    summary: {
      es: 'Géminis vive de las ideas y de la conversación. Aprende rápido, conecta temas que nadie relaciona y necesita variedad para no apagarse. Su mente va por delante de sus planes.',
      en: 'Gemini lives on ideas and conversation. It learns fast, links topics nobody else connects and needs variety to stay switched on. Its mind runs ahead of its plans.',
    },
    strengths: { es: ['Comunica con gracia', 'Se adapta a casi cualquier entorno', 'Humor rápido'], en: ['Communicates with ease', 'Adapts to almost any setting', 'Quick humour'] },
    challenges: { es: ['Dispersión', 'Cambia de opinión sin avisar', 'Evita lo emocional con palabras'], en: ['Scattered attention', 'Changes its mind without warning', 'Talks its way round feelings'] },
    love: { es: 'Necesita una pareja con la que hablar de todo y reírse. Se enamora por la mente y se aburre con la rutina.', en: 'It needs a partner it can talk to about anything and laugh with. It falls in love through the mind and gets bored with routine.' },
    work: { es: 'Encaja en comunicación, ventas, docencia, periodismo o cualquier trabajo con muchos contactos y temas distintos.', en: 'It fits communication, sales, teaching, journalism or any job with many contacts and changing topics.' },
  },
  {
    id: 'cancer', slug: { es: 'cancer', en: 'cancer' }, name: { es: 'Cáncer', en: 'Cancer' }, glyph: '♋', start: [6, 21], end: [7, 22],
    element: 3, modality: 0, ruler: 'moon', opposite: 9, compat: [7, 11, 1, 5],
    kw: { es: ['cuidado', 'memoria', 'hogar'], en: ['care', 'memory', 'home'] },
    summary: {
      es: 'Cáncer protege lo suyo: familia, casa, recuerdos. Siente mucho y lo guarda bajo una capa de reserva. Cuando confía, es de los apoyos más firmes del zodiaco.',
      en: 'Cancer protects its own: family, home, memories. It feels deeply and keeps it under a layer of reserve. Once it trusts, it is one of the firmest supports in the zodiac.',
    },
    strengths: { es: ['Intuición para el estado de ánimo ajeno', 'Cuida sin que se lo pidan', 'Memoria emocional'], en: ['Reads other people’s moods', 'Looks after others unasked', 'Emotional memory'] },
    challenges: { es: ['Susceptibilidad', 'Se encierra cuando le hieren', 'Le cuesta dejar atrás el pasado'], en: ['Touchiness', 'Withdraws when hurt', 'Struggles to leave the past behind'] },
    love: { es: 'Busca un vínculo seguro y lo demuestra cuidando. Necesita sentirse en casa con la otra persona.', en: 'It looks for a secure bond and shows love through care. It needs to feel at home with the other person.' },
    work: { es: 'Funciona bien en salud, educación, hostelería, recursos humanos o negocios familiares: donde el trato humano cuenta.', en: 'It does well in health, education, hospitality, HR or family businesses: wherever the human touch matters.' },
  },
  {
    id: 'leo', slug: { es: 'leo', en: 'leo' }, name: { es: 'Leo', en: 'Leo' }, glyph: '♌', start: [7, 23], end: [8, 22],
    element: 0, modality: 1, ruler: 'sun', opposite: 10, compat: [8, 0, 6, 2],
    kw: { es: ['creatividad', 'orgullo', 'generosidad'], en: ['creativity', 'pride', 'generosity'] },
    summary: {
      es: 'Leo brilla y quiere que se note. Es generoso, cálido y teatral; pone corazón en lo que hace y espera reconocimiento a cambio. Bajo el brillo hay mucha lealtad.',
      en: 'Leo shines and wants it noticed. It is generous, warm and theatrical; it puts its heart into what it does and expects recognition in return. Under the shine there is a lot of loyalty.',
    },
    strengths: { es: ['Contagia entusiasmo', 'Generoso con su tiempo y su afecto', 'Valiente al mostrarse'], en: ['Infectious enthusiasm', 'Generous with time and affection', 'Brave about being seen'] },
    challenges: { es: ['Orgullo herido fácil', 'Necesidad de aprobación', 'Le cuesta ceder el protagonismo'], en: ['Pride easily hurt', 'Needs approval', 'Finds it hard to share the spotlight'] },
    love: { es: 'Ama a lo grande y con gestos visibles. Necesita admiración y lealtad, y las devuelve multiplicadas.', en: 'It loves grandly and visibly. It needs admiration and loyalty, and returns both many times over.' },
    work: { es: 'Destaca en dirección, artes escénicas, marca personal, docencia o cualquier puesto donde inspirar a otros.', en: 'It stands out in leadership, performance, personal branding, teaching or any role that inspires others.' },
  },
  {
    id: 'virgo', slug: { es: 'virgo', en: 'virgo' }, name: { es: 'Virgo', en: 'Virgo' }, glyph: '♍', start: [8, 23], end: [9, 22],
    element: 1, modality: 2, ruler: 'mercury', opposite: 11, compat: [9, 1, 3, 7],
    kw: { es: ['análisis', 'servicio', 'precisión'], en: ['analysis', 'service', 'precision'] },
    summary: {
      es: 'Virgo mejora las cosas: detecta el fallo, propone el arreglo y se pone a ello. Es discreto, útil y exigente, sobre todo consigo mismo. Su cariño se ve en los detalles.',
      en: 'Virgo improves things: it spots the flaw, proposes the fix and gets to work. It is discreet, useful and demanding, most of all of itself. Its affection shows in the details.',
    },
    strengths: { es: ['Ojo para el detalle', 'Fiable y organizado', 'Ayuda de forma práctica'], en: ['Eye for detail', 'Reliable and organised', 'Helps in practical ways'] },
    challenges: { es: ['Autocrítica excesiva', 'Preocupación', 'Le cuesta delegar'], en: ['Too self-critical', 'Worry', 'Finds it hard to delegate'] },
    love: { es: 'Demuestra el amor con hechos y atención constante. Necesita tiempo para abrirse y una pareja que valore lo cotidiano.', en: 'It shows love through deeds and steady attention. It needs time to open up and a partner who values everyday life.' },
    work: { es: 'Sobresale en análisis, edición, salud, programación, calidad o cualquier tarea donde el método marca la diferencia.', en: 'It excels in analysis, editing, health, programming, quality control or any task where method makes the difference.' },
  },
  {
    id: 'libra', slug: { es: 'libra', en: 'libra' }, name: { es: 'Libra', en: 'Libra' }, glyph: '♎', start: [9, 23], end: [10, 22],
    element: 2, modality: 0, ruler: 'venus', opposite: 0, compat: [10, 2, 4, 8],
    kw: { es: ['equilibrio', 'vínculo', 'estética'], en: ['balance', 'partnership', 'aesthetics'] },
    summary: {
      es: 'Libra busca el punto justo entre dos partes. Tiene buen gusto, mano izquierda y una necesidad real de relaciones armoniosas. Decidir le cuesta porque ve todos los lados.',
      en: 'Libra looks for the fair point between two sides. It has good taste, tact and a real need for harmonious relationships. Deciding is hard because it sees every side.',
    },
    strengths: { es: ['Diplomacia', 'Sentido de la justicia', 'Crea ambientes agradables'], en: ['Diplomacy', 'Sense of fairness', 'Creates pleasant surroundings'] },
    challenges: { es: ['Indecisión', 'Evita el conflicto aunque convenga', 'Depende de la opinión ajena'], en: ['Indecision', 'Avoids conflict even when it is needed', 'Leans on others’ opinions'] },
    love: { es: 'Es el signo de la pareja: se realiza en compañía. Busca respeto, belleza y reciprocidad.', en: 'This is the sign of partnership: it comes alive in company. It looks for respect, beauty and give-and-take.' },
    work: { es: 'Encaja en derecho, mediación, diseño, relaciones públicas o moda: donde equilibrar intereses y cuidar la forma.', en: 'It fits law, mediation, design, PR or fashion: wherever interests need balancing and form matters.' },
  },
  {
    id: 'scorpio', slug: { es: 'escorpio', en: 'scorpio' }, name: { es: 'Escorpio', en: 'Scorpio' }, glyph: '♏', start: [10, 23], end: [11, 21],
    element: 3, modality: 1, ruler: 'pluto', opposite: 1, compat: [11, 3, 5, 9],
    kw: { es: ['intensidad', 'transformación', 'lealtad'], en: ['intensity', 'transformation', 'loyalty'] },
    summary: {
      es: 'Escorpio va al fondo. No le interesan las medias tintas: quiere la verdad, el vínculo profundo, el cambio real. Es reservado, magnético y muy resistente.',
      en: 'Scorpio goes to the bottom of things. It has no time for half measures: it wants the truth, the deep bond, the real change. It is private, magnetic and very resilient.',
    },
    strengths: { es: ['Capacidad de reinventarse', 'Lealtad total', 'Intuición para lo oculto'], en: ['Able to reinvent itself', 'Total loyalty', 'Sees what is hidden'] },
    challenges: { es: ['Celos y desconfianza', 'Le cuesta perdonar', 'Todo o nada'], en: ['Jealousy and mistrust', 'Slow to forgive', 'All or nothing'] },
    love: { es: 'Ama con intensidad y exige la misma entrega. La confianza es su condición; si se rompe, cuesta recuperarla.', en: 'It loves intensely and asks for the same commitment. Trust is its condition; once broken, it is hard to win back.' },
    work: { es: 'Rinde en investigación, psicología, finanzas, medicina o cualquier campo donde haya que llegar a la raíz.', en: 'It thrives in research, psychology, finance, medicine or any field that means getting to the root.' },
  },
  {
    id: 'sagittarius', slug: { es: 'sagitario', en: 'sagittarius' }, name: { es: 'Sagitario', en: 'Sagittarius' }, glyph: '♐', start: [11, 22], end: [12, 21],
    element: 0, modality: 2, ruler: 'jupiter', opposite: 2, compat: [0, 4, 10, 6],
    kw: { es: ['libertad', 'sentido', 'optimismo'], en: ['freedom', 'meaning', 'optimism'] },
    summary: {
      es: 'Sagitario mira lejos: viajes, ideas, creencias, horizontes nuevos. Es optimista, honesto hasta la torpeza y necesita espacio para moverse. Su motor es encontrar sentido.',
      en: 'Sagittarius looks far ahead: travel, ideas, beliefs, new horizons. It is optimistic, honest to the point of clumsiness and needs room to move. Its engine is finding meaning.',
    },
    strengths: { es: ['Optimismo que contagia', 'Mente abierta', 'Generoso y franco'], en: ['Infectious optimism', 'Open mind', 'Generous and frank'] },
    challenges: { es: ['Promete más de lo que puede', 'Rechaza los límites', 'Franqueza sin tacto'], en: ['Promises more than it can deliver', 'Pushes against limits', 'Frankness without tact'] },
    love: { es: 'Necesita una pareja que sea también compañera de aventuras y que no intente atarle. La risa y los planes compartidos lo mantienen.', en: 'It needs a partner who is also a companion in adventure and won’t try to tie it down. Laughter and shared plans keep it going.' },
    work: { es: 'Encaja en enseñanza, viajes, edición, derecho, deporte o empresas con proyección internacional.', en: 'It fits teaching, travel, publishing, law, sport or companies with an international reach.' },
  },
  {
    id: 'capricorn', slug: { es: 'capricornio', en: 'capricorn' }, name: { es: 'Capricornio', en: 'Capricorn' }, glyph: '♑', start: [12, 22], end: [1, 19],
    element: 1, modality: 0, ruler: 'saturn', opposite: 3, compat: [1, 5, 7, 11],
    kw: { es: ['ambición', 'responsabilidad', 'estructura'], en: ['ambition', 'responsibility', 'structure'] },
    summary: {
      es: 'Capricornio sube la montaña paso a paso. Es serio, responsable y tiene objetivos a largo plazo. Su humor es seco y su afecto, menos visible que firme.',
      en: 'Capricorn climbs the mountain step by step. It is serious, responsible and sets long-term goals. Its humour is dry and its affection less visible than steady.',
    },
    strengths: { es: ['Disciplina', 'Visión a largo plazo', 'Cumple lo que promete'], en: ['Discipline', 'Long-term vision', 'Keeps its promises'] },
    challenges: { es: ['Rigidez', 'Trabaja de más', 'Le cuesta mostrar vulnerabilidad'], en: ['Rigidity', 'Overworks', 'Finds vulnerability hard to show'] },
    love: { es: 'Se compromete en serio y construye a largo plazo. Expresa el amor cuidando del futuro común.', en: 'It commits seriously and builds for the long run. It shows love by looking after the shared future.' },
    work: { es: 'Destaca en gestión, arquitectura, administración, ingeniería o cualquier carrera con escalones claros.', en: 'It stands out in management, architecture, administration, engineering or any career with clear steps up.' },
  },
  {
    id: 'aquarius', slug: { es: 'acuario', en: 'aquarius' }, name: { es: 'Acuario', en: 'Aquarius' }, glyph: '♒', start: [1, 20], end: [2, 18],
    element: 2, modality: 1, ruler: 'uranus', opposite: 4, compat: [2, 6, 0, 8],
    kw: { es: ['originalidad', 'comunidad', 'independencia'], en: ['originality', 'community', 'independence'] },
    summary: {
      es: 'Acuario piensa diferente y lo defiende. Le importan los grupos, las causas y el futuro, y necesita libertad para ser quien es. Puede parecer distante, pero es muy fiel a sus amistades.',
      en: 'Aquarius thinks differently and stands by it. It cares about groups, causes and the future, and needs freedom to be itself. It can seem distant but is very faithful to its friends.',
    },
    strengths: { es: ['Ideas originales', 'Sentido de lo colectivo', 'Tolerancia'], en: ['Original ideas', 'Sense of the collective', 'Tolerance'] },
    challenges: { es: ['Distancia emocional', 'Terquedad intelectual', 'Rebeldía por sistema'], en: ['Emotional distance', 'Intellectual stubbornness', 'Rebels on principle'] },
    love: { es: 'Primero amistad, luego amor. Necesita una pareja que respete su espacio y comparta su manera de ver el mundo.', en: 'Friendship first, then love. It needs a partner who respects its space and shares its way of seeing the world.' },
    work: { es: 'Encaja en tecnología, ciencia, innovación social, ONG o equipos que inventan cosas nuevas.', en: 'It fits technology, science, social innovation, NGOs or teams that invent new things.' },
  },
  {
    id: 'pisces', slug: { es: 'piscis', en: 'pisces' }, name: { es: 'Piscis', en: 'Pisces' }, glyph: '♓', start: [2, 19], end: [3, 20],
    element: 3, modality: 2, ruler: 'neptune', opposite: 5, compat: [3, 7, 1, 9],
    kw: { es: ['sensibilidad', 'imaginación', 'compasión'], en: ['sensitivity', 'imagination', 'compassion'] },
    summary: {
      es: 'Piscis cierra el zodiaco y lo contiene un poco todo. Es sensible, imaginativo y empático, a veces tanto que absorbe el ánimo de quien tiene cerca. Su mundo interior es enorme.',
      en: 'Pisces closes the zodiac and holds a little of everything. It is sensitive, imaginative and empathetic, sometimes so much that it soaks up the mood around it. Its inner world is huge.',
    },
    strengths: { es: ['Empatía', 'Creatividad', 'Intuición'], en: ['Empathy', 'Creativity', 'Intuition'] },
    challenges: { es: ['Le cuesta poner límites', 'Tiende a evadirse', 'Idealiza a las personas'], en: ['Finds boundaries hard', 'Tends to escape', 'Idealises people'] },
    love: { es: 'Ama de forma romántica y entregada. Necesita ternura y una pareja que le dé tierra sin cortarle las alas.', en: 'It loves romantically and wholeheartedly. It needs tenderness and a partner who grounds it without clipping its wings.' },
    work: { es: 'Rinde en artes, música, terapia, cuidados, espiritualidad o cualquier tarea donde la sensibilidad sea una ventaja.', en: 'It thrives in the arts, music, therapy, care work, spirituality or any task where sensitivity is an asset.' },
  },
];

export const dateRange = (s, lang) =>
  `${s.start[1]} ${MONTHS[lang][s.start[0] - 1]} – ${s.end[1]} ${MONTHS[lang][s.end[0] - 1]}`;

// Sun sign from a calendar date (cusps vary by a day year to year; the chart calculator uses the real Sun longitude)
export function sunSignIndex(month, day) {
  for (let i = 0; i < 12; i++) {
    const [sm, sd] = SIGNS[i].start, [em, ed] = SIGNS[i].end;
    const after = month > sm || (month === sm && day >= sd), before = month < em || (month === em && day <= ed);
    if (sm <= em ? after && before : after || before) return i;
  }
  return 0;
}
