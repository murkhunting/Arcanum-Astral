<?php
// Daily horoscope without an LLM (PLAN §6 fallback, used by default): the day's Moon sign and phase are calculated
// (low-precision lunar theory, ~1°), each sign's text depends on the Moon's angle to it (same sign, trine, sextile,
// square, opposition, other), the phase and the sign's element. Phrase variants are seeded by date + sign, so the
// text is stable for the day and changes day to day.
declare(strict_types=1);

function moon_longitude(float $jdDays): float {   // days since J2000.0
  $r = M_PI / 180; $d = $jdDays;
  $L = 218.316 + 13.176396 * $d; $M = 134.963 + 13.064993 * $d; $D = 297.850 + 12.190749 * $d; $Ms = 357.529 + 0.98560028 * $d; $F = 93.272 + 13.229350 * $d;
  $lon = $L + 6.289 * sin($M * $r) + 1.274 * sin((2 * $D - $M) * $r) + 0.658 * sin(2 * $D * $r) + 0.214 * sin(2 * $M * $r) - 0.186 * sin($Ms * $r) - 0.114 * sin(2 * $F * $r);
  return fmod(fmod($lon, 360) + 360, 360);
}
function moon_phase_frac(float $jdDays): float { $syn = 29.530588853; $age = fmod($jdDays - 5.26, $syn); if ($age < 0) $age += $syn; return $age / $syn; }   // ref new moon 2000-01-06 18:14 UTC
function days_j2000(string $ymd, int $hourUtc = 12): float { return (strtotime("$ymd $hourUtc:00:00 UTC") - gmmktime(12, 0, 0, 1, 1, 2000)) / 86400; }

function horoscope_banks(): array {
  return [
    'es' => [
      'open' => [
        'same' => ['Con la Luna en tu signo, hoy te notas más tú: lo que sientes se ve enseguida.', 'La Luna pasa por {sign} y te pone en el centro. Buen día para empezar algo pensado para ti.', 'La Luna en {sign} afina tu intuición; te cuesta disimular el humor del día.'],
        'harmony' => ['La Luna en {moon} te acompaña: las cosas fluyen con menos esfuerzo de lo habitual.', 'Con la Luna en {moon}, signo afín al tuyo, el día viene tranquilo y a favor.', 'La Luna en {moon} suaviza el ambiente; lo que hagas hoy encuentra eco.'],
        'chance' => ['La Luna en {moon} abre pequeñas oportunidades; aparecen si das el primer paso.', 'Con la Luna en {moon}, una conversación o un mensaje puede traer algo útil.', 'La Luna en {moon} favorece la colaboración: pide ayuda y llegará.'],
        'tension' => ['La Luna en {moon} trae algo de roce: no todo va a ir a tu ritmo.', 'Con la Luna en {moon} te puede costar concentrarte; elige pocas tareas y termínalas.', 'La Luna en {moon} remueve; responde con calma lo que te provoque.'],
        'mirror' => ['La Luna en {moon}, frente a tu signo, pone el foco en los demás: escucha lo que te reflejan.', 'Con la Luna en {moon}, las relaciones piden equilibrio; no todo depende de ti.', 'La Luna en {moon} te enfrenta a otro punto de vista que conviene tener en cuenta.'],
        'quiet' => ['Con la Luna en {moon} el día es discreto: buen momento para ordenar y ajustar.', 'La Luna en {moon} pasa sin mucho ruido para ti; aprovecha para lo pendiente.', 'Día de ritmo propio con la Luna en {moon}: menos estímulos, más claridad.'],
      ],
      'love' => [
        'same' => ['En el amor, muéstrate tal como estás hoy; la sinceridad te favorece.', 'Si tienes pareja, propón un plan; si no, alguien se fija en ti.', 'Necesitas sentirte cuidado: dilo sin rodeos.'],
        'harmony' => ['En pareja, un gesto pequeño tiene más efecto del que esperas.', 'Buen día para una cita o para retomar una conversación agradable.', 'La complicidad sale sola; no la fuerces.'],
        'chance' => ['Un mensaje inesperado puede alegrarte el día.', 'Las amistades pueden presentarte a alguien interesante.', 'Propón algo nuevo en pareja; la respuesta será buena.'],
        'tension' => ['Evita discutir por detalles; no es el día para tener razón.', 'Si hay un tema delicado, déjalo para otro momento.', 'Cuida el tono: lo que dices puede sonar más duro de lo que quieres.'],
        'mirror' => ['Tu pareja o alguien cercano necesita atención; escúchale.', 'Busca acuerdos en lugar de ganar el pulso.', 'Lo que te molesta del otro dice algo de ti; míralo con calma.'],
        'quiet' => ['En el amor, día tranquilo: disfruta de lo sencillo.', 'Un rato a solas te ayudará a saber qué quieres.', 'No hace falta grandes gestos: la constancia también enamora.'],
      ],
      'work' => [
        'same' => ['En el trabajo, toma la iniciativa en lo que depende de ti.', 'Tus ideas se notan; preséntalas con seguridad.', 'Buen momento para decidir algo que llevas tiempo aplazando.'],
        'harmony' => ['Las tareas salen con fluidez; avanza en lo importante.', 'Un trámite o una gestión se resuelve mejor de lo previsto.', 'Trabajo en equipo productivo: aprovéchalo.'],
        'chance' => ['Atento a una propuesta o un contacto que puede ser útil.', 'Aprender algo hoy te dará ventaja mañana.', 'Una reunión breve puede desbloquear un tema.'],
        'tension' => ['Revisa dos veces antes de enviar o firmar.', 'Puede haber retrasos; deja margen en la agenda.', 'No asumas más de lo que puedes hacer bien.'],
        'mirror' => ['Negocia: hoy cuentan más los acuerdos que las órdenes.', 'Un compañero puede tener la pieza que te falta.', 'Escucha las críticas sin tomarlas como algo personal.'],
        'quiet' => ['Día para organizar, archivar y planificar.', 'Termina lo que tienes abierto antes de empezar algo nuevo.', 'Tareas rutinarias que te dejarán la semana más ligera.'],
      ],
      'phase' => [
        'new' => ['Luna nueva: siembra una intención concreta y escríbela.', 'Con la Luna nueva, empieza pequeño pero empieza.'],
        'waxing' => ['La Luna crece: buen momento para sumar esfuerzo a lo que ya está en marcha.', 'Luna creciente: insiste, lo que empujas gana fuerza.'],
        'full' => ['Luna llena: las emociones están a flor de piel; descansa bien.', 'Con la Luna llena, algo se completa o se revela. Celebra lo que funciona.'],
        'waning' => ['La Luna mengua: suelta, limpia y simplifica.', 'Luna menguante: buen momento para cerrar temas y descansar.'],
      ],
      'advice' => [
        ['Consejo: mueve el cuerpo antes de decidir.', 'Consejo: canaliza la energía en una sola meta.', 'Consejo: cuenta hasta diez antes de reaccionar.'],
        ['Consejo: cuida tus finanzas y tu descanso.', 'Consejo: un paso firme vale más que tres rápidos.', 'Consejo: date un pequeño placer sin culpa.'],
        ['Consejo: escribe lo que piensas para ordenarlo.', 'Consejo: habla con alguien que piense distinto.', 'Consejo: menos pantallas, más conversación.'],
        ['Consejo: escucha tu intuición, pero comprueba los hechos.', 'Consejo: protege tu energía de ambientes cargados.', 'Consejo: un rato junto al agua o en silencio te recarga.'],
      ],
    ],
    'en' => [
      'open' => [
        'same' => ['With the Moon in your sign, you feel more like yourself today: your mood shows at once.', 'The Moon passes through {sign} and puts you at the centre. A good day to start something meant for you.', 'The Moon in {sign} sharpens your intuition; your mood is hard to hide.'],
        'harmony' => ['The Moon in {moon} is on your side: things flow with less effort than usual.', 'With the Moon in {moon}, a sign akin to yours, the day comes calm and favourable.', 'The Moon in {moon} softens the mood; what you do today finds an echo.'],
        'chance' => ['The Moon in {moon} opens small opportunities; they appear if you take the first step.', 'With the Moon in {moon}, a conversation or message may bring something useful.', 'The Moon in {moon} favours cooperation: ask for help and it will come.'],
        'tension' => ['The Moon in {moon} brings some friction: not everything will go at your pace.', 'With the Moon in {moon} focus may be hard; choose few tasks and finish them.', 'The Moon in {moon} stirs things up; answer provocations calmly.'],
        'mirror' => ['The Moon in {moon}, opposite your sign, turns the focus to others: listen to what they reflect back.', 'With the Moon in {moon}, relationships need balance; not everything depends on you.', 'The Moon in {moon} shows you another point of view worth considering.'],
        'quiet' => ['With the Moon in {moon} the day is low-key: a good time to tidy and adjust.', 'The Moon in {moon} passes quietly for you; use it for what is pending.', 'A day at your own pace with the Moon in {moon}: fewer stimuli, more clarity.'],
      ],
      'love' => [
        'same' => ['In love, show yourself as you are today; honesty works in your favour.', 'If you have a partner, suggest a plan; if not, someone notices you.', 'You need to feel cared for: say so plainly.'],
        'harmony' => ['As a couple, a small gesture has more effect than you expect.', 'A good day for a date or to pick up a pleasant conversation.', 'Closeness comes naturally; don’t force it.'],
        'chance' => ['An unexpected message may brighten your day.', 'Friends may introduce you to someone interesting.', 'Suggest something new as a couple; the answer will be good.'],
        'tension' => ['Avoid arguing over details; today is not for being right.', 'If there is a delicate subject, leave it for another time.', 'Mind your tone: your words may sound harsher than you mean.'],
        'mirror' => ['Your partner or someone close needs attention; listen.', 'Look for agreement rather than winning the tug of war.', 'What bothers you in the other says something about you; look at it calmly.'],
        'quiet' => ['In love, a calm day: enjoy simple things.', 'Some time alone will help you know what you want.', 'No grand gestures needed: steadiness is attractive too.'],
      ],
      'work' => [
        'same' => ['At work, take the lead on what depends on you.', 'Your ideas get noticed; present them with confidence.', 'A good moment to decide something you have been putting off.'],
        'harmony' => ['Tasks go smoothly; move forward on what matters.', 'Paperwork or an errand goes better than expected.', 'Productive teamwork: make the most of it.'],
        'chance' => ['Watch for a proposal or contact that could be useful.', 'Learning something today gives you an edge tomorrow.', 'A short meeting may unblock an issue.'],
        'tension' => ['Check twice before you send or sign.', 'There may be delays; leave room in your diary.', 'Don’t take on more than you can do well.'],
        'mirror' => ['Negotiate: today agreements count more than orders.', 'A colleague may hold the piece you are missing.', 'Hear criticism without taking it personally.'],
        'quiet' => ['A day to organise, file and plan.', 'Finish what is open before starting something new.', 'Routine tasks that will lighten your week.'],
      ],
      'phase' => [
        'new' => ['New Moon: plant a concrete intention and write it down.', 'With the New Moon, start small, but start.'],
        'waxing' => ['The Moon is waxing: a good time to add effort to what is already moving.', 'Waxing Moon: keep at it; what you push gains strength.'],
        'full' => ['Full Moon: emotions run high; rest well.', 'With the Full Moon, something completes or comes to light. Celebrate what works.'],
        'waning' => ['The Moon is waning: let go, clear out and simplify.', 'Waning Moon: a good time to close matters and rest.'],
      ],
      'advice' => [
        ['Advice: move your body before you decide.', 'Advice: channel your energy into a single goal.', 'Advice: count to ten before reacting.'],
        ['Advice: look after your finances and your rest.', 'Advice: one firm step is worth three hasty ones.', 'Advice: allow yourself a small treat, guilt-free.'],
        ['Advice: write down what you think to sort it out.', 'Advice: talk to someone who thinks differently.', 'Advice: fewer screens, more conversation.'],
        ['Advice: listen to your intuition, but check the facts.', 'Advice: protect your energy from heavy atmospheres.', 'Advice: some time by water or in silence recharges you.'],
      ],
    ],
  ];
}

// Generate the 12 × 2 texts for a local date (Y-m-d). Returns [lang][signId] => [short, text, moon_sign]
function horoscope_generate(string $ymd): array {
  $signs = data_json('signs');
  $d = days_j2000($ymd, 6);   // early morning, Spanish time
  $moon = (int) floor(moon_longitude($d) / 30);
  $f = moon_phase_frac($d);
  $phase = $f < .06 || $f > .94 ? 'new' : ($f < .44 ? 'waxing' : ($f < .56 ? 'full' : 'waning'));
  $rel = [0 => 'same', 4 => 'harmony', 8 => 'harmony', 2 => 'chance', 10 => 'chance', 3 => 'tension', 9 => 'tension', 6 => 'mirror'];
  $B = horoscope_banks();
  $out = [];
  foreach (['es', 'en'] as $L) foreach ($signs as $i => $s) {
    $r = $rel[($moon - $i + 12) % 12] ?? 'quiet';
    $seed = crc32("$ymd-{$s['id']}");
    $pick = function (array $arr, int $salt) use ($seed) { return $arr[(($seed >> ($salt % 16)) + $salt * 7) % count($arr)]; };
    $vars = ['{moon}' => $signs[$moon]['name'][$L], '{sign}' => $s['name'][$L]];
    $open = strtr($pick($B[$L]['open'][$r], 1), $vars);
    $text = implode(' ', [$open, $pick($B[$L]['love'][$r], 2), $pick($B[$L]['work'][$r], 3), $pick($B[$L]['phase'][$phase], 4), $pick($B[$L]['advice'][$s['element']], 5)]);
    $out[$L][$s['id']] = ['short' => $open, 'text' => $text, 'moon_sign' => $moon];
  }
  return $out;
}

// Store a day's horoscopes (idempotent) and return them
function horoscope_ensure(string $ymd): array {
  $rows = q('SELECT sign, lang, short, text, moon_sign FROM daily_horoscopes WHERE date = ?', [$ymd])->fetchAll();
  if (count($rows) >= 24) return $rows;
  $gen = horoscope_generate($ymd);
  $ins = db()->prepare(str_starts_with(cfg('dsn'), 'sqlite:')
    ? 'INSERT OR IGNORE INTO daily_horoscopes (sign, date, lang, short, text, moon_sign, source) VALUES (?,?,?,?,?,?,?)'
    : 'INSERT IGNORE INTO daily_horoscopes (sign, date, lang, short, text, moon_sign, source) VALUES (?,?,?,?,?,?,?)');
  foreach ($gen as $L => $bySign) foreach ($bySign as $sign => $h) $ins->execute([$sign, $ymd, $L, $h['short'], $h['text'], $h['moon_sign'], 'arcanum']);
  return q('SELECT sign, lang, short, text, moon_sign FROM daily_horoscopes WHERE date = ?', [$ymd])->fetchAll();
}
