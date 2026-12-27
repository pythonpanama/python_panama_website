import { env } from './env.mjs';

// Sin estas variables la encuesta se publica, pero no puede guardar respuestas.
// En Netlify detienen el build (sigue en línea la versión anterior); en local y
// en el CI de GitHub, que no publican, solo se avisa.
const url = env.VITE_SURVEY_SUPABASE_URL?.trim() ?? '';
const key = env.VITE_SURVEY_SUPABASE_KEY?.trim() ?? '';

const problems = [];
if (!url.startsWith('https://')) problems.push('VITE_SURVEY_SUPABASE_URL falta o no empieza con https://');
if (!key.startsWith('sb_publishable_')) problems.push('VITE_SURVEY_SUPABASE_KEY falta o no es una clave publicable (sb_publishable_...)');

if (problems.length > 0) {
  const message = `La encuesta no podrá guardar respuestas:\n- ${problems.join('\n- ')}`;
  if (process.env.NETLIFY === 'true') {
    console.error(`${message}\nAgrégalas en Netlify › Project configuration › Environment variables y publica de nuevo.`);
    process.exit(1);
  }
  console.warn(`Aviso: ${message}`);
}
