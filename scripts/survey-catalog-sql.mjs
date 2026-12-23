// Genera el catálogo de preguntas y opciones de la encuesta «Panorama de
// Python en Panamá» para Supabase, a partir del cuestionario del sitio. La
// función submit_estado_python_2027 solo acepta las opciones de este catálogo.
//
// Uso: npm run survey:catalog
// Escribe supabase/encuesta-opciones.sql. Después hay que aplicar ese archivo
// en el proyecto estado-python-panama (SQL Editor o una migración), o la
// encuesta rechazará las opciones nuevas. La prueba
// tests/survey-catalog.test.mjs falla si el archivo quedó desactualizado.
import { writeFile } from 'node:fs/promises';
import { SURVEY_SECTIONS } from '../src/components/surveys/estadoPython2027Survey.ts';

export const CATALOG_FILE = new URL('../supabase/encuesta-opciones.sql', import.meta.url);

const text = (value) => `'${value.replace(/'/g, "''")}'`;

export function buildCatalogSql() {
    const questions = SURVEY_SECTIONS.flatMap((section) => section.questions);
    const preguntas = questions.map((q) => `    (${text(q.id)}, ${q.max})`);
    const opciones = questions.flatMap((q) =>
        q.options.map(
            (o) => `    (${text(q.id)}, ${text(o.label)}, ${Boolean(o.exclusive)}, ${Boolean(o.blocks)})`,
        ),
    );
    return [
        '-- Generado por scripts/survey-catalog-sql.mjs a partir de',
        '-- src/components/surveys/estadoPython2027Survey.ts. No editar a mano:',
        '-- cambia el cuestionario, corre `npm run survey:catalog` y aplica este archivo',
        '-- en el proyecto Supabase estado-python-panama.',
        'begin;',
        'delete from public.encuesta_estado_python_2027_opciones;',
        'delete from public.encuesta_estado_python_2027_preguntas;',
        'insert into public.encuesta_estado_python_2027_preguntas (pregunta, max_opciones) values',
        preguntas.join(',\n') + ';',
        'insert into public.encuesta_estado_python_2027_opciones (pregunta, opcion, excluyente, bloquea) values',
        opciones.join(',\n') + ';',
        'commit;',
        '',
    ].join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
    await writeFile(CATALOG_FILE, buildCatalogSql());
    console.log(`Catálogo escrito en ${CATALOG_FILE.pathname}. Aplícalo en Supabase.`);
}
