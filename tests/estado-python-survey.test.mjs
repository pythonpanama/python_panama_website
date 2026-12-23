import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SURVEY_SECTIONS,
  checkEligibility,
  questionApplies,
  visibleOptions,
  applicableQuestions,
  sectionApplies,
  cleanAnswers,
  TIE,
  LAPSED,
  toggleOption,
  validateContact,
  isEmail,
  cleanEmailInput,
  emailError,
  hasContact,
  SECTION_MINUTES,
  buildSubmission,
  WORK_CONTEXTS,
  SELF_EMPLOYED,
  PAID_FOR,
  usesDropdown,
  selectionHint,
  MAX_CHOICES,
  isSurveyClosed,
  SURVEY_CLOSES_AT,
  submissionRejection,
} from '../src/components/surveys/estadoPython2027Survey.ts';

const questions = SURVEY_SECTIONS.flatMap((section) => section.questions);
const byId = Object.fromEntries(questions.map((q) => [q.id, q]));

// Arma respuestas a partir de textos, para que las pruebas no dependan de posiciones.
function answer(entries) {
  const out = {};
  for (const [id, labels] of Object.entries(entries)) {
    out[id] = [labels].flat().map((label) => {
      const index = byId[id].options.findIndex((o) => o.label === label);
      assert.ok(index >= 0, `${id} has no option «${label}»`);
      return index;
    });
  }
  return out;
}
const labelsOf = (id, indices) => indices.map((i) => byId[id].options[i].label);
const ids = (answers) => applicableQuestions(answers).map((q) => q.id);

test('the pilot keeps 25 questions in five sections with stable codes P01–P25', () => {
  assert.equal(SURVEY_SECTIONS.length, 5);
  assert.deepEqual(
    questions.map((q) => q.id).sort(),
    Array.from({ length: 25 }, (_, i) => `P${String(i + 1).padStart(2, '0')}`),
  );
  for (const q of questions) {
    const labels = q.options.map((o) => o.label);
    assert.equal(new Set(labels).size, labels.length, `${q.id} has duplicate options`);
  }
});

test('P01–P03 are required filters: minors, people with no tie to Panamá or without Python are out', () => {
  assert.deepEqual(checkEligibility({}), { status: 'missing', id: 'P01' });
  assert.deepEqual(checkEligibility({ P01: [1], P02: [0] }), { status: 'missing', id: 'P03' });
  assert.deepEqual(checkEligibility({ P01: [0], P02: [0], P03: [0] }), { status: 'ineligible' });
  assert.deepEqual(checkEligibility({ P01: [1], P02: [4], P03: [0] }), { status: 'ineligible' });
  for (const tie of [0, 1, 2, 3]) {
    assert.deepEqual(checkEligibility({ P01: [1], P02: [tie], P03: [0] }), { status: 'ok' });
  }
  assert.deepEqual(checkEligibility({ P01: [1], P02: [0], P03: [4] }), { status: 'ineligible' });
  for (const lastUse of [0, 1, 2, 3]) {
    assert.deepEqual(checkEligibility({ P01: [1], P02: [0], P03: [lastUse] }), { status: 'ok' });
  }
  for (const age of [1, 2, 3, 4, 5]) {
    assert.deepEqual(checkEligibility({ P01: [age], P02: [0], P03: [0] }), { status: 'ok' });
  }
});

test('format rule: single-answer questions with 5+ options are dropdowns, the rest are buttons', () => {
  const dropdowns = questions.filter(usesDropdown).map((q) => q.id).sort();
  assert.deepEqual(dropdowns, ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P10', 'P12', 'P13', 'P15', 'P16', 'P22', 'P24']);
  for (const q of questions) {
    if (q.max !== 1) assert.equal(usesDropdown(q), false, `${q.id} is multi-choice and cannot be a dropdown`);
  }
  assert.equal(usesDropdown(byId.P07), false, 'P07 (3 options) stays as buttons');
  assert.equal(usesDropdown(byId.P09), false, 'P09 (4 options) stays as buttons');
});

test('P05 asks for the main occupation only, including work-and-study and internships', () => {
  assert.equal(byId.P05.max, 1);
  const labels = byId.P05.options.map((o) => o.label);
  for (const label of ['Trabajo y estudio', 'Hago una pasantía o práctica profesional', 'Trabajo para una empresa o institución', 'Busco empleo']) {
    assert.ok(labels.includes(label), `P05 should offer «${label}»`);
  }
  assert.ok(!labels.includes('Trabajo por cuenta ajena'));
});

test('multi-choice questions allow at most 3 options, and every one says «Elige hasta 3»', () => {
  for (const q of questions.filter((q) => q.max !== 1)) {
    assert.equal(q.max, MAX_CHOICES, `${q.id} should allow up to ${MAX_CHOICES}`);
    assert.match(selectionHint(q, false), /^Elige hasta 3 · Opcional$/);
  }
  assert.equal(MAX_CHOICES, 3);
});

test('P01 asks for an age range', () => {
  assert.equal(byId.P01.options[0].label, 'Menos de 18 años');
  assert.equal(byId.P01.options[0].blocks, true);
  assert.ok(byId.P01.options.slice(1).every((o) => !o.blocks));
});

test('section 3 tells machine learning apart from generative AI apps and asks about AI tools', () => {
  const activities = byId.P10.options.map((o) => o.label);
  assert.ok(activities.includes('Entrenar modelos de aprendizaje automático'));
  assert.ok(activities.includes('Crear aplicaciones con IA generativa (chatbots, asistentes o agentes)'));
  const tools = byId.P11.options.map((o) => o.label);
  for (const label of ['LangChain o Transformers', 'Requests o BeautifulSoup', 'Selenium o Playwright']) {
    assert.ok(tools.includes(label), `P11 should offer «${label}»`);
  }
  assert.deepEqual(tools.slice(-2), ['No usé bibliotecas de terceros', 'No sé']);
  const editors = byId.P12.options.map((o) => o.label);
  assert.ok(editors.includes('Cursor u otro editor con IA'));
  assert.ok(editors.includes('Spyder'));
});

test('section 3 speaks plainly and tells asking an AI for code apart from delegating to an agent', () => {
  assert.equal(SURVEY_SECTIONS[2].title, 'Cómo usas Python');
  assert.equal(SURVEY_SECTIONS[2].code, 'tú.usa(python)');
  assert.ok(!byId.P09.options.some((o) => o.label === 'Con menos frecuencia'));
  assert.match(byId.P13.label, /instalar bibliotecas/);
  const ai = byId.P14.options.map((o) => o.label);
  assert.ok(ai.includes('Generar código') && ai.includes('Delegar tareas a un agente de IA'));
  assert.equal(ai.at(-1), 'No usé asistentes de IA');
});

test('section 3: main editor and package workflow are single-answer; libraries and AI uses allow 3', () => {
  assert.equal(byId.P12.max, 1);
  assert.equal(byId.P13.max, 1);
  assert.equal(byId.P11.max, 3);
  assert.equal(byId.P14.max, 3);
  const workflows = byId.P13.options.map((o) => o.label);
  assert.ok(workflows.includes('pip con venv o virtualenv') && workflows.includes('Solo pip, sin entornos virtuales'));
  assert.ok(byId.P13.options.every((o) => !o.exclusive), 'single-answer options need no exclusive mark');
});

test('section 3 checkbox lists (P11, P14) keep short labels so they fit in two columns on a phone', () => {
  for (const id of ['P11', 'P14']) {
    const long = byId[id].options.filter((o) => o.label.length > 34).map((o) => o.label);
    assert.deepEqual(long, [], `${id} has labels too long for the two-column grid`);
  }
});

test('exclusive options clear the others and vice versa (P11)', () => {
  const none = byId.P11.options.findIndex((o) => o.label === 'No sé');
  assert.deepEqual(toggleOption(byId.P11, [0, 3], none).selection, [none]);
  assert.deepEqual(toggleOption(byId.P11, [none], 0).selection, [0]);
});

test('limited questions refuse a fourth option (P17)', () => {
  const result = toggleOption(byId.P17, [0, 1, 2], 3);
  assert.deepEqual(result.selection, [0, 1, 2]);
  assert.match(result.error, /Ya elegiste 3/);
  assert.deepEqual(toggleOption(byId.P17, [0, 1, 2], 1).selection, [0, 2]);
});

test('section 4 «tú.carrera»: plain options, Panamá sectors and more job supports', () => {
  assert.equal(SURVEY_SECTIONS[3].title, 'Tu trabajo y tu carrera');
  assert.equal(SURVEY_SECTIONS[3].code, 'tú.carrera');
  const p15 = byId.P15.options.map((o) => o.label);
  for (const label of PAID_FOR) assert.ok(p15.includes(label), `PAID_FOR has a typo: «${label}»`);
  assert.ok(!p15.includes('Para ambos') && !p15.includes('Por cuenta propia, sin clientes directos'));
  const sectors = byId.P16.options.map((o) => o.label);
  for (const label of ['Consultoría o servicios profesionales (legal, contable, auditoría)', 'Organismos internacionales u ONG', 'Aviación o transporte aéreo', 'Comercio, distribución o Zona Libre', 'Manufactura o industria', 'Energía o minería', 'Construcción o bienes raíces']) {
    assert.ok(sectors.includes(label), `P16 should offer «${label}»`);
  }
  assert.equal(byId.P17.max, 3);
  for (const label of ['Revisión de mi CV o LinkedIn', 'Certificaciones reconocidas', 'Trabajo remoto con el exterior']) {
    assert.ok(byId.P17.options.some((o) => o.label === label), `P17 should offer «${label}»`);
  }
  assert.deepEqual(byId.P17.options.filter((o) => o.label.length > 34).map((o) => o.label), [], 'P17 fits in two columns');
});

test('P16 follows P15 by text, so reordering P15 cannot change who sees it', () => {
  for (const label of PAID_FOR) assert.equal(questionApplies(byId.P16, answer({ P15: label })), true, label);
  for (const label of ['No hice trabajo remunerado con Python', 'Prefiero no responder']) {
    assert.equal(questionApplies(byId.P16, answer({ P15: label })), false, label);
  }
});

test('a job seeker cannot answer that getting a job is not a goal', () => {
  const seeker = answer({ P02: TIE.lives, P03: ACTIVE, P05: 'Busco empleo' });
  assert.ok(!labelsOf('P17', visibleOptions(byId.P17, seeker)).includes('No es una meta actual'));
  const student = answer({ P02: TIE.lives, P03: ACTIVE, P05: 'Estudio en una institución educativa' });
  assert.ok(labelsOf('P17', visibleOptions(byId.P17, student)).includes('No es una meta actual'));
  const before = answer({ P02: TIE.lives, P03: ACTIVE, P05: 'Estudio en una institución educativa', P17: 'No es una meta actual' });
  const after = cleanAnswers({ ...before, ...answer({ P05: 'Busco empleo' }) });
  assert.equal(after.P17, undefined, 'switching P05 to «Busco empleo» drops the contradiction');
});

test('P16 only applies when P15 reports paid work', () => {
  assert.equal(questionApplies(byId.P16, {}), false);
  assert.equal(questionApplies(byId.P16, { P15: [3] }), true);
  assert.equal(questionApplies(byId.P16, { P15: [4] }), false);
});

// ── Perfiles: 4 relaciones con Panamá × activo / lo dejó ──────────────────
const ACTIVE = 'En el último mes';
const ALL = questions.map((q) => q.id);
const LAPSED_HIDDEN = ['P07', 'P08', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15', 'P16', 'P18'];

for (const [name, tie] of Object.entries(TIE)) {
  test(`profile ${name} + active: sees every question but P25 (and P04 only if living in Panamá)`, () => {
    const a = answer({ P01: 'De 25 a 34 años', P02: tie, P03: ACTIVE, P15: 'Para organizaciones o clientes en Panamá y del exterior' });
    const expected = ALL.filter((id) => id !== 'P25' && (id !== 'P04' || tie === TIE.lives));
    assert.deepEqual(ids(a).sort(), expected.sort());
    assert.ok(SURVEY_SECTIONS.every((_, i) => sectionApplies(i, a)));
  });

  test(`profile ${name} + lapsed: sees P25, skips the 12-month questions and section 3`, () => {
    const a = answer({ P01: 'De 25 a 34 años', P02: tie, P03: LAPSED });
    const expected = ALL.filter((id) => !LAPSED_HIDDEN.includes(id) && (id !== 'P04' || tie === TIE.lives));
    assert.deepEqual(ids(a).sort(), expected.sort());
    assert.equal(sectionApplies(2, a), false, 'section 3 «tú.usa(python)» is skipped');
    assert.equal(sectionApplies(1, a), true);
  });
}

test('P04 lists the 16 provinces and comarcas, without «Fuera de Panamá» or «Otra zona»', () => {
  const labels = byId.P04.options.map((o) => o.label);
  assert.equal(labels.length, 17);
  assert.equal(labels.at(-1), 'Prefiero no responder');
  assert.ok(!labels.includes('Fuera de Panamá'));
  assert.ok(!labels.includes('Otra zona de Panamá'));
});

test('P06 hides «Menos de 1 año» only to people who stopped using Python', () => {
  const lapsed = answer({ P02: TIE.lives, P03: LAPSED });
  const active = answer({ P02: TIE.lives, P03: ACTIVE });
  assert.ok(!labelsOf('P06', visibleOptions(byId.P06, lapsed)).includes('Menos de 1 año'));
  assert.ok(labelsOf('P06', visibleOptions(byId.P06, active)).includes('Menos de 1 año'));
});

test('P08 separates technical work, work support, study, thesis, teaching and community', () => {
  const labels = byId.P08.options.map((o) => o.label);
  assert.equal(labels.length, 10);
  assert.equal(byId.P08.max, 3);
  for (const label of WORK_CONTEXTS) assert.ok(labels.includes(label), `WORK_CONTEXTS has a typo: «${label}»`);
  for (const label of ['En mi tesis, investigación o proyecto de grado', 'Enseñando a otras personas', 'En hackatones, retos o competencias', 'En proyectos de código abierto', 'En voluntariado o proyectos para la comunidad']) {
    assert.ok(labels.includes(label), `P08 should offer «${label}»`);
  }
});

test('any work context in P08 shows P15; an unpaid internship can still answer «No hice trabajo remunerado»', () => {
  for (const label of WORK_CONTEXTS) {
    assert.equal(questionApplies(byId.P15, answer({ P02: TIE.lives, P03: ACTIVE, P08: label })), true, label);
  }
  const intern = answer({ P02: TIE.lives, P03: ACTIVE, P08: 'En el trabajo o una pasantía, como apoyo a otras tareas (informes, hojas de cálculo, procesos)' });
  assert.ok(labelsOf('P15', visibleOptions(byId.P15, intern)).includes('No hice trabajo remunerado con Python'));
});

test('P08 and P15 never contradict each other', () => {
  const noPaid = answer({ P02: TIE.lives, P03: ACTIVE, P08: 'En proyectos personales o para practicar' });
  assert.equal(questionApplies(byId.P15, noPaid), false, 'P08 without paid work hides P15');
  assert.equal(questionApplies(byId.P16, noPaid), false);

  const selfEmployed = answer({ P02: TIE.lives, P03: ACTIVE, P05: SELF_EMPLOYED, P08: 'En proyectos personales o para practicar' });
  assert.equal(questionApplies(byId.P15, selfEmployed), true, 'working on one\'s own (P05) shows P15');

  const blank = answer({ P02: TIE.lives, P03: ACTIVE });
  assert.equal(questionApplies(byId.P15, blank), true, 'P08 left blank shows P15 complete');
  assert.ok(labelsOf('P15', visibleOptions(byId.P15, blank)).includes('No hice trabajo remunerado con Python'));

  // Con el tope de 3, quien marcó tres contextos pudo dejar fuera el trabajo pagado.
  const full = answer({ P02: TIE.lives, P03: ACTIVE, P08: ['En clases o cursos', 'En proyectos personales o para practicar', 'Otro contexto'] });
  assert.equal(questionApplies(byId.P15, full), true, 'P08 at the cap without paid work still shows P15');
  assert.ok(labelsOf('P15', visibleOptions(byId.P15, full)).includes('No hice trabajo remunerado con Python'));
});

test('section 5 «tú + comunidad»: real activities, newcomer barriers, AI split and channels for outreach', () => {
  assert.equal(SURVEY_SECTIONS[4].title, 'Tú y la comunidad');
  assert.equal(SURVEY_SECTIONS[4].code, 'tú + comunidad');
  const has = (id, labels) => {
    const all = byId[id].options.map((o) => o.label);
    for (const label of labels) assert.ok(all.includes(label), `${id} should offer «${label}»`);
  };
  has('P19', ['Hacktoberfest o Hack Day', 'PyLadies Panamá', 'Ninguna, pero conocía la comunidad', 'No conocía Python Panamá']);
  has('P20', ['Siento que no tengo el nivel', 'Creo que no tengo nada que aportar', 'Me da pena hacer preguntas', 'Me cuesta hablar con gente nueva', 'Lo dejo para después', 'No conozco a nadie que vaya', 'Accesibilidad del lugar o material']);
  has('P21', ['Aprendizaje automático', 'IA generativa y agentes', 'Arduino, robótica o IoT']);
  has('P24', ['LinkedIn', 'Instagram, Facebook, X o TikTok', 'Grupos de WhatsApp o Telegram']);
  assert.ok(!byId.P24.options.some((o) => o.label === 'Redes sociales'));
  for (const id of ['P18', 'P19', 'P20', 'P21', 'P23']) {
    assert.equal(byId[id].max, 3, `${id} allows up to 3`);
    assert.deepEqual(byId[id].options.filter((o) => o.label.length > 34).map((o) => o.label), [], `${id} fits in two columns`);
  }
});

test('P23 (schedules) disappears for someone who does not plan to take part', () => {
  const noPlans = answer({ P02: TIE.lives, P03: ACTIVE, P22: 'No planeo participar' });
  assert.equal(questionApplies(byId.P23, noPlans), false);
  assert.equal(questionApplies(byId.P23, answer({ P02: TIE.lives, P03: ACTIVE, P22: 'Virtual en vivo' })), true);
  assert.equal(questionApplies(byId.P23, answer({ P02: TIE.lives, P03: ACTIVE })), true, 'P22 left blank shows P23');
  const before = answer({ P02: TIE.lives, P03: ACTIVE, P22: 'Virtual en vivo', P23: 'Sábado por la mañana' });
  const after = cleanAnswers({ ...before, ...answer({ P22: 'No planeo participar' }) });
  assert.equal(after.P23, undefined);
});

test('P19 hides «No conocía Python Panamá» from people who said they take part online', () => {
  const online = answer({ P02: TIE.online, P03: ACTIVE });
  assert.ok(!labelsOf('P19', visibleOptions(byId.P19, online)).includes('No conocía Python Panamá'));
  const lives = answer({ P02: TIE.lives, P03: ACTIVE });
  assert.ok(labelsOf('P19', visibleOptions(byId.P19, lives)).includes('No conocía Python Panamá'));
});

test('P22 only offers in-person options that make sense for where the person lives', () => {
  const visible = (tie) => labelsOf('P22', visibleOptions(byId.P22, answer({ P02: tie, P03: ACTIVE })));
  const nearHome = 'Presencial cerca de donde vivo';
  const nearWork = 'Presencial cerca de donde trabajo o estudio';
  assert.ok(visible(TIE.lives).includes(nearHome) && visible(TIE.lives).includes(nearWork));
  assert.ok(!visible(TIE.commutes).includes(nearHome) && visible(TIE.commutes).includes(nearWork));
  for (const tie of [TIE.diaspora, TIE.online]) {
    assert.ok(!visible(tie).includes(nearHome) && !visible(tie).includes(nearWork));
  }
});

test('going back and switching to «lapsed» wipes the answers that no longer apply', () => {
  const before = answer({
    P01: 'De 25 a 34 años', P02: TIE.lives, P03: ACTIVE, P04: 'Panamá', P06: 'Menos de 1 año',
    P07: 'Sí', P08: 'En el trabajo o una pasantía, en un rol técnico (programación, datos o sistemas)', P09: 'Algunas veces por semana', P11: 'pandas',
    P15: 'Para organizaciones o clientes en Panamá y del exterior', P16: 'Salud o farmacéutica', P18: 'Cursos en línea', P21: 'Datos abiertos de Panamá',
  });
  const after = cleanAnswers({ ...before, ...answer({ P03: LAPSED }) });
  assert.deepEqual(Object.keys(after).sort(), ['P01', 'P02', 'P03', 'P04', 'P21']);
  assert.equal(after.P06, undefined, '«Menos de 1 año» is impossible for someone who stopped');
});

test('switching to living abroad drops P04 and hidden in-person options', () => {
  const before = answer({
    P02: TIE.lives, P03: ACTIVE, P04: 'Chiriquí',
    P22: 'Presencial cerca de donde vivo', P19: 'No conocía Python Panamá',
  });
  const after = cleanAnswers({ ...before, ...answer({ P02: TIE.online }) });
  assert.equal(after.P04, undefined);
  assert.equal(after.P22, undefined);
  assert.equal(after.P19, undefined);
});

test('removing paid work from P08 drops P15 and P16 in a chain', () => {
  const before = answer({ P02: TIE.lives, P03: ACTIVE, P08: 'En el trabajo o una pasantía, en un rol técnico (programación, datos o sistemas)', P15: 'Para organizaciones o clientes en Panamá y del exterior', P16: 'Salud o farmacéutica' });
  const after = cleanAnswers({ ...before, ...answer({ P08: 'En clases o cursos' }) });
  assert.equal(after.P15, undefined);
  assert.equal(after.P16, undefined);
});

test('the submission never carries answers the person could not see', () => {
  const tampered = answer({
    P01: 'De 18 a 24 años', P02: TIE.online, P03: LAPSED, P04: 'Panamá', P09: 'Todos o casi todos los días',
    P22: 'Presencial cerca de donde vivo', P25: ['No tuve tiempo', 'Me cambié a otro lenguaje'],
  });
  const sent = buildSubmission(tampered, blank);
  assert.deepEqual(Object.keys(sent.respuestas).sort(), ['P01', 'P02', 'P03', 'P25']);
  assert.deepEqual(sent.respuestas.P25, ['No tuve tiempo', 'Me cambié a otro lenguaje']);
});

const blank = { name: '', email: '', raffle: false };
const ana = { ...blank, name: 'Ana Pérez', email: 'ana@example.com' };

test('contact is optional: name and email are only required after choosing the raffle', () => {
  assert.deepEqual(validateContact(blank), {});
  assert.deepEqual(validateContact({ ...blank, name: 'Ana' }), {}, 'text in hidden fields is ignored');
  assert.deepEqual(Object.keys(validateContact({ ...blank, raffle: true })).sort(), ['email', 'name']);
  assert.match(validateContact({ ...ana, name: 'Ana', raffle: true }).name, /apellido/);
  assert.ok(validateContact({ ...ana, email: 'ana@', raffle: true }).email);
  assert.deepEqual(validateContact({ ...ana, raffle: true }), {});
  assert.equal(hasContact({ ...ana, raffle: true }), true);
  assert.equal(hasContact(ana), false, 'name and email without a purpose is not a contact');
});

test('every section has a time estimate', () => {
  assert.equal(SECTION_MINUTES.length, SURVEY_SECTIONS.length);
});

test('the submission sends the filters, skips inapplicable P16, and sends option labels', () => {
  const answers = { P01: [2], P02: [0], P03: [0], P04: [7], P11: [3, 17], P15: [4], P16: [0] };
  const sent = buildSubmission(answers, blank);
  assert.deepEqual(Object.keys(sent.respuestas), ['P01', 'P02', 'P03', 'P04', 'P11', 'P15']);
  assert.deepEqual(sent.respuestas.P02, ['Vivo en Panamá']);
  assert.deepEqual(sent.respuestas.P03, ['En el último mes']);
  assert.deepEqual(sent.respuestas.P01, ['De 25 a 34 años']);
  assert.deepEqual(sent.respuestas.P04, ['Panamá']);
  assert.deepEqual(sent.respuestas.P11, ['pandas', 'No sé']);
  assert.equal(sent.contacto, null);
  // Debe coincidir con la validación de submit_estado_python_2027 en Supabase.
  for (const key of Object.keys(sent.respuestas)) assert.match(key, /^P(0[1-9]|1[0-9]|2[0-5])$/);
});

test('the submission carries a normalized raffle contact, or none; results are never offered', () => {
  const sent = buildSubmission({}, { ...blank, name: '  Ana   Pérez ', email: ' ana@example.com ', raffle: true });
  assert.deepEqual(sent.contacto, {
    nombre: 'Ana Pérez', email: 'ana@example.com', sorteo: true,
  });
  assert.equal(buildSubmission({}, ana).contacto, null);
  assert.ok(sent.version.length <= 20);
});

test('no question repeats what another section already asks', () => {
  const all = (id) => byId[id].options.map((o) => o.label);
  // Trabajo por cuenta propia: solo P05 y P15.
  assert.ok(!all('P08').some((l) => /independiente|negocio/i.test(l)), 'P08 does not repeat P05/P15');
  // Enseñar: P05 y P08, no P10.
  assert.ok(!all('P10').includes('Enseñar'), 'P10 does not repeat P05/P08');
  // Recursos de aprendizaje: sin IA (P14), comunidades (P19) ni clases y proyectos (P08).
  assert.ok(!all('P18').some((l) => /IA|Comunidades|Clases|Proyectos/.test(l)), 'P18 only lists resources');
  assert.ok(SURVEY_SECTIONS[2].questions.some((q) => q.id === 'P18'), 'P18 lives in «Cómo usas Python»');
  assert.ok(!SURVEY_SECTIONS[4].questions.some((q) => q.id === 'P18'), 'P18 left the community section');
});

test('the email field only accepts an email address', () => {
  for (const ok of ['ana@example.com', 'ana.perez+pycon@utp.ac.pa', 'ANA_P@sub.dominio.org']) {
    assert.equal(isEmail(ok), true, ok);
  }
  for (const bad of ['ana', '12345', 'Ana Pérez', 'ana@', '@gmail.com', 'ana@gmail', 'ana@123.45', 'ana..p@gmail.com', '.ana@gmail.com', 'ana@-gmail.com', 'ana@gmail.c', 'ana@@gmail.com', 'añá@gmail.com']) {
    assert.equal(isEmail(bad), false, bad);
  }
  assert.equal(cleanEmailInput(' ana @ gmail.com '), 'ana@gmail.com', 'spaces are dropped while typing');
  assert.match(emailError('ana'), /@/);
  assert.match(emailError('ana@gmail'), /nombre@dominio\.com/);
  assert.equal(emailError('ana@gmail.com'), undefined);
  assert.equal(hasContact({ ...ana, email: '12345', raffle: true }), false, 'a number is never a contact');
});

test('contact text cannot carry spreadsheet formulas, HTML or invisible characters (same rules as Supabase)', () => {
  // Una hoja de cálculo ejecuta como fórmula lo que empieza con = + - @.
  for (const bad of ['-2+3@example.com', '+ana@example.com', '=ana@example.com', '@ana@example.com']) {
    assert.equal(isEmail(bad), false, bad);
  }
  const named = (name) => validateContact({ ...ana, name, raffle: true }).name;
  for (const ok of ['José Núñez', 'Ngäbe Güera', "Ana O'Neil-Smith Jr.", 'Ana O’Neil', 'Jose\u0301 Pe\u0301rez']) {
    assert.equal(named(ok), undefined, ok);
  }
  for (const bad of ['=HYPERLINK("x") a', '+Ana Pérez', '-Ana Pérez', '@Ana Pérez', 'Ana <b>Pérez</b>', 'Ana \u202EPérez', 'Ana\u200B Pérez', 'Ana 123', 'Ana 😀']) {
    assert.match(named(bad) ?? '', /letras|apellido/, bad);
  }
  // NFC: el acento escrito aparte llega a Supabase como un solo carácter.
  assert.equal(buildSubmission({}, { ...ana, name: 'Jose\u0301 Pe\u0301rez', raffle: true }).contacto.nombre, 'José Pérez');
});

test('a rejected submission is an error even though Supabase answers without one', () => {
  assert.equal(submissionRejection({ ok: true }), null);
  assert.equal(submissionRejection({ ok: false, error: 'La encuesta ya cerró' }), 'La encuesta ya cerró');
  for (const odd of [null, undefined, {}, { ok: 'true' }, { ok: false }, 'ok', []]) {
    assert.equal(submissionRejection(odd), 'Envío no válido', JSON.stringify(odd));
  }
});

test('the survey closes at midnight of 15 January 2027, Panama time', () => {
  assert.equal(SURVEY_CLOSES_AT, '2027-01-16T00:00:00-05:00', 'debe coincidir con _config.cierre en Supabase');
  assert.equal(isSurveyClosed(new Date('2027-01-15T23:59:59-05:00')), false);
  assert.equal(isSurveyClosed(new Date('2027-01-16T00:00:00-05:00')), true);
  assert.equal(isSurveyClosed(new Date('2026-12-23T12:00:00-05:00')), false);
});
