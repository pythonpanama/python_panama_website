// Encuentra archivos del repositorio que nada referencia (imágenes, CSS,
// componentes, scripts, fixtures). Uso: npm run check:unused
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// Carpetas cuyos archivos deben estar referenciados por algo.
const TARGETS = ['src', 'public', 'scripts', 'tests'];

// Carpetas que nunca se leen.
const IGNORED_DIRS = new Set(['node_modules', 'dist', 'dist-ssr', '.git', 'Docs', '.claude', '.vs', '__pycache__']);

// Archivos en los que se buscan referencias.
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.css', '.html', '.json', '.toml', '.yml', '.yaml', '.webmanifest', '.txt', '.svg']);

// Se usan sin que otro archivo los nombre. Cada excepción lleva su motivo.
const KEEP = {
    'src/vite-env.d.ts': 'tipos globales que TypeScript carga solo',
    'public/robots.txt': 'lo piden los buscadores en la raíz del sitio',
    'src/components/about-us/VolunteerFormComponent.tsx': 'formulario cerrado; base para reabrir inscripciones (documentacion/SUPABASE.md)',
    'src/components/python-route/PythonRouteFormComponent.tsx': 'formulario cerrado; base para reabrir inscripciones (documentacion/SUPABASE.md)',
};

// Carpetas que se enlazan completas, no archivo por archivo.
const KEEP_DIRS = {
    'public/hack-day/codigo/': 'material descargable del Hack Day; las presentaciones enlazan la carpeta',
};

function walk(dir, out = []) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === '.DS_Store' || IGNORED_DIRS.has(entry.name)) continue;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full, out);
        else out.push(full);
    }
    return out;
}

const toPosix = (path) => relative(ROOT, path).split(sep).join('/');

export function findUnusedFiles() {
    const sources = walk(ROOT).filter((file) => {
        const ext = extname(file);
        return TEXT_EXTENSIONS.has(ext) && statSync(file).size < 2_000_000;
    });
    const contents = new Map(sources.map((file) => [toPosix(file), readFileSync(file, 'utf8')]));

    const candidates = TARGETS.map((dir) => join(ROOT, dir))
        .filter((dir) => existsSync(dir))
        .flatMap((dir) => walk(dir))
        .map(toPosix)
        // Las pruebas las encuentra `node --test` por patrón; los .md son documentación.
        .filter((path) => !path.endsWith('.md') && !path.endsWith('.test.mjs') && !(path in KEEP)
            && !Object.keys(KEEP_DIRS).some((dir) => path.startsWith(dir)));

    return candidates.filter((path) => {
        const name = basename(path);
        const stem = name.slice(0, name.length - extname(name).length);
        const isModule = /\.(tsx?|mjs|js)$/.test(name);
        const needles = [name, encodeURI(name), name.replaceAll('&', '&amp;')];
        if (isModule) needles.push(`/${stem}"`, `/${stem}'`);

        for (const [source, text] of contents) {
            if (source === path) continue;
            if (needles.some((needle) => text.includes(needle))) return false;
        }
        return true;
    });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const unused = findUnusedFiles();
    if (unused.length === 0) {
        console.log('Sin archivos sin uso.');
    } else {
        console.error(`Archivos que nada referencia (${unused.length}):`);
        for (const path of unused) console.error(`  ${path}`);
        console.error('Elimínalos o, si deben quedarse, agrégalos a KEEP en scripts/check-unused-files.mjs con su motivo.');
        process.exitCode = 1;
    }
}
