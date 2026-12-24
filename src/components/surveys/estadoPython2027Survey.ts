// Cuestionario del piloto «Panorama de Python en Panamá 2027» (versión 0.2).
// La ficha del proyecto, el plan del piloto y la propuesta de análisis viven en
// el repositorio interno de coordinación. Si cambias una pregunta o una opción,
// actualiza también allí el registro de versiones: los códigos P01–P25 deben
// conservarse para comparar ediciones. P25 se agregó después y por eso aparece
// en la sección 2, fuera del orden numérico.

// exclusive: al marcarla se desmarcan las demás. blocks: en la sección de
// filtros, elegirla deja a la persona fuera de la encuesta.
export type SurveyOption = { label: string; exclusive?: boolean; blocks?: boolean };

export type SurveyQuestion = {
    id: string;
    label: string;
    // 1 = una opción; 3 = hasta tres. Regla: ninguna pregunta de selección
    // múltiple admite más de MAX_CHOICES opciones.
    max: number;
    options: SurveyOption[];
};

export const MAX_CHOICES = 3;

// Regla de formato: las preguntas de una sola respuesta con DROPDOWN_MIN_OPTIONS
// opciones o más van en lista desplegable; las más cortas, en botones de opción
// (se responden con un clic). Las de selección múltiple van siempre en casillas.
// Se cuenta la lista completa y no las opciones visibles, para que el formato
// no cambie según el perfil.
export const DROPDOWN_MIN_OPTIONS = 5;

export function usesDropdown(q: SurveyQuestion): boolean {
    return q.max === 1 && q.options.length >= DROPDOWN_MIN_OPTIONS;
}

export type SurveySection = {
    // Título en claro: dice de qué trata la sección.
    title: string;
    // Línea de Python («import tú») que va encima del título, como etiqueta
    // pequeña con letra de código. Es el guiño; el título es lo que se lee.
    code: string;
    description: string;
    questions: SurveyQuestion[];
};

export type Answers = Record<string, number[]>;

// Las opciones que empiezan con «!» son excluyentes: al marcarlas se desmarcan
// las demás, y viceversa. Las que empiezan con «#» son las que, en los filtros,
// dejan a la persona fuera de la encuesta.
function question(id: string, label: string, max: number, options: string): SurveyQuestion {
    return {
        id,
        label,
        max,
        options: options.split("|").map((option) => {
            if (option.startsWith("!")) return { label: option.slice(1), exclusive: true };
            if (option.startsWith("#")) return { label: option.slice(1), blocks: true };
            return { label: option };
        }),
    };
}

export const SURVEY_SECTIONS: SurveySection[] = [
    {
        title: "Sobre ti",
        code: "import tú",
        description:
            "Empecemos con tres preguntas rápidas. Toma menos tiempo que un pip install.",
        questions: [
            question(
                "P01",
                "¿Qué edad tienes?",
                1,
                "#Menos de 18 años|De 18 a 24 años|De 25 a 34 años|De 35 a 44 años|De 45 a 54 años|55 años o más",
            ),
            question(
                "P02",
                "¿Cuál es tu relación con Panamá?",
                1,
                "Vivo en Panamá|Estudio o trabajo en Panamá, pero vivo en otro país|Soy panameño/a y vivo en el exterior|Participo en la comunidad Python Panamá desde otro país|#Ninguna de las anteriores",
            ),
            question(
                "P03",
                "¿Cuándo usaste Python por última vez, aunque sea en una clase o un tutorial?",
                1,
                "En el último mes|Hace entre 1 y 6 meses|Hace entre 6 y 12 meses|Hace más de 12 meses|#Nunca lo he usado",
            ),
        ],
    },
    {
        // Sigue a «import tú»: ya importamos a la persona; ahora leemos su experiencia.
        title: "Tu experiencia con Python",
        code: "tú.experiencia",
        description:
            "Un poco sobre ti y tu camino con Python. Las clases, los proyectos personales y el trabajo valen por igual. Aquí no hay SyntaxError.",
        questions: [
            // Solo la ve quien vive en Panamá (ver questionApplies), por eso
            // pregunta directamente por la provincia o comarca. Están las 16.
            question(
                "P04",
                "¿En qué provincia o comarca vives?",
                1,
                "Bocas del Toro|Coclé|Colón|Chiriquí|Darién|Herrera|Los Santos|Panamá|Panamá Oeste|Veraguas|Comarca Emberá-Wounaan|Comarca Guna Yala|Comarca Naso Tjër Di|Comarca Ngäbe-Buglé|Comarca Guna de Madugandí|Comarca Guna de Wargandí|Prefiero no responder",
            ),
            // Una sola respuesta: la actividad principal. Quien combina trabajo y
            // estudio tiene su propia opción, para no obligarle a elegir entre ambas.
            question(
                "P05",
                "¿A qué te dedicas principalmente?",
                1,
                "Estudio en una institución educativa|Trabajo y estudio|Hago una pasantía o práctica profesional|Trabajo para una empresa o institución|Trabajo de forma independiente o dirijo un negocio|Enseño o investigo|Aprendo por mi cuenta|Busco empleo|Otra situación",
            ),
            question(
                "P06",
                "¿Hace cuánto empezaste a usar Python?",
                1,
                "Menos de 1 año|De 1 a menos de 3 años|De 3 a menos de 6 años|De 6 a menos de 11 años|11 años o más",
            ),
            question(
                "P25",
                "¿Por qué dejaste de usar Python?",
                3,
                "Ya no lo necesito en el trabajo o los estudios|Me cambié a otro lenguaje|Me costó aprender o avanzar|No tuve tiempo|No encontré con quién aprender o practicar|Terminé el curso o la clase|Otro motivo",
            ),
            question("P07", "¿Es Python tu lenguaje de programación principal?", 1, "Sí|No|No tengo uno principal"),
            // Separa a quien programa como oficio de quien usa Python para apoyar
            // otro trabajo (público clave para talleres de automatización), y
            // distingue estudio, tesis, docencia, hackatones, código abierto y
            // voluntariado. Las dos primeras son trabajo (ver WORK_CONTEXTS). El
            // trabajo independiente y el negocio propio no se repiten aquí: los
            // preguntan P05 (a qué te dedicas) y P15 (para quién trabajaste).
            question(
                "P08",
                "¿En qué contextos usaste más Python en los últimos 12 meses?",
                3,
                "En el trabajo o una pasantía, en un rol técnico (programación, datos o sistemas)|En el trabajo o una pasantía, como apoyo a otras tareas (informes, hojas de cálculo, procesos)|En clases o cursos|En mi tesis, investigación o proyecto de grado|Enseñando a otras personas|En proyectos personales o para practicar|En hackatones, retos o competencias|En proyectos de código abierto|En voluntariado o proyectos para la comunidad|Otro contexto",
            ),
        ],
    },
    {
        // Tercera línea de la serie: import tú → tú.experiencia → tú.usa(python).
        title: "Cómo usas Python",
        code: "tú.usa(python)",
        description:
            "Piensa en los últimos 12 meses. No hace falta ser programador/a: los ejercicios de práctica y los scripts para tus informes también valen. Todo el mundo empezó con un print(\"Hola, mundo\").",
        questions: [
            question(
                "P09",
                "¿Con qué frecuencia usaste Python?",
                1,
                "Todos o casi todos los días|Algunas veces por semana|Algunas veces al mes|Unas pocas veces en el año",
            ),
            question(
                "P10",
                "¿A qué actividad dedicaste más tiempo con Python?",
                1,
                "Aprender a programar|Automatizar tareas o trabajar con hojas de cálculo|Desarrollar sitios web o API|Analizar o visualizar datos|Mover y transformar datos entre sistemas (ETL)|Entrenar modelos de aprendizaje automático|Crear aplicaciones con IA generativa (chatbots, asistentes o agentes)|Administrar sistemas o infraestructura|Probar software o hacer control de calidad|Investigar o hacer cálculo científico|Programar dispositivos o robots|Otra actividad",
            ),
            question(
                "P11",
                "¿Qué herramientas o bibliotecas usaste más?",
                3,
                "Django|Flask|FastAPI|pandas|NumPy|Polars|Matplotlib o seaborn|scikit-learn|PyTorch o TensorFlow|LangChain o Transformers|Streamlit|openpyxl|Requests o BeautifulSoup|Selenium o Playwright|pytest|Otras|!No usé bibliotecas de terceros|!No sé",
            ),
            question(
                "P12",
                "¿Cuál fue tu editor o entorno principal para escribir o ejecutar código?",
                1,
                "VS Code|Cursor u otro editor con IA|PyCharm|Spyder|Jupyter Notebook o JupyterLab|Google Colab|IDLE|Terminal o consola interactiva|Otro entorno",
            ),
            // Una sola respuesta con las combinaciones armadas: pip y venv se usan
            // juntos y uv reemplaza a ambos, así que marcar varias no se podía leer.
            // «Solo pip» señala a quien aún no separa proyectos (tema de taller).
            question(
                "P13",
                "¿Cuál fue tu forma principal de instalar bibliotecas y separar proyectos?",
                1,
                "pip con venv o virtualenv|Solo pip, sin entornos virtuales|uv|Conda o Anaconda|Poetry|Otro método|No instalé bibliotecas|No sé",
            ),
            question(
                "P14",
                "¿Para qué usaste más los asistentes de IA al programar con Python?",
                3,
                "Entender conceptos o código|Generar código|Delegar tareas a un agente de IA|Corregir errores|Escribir pruebas|Documentar o revisar código|Otra tarea|!No usé asistentes de IA",
            ),
            // Solo los recursos: las clases y los proyectos están en P08, la IA
            // en P14 y las comunidades y talleres en P19.
            question(
                "P18",
                "¿Qué recursos usaste para aprender Python?",
                3,
                "Cursos en línea|Videos o transmisiones|Documentación oficial|Libros o artículos|Otro recurso|!No estudié Python en ese periodo",
            ),
        ],
    },
    {
        // Cuarta línea de la serie: el trabajo de hoy y el que se busca.
        title: "Tu trabajo y tu carrera",
        code: "tú.carrera",
        description:
            "Tu trabajo con Python y lo que te ayudaría a crecer. Si hoy no trabajas con Python, también queremos saber qué te ayudaría. Esto no es una entrevista técnica: nadie te pedirá explicar el GIL.",
        questions: [
            question(
                "P15",
                "En los últimos 12 meses, ¿para quién realizaste trabajo remunerado con Python?",
                1,
                "Solo para organizaciones o clientes en Panamá|Solo para organizaciones o clientes del exterior|Para organizaciones o clientes en Panamá y del exterior|Para mi propio negocio o producto|No hice trabajo remunerado con Python|Prefiero no responder",
            ),
            // Sectores con peso en Panamá: el Canal y los puertos, la aviación (hub
            // de Tocumen), la Zona Libre de Colón, la banca y los organismos
            // internacionales. Energía, construcción, agro y ambiente van aparte.
            question(
                "P16",
                "¿En qué sector usaste más Python en ese trabajo?",
                1,
                "Tecnología o software|Telecomunicaciones|Banca, seguros o finanzas|Logística, transporte marítimo, puertos o Canal|Aviación o transporte aéreo|Comercio, distribución o Zona Libre|Manufactura o industria|Consultoría o servicios profesionales (legal, contable, auditoría)|Marketing, publicidad o medios|Educación o investigación|Gobierno o servicios públicos|Organismos internacionales u ONG|Salud o farmacéutica|Turismo u hotelería|Energía o minería|Construcción o bienes raíces|Agroindustria o alimentos|Ambiente o sostenibilidad|Entretenimiento o videojuegos|Otro sector|Prefiero no responder",
            ),
            question(
                "P17",
                "¿Qué te ayudaría más a conseguir o mejorar un trabajo con Python?",
                3,
                "Pasantías o primeras oportunidades|Vacantes con requisitos claros|Práctica de entrevistas|Revisión de mi CV o LinkedIn|Inglés técnico|Proyectos para mi portafolio|Certificaciones reconocidas|Mentoría profesional|Conocer empresas que usan Python|Trabajo remoto con el exterior|Otra cosa|!No es una meta actual",
            ),
        ],
    },
    {
        // Última línea de la serie: una expresión que suma a la persona y la comunidad.
        title: "Tú y la comunidad",
        code: "tú + comunidad",
        description:
            "Python Panamá se construye en comunidad: con tus respuestas armamos los próximos PyCafés, talleres y meetups. ¿Aún no has ido a ninguno? Con más razón: queremos que el próximo sea para ti. Último bloque: lo que sigue es el return.",
        questions: [
            question(
                "P19",
                "¿En qué actividades de Python Panamá participaste más en los últimos 12 meses?",
                3,
                "PyCon Panamá|PyCafés|Meetups|Python Route|Hacktoberfest o Hack Day|PyLadies Panamá|Talleres o cursos|Otras actividades|!Ninguna, pero conocía la comunidad|!No conocía Python Panamá",
            ),
            // Además de lo externo (horario, distancia, costo), incluye lo que
            // frena desde adentro: el nivel, la pena, la timidez, postergar. Verlo
            // escrito ayuda a reconocerlo y nos dice qué formatos hacen falta.
            question(
                "P20",
                "¿Qué te dificulta participar en actividades de la comunidad?",
                3,
                "Horarios de trabajo o estudio|Distancia o transporte|Costo de participar|Conexión a internet o equipo|Responsabilidades de cuidado|Accesibilidad del lugar o material|Nivel técnico de las actividades|Siento que no tengo el nivel|Creo que no tengo nada que aportar|Me da pena hacer preguntas|Me cuesta hablar con gente nueva|Lo dejo para después|No conozco a nadie que vaya|Idioma|Me entero tarde|No encuentro temas de interés|Otro motivo|!Nada me lo dificulta",
            ),
            question(
                "P21",
                "¿Qué te gustaría aprender y practicar con la comunidad?",
                3,
                "Primeros pasos con Python|Automatización de Excel e informes|Análisis y visualización de datos|Datos abiertos de Panamá|Desarrollo web y API|Aprendizaje automático|IA generativa y agentes|Pruebas y calidad de código|Despliegue y nube|Arduino, robótica o IoT|Contribuciones a código abierto|Python para docentes|Otro tema|!Ninguno por ahora",
            ),
            question(
                "P22",
                "¿Qué modalidad te resultaría más fácil?",
                1,
                "Presencial cerca de donde vivo|Presencial cerca de donde trabajo o estudio|Virtual en vivo|Contenido grabado o guías a mi ritmo|Cualquiera|No planeo participar",
            ),
            question(
                "P23",
                "¿Qué horarios te funcionan mejor para una sesión en vivo en hora de Panamá?",
                3,
                "Entre semana al mediodía|Entre semana de 6 a 8 p. m.|Entre semana desde las 8 p. m.|Sábado por la mañana|Sábado por la tarde|Domingo|Otro horario|!Ninguno",
            ),
            question(
                "P24",
                "¿Por dónde te enteraste de esta encuesta?",
                1,
                "Python Panamá o PyCon Panamá|Universidad, instituto o colegio|Empresa o equipo de trabajo|Otra comunidad tecnológica|LinkedIn|Instagram, Facebook, X o TikTok|Grupos de WhatsApp o Telegram|Amistades o colegas|Otro canal",
            ),
        ],
    },
];

const QUESTIONS: Record<string, SurveyQuestion> = Object.fromEntries(
    SURVEY_SECTIONS.flatMap((section) => section.questions).map((q) => [q.id, q]),
);

// Textos de las opciones elegidas. Las reglas comparan textos y no posiciones,
// para que reordenar una lista no cambie a quién se le muestra cada pregunta.
function picked(answers: Answers, id: string): string[] {
    const q = QUESTIONS[id];
    return (answers[id] ?? []).map((i) => q.options[i]?.label).filter(Boolean);
}

export const TIE = {
    lives: "Vivo en Panamá",
    commutes: "Estudio o trabajo en Panamá, pero vivo en otro país",
    diaspora: "Soy panameño/a y vivo en el exterior",
    online: "Participo en la comunidad Python Panamá desde otro país",
};
export const LAPSED = "Hace más de 12 meses";
// Opciones de P08 que indican trabajo. Una pasantía puede no tener ingresos,
// por eso P15 conserva «No hice trabajo remunerado con Python».
export const WORK_CONTEXTS = [
    "En el trabajo o una pasantía, en un rol técnico (programación, datos o sistemas)",
    "En el trabajo o una pasantía, como apoyo a otras tareas (informes, hojas de cálculo, procesos)",
];
// Quien trabaja por su cuenta o tiene negocio lo dice en P05; también ve P15.
export const SELF_EMPLOYED = "Trabajo de forma independiente o dirijo un negocio";

// Respuestas de P15 que indican trabajo remunerado (y por eso muestran P16).
export const PAID_FOR = [
    "Solo para organizaciones o clientes en Panamá",
    "Solo para organizaciones o clientes del exterior",
    "Para organizaciones o clientes en Panamá y del exterior",
    "Para mi propio negocio o producto",
];
const JOB_SEEKER = "Busco empleo";
const NO_PLANS = "No planeo participar";

// ── Reglas de visibilidad ─────────────────────────────────────────────────
// Quien dejó Python hace más de 12 meses no ve lo que pregunta por ese
// periodo; quien vive fuera no ve lo que supone vivir en Panamá. Lo que no se
// muestra tampoco se envía (ver cleanAnswers).

function isLapsed(answers: Answers): boolean {
    return picked(answers, "P03")[0] === LAPSED;
}

function tie(answers: Answers): string | undefined {
    return picked(answers, "P02")[0];
}

const HIDDEN_WHEN_LAPSED = new Set(["P07", "P08", "P09", "P10", "P11", "P12", "P13", "P14", "P15", "P18"]);

export function questionApplies(q: SurveyQuestion, answers: Answers): boolean {
    const lapsed = isLapsed(answers);
    if (q.id === "P25") return lapsed;
    if (lapsed && HIDDEN_WHEN_LAPSED.has(q.id)) return false;
    if (q.id === "P04") return tie(answers) === TIE.lives;
    if (q.id === "P23") return picked(answers, "P22")[0] !== NO_PLANS;
    if (q.id === "P15") {
        // Si P08 se respondió sin ningún contexto de trabajo y sin llegar al
        // tope, ya sabemos que no lo hubo, salvo que P05 diga que la persona
        // trabaja por su cuenta. Si llegó al tope, el trabajo pudo quedar fuera
        // por el límite, así que P15 se muestra.
        const contexts = answers.P08 ?? [];
        const work = picked(answers, "P08").some((label) => WORK_CONTEXTS.includes(label));
        const selfEmployed = picked(answers, "P05")[0] === SELF_EMPLOYED;
        return !contexts.length || contexts.length >= QUESTIONS.P08.max || work || selfEmployed;
    }
    if (q.id === "P16") {
        const paidFor = picked(answers, "P15")[0];
        return questionApplies(QUESTIONS.P15, answers) && paidFor !== undefined && PAID_FOR.includes(paidFor);
    }
    return true;
}

// Opciones ocultas según el perfil, por pregunta.
function hiddenOptions(q: SurveyQuestion, answers: Answers): Set<string> {
    const hidden = new Set<string>();
    const where = tie(answers);
    const abroad = where !== undefined && where !== TIE.lives;
    if (q.id === "P06" && isLapsed(answers)) hidden.add("Menos de 1 año");
    if (q.id === "P17" && picked(answers, "P05")[0] === JOB_SEEKER) hidden.add("No es una meta actual");
    if (q.id === "P19" && where === TIE.online) hidden.add("No conocía Python Panamá");
    if (q.id === "P22") {
        if (abroad) hidden.add("Presencial cerca de donde vivo");
        if (where === TIE.diaspora || where === TIE.online) hidden.add("Presencial cerca de donde trabajo o estudio");
    }
    return hidden;
}

// Posiciones (en q.options) de las opciones que se muestran.
export function visibleOptions(q: SurveyQuestion, answers: Answers): number[] {
    const hidden = hiddenOptions(q, answers);
    return q.options.flatMap((o, i) => (hidden.has(o.label) ? [] : [i]));
}

export function applicableQuestions(answers: Answers, sectionIndex?: number): SurveyQuestion[] {
    const sections = sectionIndex === undefined ? SURVEY_SECTIONS : [SURVEY_SECTIONS[sectionIndex]];
    return sections.flatMap((section) => section.questions).filter((q) => questionApplies(q, answers));
}

export function sectionApplies(sectionIndex: number, answers: Answers): boolean {
    return applicableQuestions(answers, sectionIndex).length > 0;
}

// Quita las respuestas de preguntas u opciones que ya no se muestran. Se repite
// hasta que no cambie nada, porque unas reglas dependen de otras (P05/P08 → P15 → P16,
// P05 → P17, P22 → P23).
export function cleanAnswers(answers: Answers): Answers {
    let current = answers;
    for (let round = 0; round < 5; round++) {
        const next: Answers = {};
        for (const [id, selection] of Object.entries(current)) {
            const q = QUESTIONS[id];
            if (!q || !questionApplies(q, current)) continue;
            const visible = new Set(visibleOptions(q, current));
            const kept = selection.filter((i) => visible.has(i));
            if (kept.length) next[id] = kept;
        }
        if (JSON.stringify(next) === JSON.stringify(current)) return next;
        current = next;
    }
    return current;
}

export function selectionHint(q: SurveyQuestion, required: boolean): string {
    const hint = q.max === 1 ? "Elige una opción" : `Elige hasta ${q.max}`;
    return `${hint} · ${required ? "Obligatoria" : "Opcional"}`;
}

// Aplica un clic sobre una opción y devuelve la nueva selección, o un error si
// se supera el máximo permitido (la selección anterior se conserva).
export function toggleOption(
    q: SurveyQuestion,
    current: number[],
    index: number,
): { selection: number[]; error?: string } {
    if (q.max === 1) return { selection: [index] };
    if (current.includes(index)) return { selection: current.filter((i) => i !== index) };
    const exclusive = q.options[index].exclusive;
    const kept = exclusive ? [] : current.filter((i) => !q.options[i].exclusive);
    if (q.max && kept.length >= q.max) {
        return { selection: current, error: `Ya elegiste ${q.max}. Desmarca una para cambiarla.` };
    }
    return { selection: [...kept, index].sort((a, b) => a - b) };
}

export type GateResult = { status: "ok" } | { status: "missing"; id: string } | { status: "ineligible" };

// P01–P03 son filtros: hay que responderlas todas, y una opción marcada con
// «#» (menor de edad, sin relación con Panamá, nunca ha usado Python) deja
// fuera de la encuesta. Quien dejó de usar Python hace más de 12 meses sigue.
export function checkEligibility(answers: Answers): GateResult {
    const gate = SURVEY_SECTIONS[0].questions;
    for (const q of gate) {
        if (!answers[q.id]?.length) return { status: "missing", id: q.id };
    }
    for (const q of gate) {
        if (answers[q.id].some((i) => q.options[i].blocks)) return { status: "ineligible" };
    }
    return { status: "ok" };
}

// Premios del sorteo: participa quien complete la encuesta y deje sus datos al
// final. Las bases están en SurveyContact.tsx (sección plegable). Hay 1 Arduino
// y 1 licencia; las camisetas y los stickers (byStock) se reparten según el
// inventario, a criterio de Python Panamá. La fecha del sorteo es RAFFLE_DATE_LABEL.
// featured: el premio mayor, que se destaca con una etiqueta. icon: Font Awesome.
export type Prize = { name: string; detail: string; icon: string; featured?: boolean; byStock?: boolean };

export const PRIZES: Prize[] = [
    { name: "Un Arduino", detail: "Premio mayor", icon: "fa-microchip", featured: true },
    { name: "Una licencia de JetBrains", detail: "IDE profesional, como PyCharm", icon: "fa-laptop-code" },
    { name: "Camisetas de PyCon Panamá", detail: "Edición 2026", icon: "fa-shirt", byStock: true },
    { name: "Stickers", detail: "Python Panamá y PyLadies", icon: "fa-note-sticky", byStock: true },
];

// Minutos estimados por sección, para mostrar cuánto falta.
export const SECTION_MINUTES = [1, 1, 2, 1, 2];

// Cierre de la encuesta: el 15 de enero de 2027 a medianoche, hora de Panamá
// (UTC−5, sin horario de verano). Debe coincidir con encuesta_estado_python_2027_config.cierre
// en Supabase, que rechaza los envíos posteriores.
export const SURVEY_CLOSES_AT = "2027-01-16T00:00:00-05:00";
export const SURVEY_CLOSES_LABEL = "15 de enero de 2027";

export function isSurveyClosed(now: Date = new Date()): boolean {
    return now.getTime() >= new Date(SURVEY_CLOSES_AT).getTime();
}

// Reglas del sorteo que se muestran en las bases. Los contactos se borran
// RETENTION_DAYS días después de entregar los premios (Supabase lo hace solo:
// ver _borrar_contactos_estado_python_2027).
export const RAFFLE_DATE_LABEL = "18 de enero de 2027";
export const RAFFLE_REPLY_DAYS = 7;
export const RETENTION_DAYS = 30;

// Contacto opcional, guardado aparte de las respuestas. Solo sirve para el
// sorteo: los resultados no se envían por correo a quienes participan.
export type Contact = { name: string; email: string; raffle: boolean };

export const EMPTY_CONTACT: Contact = { name: "", email: "", raffle: false };

export type ContactErrors = Partial<Record<"name" | "email", string>>;

// Solo un correo: usuario@dominio.ext. El usuario admite letras, números y
// . _ % + - (sin empezar con + o -, que una hoja de cálculo leería como
// fórmula, ni empezar, terminar o repetir el punto); el dominio, partes de
// letras, números y guiones separadas por puntos; la extensión, solo letras
// (2 o más). Así no pasan textos sueltos («ana»), números («12345») ni
// casi-correos («ana@gmail», «ana@123.45», «ana..p@gmail.com»). Debe
// coincidir con _guardar_contacto_estado_python_2027 en Supabase.
const EMAIL_RE =
    /^[A-Za-z0-9_%][A-Za-z0-9_%+-]*(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

// Nombre: letras (con tildes y diéresis), espacios, apóstrofo, guion y punto,
// empezando por una letra. Igual que en Supabase: nada de fórmulas, HTML,
// números ni caracteres invisibles.
const NAME_RE = /^\p{L}[\p{L} '’.-]*$/u;

export function isEmail(value: string): boolean {
    return value.length <= 254 && EMAIL_RE.test(value);
}

// Mientras se escribe: un correo nunca lleva espacios, así que se quitan.
export function cleanEmailInput(value: string): string {
    return value.replace(/\s+/g, "");
}

export function emailError(value: string): string | undefined {
    const email = value.trim();
    if (!email) return "Escribe tu correo electrónico.";
    if (!email.includes("@")) return "Escribe un correo con @, por ejemplo nombre@gmail.com.";
    if (!isEmail(email)) return "Revisa el correo: debe verse como nombre@dominio.com.";
    return undefined;
}

// NFC: «José» escrito con el acento aparte queda igual que con «é».
function normalizeName(name: string): string {
    return name.normalize("NFC").trim().replace(/\s+/g, " ");
}

// Los datos son opcionales. El nombre y el correo solo se muestran (y solo se
// validan) cuando la persona marca el sorteo; sin marcarlo no se envía
// contacto aunque haya texto en los campos (ver hasContact).
export function validateContact(contact: Contact): ContactErrors {
    if (!contact.raffle) return {};
    const name = normalizeName(contact.name);
    const email = contact.email.trim();
    const errors: ContactErrors = {};
    if (!name) errors.name = "Escribe tu nombre y apellido.";
    else if (!/^\S+ \S/.test(name)) errors.name = "Escribe también tu apellido.";
    else if (name.length > 150) errors.name = "El nombre admite un máximo de 150 caracteres.";
    else if (!NAME_RE.test(name)) errors.name = "Escribe tu nombre solo con letras (puedes usar espacios, guiones y apóstrofos).";
    const problem = emailError(email);
    if (problem) errors.email = problem;
    return errors;
}

export function hasContact(contact: Contact): boolean {
    return Boolean(normalizeName(contact.name) && isEmail(contact.email.trim()) && contact.raffle);
}

export type ContactPayload = {
    nombre: string;
    email: string;
    sorteo: true;
};

// Contacto para Supabase. La mayoría de edad no se envía: la garantiza P01,
// que el servidor valida antes de guardar el contacto.
export function buildContact(contact: Contact): ContactPayload | null {
    if (!hasContact(contact)) return null;
    return {
        nombre: normalizeName(contact.name),
        email: contact.email.trim(),
        sorteo: true,
    };
}

// Respuesta de submit_estado_python_2027: {"ok": true} o {"ok": false,
// "error": "..."}. Los rechazos no llegan como error de red para que el
// servidor pueda registrar el incidente; aquí se convierten en error.
// Devuelve el mensaje del rechazo, o null si el envío se guardó.
export function submissionRejection(data: unknown): string | null {
    if (typeof data === "object" && data !== null && "ok" in data && data.ok === true) return null;
    const error = typeof data === "object" && data !== null && "error" in data ? data.error : undefined;
    return typeof error === "string" && error ? error : "Envío no válido";
}

// Versión del cuestionario que se guarda con cada envío.
export const SURVEY_VERSION = "2027-piloto-0.9";

export type Submission = {
    version: string;
    respuestas: Record<string, string[]>;
    contacto: ContactPayload | null;
};

// Arma el envío para submit_estado_python_2027 con todas las preguntas
// respondidas, filtros incluidos (edad, relación con Panamá y último uso).
// Solo viaja lo que la persona pudo ver: cleanAnswers descarta respuestas de
// preguntas u opciones que dejaron de aplicar. Van los textos de las opciones.
export function buildSubmission(answers: Answers, contact: Contact): Submission {
    const respuestas: Record<string, string[]> = {};
    const clean = cleanAnswers(answers);
    for (const q of applicableQuestions(clean)) {
        const selected = clean[q.id];
        if (selected?.length) respuestas[q.id] = selected.map((i) => q.options[i].label);
    }
    return {
        version: SURVEY_VERSION,
        respuestas,
        contacto: buildContact(contact),
    };
}
