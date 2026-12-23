# Supabase: registros privados e inscripciones cerradas

Las rutas `/formulario-voluntario` y `/formulario-python-route` redirigen a páginas informativas. Los roles de navegador `anon` y `authenticated` no deben leer, insertar, actualizar ni borrar registros de `volunteers` o `python_route_registrations`.

La autenticación por sí sola no autoriza a consultar datos personales. El acceso administrativo se realiza desde el panel de Supabase o desde un servidor autorizado con una credencial administrativa; nunca desde el cliente web. Las variables `VITE_*` son públicas en el bundle.

## Estado de la base

El esquema se administra directamente en Supabase; el historial de migraciones aplicadas se consulta en el panel (Database → Migrations). Las tablas de inscripciones tienen RLS activo, una política restrictiva de denegación y los permisos de `anon` y `authenticated` revocados.

La encuesta 2027 usa un proyecto aparte (`VITE_SURVEY_SUPABASE_*`). Sus tres tablas (`encuesta_estado_python_2027`, `_sorteo` y `_ventanas`) tienen RLS activo y no conceden permisos al navegador. Los datos solo entran mediante la función `submit_estado_python_2027`, que guarda las respuestas y, si se dejó, el contacto. Solo participa en el sorteo quien completa la encuesta. El contacto (sorteo y resultados, cada uno con su permiso, solo para mayores de edad) se guarda aparte de las respuestas, y un correo aparece una sola vez.

Antes de reactivar un formulario, comprobar el tipo real de `volunteers.interests` (versiones antiguas lo declaraban `TEXT` aunque el componente envía una lista) y revisar las restricciones `*_safe_input`, creadas con `NOT VALID`.

## Comprobación sin datos personales

```sh
npm run check:supabase
```

El script [`scripts/diagnose-supabase.mjs`](../scripts/diagnose-supabase.mjs) lee `.env` y solicita únicamente HEAD con límite cero; no inserta, borra, cuenta ni muestra registros. Un HTTP 200 advierte que sigue existiendo permiso público de lectura. Un rechazo no prueba por sí solo que la migración esté aplicada: también puede deberse a credenciales inválidas o a indisponibilidad. La verificación administrativa es indispensable.

## Pruebas locales

```sh
npm ci
npm run build
npm run lint
npm test
npx playwright install chromium
npm run test:browser
```

Si Chrome ya está instalado, se puede ejecutar `PLAYWRIGHT_CHANNEL=chrome npm run test:browser` sin descargar Chromium. La prueba sirve exclusivamente `dist/` en loopback con las cabeceras generadas, comprueba rutas/redirecciones y verifica que CSP bloquee scripts en línea no autorizados y conexiones externas. No sustituye la comprobación de cabeceras tras publicar en Netlify.

## Condiciones para reabrir inscripciones

Preparar un endpoint servidor con validación, control de frecuencia y protección contra automatización verificada en servidor. Mantener revocado el acceso directo desde el navegador; no restaurar `WITH CHECK (true)` ni permisos de lectura para cualquier usuario autenticado. Revisar consentimiento, límites y tipos de datos antes de habilitar rutas. La CSP actual bloquea conexiones externas y envíos nativos porque no hay formularios activos.

## Cabeceras del sitio

`npm run build` genera `dist/_headers`, con CSP, protección contra enmarcado, `nosniff`, política de referrer, permisos restringidos y HSTS. Los hashes CSP se calculan a partir del HTML final para permitir el JSON-LD existente. No se permiten scripts en línea arbitrarios ni `eval`; los estilos en línea se conservan por compatibilidad con React y Bootstrap. Netlify tiene desactivado el posprocesamiento para conservar esos hashes. Publicar siempre el build completo y comprobar las cabeceras de la portada y de rutas internas.

## Referencias

- [Supabase: RLS y grants](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [PostgreSQL: políticas restrictivas](https://www.postgresql.org/docs/current/sql-createpolicy.html)
- [Netlify: cabeceras personalizadas](https://docs.netlify.com/manage/routing/headers/)
- [Vite: variables de entorno públicas](https://vite.dev/guide/env-and-mode)
