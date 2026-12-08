<?php
// Tarot draw and reading engine, no LLM (PLAN §7.2–7.3).
// Draw: Fisher-Yates with random_int; each card reversed with probability 1/3.
// Reading: opening by overall tone → each card in its position → patterns (majors, dominant/missing suit, reversals,
// repeated numbers, court cards, special combinations) → advice. Phrase variants are picked with a seed per reading.
declare(strict_types=1);

const SPREADS = [
  'one' => ['size' => 1, 'pos' => [
    ['es' => 'Mensaje del día', 'en' => 'Message of the day', 'theme' => ['es' => 'lo que conviene tener presente hoy', 'en' => 'what to keep in mind today']]]],
  'three' => ['size' => 3, 'pos' => [
    ['es' => 'Pasado', 'en' => 'Past', 'theme' => ['es' => 'lo que te ha traído hasta aquí', 'en' => 'what brought you here']],
    ['es' => 'Presente', 'en' => 'Present', 'theme' => ['es' => 'lo que está en juego ahora', 'en' => 'what is at stake now']],
    ['es' => 'Futuro', 'en' => 'Future', 'theme' => ['es' => 'hacia dónde va la situación', 'en' => 'where the situation is heading']]]],
  'cross' => ['size' => 10, 'pos' => [
    ['es' => 'La situación', 'en' => 'The situation', 'theme' => ['es' => 'el centro de la cuestión', 'en' => 'the heart of the matter']],
    ['es' => 'El obstáculo', 'en' => 'The challenge', 'theme' => ['es' => 'lo que se cruza en tu camino', 'en' => 'what crosses your path']],
    ['es' => 'La raíz', 'en' => 'The root', 'theme' => ['es' => 'lo que hay en la base, a veces sin verse', 'en' => 'what lies underneath, sometimes unseen']],
    ['es' => 'El pasado reciente', 'en' => 'The recent past', 'theme' => ['es' => 'lo que se está yendo', 'en' => 'what is passing away']],
    ['es' => 'Lo posible', 'en' => 'The potential', 'theme' => ['es' => 'el mejor resultado a tu alcance', 'en' => 'the best outcome within reach']],
    ['es' => 'El futuro cercano', 'en' => 'The near future', 'theme' => ['es' => 'lo que llega en las próximas semanas', 'en' => 'what arrives in the coming weeks']],
    ['es' => 'Tú', 'en' => 'Yourself', 'theme' => ['es' => 'tu actitud ante la situación', 'en' => 'your attitude to the situation']],
    ['es' => 'El entorno', 'en' => 'Surroundings', 'theme' => ['es' => 'cómo influyen los demás', 'en' => 'how others influence it']],
    ['es' => 'Esperanzas y miedos', 'en' => 'Hopes and fears', 'theme' => ['es' => 'lo que deseas y temes a la vez', 'en' => 'what you hope for and fear at once']],
    ['es' => 'El desenlace', 'en' => 'The outcome', 'theme' => ['es' => 'adónde lleva el camino actual', 'en' => 'where the current path leads']]]],
];

function tarot_draw(string $spread): array {
  $n = SPREADS[$spread]['size'];
  $deck = range(0, 77);
  for ($i = 77; $i > 0; $i--) { $j = random_int(0, $i); [$deck[$i], $deck[$j]] = [$deck[$j], $deck[$i]]; }
  $out = [];
  for ($k = 0; $k < $n; $k++) $out[] = ['id' => $deck[$k], 'rev' => random_int(0, 2) === 0, 'pos' => $k];
  return $out;
}

// Pair combinations with their own meaning (card ids). Order does not matter.
const COMBOS = [
  [16, 17, 'La Torre y La Estrella juntas: después de la sacudida llega la calma. Lo que cae deja sitio a algo más sincero.', 'The Tower and The Star together: after the upheaval comes calm. What falls makes room for something more honest.'],
  [6, 15, 'Los Enamorados y El Diablo: atracción fuerte con riesgo de dependencia. Elige con libertad, no por necesidad.', 'The Lovers and The Devil: strong attraction with a risk of dependence. Choose freely, not out of need.'],
  [13, 19, 'La Muerte y El Sol: un final que trae claridad. Lo nuevo empieza con buena luz.', 'Death and The Sun: an ending that brings clarity. The new begins in good light.'],
  [0, 21, 'El Loco y El Mundo: el principio y el final del viaje. Un ciclo se cierra y otro comienza casi a la vez.', 'The Fool and The World: the start and end of the journey. One cycle closes as another begins.'],
  [1, 2, 'El Mago y La Sacerdotisa: acción e intuición en equilibrio. Sabes qué hacer y cuándo callar.', 'The Magician and The High Priestess: action and intuition in balance. You know what to do and when to stay silent.'],
  [3, 4, 'La Emperatriz y El Emperador: cuidado y estructura. Buen momento para construir algo estable con otra persona.', 'The Empress and The Emperor: care and structure. A good time to build something stable with someone.'],
  [18, 17, 'La Luna y La Estrella: tras la confusión, la intuición vuelve a orientarte.', 'The Moon and The Star: after the confusion, intuition guides you again.'],
  [10, 7, 'La Rueda y El Carro: el cambio llega y conviene sujetar las riendas para aprovecharlo.', 'The Wheel and The Chariot: change arrives and you should hold the reins to make use of it.'],
  [12, 9, 'El Colgado y El Ermitaño: una pausa larga y necesaria. No es momento de forzar.', 'The Hanged Man and The Hermit: a long, necessary pause. Not a time to force things.'],
  [11, 20, 'La Justicia y El Juicio: llega un balance definitivo. Asume tu parte y decide.', 'Justice and Judgement: a final reckoning arrives. Own your part and decide.'],
  [16, 13, 'La Torre y La Muerte: un cambio profundo e inevitable. Resistirse solo lo hace más duro.', 'The Tower and Death: a deep, unavoidable change. Resisting only makes it harder.'],
  [19, 21, 'El Sol y El Mundo: éxito completo. Celebra lo conseguido.', 'The Sun and The World: complete success. Celebrate what you achieved.'],
];

function pick_v(array $variants, int &$seed) { $seed = (($seed & 0x7fffffff) * 1103515245 + 12345) & 0x7fffffff; return $variants[$seed % count($variants)]; }
function first_sentence(string $s): string { return preg_split('/(?<=[.!?])\s/u', $s)[0]; }
function lcfirst_u(string $s): string { return mb_strtolower(mb_substr($s, 0, 1)) . mb_substr($s, 1); }

function tarot_reading(string $spread, array $drawn, int $seed): array {
  $cards = data_json('cards');
  $suitName = ['es' => ['wands' => 'Bastos', 'cups' => 'Copas', 'swords' => 'Espadas', 'pentacles' => 'Oros'], 'en' => ['wands' => 'Wands', 'cups' => 'Cups', 'swords' => 'Swords', 'pentacles' => 'Pentacles']];
  $suitArea = ['es' => ['wands' => 'la acción y los proyectos', 'cups' => 'las emociones y los vínculos', 'swords' => 'las ideas y los conflictos', 'pentacles' => 'el dinero, el trabajo y el cuerpo'],
               'en' => ['wands' => 'action and projects', 'cups' => 'emotions and relationships', 'swords' => 'ideas and conflicts', 'pentacles' => 'money, work and the body']];
  $n = count($drawn);
  $majors = 0; $rev = 0; $suits = ['wands' => 0, 'cups' => 0, 'swords' => 0, 'pentacles' => 0]; $nums = []; $courts = 0; $yes = 0; $no = 0;
  foreach ($drawn as $d) {
    $c = $cards[$d['id']];
    if ($c['arcana'] === 'major') $majors++; else { $suits[$c['suit']]++; if ($c['rank'] <= 10) $nums[$c['rank']] = ($nums[$c['rank']] ?? 0) + 1; else $courts++; }
    if ($d['rev']) $rev++;
    $yn = $d['rev'] ? ($c['yesno'] === 'yes' ? 'maybe' : 'no') : $c['yesno'];
    if ($yn === 'yes') $yes++; elseif ($yn === 'no') $no++;
  }
  $tone = $yes > $no ? 'bright' : ($no > $yes ? 'hard' : 'mixed');
  $out = [];
  foreach (['es', 'en'] as $L) {
    $s = $seed;
    $es = $L === 'es';
    $open = [
      'bright' => $es ? ['La tirada tiene un tono favorable: la mayoría de las cartas empujan hacia delante.', 'Predominan las cartas abiertas y luminosas; el momento acompaña.', 'Las cartas hablan de avance. Hay más puertas abiertas que cerradas.']
                      : ['The spread has a favourable tone: most cards push forward.', 'Open, bright cards dominate; the moment is on your side.', 'The cards speak of progress. More doors are open than closed.'],
      'hard' => $es ? ['La tirada señala un momento exigente. No es un mal augurio: es un aviso para actuar con cuidado.', 'Hay tensión en las cartas. Conviene ir despacio y mirar bien antes de decidir.', 'Las cartas muestran resistencias. Lo que pide es paciencia y honestidad contigo.']
                    : ['The spread points to a demanding moment. Not a bad omen: a warning to act with care.', 'There is tension in the cards. Go slowly and look carefully before deciding.', 'The cards show resistance. What they ask for is patience and honesty with yourself.'],
      'mixed' => $es ? ['La tirada está equilibrada entre lo que ayuda y lo que frena. Mucho depende de tu actitud.', 'Luces y sombras a partes iguales: el resultado no está escrito.', 'Las cartas se reparten entre el impulso y la cautela. Elige tú el peso.']
                     : ['The spread is balanced between what helps and what holds back. Much depends on your attitude.', 'Light and shadow in equal parts: the outcome is not written.', 'The cards split between drive and caution. You choose where the weight falls.'],
    ];
    if ($n === 1) $open = [
      'bright' => $es ? ['La carta de hoy viene a favor.', 'Una carta abierta para el día: aprovecha el impulso.'] : ['Today’s card is on your side.', 'An open card for the day: use the momentum.'],
      'hard' => $es ? ['La carta de hoy pide cautela.', 'Una carta exigente para el día: ve despacio.'] : ['Today’s card asks for caution.', 'A demanding card for the day: go slowly.'],
      'mixed' => $es ? ['La carta de hoy deja el resultado en tus manos.', 'Una carta ambivalente: depende de cómo la uses.'] : ['Today’s card leaves the outcome in your hands.', 'An ambivalent card: it depends how you use it.'],
    ];
    $blocks = ['opening' => pick_v($open[$tone], $s), 'cards' => [], 'patterns' => [], 'advice' => ''];

    foreach ($drawn as $d) {
      $c = $cards[$d['id']]; $p = SPREADS[$spread]['pos'][$d['pos']];
      $mean = $d['rev'] ? $c['rev'][$L] : $c['up'][$L];
      $intro = $es
        ? pick_v(["En {$p['es']}, que habla de {$p['theme']['es']}, aparece {$c['name']['es']}" . ($d['rev'] ? ' invertida' : '') . '.', "{$c['name']['es']}" . ($d['rev'] ? ' invertida' : '') . " ocupa {$p['es']}: {$p['theme']['es']}."], $s)
        : pick_v(["In {$p['en']}, which speaks of {$p['theme']['en']}, comes {$c['name']['en']}" . ($d['rev'] ? ' reversed' : '') . '.', "{$c['name']['en']}" . ($d['rev'] ? ' reversed' : '') . " sits in {$p['en']}: {$p['theme']['en']}."], $s);
      $blocks['cards'][] = ['pos' => $d['pos'], 'position' => $p[$L], 'id' => $c['id'], 'name' => $c['name'][$L], 'rev' => $d['rev'],
        'text' => $intro . ' ' . $mean, 'love' => $c['love'][$L], 'work' => $c['work'][$L]];
    }

    // patterns
    $P = &$blocks['patterns'];
    if ($n >= 3 && $majors / $n >= .5) $P[] = $es ? "Hay $majors Arcanos Mayores de $n cartas: es un momento de peso, con temas que van más allá del día a día." : "There are $majors Major Arcana out of $n cards: a weighty moment, with themes beyond everyday matters.";
    elseif ($n >= 3 && $majors === 0) $P[] = $es ? 'No hay Arcanos Mayores: la situación está en tus manos y se resuelve con decisiones cotidianas.' : 'No Major Arcana: the situation is in your hands and is solved with everyday decisions.';
    if ($n >= 3) {
      arsort($suits); $top = array_key_first($suits);
      if ($suits[$top] >= 2 && $suits[$top] / $n >= .3) $P[] = $es ? "Dominan las {$suitName['es'][$top]}: el foco está en {$suitArea['es'][$top]}." : "{$suitName['en'][$top]} dominate: the focus is on {$suitArea['en'][$top]}.";
      if ($n >= 6) foreach ($suits as $k => $v) if ($v === 0) $P[] = $es ? "Faltan las {$suitName['es'][$k]}: quizá estás dejando de lado {$suitArea['es'][$k]}." : "{$suitName['en'][$k]} are missing: you may be neglecting {$suitArea['en'][$k]}.";
      if ($rev / $n > .5) $P[] = $es ? 'Más de la mitad de las cartas salen invertidas: hay energía bloqueada o vuelta hacia dentro. Revisa qué te frena antes de empujar.' : 'More than half the cards are reversed: energy is blocked or turned inward. Check what holds you back before pushing.';
      foreach ($nums as $num => $cnt) if ($cnt >= 2) {
        $NM = ['es' => [1 => 'Ases: comienzos', 2 => 'Doses: decisiones y pareja', 3 => 'Treses: crecimiento y grupo', 4 => 'Cuatros: estabilidad', 5 => 'Cincos: cambio y conflicto', 6 => 'Seises: armonía y ayuda', 7 => 'Sietes: pruebas y reflexión', 8 => 'Ochos: movimiento y esfuerzo', 9 => 'Nueves: culminación cercana', 10 => 'Dieces: ciclos que se cierran'],
               'en' => [1 => 'Aces: beginnings', 2 => 'Twos: choices and partnership', 3 => 'Threes: growth and groups', 4 => 'Fours: stability', 5 => 'Fives: change and conflict', 6 => 'Sixes: harmony and help', 7 => 'Sevens: tests and reflection', 8 => 'Eights: movement and effort', 9 => 'Nines: near completion', 10 => 'Tens: cycles closing']];
        $P[] = $es ? "Se repiten los {$NM['es'][$num]}." : "Repeated {$NM['en'][$num]}.";
      }
      if ($courts >= 2) $P[] = $es ? 'Aparecen varias cartas de la corte: otras personas tienen un papel importante en esto.' : 'Several court cards appear: other people play an important part in this.';
    }
    $ids = array_column($drawn, 'id');
    foreach (COMBOS as [$a, $b, $tes, $ten]) if (in_array($a, $ids, true) && in_array($b, $ids, true)) $P[] = $es ? $tes : $ten;
    unset($P);

    $last = $cards[end($drawn)['id']];
    $blocks['advice'] = ($es ? 'Consejo: ' . lcfirst_u($last['advice'][$L]) : 'Advice: ' . $last['advice'][$L]);
    $out[$L] = $blocks;
  }
  return $out;
}
