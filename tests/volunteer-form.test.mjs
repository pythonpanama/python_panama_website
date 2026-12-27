import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AREAS, AREAS_MAX, AVAILABILITY, EMPTY_VOLUNTEER, RETENTION_MONTHS, SKILLS_MAX, areasFor, buildVolunteer, nextOpening, openSemester, validateVolunteer } from '../src/components/about-us/volunteerForm.ts';

const valid = { areas: ['eventos'], name: ' Ana  Pérez ', email: 'ana@example.com', city: 'David', availability: 'flexible', skills: ' Diseño  y Python ', adult: true, consent: true };

test('volunteer form requires every field but skills, adulthood with conduct, and data consent', () => {
  assert.deepEqual(Object.keys(validateVolunteer(EMPTY_VOLUNTEER)).sort(), ['adult', 'areas', 'availability', 'city', 'consent', 'email', 'name']);
  assert.deepEqual(validateVolunteer(valid), {});
  assert.ok(validateVolunteer({ ...valid, skills: 'x'.repeat(SKILLS_MAX + 1) }).skills);
  for (const city of ['=1+1', '<b>', '123', 'x'.repeat(101)]) assert.ok(validateVolunteer({ ...valid, city }).city);
});
test('volunteer form accepts up to two areas', () => {
  assert.equal(AREAS_MAX, 2);
  assert.deepEqual(validateVolunteer({ ...valid, areas: ['eventos', 'web'] }), {});
  assert.ok(validateVolunteer({ ...valid, areas: ['eventos', 'web', 'contenido'] }).areas);
});
test('volunteer payload is normalized', () => {
  assert.deepEqual(buildVolunteer(valid), {
    nombre: 'Ana Pérez', email: 'ana@example.com', ciudad: 'David', areas: ['eventos'],
    disponibilidad: 'flexible', habilidades: 'Diseño y Python', mayor_de_edad_y_conducta: true, acepta_uso_datos: true,
  });
  assert.equal(buildVolunteer({ ...valid, skills: '  ' }).habilidades, null);
});
test('the database accepts the same options and retention that the form shows', async () => {
  const sql = await readFile(new URL('../supabase/voluntariado.sql', import.meta.url), 'utf8');
  const ids = (pattern) => [...sql.match(pattern)[1].matchAll(/'([^']+)'/g)].map(([, id]) => id);
  assert.deepEqual(ids(/areas <@ array\[([^\]]+)\]/), AREAS.map(({ id }) => id));
  assert.deepEqual(ids(/disponibilidad in \(([^)]+)\)/), AVAILABILITY.map(({ id }) => id));
  assert.ok(sql.includes(`cardinality(areas) between 1 and ${AREAS_MAX}`));
  assert.ok(sql.includes(`char_length(habilidades) between 1 and ${SKILLS_MAX})`));
  for (const key of Object.keys(buildVolunteer(valid))) assert.ok(sql.includes(`p_envio->'${key}'`) || sql.includes(`p_envio->>'${key}'`), key);
  assert.ok(sql.includes(`interval '${RETENTION_MONTHS} months'`));
  // La copia por correo usa los mismos nombres que el formulario.
  for (const { id, name } of [...AREAS, ...AVAILABILITY]) assert.ok(sql.includes(`'${id}', '${name}'`), id);
});
test('registration opens in December-January and June-July, Panama time', () => {
  const at = (iso) => new Date(`${iso}-05:00`);
  for (const [iso, semester] of [
    ['2026-11-30T23:59:59', null], ['2026-12-01T00:00:00', 1], ['2027-01-31T23:59:59', 1], ['2027-02-01T00:00:00', null],
    ['2027-05-31T23:59:59', null], ['2027-06-01T00:00:00', 2], ['2027-07-31T23:59:59', 2], ['2027-08-01T00:00:00', null],
  ]) assert.equal(openSemester(at(iso)), semester, iso);
  assert.equal(nextOpening(at('2027-02-01T00:00:00')), '1 de junio de 2027');
  assert.equal(nextOpening(at('2027-08-01T00:00:00')), '1 de diciembre de 2027');
  assert.ok(areasFor(1).some(({ id }) => id === 'python-route'));
  assert.ok(!areasFor(2).some(({ id }) => id === 'python-route'));
});
