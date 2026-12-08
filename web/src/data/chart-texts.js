// Interpretation texts for the birth chart (PLAN §5): Sun, Moon and Ascendant in each sign, written once in ES/EN.
// Other planets use a short template built from the planet's theme and the sign's style.

export const SUN = {
  es: [
    'Tu identidad se enciende con la acción. Te reconoces cuando empiezas algo y cuando te atreves antes que los demás.',
    'Te defines por lo que construyes y conservas. Necesitas seguridad y tiempo para sentirte tú.',
    'Eres curiosidad en movimiento. Te realizas aprendiendo, conectando ideas y hablando con gente distinta.',
    'Tu centro está en los tuyos. Te sientes tú cuando cuidas y cuando tienes un lugar al que volver.',
    'Brillas cuando creas y te muestras. Necesitas poner el corazón en lo que haces y que se vea.',
    'Te realizas siendo útil y haciendo las cosas bien. El detalle y el método son tu forma de cuidar.',
    'Te encuentras en el encuentro con otros. Buscas armonía, justicia y belleza en lo que haces.',
    'Tu identidad pasa por lo profundo. Te transformas en cada crisis y sales más fuerte.',
    'Te defines por la búsqueda de sentido. Necesitas horizonte, libertad y algo en lo que creer.',
    'Te realizas con metas a largo plazo. Tu valor se demuestra con constancia y responsabilidad.',
    'Eres tú cuando piensas diferente. Te importa el grupo, el futuro y tu independencia.',
    'Tu identidad es sensible y porosa. Te realizas imaginando, ayudando y conectando con lo invisible.',
  ],
  en: [
    'Your identity lights up through action. You recognise yourself when you start things and dare before others do.',
    'You define yourself by what you build and keep. You need security and time to feel like yourself.',
    'You are curiosity in motion. You come alive learning, linking ideas and talking to all kinds of people.',
    'Your centre is your people. You feel most yourself when you care for others and have a place to come back to.',
    'You shine when you create and show yourself. You need to put your heart into what you do, visibly.',
    'You come alive by being useful and doing things well. Detail and method are your way of caring.',
    'You find yourself in meeting others. You look for harmony, fairness and beauty in what you do.',
    'Your identity runs deep. You transform through each crisis and come out stronger.',
    'You define yourself by the search for meaning. You need horizon, freedom and something to believe in.',
    'You fulfil yourself through long-term goals. Your worth shows in steadiness and responsibility.',
    'You are yourself when you think differently. You care about the group, the future and your independence.',
    'Your identity is sensitive and porous. You come alive imagining, helping and connecting with the unseen.',
  ],
};

export const MOON = {
  es: [
    'Emocionalmente reaccionas rápido y con intensidad; se te pasa pronto. Te calma moverte.',
    'Necesitas estabilidad y placeres sencillos para sentirte a salvo. Te cuesta cambiar de ánimo.',
    'Procesas lo que sientes hablándolo o escribiéndolo. Te calma la variedad y la conversación.',
    'Sientes profundamente y necesitas un refugio. La familia y el hogar te dan paz.',
    'Necesitas sentirte querido y reconocido. Te calma expresarte y que te vean.',
    'Te tranquiliza el orden y ser útil. Tiendes a preocuparte; las rutinas te sostienen.',
    'Necesitas armonía a tu alrededor. Los conflictos te desequilibran; te calma la compañía amable.',
    'Tus emociones son intensas y reservadas. Necesitas confianza total para abrirte.',
    'Necesitas libertad y optimismo. Te calman los planes, los viajes y aprender algo nuevo.',
    'Controlas tus emociones y las muestras poco. Te da seguridad tener las cosas bajo control.',
    'Tomas distancia de lo que sientes para entenderlo. Necesitas espacio propio y amistades libres.',
    'Eres muy sensible al ambiente. Necesitas silencio, arte o agua para recuperarte.',
  ],
  en: [
    'Emotionally you react fast and intensely; it soon passes. Movement calms you.',
    'You need stability and simple pleasures to feel safe. Your mood changes slowly.',
    'You process feelings by talking or writing them out. Variety and conversation calm you.',
    'You feel deeply and need a refuge. Family and home bring you peace.',
    'You need to feel loved and recognised. Expressing yourself and being seen calms you.',
    'Order and being useful reassure you. You tend to worry; routines hold you up.',
    'You need harmony around you. Conflict unsettles you; kind company calms you.',
    'Your emotions are intense and private. You need total trust to open up.',
    'You need freedom and optimism. Plans, travel and learning something new calm you.',
    'You keep your emotions in check and show them little. Being in control makes you feel secure.',
    'You step back from your feelings to understand them. You need your own space and free friendships.',
    'You are very sensitive to atmosphere. You need silence, art or water to recover.',
  ],
};

export const ASC = {
  es: [
    'Te presentas con energía y franqueza. La primera impresión es la de alguien decidido.',
    'Transmites calma y solidez. La gente te percibe como alguien fiable y tranquilo.',
    'Pareces ágil, curioso y comunicativo. Rompes el hielo con facilidad.',
    'Das una primera impresión cálida y algo reservada. Proteges tu intimidad.',
    'Llamas la atención sin proponértelo. Transmites seguridad y calidez.',
    'Pareces discreto, observador y ordenado. Inspiras confianza por tu cuidado.',
    'Resultas amable, elegante y diplomático. Cuidas las formas.',
    'Tienes una presencia intensa y magnética. Observas antes de mostrarte.',
    'Te presentas abierto, entusiasta y directo. Contagias ganas de aventura.',
    'Transmites seriedad y madurez. Te ganas el respeto con el tiempo.',
    'Pareces original e independiente. No pasas desapercibido por tus ideas.',
    'Das una impresión suave, empática y algo soñadora. Te adaptas al ambiente.',
  ],
  en: [
    'You come across energetic and frank. The first impression is of someone decisive.',
    'You come across calm and solid. People see you as reliable and steady.',
    'You seem quick, curious and talkative. You break the ice easily.',
    'You give a warm and somewhat reserved first impression. You protect your privacy.',
    'You draw attention without trying. You come across confident and warm.',
    'You seem discreet, observant and tidy. Your care inspires trust.',
    'You come across kind, elegant and diplomatic. You mind your manners.',
    'You have an intense, magnetic presence. You watch before you reveal yourself.',
    'You come across open, enthusiastic and direct. Your appetite for adventure is catching.',
    'You come across serious and mature. You earn respect over time.',
    'You seem original and independent. Your ideas get you noticed.',
    'You give a soft, empathetic, slightly dreamy impression. You adapt to the room.',
  ],
};

// Planet themes and sign styles for the template "Mercury in Gemini: you think ... in a ... way".
export const PLANET_THEME = {
  es: { mercury: 'Tu forma de pensar y comunicarte', venus: 'Tu manera de amar y lo que te atrae', mars: 'Tu forma de actuar y de defenderte', jupiter: 'Dónde creces y tienes suerte', saturn: 'Dónde maduras con esfuerzo', uranus: 'Cómo buscas libertad (generacional)', neptune: 'Tus ideales y sueños (generacional)', pluto: 'Dónde te transformas (generacional)', node: 'Hacia dónde te pide crecer la vida' },
  en: { mercury: 'How you think and communicate', venus: 'How you love and what attracts you', mars: 'How you act and stand up for yourself', jupiter: 'Where you grow and find luck', saturn: 'Where you mature through effort', uranus: 'How you seek freedom (generational)', neptune: 'Your ideals and dreams (generational)', pluto: 'Where you transform (generational)', node: 'Where life asks you to grow' },
};
export const SIGN_STYLE = {
  es: ['con rapidez e iniciativa', 'con calma y sentido práctico', 'con curiosidad y versatilidad', 'con sensibilidad y memoria', 'con generosidad y orgullo', 'con método y precisión', 'con equilibrio y tacto', 'con intensidad y profundidad', 'con optimismo y amplitud de miras', 'con disciplina y ambición', 'con originalidad e independencia', 'con imaginación y empatía'],
  en: ['quickly and with initiative', 'calmly and practically', 'with curiosity and versatility', 'with sensitivity and memory', 'generously and proudly', 'methodically and precisely', 'with balance and tact', 'intensely and deeply', 'optimistically and broad-mindedly', 'with discipline and ambition', 'originally and independently', 'with imagination and empathy'],
};

export const HOUSES = {
  es: ['Identidad y cuerpo', 'Dinero y recursos', 'Comunicación y entorno cercano', 'Hogar y familia', 'Creatividad, juego y romance', 'Trabajo diario y salud', 'Pareja y socios', 'Crisis, intimidad y recursos compartidos', 'Viajes, estudios y creencias', 'Vocación e imagen pública', 'Amistades y proyectos colectivos', 'Mundo interior y retiro'],
  en: ['Self and body', 'Money and resources', 'Communication and surroundings', 'Home and family', 'Creativity, play and romance', 'Daily work and health', 'Partners', 'Crisis, intimacy and shared resources', 'Travel, study and beliefs', 'Vocation and public image', 'Friends and group projects', 'Inner world and retreat'],
};

export const ASPECTS = [
  { id: 'conjunction', angle: 0, orb: 8, name: { es: 'Conjunción', en: 'Conjunction' }, sym: '☌', mean: { es: 'Las dos energías se funden y actúan juntas.', en: 'The two energies merge and act together.' } },
  { id: 'sextile', angle: 60, orb: 4, name: { es: 'Sextil', en: 'Sextile' }, sym: '⚹', mean: { es: 'Oportunidad: colaboran si haces algo por ello.', en: 'Opportunity: they cooperate if you make an effort.' } },
  { id: 'square', angle: 90, orb: 6, name: { es: 'Cuadratura', en: 'Square' }, sym: '□', mean: { es: 'Tensión que empuja a actuar y crecer.', en: 'Tension that pushes you to act and grow.' } },
  { id: 'trine', angle: 120, orb: 6, name: { es: 'Trígono', en: 'Trine' }, sym: '△', mean: { es: 'Fluidez y talento natural.', en: 'Ease and natural talent.' } },
  { id: 'opposition', angle: 180, orb: 8, name: { es: 'Oposición', en: 'Opposition' }, sym: '☍', mean: { es: 'Dos polos que piden equilibrio.', en: 'Two poles asking for balance.' } },
];
