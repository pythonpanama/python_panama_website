# Supabase: registros privados e inscripciones

Las rutas `/formulario-voluntario` y `/formulario-python-route` redirigen a páginas informativas. Los roles de navegador `anon` y `authenticated` no deben leer, insertar, actualizar ni borrar registros de `volunteers` o `python_route_registrations`.

La autenticación por sí sola no autoriza a consultar datos personales. El acceso administrativo se realiza desde el panel de Supabase o desde un servidor autorizado con una credencial administrativa; nunca desde el cliente web. Las variables `VITE_*` son públicas en el bundle.

## Estado de la base

El esquema se administra directamente en Supabase; el historial de migraciones aplicadas se consulta en el panel (Database → Migrations). Las tablas de inscripciones tienen RLS activo, una política restrictiva de denegación y los permisos de `anon` y `authenticated` revocados.

La encuesta 2027 usa un proyecto aparte (`VITE_SURVEY_SUPABASE_*`). Sus tablas (`encuesta_estado_python_2027`, `_sorteo`, `_preguntas`, `_opciones`, `_limites`, `_incidentes`, `_secreto` y `_config`) tienen RLS activo y no conceden permisos al navegador. Los datos solo entran mediante la función `submit_estado_python_2027`, que guarda las respuestas y, si se dejó, el contacto. La función responde `{"ok": true}` o `{"ok": false, "error": "…"}` en vez de lanzar un error, para que el rechazo quede registrado en `_incidentes` (el sitio lo lee con `submissionRejection`). Solo participa en el sorteo quien completa la encuesta. El contacto (solo para el sorteo y para mayores de edad) se guarda aparte de las respuestas, y cada persona participa una sola vez: el correo se normaliza en `email_clave` (sin la etiqueta `+algo` y, en Gmail, sin puntos), así que `ana.p+1@gmail.com` y `anap@gmail.com` cuentan como uno. El contacto solo sirve para el sorteo (la columna `resultados` se eliminó).

**Cierre y conservación.** La tabla `_config` guarda el cierre (`cierre` = 15 de enero de 2027 a las 11:59 p. m., hora de Panamá; debe coincidir con `SURVEY_CLOSES_AT` en `estadoPython2027Survey.ts`) y, desde ese momento, el servidor rechaza los envíos. Los contactos se borran solos `dias_conservacion` (30) días después de `fecha_entrega_premios`: una tarea de `pg_cron` (`encuesta-2027-borrar-contactos`, todos los días a las 3:00 a. m. de Panamá) ejecuta `_borrar_contactos_estado_python_2027`. **Al entregar el último premio**, registrar la fecha; sin ella no se borra nada:

```sql
update public.encuesta_estado_python_2027_config set fecha_entrega_premios = 'AAAA-MM-DD';
```

**Solicitudes de datos personales** (escriben a pythonpanama4@gmail.com). Buscar por la clave normalizada del correo que escribió la persona, desde el SQL Editor:

```sql
-- Consultar
select nombre, email, fecha from public.encuesta_estado_python_2027_sorteo
where email_clave = public._clave_email_estado_python_2027('correo@ejemplo.com');
-- Corregir el nombre
update public.encuesta_estado_python_2027_sorteo set nombre = 'Nombre Apellido'
where email_clave = public._clave_email_estado_python_2027('correo@ejemplo.com');
-- Eliminar o retirarse del sorteo
delete from public.encuesta_estado_python_2027_sorteo
where email_clave = public._clave_email_estado_python_2027('correo@ejemplo.com');
```

La función valida en el servidor, sin confiar en el navegador: P01–P03 son obligatorias, quien no cumple los filtros (menor de edad, sin relación con Panamá, nunca usó Python) no puede enviar, cada opción tiene que existir en el catálogo de su pregunta, se respeta el máximo (1 o 3), una opción excluyente va sola y no se repiten opciones. La mayoría de edad del contacto la fija el servidor, no el navegador.

**Texto seguro.** El nombre se normaliza (NFC) y solo admite letras (con tildes y diéresis), espacios, apóstrofo, guion y punto, empezando por una letra. El correo tiene la forma `usuario@dominio.ext` y no puede empezar con `+` ni con `-`. La versión solo admite letras, números, punto y guion. Así no se pueden guardar fórmulas de hoja de cálculo (`=`, `+`, `-`, `@` al inicio, que Excel ejecutaría al abrir una exportación), HTML, caracteres de control ni caracteres invisibles o de dirección (como `U+202E`). Las mismas reglas están como restricciones en las tablas (`encuesta_2027_sorteo_texto_seguro` y `encuesta_2027_version_segura`), así que tampoco se pueden saltar desde el panel, y en el navegador (`validateContact` e `isEmail`), que avisa a la persona antes de enviar. El catálogo vive en las tablas `encuesta_estado_python_2027_preguntas` y `_opciones` (RLS activo, sin permisos para el navegador).

**Si cambias una pregunta u opción** en `src/components/surveys/estadoPython2027Survey.ts`: corre `npm run survey:catalog`, aplica el archivo generado [`supabase/encuesta-opciones.sql`](../supabase/encuesta-opciones.sql) en el proyecto `estado-python-panama` **antes de publicar el sitio** y haz commit del archivo. Si el catálogo no se actualiza, el servidor rechaza las respuestas con la opción nueva. `npm test` falla si el archivo quedó desactualizado respecto del cuestionario.

**Límite de envíos.** Desde una misma IP se admiten 20 envíos cada 10 minutos y 40 por hora (margen para un laboratorio o una oficina que comparten conexión), y 300 cada 10 minutos en total. Los intentos rechazados por IP no consumen el cupo global, así que una sola IP no bloquea la encuesta a los demás. La IP sale de `x-forwarded-for`, que Supabase reemplaza por la IP real (comprobado: el cliente no la puede falsificar). En `_limites` solo se guarda un hash con sal (la sal está en `_secreto`), y se borra a la hora. Los valores se cambian en `_limitar_envios_estado_python_2027`. El tope global se mantiene: en Panamá no se esperan tantas respuestas a la vez, así que llegar a él ya es una señal de ataque y queda anotado como `limite_global`.

**Incidentes: cómo identificar un ataque.** Cada envío rechazado se anota en `_incidentes` con su motivo, el hash de la IP y la ventana de 10 minutos, sin respuestas ni contacto. Además, la tarea `encuesta-2027-vigilar-envios` (`pg_cron`, cada 10 minutos, `_vigilar_envios_estado_python_2027`) anota las ráfagas aceptadas: `rafaga_ip` (10 o más envíos de una IP en 10 minutos) y `rafaga_global` (60 o más en total). No bloquean, solo avisan. Esa tarea también borra `_limites` a la hora y `_incidentes` a los 90 días. Para revisar, desde el SQL Editor:

```sql
select motivo, count(distinct clave) as ip, sum(intentos) as intentos, min(ventana) as desde, max(ventana) as hasta
from public.encuesta_estado_python_2027_incidentes
group by motivo order by intentos desc;
```

| Motivo | Qué significa |
| --- | --- |
| `contacto_peligroso` | Nombre o correo con fórmula, HTML o caracteres invisibles: **intento de ataque**. |
| `opcion_desconocida`, `pregunta_desconocida`, `respuesta_invalida`, `excluyente`, `formato`, `version_invalida`, `filtros_faltan`, `filtro_bloquea` | El sitio nunca manda esto: alguien llama a la función sin pasar por la encuesta. Si aparece justo después de publicar un cambio, revisar primero que el catálogo esté al día. |
| `limite_ip_10min`, `limite_ip_hora`, `limite_global`, `rafaga_ip`, `rafaga_global` | Volumen inusual: un script o muchas IP a la vez. |
| `contacto_invalido`, `cierre` | Casi siempre es alguien que se equivocó o llegó tarde; preocupa solo si se repite mucho desde la misma IP. |
| `error_XXXXX` | Error inesperado del servidor (código SQLSTATE): revisar la función. |

Las IP no se guardan, solo su hash. Para comprobar si una IP sospechosa es la de un incidente, calcular su hash y buscarlo en `clave`:

```sql
select 'ip:' || encode(sha256(convert_to('203.0.113.7', 'UTF8') || sal), 'hex') as clave
from public.encuesta_estado_python_2027_secreto;
```

**Lo nuevo nace cerrado.** En `estado-python-panama` se revocaron los permisos por defecto (migración `cerrar_permisos_por_defecto`): las tablas, secuencias y funciones nuevas que cree `postgres` no dan ningún permiso a `anon` ni a `authenticated`. Si el navegador necesita algo nuevo, hay que concederlo explícitamente (`grant execute on function public.nombre(...) to anon;`); si no, el sitio recibe `42501 permission denied`. Igual, activa RLS en cada tabla nueva.

**Antes de sortear.** El límite frena a un script desde una conexión, no a alguien con muchas IP. Antes del sorteo: revisar `_incidentes` (consulta de arriba) y `_sorteo` en busca de correos en serie (`ana1@`, `ana2@`…) o de dominios desechables, y confirmar al ganador por correo (si no responde en el plazo que digan las bases, se sortea de nuevo).

Antes de reactivar un formulario, comprobar el tipo real de `volunteers.interests` (versiones antiguas lo declaraban `TEXT` aunque el componente envía una lista) y revisar las restricciones `*_safe_input`, creadas con `NOT VALID`.

**Pendientes de la encuesta 2027** (en Todoist, proyecto Python Panamá, sección Operación semanal):

- [x] OPS-024 · Confirmar la fecha del sorteo y pedir revisión legal del aviso y las bases, antes de publicar la encuesta. **23-dic-2026.** Sorteo: 18 de enero de 2027. Visto bueno legal confirmado por la coordinación el 23-dic. Cantidades ✅ 23-dic: 1 Arduino y 1 licencia de JetBrains; camisetas y stickers según inventario, a criterio de Python Panamá.
- [ ] OPS-025 · Antes de sortear: depurar las participaciones y confirmar a quien gane por correo. **18-ene-2027** (ajustar a la fecha del sorteo).
- [ ] OPS-026 · Registrar `fecha_entrega_premios` al entregar el último premio. **29-ene-2027** (punto de revisión; depende de la entrega).

## Voluntariado (`/quiero-ayudar/inscripcion`)

El formulario guarda en el proyecto `estado-python-panama`, en `voluntariado_inscripciones`, solo mediante la función `submit_voluntariado`. El navegador no puede leer ni escribir las tablas. El esquema está en [`supabase/voluntariado.sql`](../supabase/voluntariado.sql) y se aplica **antes de publicar el sitio**. No usa la tabla antigua `volunteers`, que sigue cerrada.

- **Cuándo abre:** dos convocatorias al año, en hora de Panamá. Diciembre y enero (`AAAA-1`, apoyo del primer semestre; diciembre cuenta para el año siguiente) y junio y julio (`AAAA-2`, PyCon Panamá). El resto del año la página muestra la próxima apertura y el servidor rechaza los envíos. Las fechas están en `openSemester` (`volunteerForm.ts`) y en `_convocatoria_voluntariado` (SQL).
- **Quién se inscribe:** solo personas de 18 años o más. Por ahora no se aceptan voluntarios menores de edad, ni con autorización de su madre, padre o tutor. Una casilla confirma la edad y el Código de Conducta; otra, el uso de los datos.
- **Validación:** la hacen las restricciones de la tabla. Se eligen hasta 2 áreas (`AREAS_MAX`). Si cambias ese máximo, un área o una disponibilidad en `src/components/about-us/volunteerForm.ts`, actualiza también la restricción; `npm test` avisa si no coinciden.
- **Correo repetido:** en una misma convocatoria se conserva la primera inscripción y la persona ve la confirmación normal, para no revelar quién está inscrito.
- **Límite:** 20 envíos por conexión y 100 en total cada 10 minutos. Solo se guarda un hash de la IP, durante una hora aproximadamente.
- **Conservación:** 12 meses; los borra la tarea `voluntariado-borrar-antiguas` de `pg_cron`.
- **Copia por correo:** al guardar una inscripción, el disparador `voluntariado_enviar_copia` la envía con [Resend](https://resend.com) desde `hola@mail.pythonpanama.org`. La clave está en Supabase › Vault como `resend_api_key`. Si el correo falla o se supera el límite de 100 al día, la inscripción se guarda igual. Los envíos se revisan en Resend › *Emails*. Para apagarla: `alter table public.voluntariado_inscripciones disable trigger voluntariado_enviar_copia;`.

```sql
-- Ver las inscripciones (panel de Supabase, SQL Editor)
select fecha, nombre, email, ciudad, areas, disponibilidad, habilidades from public.voluntariado_inscripciones
where convocatoria = '2027-1' order by fecha desc;
-- Eliminar la de una persona que lo pide
delete from public.voluntariado_inscripciones where email = 'correo@ejemplo.com';
-- Cerrar las inscripciones antes de tiempo
revoke execute on function public.submit_voluntariado(jsonb) from anon;
```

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

Preparar un endpoint servidor con validación, control de frecuencia y protección contra automatización verificada en servidor. Mantener revocado el acceso directo desde el navegador; no restaurar `WITH CHECK (true)` ni permisos de lectura para cualquier usuario autenticado. Revisar consentimiento, límites y tipos de datos antes de habilitar rutas. La CSP solo permite conectar con el proyecto `estado-python-panama` y bloquea los envíos nativos de formularios.

## Cabeceras del sitio

`npm run build` genera `dist/_headers`, con CSP, protección contra enmarcado, `nosniff`, política de referrer, permisos restringidos y HSTS. Los hashes CSP se calculan a partir del HTML final para permitir el JSON-LD existente. No se permiten scripts en línea arbitrarios ni `eval`; los estilos en línea se conservan por compatibilidad con React y Bootstrap. Netlify tiene desactivado el posprocesamiento para conservar esos hashes. Publicar siempre el build completo y comprobar las cabeceras de la portada y de rutas internas.

## Referencias

- [Supabase: RLS y grants](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [PostgreSQL: políticas restrictivas](https://www.postgresql.org/docs/current/sql-createpolicy.html)
- [Netlify: cabeceras personalizadas](https://docs.netlify.com/manage/routing/headers/)
- [Vite: variables de entorno públicas](https://vite.dev/guide/env-and-mode)
