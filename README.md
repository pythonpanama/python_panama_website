# Python Panamá: sitio web oficial

[![CI](https://github.com/pythonpanama/python_panama_website/actions/workflows/ci.yml/badge.svg)](https://github.com/pythonpanama/python_panama_website/actions/workflows/ci.yml)
[![GitHub issues](https://img.shields.io/github/issues/pythonpanama/python_panama_website)](https://github.com/pythonpanama/python_panama_website/issues)

![Logo de Python Panamá](src/assets/img/logo.png)

Código fuente de [pythonpanama.org](https://pythonpanama.org), el sitio de la comunidad Python Panamá: eventos, PyCon Panamá, Hacktoberfest, Python Route, formación, blog, patrocinios y código de conducta.

## Tecnologías

| Área | Herramientas |
| --- | --- |
| Interfaz | React 18, TypeScript, React Router |
| Estilos | Bootstrap 5, Font Awesome, CSS propio en `public/css/` |
| Build | Vite, prerenderizado por ruta (SSR en tiempo de build) |
| Datos | Supabase (encuesta pública e inscripción de voluntariado; las de Python Route están cerradas) |
| Hosting | Netlify, con cabeceras de seguridad generadas en el build |

## Requisitos

- Node.js 22.6 o superior (las pruebas usan `--experimental-strip-types`)
- npm

## Inicio rápido

```bash
git clone https://github.com/pythonpanama/python_panama_website.git
cd python_panama_website
npm ci
cp .env.example .env   # opcional: solo hace falta para Supabase y analítica
npm run dev
```

Vite indica la URL local, normalmente <http://localhost:5173/>. La guía [documentacion/DESARROLLO-LOCAL.md](documentacion/DESARROLLO-LOCAL.md) explica qué archivo dibuja cada página, cómo ver el build final y cómo resolver los problemas frecuentes.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila, prerenderiza cada ruta y genera `sitemap.xml`, `_redirects` y `_headers` en `dist/` |
| `npm run preview` | Sirve el build localmente |
| `npm run lint` | ESLint sin advertencias permitidas |
| `npm test` | Pruebas de SEO, cabeceras, validación de formularios y agenda |
| `npm run test:browser` | Pruebas de seguridad en navegador con Playwright sobre `dist/` |
| `npm run check:unused` | Lista imágenes, estilos, componentes o scripts que nada usa (también corre en `npm test`) |
| `npm run check:supabase` | Comprueba, sin leer datos, que el navegador no tenga acceso público a las tablas privadas |

## Estructura

```text
├── documentacion/      Desarrollo local y documentación técnica (Supabase, seguridad)
├── public/
│   ├── css/            Hojas de estilo del tema y de cada sección
│   ├── hack-day/       Presentaciones y material del Hacktoberfest Hack Day
│   └── og/             Imágenes Open Graph por página
├── scripts/            Prerenderizado, cabeceras de seguridad y comprobaciones
├── src/
│   ├── components/     Componentes por sección (blog, eventos, python-route…)
│   ├── pages/App.tsx   Definición de rutas
│   ├── seo/siteSeo.ts  Título, descripción y metadatos de cada ruta
│   └── utils/          Supabase y validación de formularios
└── tests/              Pruebas con el test runner de Node
```

## SEO y analítica

- **Prerenderizado:** `npm run build` genera un HTML por ruta (`dist/blog.html`, `dist/python-route/agenda.html`…) con título, descripción, canonical, Open Graph y datos estructurados propios.
- **Agregar una página:** crea la ruta en [src/pages/App.tsx](src/pages/App.tsx) y su entrada en [src/seo/siteSeo.ts](src/seo/siteSeo.ts). Sin esa entrada la página no se prerenderiza ni aparece en el sitemap. `npm test` comprueba que cada página tenga título y descripción únicos y un solo `<h1>`.
- **Google Analytics 4 (opcional):** define `VITE_GA_MEASUREMENT_ID` en las variables de entorno de Netlify. Sin ella no se carga ningún script de Google y la CSP no lo permite.
- **Verificación en buscadores (opcional):** `GOOGLE_SITE_VERIFICATION` y `BING_SITE_VERIFICATION` agregan las meta etiquetas de Search Console y Bing Webmaster Tools.

## Seguridad y datos

**Encuesta:** `VITE_SURVEY_SUPABASE_URL` y `VITE_SURVEY_SUPABASE_KEY` deben existir en Netlify (*Project configuration › Environment variables*). Si faltan, el build de Netlify falla y sigue en línea la versión anterior; en local y en el CI solo aparece un aviso. Después de cambiarlas hay que publicar de nuevo.

Las variables `VITE_*` son públicas en el bundle. El navegador no tiene permisos sobre las tablas de inscripciones; el detalle de RLS, cabeceras y pruebas está en [documentacion/SUPABASE.md](documentacion/SUPABASE.md).

## Mapa del sitio

| Ruta | Contenido |
| --- | --- |
| `/` | Página principal |
| `/historia` | Trayectoria de la comunidad |
| `/lugares` | Sedes y territorios de actividades |
| `/empresas-colaboradoras` | Empresas que han acogido o apoyado eventos |
| `/formacion` | Cursos y talleres |
| `/calendario` | Calendario anual de actividades, con feriados nacionales |
| `/hacktoberfest` | Hacktoberfest en Panamá |
| `/python-route` | Python Route, con agenda, código de conducta y patrocinio |
| `/blog` | Noticias y crónicas de eventos |
| `/patrocinadores` | Opciones de patrocinio (comunidad, formación y conferencia) |
| `/quiero-ayudar` | Cómo funciona el voluntariado, con el formulario en `/quiero-ayudar/inscripcion` |
| `/encuestas/panorama-2027` | Encuesta sobre el estado de Python en Panamá |
| `/merch` | Mercancía de la comunidad |
| `/codigo-de-conducta` | Código de conducta |
| `/contacto` | Redes sociales y canales oficiales |

## Cómo contribuir

1. Abre un [issue](https://github.com/pythonpanama/python_panama_website/issues) para proponer el cambio o reportar un error.
2. Crea una rama, haz tus cambios y verifica que pasen `npm run lint`, `npm run build` y `npm test`. Si quitas el último uso de un archivo, elimina también el archivo.
3. Envía un pull request describiendo qué cambia y por qué.

Al participar aceptas el [código de conducta](https://pythonpanama.org/codigo-de-conducta) de la comunidad.

## Licencias

Las licencias de las fuentes, imágenes y bibliotecas de terceros están en [LICENCIAS-TERCEROS.md](LICENCIAS-TERCEROS.md).

## Enlaces

- [Sitio de Python Panamá](https://pythonpanama.org)
- [GitHub](https://github.com/pythonpanama)
- [Meetup](https://www.meetup.com/es-ES/Python-Panama/)
- [X](https://twitter.com/PythonPanama) · [Instagram](https://instagram.com/pythonpanama) · [Facebook](https://facebook.com/pythonpanama)
