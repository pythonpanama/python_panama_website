import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  CALENDAR_MONTHS,
  CALENDAR_YEAR,
  EVENTS,
  formatDays,
  formatWithMonth,
  HOLIDAYS,
  nextEvent,
} from '../src/components/events/communityCalendar.ts';

const all = [...EVENTS, ...HOLIDAYS];
const overlaps = (a, b) => a.start <= (b.end ?? b.start) && b.start <= (a.end ?? a.start);

test('calendar dates are real, within the year and in order', () => {
  for (const { start, end, title } of all) {
    for (const day of [start, end ?? start]) {
      assert.equal(new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10), day, title);
      assert.ok(day.startsWith(`${CALENDAR_YEAR}-`), title);
    }
    assert.ok((end ?? start) >= start, title);
    // La página muestra cada fecha dentro de un solo mes.
    assert.equal((end ?? start).slice(0, 7), start.slice(0, 7), title);
  }
  for (const list of [EVENTS, HOLIDAYS]) {
    assert.deepEqual(list.map(({ start }) => start), list.map(({ start }) => start).toSorted());
  }
});

test('no two calendar entries share a day, and every PyCafé is on a Saturday', () => {
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
    assert.ok(!overlaps(a, b), `${a.title} (${a.start}) overlaps ${b.title} (${b.start})`);
  }));
  const pycafes = EVENTS.filter(({ kind }) => kind === 'pycafe');
  assert.equal(pycafes.length, 22);
  for (const { start } of pycafes) assert.equal(new Date(`${start}T00:00:00Z`).getUTCDay(), 6, start);
});

test('month grids start on the right weekday', () => {
  assert.equal(CALENDAR_MONTHS.length, 12);
  assert.equal(CALENDAR_MONTHS[0].offset, 4); // 1 de enero de 2027: viernes
  assert.equal(CALENDAR_MONTHS[1].days.length, 28);
  assert.equal(CALENDAR_MONTHS[9].days[21].kind, 'pycon');
  assert.equal(CALENDAR_MONTHS.flatMap(({ entries }) => entries).length, all.length);
});

test('dates read naturally and the next event follows Panama time', () => {
  const pycon = EVENTS.find(({ kind }) => kind === 'pycon');
  assert.equal(formatDays(pycon), 'Vie. 22 – sáb. 23');
  assert.equal(formatWithMonth(pycon), 'vie. 22 – sáb. 23 de octubre');
  assert.equal(nextEvent(Date.parse('2026-12-31T12:00:00-05:00')).start, '2027-01-16');
  assert.equal(nextEvent(Date.parse('2027-10-23T23:59:00-05:00')).kind, 'pycon');
  assert.equal(nextEvent(Date.parse('2027-10-24T00:00:00-05:00')).start, '2027-10-30');
  assert.equal(nextEvent(Date.parse('2027-12-05T00:00:00-05:00')), undefined);
});

test('the calendar page is prerendered and linked from the menu and the footer', async () => {
  const page = await readFile(new URL('../dist/calendario.html', import.meta.url), 'utf8');
  const home = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(page, /<h1>Calendario <span>2027<\/span><\/h1>/);
  assert.match(page, /PyCon Panamá 2027/);
  assert.equal((page.match(/<li class="is-pycafe">/g) ?? []).length, 22);
  assert.equal((home.match(/href="\/calendario"/g) ?? []).length, 2);
});
