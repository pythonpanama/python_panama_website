import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildCatalogSql, CATALOG_FILE } from '../scripts/survey-catalog-sql.mjs';

// El servidor solo acepta las opciones del catálogo. Si cambias el cuestionario,
// corre `npm run survey:catalog` y aplica supabase/encuesta-opciones.sql en
// Supabase; si no, la encuesta rechazará las respuestas nuevas.
test('el catálogo de Supabase coincide con el cuestionario', async () => {
    const committed = await readFile(CATALOG_FILE, 'utf8');
    assert.equal(committed, buildCatalogSql(), 'Corre `npm run survey:catalog` y aplica el SQL en Supabase.');
});
