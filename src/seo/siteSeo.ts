import { PYTHON_ROUTE_LEMA } from "../components/python-route/pythonRouteData";

// Fuente única de metadatos SEO: la usan el navegador (SeoMetadata) y el
// prerender del build (scripts/prerender.mjs), que genera un HTML por ruta.

export const SITE_URL = "https://pythonpanama.org";
export const SITE_NAME = "Python Panamá";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_IMAGE_ALT = "Sticker de Python Panamá con un barco de carga y un árbol en flor";
export const LOGO_URL = `${SITE_URL}/logo.png`;

export type SeoConfig = {
    title: string;
    description: string;
    keywords: string;
    // Migas de pan visibles en los resultados de búsqueda (sin incluir Inicio).
    breadcrumb?: string;
    lang?: "es" | "en";
    // Versión del mismo contenido en otro idioma (hreflang).
    alternate?: { lang: "es" | "en"; path: string };
    article?: {
        headline: string;
        datePublished: string;
        dateModified: string;
    };
    noindex?: boolean;
    // Vista previa al compartir el enlace (WhatsApp, iMessage, redes). Si falta,
    // se usan el título de la página y la imagen general del sitio (1200×630).
    social?: { title: string; image: string; imageAlt: string };
};

export const defaultSeo: SeoConfig = {
    title: "Python Panamá | Comunidad Python en Panamá y Latinoamérica",
    description:
        "Python Panamá es la comunidad de referencia para aprender Python, participar en eventos, talleres, PyCon Panamá, PyData, Python Route y conectar con talento tecnológico en Panamá y Latinoamérica.",
    keywords:
        "Python Panamá, Python Panama, comunidad Python Panamá, Python Latinoamérica, programación en Panamá, PyCon Panamá, PyData Panamá, Python Route, talleres Python, cursos Python Panamá",
};

export const notFoundSeo: SeoConfig = {
    title: "Página no encontrada | Python Panamá",
    description: "La página que buscas no existe o cambió de dirección. Vuelve al inicio de Python Panamá.",
    keywords: "",
    noindex: true,
};

export const routeSeo: Record<string, SeoConfig> = {
    "/": defaultSeo,
    "/blog": {
        title: "Blog Python Panamá | Recursos, noticias y tutoriales de Python",
        description:
            "Lee noticias, tutoriales, recursos y contenido educativo de Python Panamá para aprender programación, datos, automatización e inteligencia artificial.",
        keywords:
            "blog Python Panamá, tutoriales Python, aprender Python Panamá, recursos Python, ciencia de datos Python, programación Panamá",
        breadcrumb: "Blog",
    },
    "/historia": {
        title: "Historia de Python Panamá | Comunidad y trayectoria",
        description:
            "Conoce la trayectoria de Python Panamá desde 2012: encuentros, talleres, PyCon Panamá, colaboraciones educativas y programas para acercar Python a más comunidades.",
        keywords:
            "historia Python Panamá, comunidad Python Panamá, trayectoria Python Panamá, PyCon Panamá, meetups Python, Python Route",
        breadcrumb: "Historia de Python Panamá",
    },
    "/calendario": {
        title: "Calendario 2027 | Eventos de Python Panamá",
        description:
            "Fechas de 2027 de la comunidad Python Panamá: PyCafés, Python Meetups, PyCon Panamá el 22 y 23 de octubre, PyCon US, PyCon Latam y feriados nacionales.",
        keywords:
            "calendario Python Panamá 2027, eventos Python Panamá, PyCafé Panamá, Python Meetup Panamá, PyCon Panamá 2027",
        breadcrumb: "Calendario 2027",
    },
    "/lugares": {
        title: "Lugares donde hemos estado | Python Panamá",
        description:
            "Conoce las universidades, colegios, institutos y espacios empresariales donde Python Panamá ha realizado actividades.",
        keywords:
            "lugares Python Panamá, sedes PyCon Panamá, ITSE, UTP Panamá Oeste, UIP, Universidad de Panamá, Universidad del Istmo, La Salle Panamá, Rootstack, MyOffice",
        breadcrumb: "Lugares",
    },
    "/empresas-colaboradoras": {
        title: "Empresas colaboradoras | Python Panamá",
        description:
            "Un reconocimiento a las empresas que han colaborado con Python Panamá, abierto sus espacios o apoyado eventos de la comunidad.",
        keywords:
            "empresas colaboradoras Python Panamá, Rootstack, Arp IA, JetBrains, MyOffice, patrocinadores PyCon Panamá",
        breadcrumb: "Empresas colaboradoras",
    },
    "/formacion": {
        title: "Cursos y talleres de Python | Formación Python Panamá",
        description:
            "Conoce la formación de Python Panamá: cursos de Python y análisis de datos, talleres prácticos de Python Route y canales para consultar nuevas convocatorias.",
        keywords:
            "cursos Python Panamá, talleres Python Panamá, aprender Python, formación Python Panamá, Python Route talleres, análisis de datos Panamá",
        breadcrumb: "Cursos y talleres",
    },
    "/blog/hacktoberfest-hack-day-2026": {
        title: "Así fue el Hacktoberfest Hack Day Panamá 2026 | Blog Python Panamá",
        description:
            "Resumen del Hacktoberfest Hack Day del 31 de octubre de 2026 en Ciudad de las Artes: 51 inscritos, 11 proyectos, 3 ganadores y una contribución fusionada en CodeCarbon.",
        keywords:
            "Hacktoberfest Panamá 2026, Hack Day Panamá, MLH, código abierto Panamá, Python Panamá, Ciudad de las Artes, inteligencia artificial de código abierto",
        breadcrumb: "Hacktoberfest Hack Day 2026",
        alternate: { lang: "en", path: "/blog/hacktoberfest-hack-day-2026-en" },
        social: {
            title: "Así fue el Hacktoberfest Hack Day Panamá 2026",
            image: `${SITE_URL}/og/hacktoberfest-hack-day-2026.jpg`,
            imageAlt: "Foto grupal del Hacktoberfest Hack Day en Ciudad de las Artes",
        },
        article: {
            headline: "Hacktoberfest Hack Day Panamá 2026: un sábado para enviar tu primera contribución",
            datePublished: "2026-11-20",
            dateModified: "2026-11-20",
        },
    },
    "/blog/hacktoberfest-hack-day-2026-en": {
        title: "Hacktoberfest Hack Day Panama 2026 recap | Python Panamá",
        description:
            "Recap of the October 31, 2026 Hacktoberfest Hack Day at Ciudad de las Artes: 51 registrations, 11 projects, 3 winners, and a contribution merged into CodeCarbon.",
        keywords:
            "Hacktoberfest Panama 2026, Hack Day Panama, MLH, open source Panama, Python Panama, open-source AI",
        breadcrumb: "Hacktoberfest Hack Day 2026",
        lang: "en",
        alternate: { lang: "es", path: "/blog/hacktoberfest-hack-day-2026" },
        social: {
            title: "Hacktoberfest Hack Day Panama 2026 recap",
            image: `${SITE_URL}/og/hacktoberfest-hack-day-2026.jpg`,
            imageAlt: "Hacktoberfest Hack Day group photo at Ciudad de las Artes",
        },
        article: {
            headline: "Hacktoberfest Hack Day Panama 2026: a Saturday to send your first contribution",
            datePublished: "2026-11-20",
            dateModified: "2026-11-20",
        },
    },
    "/blog/pycon-panama-2026": {
        title: "PyCon Panamá 2026: informe a la comunidad | Blog Python Panamá",
        description:
            "Resumen de PyCon Panamá 2026 en la Universidad del Istmo: 17 ponentes de 7 países, 160 inscritos, entrada gratuita, resultados de las encuestas y rumbo a 2027.",
        keywords:
            "PyCon Panamá 2026, Python Panamá, conferencia Python Panamá, Universidad del Istmo, Python e inteligencia artificial",
        breadcrumb: "PyCon Panamá 2026",
        alternate: { lang: "en", path: "/blog/pycon-panama-2026-en" },
        social: {
            title: "Informe PyCon Panamá 2026",
            image: `${SITE_URL}/og/pycon-panama-2026.jpg`,
            imageAlt: "Foto grupal de PyCon Panamá 2026 en UDI Metromall",
        },
        article: {
            headline: "PyCon Panamá 2026: dos días de Python en la era de la Inteligencia Artificial",
            datePublished: "2026-10-26",
            dateModified: "2026-10-26",
        },
    },
    "/blog/pycon-panama-2026-en": {
        title: "PyCon Panamá 2026: report to the community | Python Panamá",
        description:
            "PyCon Panamá 2026 at Universidad del Istmo: 17 speakers from 7 countries, 160 registrations, free admission, survey results, and the road to 2027.",
        keywords:
            "PyCon Panama 2026, Python Panama, Python conference Panama, Python and artificial intelligence",
        breadcrumb: "PyCon Panamá 2026",
        lang: "en",
        alternate: { lang: "es", path: "/blog/pycon-panama-2026" },
        social: {
            title: "PyCon Panamá 2026 Report",
            image: `${SITE_URL}/og/pycon-panama-2026.jpg`,
            imageAlt: "PyCon Panamá 2026 group photo at UDI Metromall",
        },
        article: {
            headline: "PyCon Panamá 2026: two days of Python in the age of Artificial Intelligence",
            datePublished: "2026-10-26",
            dateModified: "2026-10-26",
        },
    },
    "/blog/python-panama-2024": {
        title: "Éxitos y desafíos de Python Panamá en 2024 | Blog Python Panamá",
        description:
            "Resumen del 2024 de la comunidad Python Panamá: PyCon Panamá con más de 400 asistentes, cursos, meetups, PyCafé y alianzas con universidades.",
        keywords:
            "Python Panamá 2024, PyCon Panamá 2024, comunidad Python Panamá, meetup Python Panamá, PyCafé",
        breadcrumb: "Python Panamá 2024",
        alternate: { lang: "en", path: "/blog/python-panama-2024-eng" },
        article: {
            headline: "Éxitos y desafíos de la comunidad Python Panamá en 2024",
            datePublished: "2025-03-07",
            dateModified: "2026-09-18",
        },
    },
    "/blog/python-panama-2024-eng": {
        title: "Python Panama Community 2024: Successes and Challenges | Python Panamá",
        description:
            "A look back at 2024 for the Python Panama community: PyCon Panamá with 400+ attendees, courses, meetups, PyCafé, and university partnerships.",
        keywords:
            "Python Panama 2024, PyCon Panama 2024, Python community Panama, Python meetup Panama",
        breadcrumb: "Python Panama 2024",
        lang: "en",
        alternate: { lang: "es", path: "/blog/python-panama-2024" },
        article: {
            headline: "Successes and Challenges of the Python Panama Community 2024",
            datePublished: "2025-03-12",
            dateModified: "2026-09-18",
        },
    },
    "/blog/historia-python": {
        title: "Historia de Python: cómo nació el lenguaje | Blog Python Panamá",
        description:
            "Conoce la historia de Python: su creación por Guido van Rossum, el origen de su nombre, sus versiones principales y por qué se volvió tan popular.",
        keywords:
            "historia de Python, Guido van Rossum, origen de Python, qué es Python, lenguaje de programación Python",
        breadcrumb: "Historia de Python",
        article: {
            headline: "Historia de Python",
            datePublished: "2024-12-31",
            dateModified: "2026-09-18",
        },
    },
    "/blog/como-empezar-en-ciencia-de-datos-con-python": {
        title: "Cómo empezar en ciencia de datos con Python | Blog Python Panamá",
        description:
            "Guía paso a paso para empezar en ciencia de datos con Python: NumPy, Pandas, Matplotlib, Scikit-Learn, fuentes de datos como Kaggle y análisis exploratorio.",
        keywords:
            "ciencia de datos con Python, aprender ciencia de datos, Pandas, NumPy, Scikit-Learn, Python para datos, data science Panamá",
        breadcrumb: "Ciencia de datos con Python",
        article: {
            headline: "Cómo empezar en ciencia de datos con Python",
            datePublished: "2024-12-31",
            dateModified: "2026-09-18",
        },
    },
    "/python-route": {
        title: "Python Route | Conéctate con Python, tecnología sin fronteras",
        description:
            `${PYTHON_ROUTE_LEMA} Python Route lleva talleres prácticos fuera de la capital para democratizar el acceso a educación tecnológica en comunidades de Panamá.`,
        keywords:
            "Python Route, conéctate con Python, tecnología sin fronteras, educación tecnológica Panamá, talleres Python Panamá, programación para comunidades, Python fuera de la capital",
        breadcrumb: "Python Route",
    },
    "/hacktoberfest": {
        title: "Hacktoberfest Hack Day Panama City 2026 | Python Panamá",
        description:
            "Participa en Hacktoberfest Hack Day Panama City con Python Panamá: 31 de octubre de 2026, de 9:00 a. m. a 3:00 p. m., en Ciudad de las Artes. Aprende y contribuye al código abierto.",
        keywords:
            "Hacktoberfest Panamá 2026, Hacktoberfest Hack Day Panama City, Python Panamá, código abierto Panamá, inteligencia artificial abierta, Ciudad de las Artes",
        breadcrumb: "Hacktoberfest 2026",
    },
    "/python-route/agenda": {
        title: "Agenda de Python Route | Fechas y sedes de los talleres",
        description:
            "Consulta la agenda de Python Route: fases del programa, fechas y sedes confirmadas de los talleres de Python en comunidades de todo Panamá.",
        keywords:
            "agenda Python Route, fechas talleres Python Panamá, sedes Python Route, calendario Python Panamá, talleres Python provincias",
        breadcrumb: "Agenda",
    },
    "/python-route/patrocinio": {
        title: "Patrocinio de Python Route | Apoya la educación tecnológica en Panamá",
        description:
            "Descubre qué financia un patrocinio de Python Route: traslados, equipos, materiales educativos y becas para llevar talleres de Python fuera de la capital.",
        keywords:
            "patrocinio Python Route, patrocinar talleres Python Panamá, impacto social tecnología Panamá, sponsors educación Panamá, responsabilidad social Python",
        breadcrumb: "Patrocinio",
    },
    "/python-route/code-of-conduct": {
        title: "Código de conducta de Python Route | Python Panamá",
        description:
            "Código de conducta de Python Route: compromisos del programa, conductas inaceptables, procedimiento de reporte y canal privado y confidencial para denunciar incidentes.",
        keywords:
            "código de conducta Python Route, reportar incidente Python Panamá, talleres seguros Python, comunidad inclusiva Panamá, canal de reportes Python Panamá",
        breadcrumb: "Código de conducta",
    },
    "/patrocinadores": {
        title: "Patrocinar Python Panamá | Comunidad, formación y conferencias",
        description:
            "Elige cómo apoyar a Python Panamá: encuentros de la comunidad, cursos y talleres o PyCon Panamá. Explora las opciones y conversa con nuestro equipo.",
        keywords:
            "patrocinar Python Panamá, patrocinio comunidad Python, patrocinio formación Python, patrocinio PyCon Panamá",
        breadcrumb: "Patrocinadores",
    },
    "/patrocinadores/comunidad": {
        title: "Patrocinar la comunidad | Python Panamá",
        description:
            "Apoya los meetups y espacios de encuentro de Python Panamá. Conoce qué actividades puede respaldar tu organización y solicita una propuesta de colaboración.",
        keywords:
            "patrocinar meetups Python Panamá, comunidad Python, apoyo eventos tecnológicos Panamá",
        breadcrumb: "Comunidad",
    },
    "/patrocinadores/formacion": {
        title: "Patrocinar cursos y talleres | Python Panamá",
        description:
            "Apoya cursos, talleres y Python Route con materiales, logística o becas para ampliar el acceso a la educación tecnológica en Panamá.",
        keywords:
            "patrocinar cursos Python Panamá, talleres Python, Python Route patrocinio, educación tecnológica Panamá",
        breadcrumb: "Formación",
    },
    "/patrocinadores/conferencia": {
        title: "Patrocinar PyCon Panamá | Python Panamá",
        description:
            "Conoce las opciones para colaborar con PyCon Panamá y otros eventos principales de la comunidad. Solicita una propuesta acorde al alcance de tu organización.",
        keywords:
            "patrocinar PyCon Panamá, conferencia Python Panamá, patrocinio conferencia tecnología",
        breadcrumb: "Conferencia",
    },
    "/quiero-ayudar": {
        title: "Quiero ayudar | Voluntariado en Python Panamá",
        description:
            "Conoce cómo funciona el voluntariado de Python Panamá, qué obtienes, qué debes saber antes de inscribirte y cuándo hacerlo.",
        keywords:
            "voluntariado Python Panamá, ayudar comunidad Python, mentoría Python, organizar eventos tecnológicos Panamá, Python Route voluntarios",
        breadcrumb: "Quiero ayudar",
        social: {
            title: "Súmate al voluntariado de Python Panamá",
            image: `${SITE_URL}/og/voluntariado.jpg`,
            imageAlt: "Pyscota con una computadora portátil. Súmate al voluntariado de Python Panamá",
        },
    },
    "/quiero-ayudar/inscripcion": {
        title: "Inscripción de voluntariado | Python Panamá",
        description:
            "Llena el formulario para ser voluntario de Python Panamá: eventos, enseñanza, webs, contenido o Python Route.",
        keywords:
            "inscripción voluntariado Python Panamá, formulario voluntario Python, voluntarios PyCon Panamá",
        breadcrumb: "Inscripción",
        social: {
            title: "Inscríbete como voluntario de Python Panamá",
            image: `${SITE_URL}/og/voluntariado.jpg`,
            imageAlt: "Pyscota con una computadora portátil. Súmate al voluntariado de Python Panamá",
        },
    },
    "/merch": {
        title: "Merch Python Panamá | Camisetas y stickers de la comunidad",
        description:
            "Compra camisetas y stickers oficiales de Python Panamá para apoyar talleres, meetups, Python Route, materiales educativos y actividades de la comunidad.",
        keywords:
            "merch Python Panamá, camisetas Python Panamá, stickers Python Panamá, swag Python, apoyar comunidad Python Panamá",
        breadcrumb: "Merch",
    },
    "/contacto": {
        title: "Contacto Python Panamá | Correo y redes sociales",
        description:
            "Escríbenos a pythonpanama4@gmail.com o conecta con Python Panamá en redes sociales, Meetup y WhatsApp para participar en la comunidad.",
        keywords:
            "contacto Python Panamá, pythonpanama4@gmail.com, redes Python Panamá, Meetup Python Panamá, comunidad Python Panamá",
        breadcrumb: "Contacto",
    },
    // Fuera de buscadores y del sitemap: se difunde por enlace directo.
    // Para que aparezca en buscadores, quita noindex.
    "/encuestas/panorama-2027": {
        title: "Encuesta Panorama de Python en Panamá 2027 | Python Panamá",
        description:
            "Comparte tu experiencia en la encuesta Panorama de Python en Panamá 2027: cómo usas Python, qué te ayudaría a avanzar y qué actividades quieres de la comunidad.",
        keywords:
            "encuesta Python Panamá, Panorama de Python en Panamá, encuesta desarrolladores Python Panamá, comunidad Python Panamá",
        breadcrumb: "Encuesta Panorama de Python en Panamá 2027",
        noindex: true,
        social: {
            title: "¿Cómo usas Python? Encuesta Panorama de Python en Panamá 2027",
            image: `${SITE_URL}/og/encuesta-panorama-2027.jpg`,
            imageAlt: "Pyscota con una computadora portátil. ¿Cómo usas Python? Cuéntanos, aunque estés empezando",
        },
    },
    "/codigo-de-conducta": {
        title: "Código de conducta | Python Panamá",
        description:
            "Código de conducta de Python Panamá para promover una comunidad abierta, inclusiva, profesional y segura en eventos y espacios digitales.",
        keywords:
            "código de conducta Python Panamá, comunidad inclusiva Python, eventos Python Panamá, comunidad tecnológica segura",
        breadcrumb: "Código de conducta",
    },
};

export function getSeo(pathname: string): SeoConfig {
    return routeSeo[normalizePath(pathname)] ?? notFoundSeo;
}

export function normalizePath(pathname: string) {
    const path = pathname.toLowerCase().replace(/\/+$/, "");
    return path === "" ? "/" : path;
}

export function canonicalUrl(path: string) {
    return `${SITE_URL}${path === "/" ? "/" : path}`;
}

// Datos estructurados (schema.org) específicos de cada ruta. Organization y
// WebSite viven en index.html porque son iguales para todo el sitio.
export function routeJsonLd(path: string): object[] {
    const seo = routeSeo[path];
    if (!seo) return [];

    const graph: object[] = [];

    if (path !== "/") {
        const items = [{ name: "Inicio", url: canonicalUrl("/") }];
        const segments = path.split("/").filter(Boolean);
        for (let i = 1; i <= segments.length; i++) {
            const subPath = `/${segments.slice(0, i).join("/")}`;
            const subSeo = routeSeo[subPath];
            if (subSeo?.breadcrumb) items.push({ name: subSeo.breadcrumb, url: canonicalUrl(subPath) });
        }
        graph.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: items.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.name,
                item: item.url,
            })),
        });
    }

    if (seo.article) {
        graph.push({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: seo.article.headline,
            description: seo.description,
            inLanguage: seo.lang === "en" ? "en" : "es-PA",
            datePublished: seo.article.datePublished,
            dateModified: seo.article.dateModified,
            image: seo.social?.image ?? DEFAULT_IMAGE,
            mainEntityOfPage: canonicalUrl(path),
            author: { "@type": "Organization", name: SITE_NAME, url: canonicalUrl("/") },
            publisher: {
                "@type": "Organization",
                name: SITE_NAME,
                logo: { "@type": "ImageObject", url: LOGO_URL },
            },
        });
    }

    if (path === "/hacktoberfest") {
        graph.push({
            "@context": "https://schema.org",
            "@type": "Event",
            name: "Hacktoberfest Hack Day Panama City x Python Panamá",
            description: seo.description,
            startDate: "2026-10-31T09:00:00-05:00",
            endDate: "2026-10-31T15:00:00-05:00",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            eventStatus: "https://schema.org/EventScheduled",
            location: {
                "@type": "Place",
                name: "Ciudad de las Artes, salón D-112",
                address: "Llanos de Curundú, Ciudad de Panamá, Panamá",
            },
            organizer: { "@type": "Organization", name: SITE_NAME, url: canonicalUrl("/") },
            url: canonicalUrl(path),
            sameAs: "https://events.mlh.com/events/15044-hacktoberfest-hack-day-panama-city-x-python-panama",
        });
    }

    return graph;
}

export type HeadTag = {
    tag: "link" | "meta" | "script";
    attrs: Record<string, string>;
    text?: string;
};

// Etiquetas que solo existen en algunas rutas. Se marcan con data-seo="route"
// para que SeoMetadata pueda reemplazarlas al navegar dentro de la SPA.
export function routeHeadTags(path: string): HeadTag[] {
    const seo = routeSeo[path];
    if (!seo) return [];

    const tags: HeadTag[] = [];
    if (seo.alternate) {
        tags.push({ tag: "link", attrs: { rel: "alternate", hreflang: seo.lang ?? "es", href: canonicalUrl(path) } });
        tags.push({ tag: "link", attrs: { rel: "alternate", hreflang: seo.alternate.lang, href: canonicalUrl(seo.alternate.path) } });
    }
    if (seo.article) {
        tags.push({ tag: "meta", attrs: { property: "article:published_time", content: seo.article.datePublished } });
        tags.push({ tag: "meta", attrs: { property: "article:modified_time", content: seo.article.dateModified } });
    }
    for (const data of routeJsonLd(path)) {
        tags.push({ tag: "script", attrs: { type: "application/ld+json" }, text: JSON.stringify(data).replace(/</g, "\\u003c") });
    }
    return tags;
}
