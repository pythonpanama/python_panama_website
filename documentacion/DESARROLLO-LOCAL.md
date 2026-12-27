# Cómo ver el sitio en tu computadora

Esta guía explica, paso a paso, cómo abrir el sitio de Python Panamá en tu propia computadora para ver cómo se ve una página y probar cambios **antes** de publicarlos.

«Desarrollo local» significa justo eso: el sitio corre en tu computadora, no en internet. Nadie más lo ve, así que puedes cambiar lo que quieras sin miedo a romper la página publicada.

## Índice

1. [Lo que necesitas instalar](#paso-1-lo-que-necesitas-instalar)
2. [Abrir la terminal en la carpeta del proyecto](#paso-2-abrir-la-terminal-en-la-carpeta-del-proyecto)
3. [Instalar las dependencias](#paso-3-instalar-las-dependencias-solo-la-primera-vez)
4. [Encender el sitio](#paso-4-encender-el-sitio)
5. [Ver una página o un componente](#paso-5-ver-una-página-o-un-componente)
6. [Hacer un cambio y verlo](#paso-6-hacer-un-cambio-y-verlo)
7. [Apagar el sitio](#paso-7-apagar-el-sitio)
8. [Revisar que todo esté bien antes de subir](#paso-8-revisar-que-todo-esté-bien-antes-de-subir)
9. [Extra: ver la versión final y configurar `.env`](#extra-ver-la-versión-final)
10. [Si algo sale mal](#si-algo-sale-mal)

---

## Paso 1. Lo que necesitas instalar

Solo se hace una vez por computadora.

| Programa | Para qué sirve | Dónde se consigue |
| --- | --- | --- |
| **Node.js** (versión 22.6 o más nueva) | Es el motor que ejecuta el sitio en tu computadora | [nodejs.org](https://nodejs.org/), botón «LTS» |
| **Git** | Descarga el proyecto y guarda tus cambios | [git-scm.com](https://git-scm.com/) (en Mac ya suele venir instalado) |
| **Un editor de código** | Para abrir y modificar los archivos | Por ejemplo, [VS Code](https://code.visualstudio.com/) |

**¿Cómo sé si ya los tengo?** Abre la terminal (ver el paso 2) y escribe:

```bash
node -v
```

Si aparece algo como `v22.11.0` o un número mayor, ya está. Si aparece `command not found` o un número menor que 22.6, instala Node.js desde el enlace de arriba.

---

## Paso 2. Abrir la terminal en la carpeta del proyecto

La **terminal** es una ventana donde se escriben comandos. Todos los comandos de esta guía se escriben ahí y se ejecutan con la tecla `Enter`.

**La forma más fácil (VS Code):**

1. Abre VS Code.
2. Ve a **File → Open Folder…** y elige la carpeta `python_panama_website`.
3. Abre la terminal con **Terminal → New Terminal**. Aparece abajo y ya está ubicada en la carpeta del proyecto.

**Si todavía no tienes el proyecto**, descárgalo primero con estos dos comandos y después ábrelo en VS Code:

```bash
git clone https://github.com/pythonpanama/python_panama_website.git
cd python_panama_website
```

> [!TIP]
> Para confirmar que la terminal está en la carpeta correcta, escribe `ls`. Deberías ver archivos como `package.json`, `README.md` y las carpetas `src` y `public`.

---

## Paso 3. Instalar las dependencias (solo la primera vez)

El sitio usa piezas de código hechas por otras personas (React, Bootstrap, etc.). Este comando las descarga:

```bash
npm ci
```

- **Qué hace:** crea una carpeta `node_modules` con todo lo necesario.
- **Cuánto tarda:** entre uno y tres minutos.
- **Qué deberías ver al final:** un mensaje como `added … packages` (el número puede variar).

Solo hay que repetirlo si alguien actualiza las dependencias del proyecto (si ves errores extraños después de descargar cambios, prueba con `npm ci` otra vez).

---

## Paso 4. Encender el sitio

```bash
npm run dev
```

En unos segundos verás algo así:

```text
  VITE v6.4.3  ready in 300 ms

  ➜  Local:   http://localhost:5173/
```

Ahora abre tu navegador (Chrome, Safari, Firefox…) y entra a **<http://localhost:5173/>**. Verás la página principal del sitio.

> [!IMPORTANT]
> Deja esa terminal abierta mientras trabajas. Si la cierras, el sitio se apaga y el navegador mostrará «no se puede acceder a este sitio».

---

## Paso 5. Ver una página o un componente

El sitio está hecho de **componentes**: cada archivo `.tsx` dentro de `src/components/` dibuja una página o una parte de ella. Para ver un componente, abre en el navegador la dirección de la página que lo usa.

**Ejemplo:** quieres ver el archivo `src/components/about-us/HistoriaComponent.tsx`.

1. Búscalo en la tabla de abajo: corresponde a `/historia`.
2. En el navegador, escribe `http://localhost:5173` seguido de esa ruta: **<http://localhost:5173/historia>**.
3. Lo que ves en pantalla es lo que dibuja ese archivo.

| Si quieres ver… | Abre en el navegador | Archivo en `src/components/` |
| --- | --- | --- |
| Página principal | <http://localhost:5173/> | `home/HomePageBodyComponent.tsx` |
| Historia | <http://localhost:5173/historia> | `about-us/HistoriaComponent.tsx` |
| Lugares | <http://localhost:5173/lugares> | `about-us/CommunityFootprintComponent.tsx` |
| Empresas colaboradoras | <http://localhost:5173/empresas-colaboradoras> | `about-us/CommunityFootprintComponent.tsx` |
| Formación | <http://localhost:5173/formacion> | `learning/FormacionComponent.tsx` |
| Contacto | <http://localhost:5173/contacto> | `about-us/ContactPageBodyComponent.tsx` |
| Patrocinadores | <http://localhost:5173/patrocinadores> | `about-us/SponsorsComponent.tsx` |
| Quiero ayudar | <http://localhost:5173/quiero-ayudar> | `about-us/VolunteerComponent.tsx` |
| Inscripción de voluntariado | <http://localhost:5173/quiero-ayudar/inscripcion> | `about-us/VolunteerSignupComponent.tsx` |
| Merch | <http://localhost:5173/merch> | `about-us/MerchComponent.tsx` |
| Código de conducta | <http://localhost:5173/codigo-de-conducta> | `about-us/CodigoConductaComponent.tsx` |
| Hacktoberfest | <http://localhost:5173/hacktoberfest> | `events/Hacktoberfest.tsx` |
| Python Route | <http://localhost:5173/python-route> | `events/PythonRoute.tsx` |
| Agenda de Python Route | <http://localhost:5173/python-route/agenda> | `python-route/PythonRouteAgendaComponent.tsx` |
| Encuesta 2027 | <http://localhost:5173/encuestas/panorama-2027> | `surveys/EstadoPython2027Component.tsx` |
| Lista del blog | <http://localhost:5173/blog> | `common/BlogComponent.tsx` |
| Un artículo del blog | <http://localhost:5173/blog/pycon-panama-2026> (por ejemplo) | `blog/` (un archivo por artículo) |
| Página de error 404 | <http://localhost:5173/no-existe> | `common/NotFoundComponent.tsx` |
| Presentaciones del Hack Day | <http://localhost:5173/hack-day/> | No es React: son archivos HTML en `public/hack-day/` |

**Partes que aparecen en todas las páginas:** el menú de arriba es `common/MenuComponent.tsx` y el pie de página es `common/FooterComponent.tsx`.

**¿Y si el archivo no está en la tabla?** Abre [src/pages/App.tsx](../src/pages/App.tsx). Cada línea `<Route path="/algo" element={<NombreComponent />} />` dice qué dirección (`path`) muestra qué componente (`element`).

---

## Paso 6. Hacer un cambio y verlo

1. Con el sitio encendido (paso 4), abre en VS Code el archivo que quieres cambiar. Por ejemplo, `src/components/about-us/HistoriaComponent.tsx`.
2. Cambia algo pequeño, como un texto.
3. Guarda el archivo (`Cmd + S` en Mac, `Ctrl + S` en Windows).
4. Mira el navegador: **se actualiza solo** en uno o dos segundos. No hace falta recargar.

Dónde está cada cosa:

| Quiero cambiar… | Está en… |
| --- | --- |
| Textos y estructura de una página | El componente `.tsx` de esa página (tabla del paso 5) |
| Colores, tamaños, espacios | Las hojas de estilo de [public/css/](../public/css/) |
| Imágenes | [src/assets/img/](../src/assets/img/) |
| El título que sale en Google y en la pestaña | [src/seo/siteSeo.ts](../src/seo/siteSeo.ts) |

> [!NOTE]
> Si creas una página nueva, hay que hacer dos cosas: agregar su ruta en `src/pages/App.tsx` y su título y descripción en `src/seo/siteSeo.ts`. Si falta la segunda, las pruebas del paso 8 te lo van a avisar.

---

## Paso 7. Apagar el sitio

Ve a la terminal donde está corriendo `npm run dev` y pulsa **`Ctrl + C`** (también en Mac es `Ctrl`, no `Cmd`). Para volver a encenderlo, repite el paso 4.

---

## Paso 8. Revisar que todo esté bien antes de subir

Antes de enviar tus cambios a GitHub, ejecuta estos tres comandos, uno por uno. Puedes hacerlo en una terminal nueva (**Terminal → New Terminal**) sin apagar el sitio.

| Comando | Qué revisa | Si sale bien verás… |
| --- | --- | --- |
| `npm run lint` | Errores comunes en el código | Ningún mensaje de error |
| `npm run build` | Que el sitio se pueda construir para publicarse | `Prerender listo: 28 rutas…` |
| `npm test` | Títulos de páginas, seguridad, encuesta y archivos sin uso | `ℹ fail 0` |

Si alguno muestra un error, léelo con calma: suele decir qué archivo y qué línea revisar. GitHub vuelve a correr estos mismos tres comandos cada vez que alguien propone un cambio.

> [!TIP]
> Si `npm test` dice que hay un **archivo sin uso**, significa que dejaste una imagen, estilo o componente que ya nadie utiliza. Bórralo. Si de verdad debe quedarse, agrégalo con su motivo a la lista `KEEP` de [scripts/check-unused-files.mjs](../scripts/check-unused-files.mjs).

---

## Extra: ver la versión final

`npm run dev` muestra el sitio en «modo desarrollo», pensado para trabajar rápido. Si quieres verlo **exactamente como quedará publicado**:

```bash
npm run build
npm run preview
```

Abre **<http://localhost:4173/>** (fíjate que el número es otro: 4173). Esta versión no se actualiza sola al guardar: si cambias algo, repite los dos comandos.

## Extra: el archivo `.env`

**Para ver y modificar el sitio no lo necesitas.** Solo hace falta si quieres probar que la encuesta 2027 guarde respuestas de verdad.

1. Crea tu copia: `cp .env.example .env`
2. Pide los valores a quien administra el proyecto de Supabase y pégalos en `.env`.
3. Apaga y vuelve a encender el sitio (pasos 7 y 4): Vite solo lee `.env` al arrancar.

Sin `.env`, la encuesta se ve normal, pero al enviarla muestra un mensaje de error. Es lo esperado. El archivo `.env` nunca se sube a GitHub.

---

## Si algo sale mal

| Lo que ves | Qué significa | Qué hacer |
| --- | --- | --- |
| `command not found: npm` o `node` | Node.js no está instalado | Instálalo (paso 1) y abre una terminal nueva |
| `bad option: --experimental-strip-types` | Tu Node.js es muy viejo | Instala la versión 22.6 o más nueva |
| `Port 5173 is in use` | Ya hay otro sitio usando esa dirección (quizá otra terminal con `npm run dev`) | Usa la dirección que muestra la terminal (por ejemplo 5174) o cierra la otra terminal |
| El navegador dice «no se puede acceder a este sitio» | El sitio está apagado | Revisa que la terminal con `npm run dev` siga abierta (paso 4) |
| Guardé y no veo el cambio | El archivo no se guardó o el navegador guardó la versión anterior | Guarda de nuevo y recarga con `Cmd + Shift + R` (Mac) o `Ctrl + Shift + R` (Windows) |
| La página sale en blanco | Hay un error en el código | Mira la terminal donde corre `npm run dev` y la consola del navegador (tecla `F12`, pestaña «Console»): ahí dice qué archivo falló |
| `npm error ... ENOENT package.json` | La terminal no está en la carpeta del proyecto | Abre la carpeta en VS Code y usa su terminal (paso 2) |
| Errores raros después de descargar cambios | Cambiaron las dependencias | Ejecuta `npm ci` otra vez |

¿Sigues con dudas? Abre un [issue en GitHub](https://github.com/pythonpanama/python_panama_website/issues) contando qué comando ejecutaste y qué mensaje apareció.
