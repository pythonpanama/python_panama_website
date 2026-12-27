import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/check-survey-env.mjs', import.meta.url));
const URL_OK = 'https://ejemplo.supabase.co';
const KEY_OK = 'sb_publishable_ejemplo';
// Las variables del proceso, aunque estén vacías, tienen prioridad sobre .env.
const run = (url, key, netlify) => spawnSync(process.execPath, [script], {
  encoding: 'utf8',
  env: { ...process.env, VITE_SURVEY_SUPABASE_URL: url, VITE_SURVEY_SUPABASE_KEY: key, NETLIFY: netlify },
});

test('Netlify no publica si falta la conexión de la encuesta', () => {
  for (const [url, key] of [['', ''], [URL_OK, ''], ['', KEY_OK], [URL_OK, 'sb_secret_ejemplo']]) {
    const result = run(url, key, 'true');
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, /VITE_SURVEY_SUPABASE_/);
    assert.doesNotMatch(result.stderr, /sb_secret_ejemplo/);
  }
});

test('Netlify publica con las dos variables y fuera de Netlify solo se avisa', () => {
  assert.equal(run(URL_OK, KEY_OK, 'true').status, 0);
  const local = run('', '', '');
  assert.equal(local.status, 0);
  assert.match(local.stderr, /Aviso/);
});
