import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SURVEY_SECTIONS,
  checkEligibility,
  sectorApplies,
  toggleOption,
  validateContact,
  hasContact,
  SECTION_MINUTES,
  buildSubmission,
} from '../src/components/surveys/estadoPython2027Survey.ts';

const questions = SURVEY_SECTIONS.flatMap((section) => section.questions);
const byId = Object.fromEntries(questions.map((q) => [q.id, q]));

test('the pilot keeps 24 questions in five sections with stable codes P01–P24', () => {
  assert.equal(SURVEY_SECTIONS.length, 5);
  assert.deepEqual(questions.map((q) => q.id), Array.from({ length: 24 }, (_, i) => `P${String(i + 1).padStart(2, '0')}`));
  for (const q of questions) {
    const labels = q.options.map((o) => o.label);
    assert.equal(new Set(labels).size, labels.length, `${q.id} has duplicate options`);
  }
});

test('P01–P03 need a «Sí» to continue', () => {
  assert.deepEqual(checkEligibility({}), { status: 'missing', id: 'P01' });
  assert.deepEqual(checkEligibility({ P01: [0], P02: [0] }), { status: 'missing', id: 'P03' });
  assert.deepEqual(checkEligibility({ P01: [0], P02: [1], P03: [0] }), { status: 'ineligible' });
  assert.deepEqual(checkEligibility({ P01: [0], P02: [0], P03: [0] }), { status: 'ok' });
});

test('exclusive options clear the others and vice versa (P11)', () => {
  const none = byId.P11.options.findIndex((o) => o.label === 'No sé');
  assert.deepEqual(toggleOption(byId.P11, [0, 3], none).selection, [none]);
  assert.deepEqual(toggleOption(byId.P11, [none], 0).selection, [0]);
});

test('limited questions refuse a selection over the maximum (P17)', () => {
  const result = toggleOption(byId.P17, [0, 1], 2);
  assert.deepEqual(result.selection, [0, 1]);
  assert.match(result.error, /Ya elegiste 2/);
  assert.deepEqual(toggleOption(byId.P17, [0, 1], 1).selection, [0]);
});

test('P16 only applies when P15 reports paid work', () => {
  assert.equal(sectorApplies({}), false);
  assert.equal(sectorApplies({ P15: [3] }), true);
  assert.equal(sectorApplies({ P15: [4] }), false);
});

test('prize contact is optional, but once started needs name, valid email and consent', () => {
  assert.deepEqual(validateContact({ name: '', email: '', consent: false }), {});
  assert.deepEqual(Object.keys(validateContact({ name: 'Ana', email: '', consent: false })).sort(), ['consent', 'email']);
  assert.ok(validateContact({ name: 'Ana', email: 'ana@', consent: true }).email);
  assert.deepEqual(validateContact({ name: 'Ana', email: 'ana@example.com', consent: true }), {});
  assert.equal(hasContact({ name: 'Ana', email: 'ana@example.com', consent: true }), true);
  assert.equal(hasContact({ name: 'Ana', email: 'ana@example.com', consent: false }), false);
});

test('every section has a time estimate', () => {
  assert.equal(SECTION_MINUTES.length, SURVEY_SECTIONS.length);
});

test('the submission skips the filters and inapplicable P16, and sends option labels', () => {
  const answers = { P01: [0], P02: [0], P03: [0], P04: [7], P11: [3, 14], P15: [4], P16: [0] };
  const sent = buildSubmission(answers, { name: '', email: '', consent: false });
  assert.deepEqual(Object.keys(sent.respuestas), ['P04', 'P11', 'P15']);
  assert.deepEqual(sent.respuestas.P04, ['Panamá']);
  assert.deepEqual(sent.respuestas.P11, ['pandas', 'No sé']);
  assert.equal(sent.contacto, null);
  for (const key of Object.keys(sent.respuestas)) assert.match(key, /^P(0[4-9]|1[0-9]|2[0-4])$/);
});

test('the submission carries the trimmed contact only with consent', () => {
  const sent = buildSubmission({}, { name: ' Ana ', email: ' ana@example.com ', consent: true });
  assert.deepEqual(sent.contacto, { nombre: 'Ana', email: 'ana@example.com', consentimiento: true });
  assert.ok(sent.version.length <= 20);
});
