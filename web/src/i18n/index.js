// Routes and interface strings, ES/EN. URLs follow PLAN §17.1; every page has its twin for hreflang.
export const LANGS = ['es', 'en'];
export const LOCALE = { es: 'es-ES', en: 'en-GB' };

const R = {
  home: { es: '/es/', en: '/en/' },
  chart: { es: '/es/carta-astral/', en: '/en/birth-chart/' },
  method: { es: '/es/carta-astral/como-se-calcula/', en: '/en/birth-chart/method/' },
  horoscope: { es: '/es/horoscopo/', en: '/en/horoscope/' },
  horoscopeSign: { es: '/es/horoscopo/:p/', en: '/en/horoscope/:p/' },
  compat: { es: '/es/compatibilidad/', en: '/en/compatibility/' },
  compatPair: { es: '/es/compatibilidad/:p/', en: '/en/compatibility/:p/' },
  tarot: { es: '/es/tarot/', en: '/en/tarot/' },
  cards: { es: '/es/tarot/cartas/', en: '/en/tarot/cards/' },
  card: { es: '/es/tarot/cartas/:p/', en: '/en/tarot/cards/:p/' },
  signs: { es: '/es/signos/', en: '/en/signs/' },
  sign: { es: '/es/signos/:p/', en: '/en/signs/:p/' },
  library: { es: '/es/biblioteca-arcana/', en: '/en/arcane-library/' },
  login: { es: '/es/entrar/', en: '/en/login/' },
  register: { es: '/es/registro/', en: '/en/register/' },
  reset: { es: '/es/recuperar/', en: '/en/reset/' },
  profile: { es: '/es/perfil/', en: '/en/profile/' },
  history: { es: '/es/historial/', en: '/en/history/' },
  about: { es: '/es/quienes-somos/', en: '/en/about/' },
  privacy: { es: '/es/privacidad/', en: '/en/privacy/' },
  terms: { es: '/es/terminos/', en: '/en/terms/' },
  cookies: { es: '/es/cookies/', en: '/en/cookies/' },
};
export const ROUTES = R;

// path('es','card','el-loco') → /es/tarot/cartas/el-loco/
export const path = (lang, key, p) => R[key][lang].replace(':p', p ?? '');

const STR = {
  es: {
    lang: 'Español', langShort: 'ES', otherLang: 'English',
    nav: { chart: 'Carta astral', tarot: 'Tarot', horoscope: 'Horóscopo', compat: 'Compatibilidad', cards: 'Cartas', signs: 'Signos', library: 'Biblioteca Arcana' },
    login: 'Entrar', logout: 'Salir', profile: 'Mi perfil', history: 'Historial', cta: 'Crear mi carta',
    menuOpen: 'Abrir menú', menuClose: 'Cerrar menú', mainNav: 'Principal', langNav: 'Idioma', skip: 'Saltar al contenido',
    moon: ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'],
    foot: {
      chart: 'Carta astral', calcChart: 'Calcular carta astral', method: 'Cómo se calcula',
      horoscope: 'Horóscopo', today: 'Horóscopo de hoy', signs: 'Los 12 signos', compat: 'Compatibilidad entre signos',
      tarot: 'Tarot', reading: 'Tirada de tarot', meanings: 'Significado de las cartas',
      brand: 'ARCANUM', about: 'Quiénes somos', privacy: 'Privacidad', terms: 'Términos', cookies: 'Cookies',
      note: 'Astrología y tarot con fines de entretenimiento. No sustituye el consejo médico, legal ni financiero.',
    },
    breadcrumbHome: 'Inicio',
    sign: { dates: 'Fechas', element: 'Elemento', ruler: 'Regente', modality: 'Modalidad', sunIn: 'Sol en' },
    up: 'Normal', rev: 'Invertida', love: 'Amor', work: 'Trabajo', advice: 'Consejo', keywords: 'Palabras clave',
    yesno: { yes: 'Positiva', no: 'Negativa', maybe: 'Neutra' },
    major: 'Arcano Mayor', minor: 'Arcano Menor',
  },
  en: {
    lang: 'English', langShort: 'EN', otherLang: 'Español',
    nav: { chart: 'Birth chart', tarot: 'Tarot', horoscope: 'Horoscope', compat: 'Compatibility', cards: 'Cards', signs: 'Signs', library: 'Arcane Library' },
    login: 'Log in', logout: 'Log out', profile: 'My profile', history: 'History', cta: 'Get my chart',
    menuOpen: 'Open menu', menuClose: 'Close menu', mainNav: 'Main', langNav: 'Language', skip: 'Skip to content',
    moon: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
    foot: {
      chart: 'Birth chart', calcChart: 'Birth chart calculator', method: 'How it is calculated',
      horoscope: 'Horoscope', today: 'Today’s horoscope', signs: 'The 12 signs', compat: 'Zodiac compatibility',
      tarot: 'Tarot', reading: 'Tarot reading', meanings: 'Card meanings',
      brand: 'ARCANUM', about: 'About', privacy: 'Privacy', terms: 'Terms', cookies: 'Cookies',
      note: 'Astrology and tarot for entertainment. Not a substitute for medical, legal or financial advice.',
    },
    breadcrumbHome: 'Home',
    sign: { dates: 'Dates', element: 'Element', ruler: 'Ruler', modality: 'Modality', sunIn: 'Sun in' },
    up: 'Upright', rev: 'Reversed', love: 'Love', work: 'Work', advice: 'Advice', keywords: 'Keywords',
    yesno: { yes: 'Positive', no: 'Negative', maybe: 'Neutral' },
    major: 'Major Arcana', minor: 'Minor Arcana',
  },
};
export const t = lang => STR[lang];
