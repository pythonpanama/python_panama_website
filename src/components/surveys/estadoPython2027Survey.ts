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
    title: string;
    // El título es una línea de Python («import tú») y se muestra con letra de código.
    codeTitle?: boolean;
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
        title: "import tú",
        codeTitle: true,
        description:
            "Empecemos con tres preguntas rápidas. Menos tiempo que un pip install, prometido.",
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
        title: "tú.experiencia",
        codeTitle: true,
        description:
            "Un poco sobre ti y tu camino con Python. Cuenta todo: clases, proyectos por tu cuenta y trabajo. Aquí no hay SyntaxError.",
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
            // voluntariado. Las cuatro primeras son trabajo (ver WORK_CONTEXTS).
            question(
                "P08",
                "¿En qué contextos usaste más Python en los últimos 12 meses?",
                3,
                "En el trabajo o una pasantía, en un rol técnico (programación, datos o sistemas)|En el trabajo o una pasantía, como apoyo a otras tareas (informes, hojas de cálculo, procesos)|Con clientes, como independiente|En mi propio negocio o emprendimiento|En clases o cursos|En mi tesis, investigación o proyecto de grado|Enseñando a otras personas|En proyectos personales o para practicar|En hackatones, retos o competencias|En proyectos de código abierto|En voluntariado o proyectos para la comunidad|Otro contexto",
            ),
        ],
    },
    {
        // Tercera línea de la serie: import tú → tú.experiencia → tú.usa(python).
        title: "tú.usa(python)",
        codeTitle: true,
        description:
            "Piensa en los últimos 12 meses. Cuenta todo, aunque no seas programador/a: los ejercicios de práctica y los scripts para tus informes también valen. Todo el mundo empezó con un print(\"Hola, mundo\").",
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
                "Aprender a programar|Automatizar tareas o trabajar con hojas de cálculo|Desarrollar sitios web o API|Analizar o visualizar datos|Mover y transformar datos entre sistemas (ETL)|Entrenar modelos de aprendizaje automático|Crear aplicaciones con IA generativa (chatbots, asistentes o agentes)|Administrar sistemas o infraestructura|Probar software o hacer control de calidad|Enseñar|Investigar o hacer cálculo científico|Programar dispositivos o robots|Otra actividad",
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
        ],
    },
    {
        // Cuarta línea de la serie: el trabajo de hoy y el que se busca.
        title: "tú.carrera",
        codeTitle: true,
        description:
            "Tu trabajo con Python y lo que te ayudaría a crecer. Si hoy no trabajas con Python, también queremos saber qué te ayudaría. No revisamos currículums, prometido.",
        questions: [
            question(
                "P15",
                "En los últimos 12 meses, ¿para quién realizaste trabajo remunerado con Python?",
                1,
                "Solo para organizaciones o clientes en Panamá|Solo para organizaciones o clientes del exterior|Para organizaciones o clientes en Panamá y del exterior|Para mi propio negocio o producto|No hice trabajo remunerado con Python|Prefiero no responder",
            ),
            question(
                "P16",
                "¿En qué sector usaste más Python en ese trabajo?",
                1,
                "Tecnología o telecomunicaciones|Banca, seguros o finanzas|Logística, transporte marítimo, puertos o Canal|Comercio o distribución|Consultoría o servicios profesionales (legal, contable, auditoría)|Educación o investigación|Gobierno o servicios públicos|Organismos internacionales u ONG|Salud|Turismo|Energía o construcción|Agroindustria o ambiente|Otro sector|Prefiero no responder",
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
        title: "Aprendizaje y comunidad",
        description: "Puedes responder aunque nunca hayas participado en una actividad de Python Panamá.",
        questions: [
            question(
                "P18",
                "¿Cómo aprendiste Python principalmente en los últimos 12 meses?",
                3,
                "Clases en colegio, instituto o universidad|Cursos en línea|Videos o transmisiones|Documentación, libros o artículos|Asistentes de IA|Proyectos propios o del trabajo|Comunidades, talleres o mentoría|Otra vía|!No estudié Python en ese periodo",
            ),
            question(
                "P19",
                "¿En qué actividades de Python Panamá participaste más en los últimos 12 meses?",
                3,
                "PyCon Panamá|PyCafés|Meetups|Python Route|Talleres o jornadas de código abierto|Otras actividades|!En ninguna, aunque conocía la comunidad|!No conocía Python Panamá",
            ),
            question(
                "P20",
                "¿Qué te dificulta participar en actividades de la comunidad?",
                3,
                "Horarios de trabajo o estudio|Distancia o transporte|Costo de participar|Conexión a internet o equipo|Responsabilidades de cuidado|Falta de accesibilidad|Nivel técnico de las actividades|Idioma|Me entero tarde|No encuentro temas de interés|Otro motivo|!Nada me lo dificulta",
            ),
            question(
                "P21",
                "¿Qué te gustaría practicar en los próximos seis meses?",
                3,
                "Primeros pasos con Python|Automatización de Excel e informes|Análisis y visualización de datos|Datos abiertos de Panamá|Desarrollo web y API|IA y aprendizaje automático|Pruebas y calidad de código|Despliegue y nube|Contribuciones a código abierto|Python para docentes|Otro tema|!Ninguno por ahora",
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
                "Entre semana al mediodía|Entre semana después de las 6 p. m.|Sábado por la mañana|Sábado por la tarde|Domingo|Otro horario|!Ninguno",
            ),
            question(
                "P24",
                "¿Por dónde te enteraste de esta encuesta?",
                1,
                "Python Panamá o PyCon Panamá|Universidad, instituto o colegio|Empresa o equipo de trabajo|Otra comunidad tecnológica|Redes sociales|Amistades o colegas|Otro canal",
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
// Opciones de P08 que indican trabajo. Una pasantía o un emprendimiento pueden
// no tener ingresos, así que solo CLIENT_WORK confirma que hubo trabajo pagado.
export const WORK_CONTEXTS = [
    "En el trabajo o una pasantía, en un rol técnico (programación, datos o sistemas)",
    "En el trabajo o una pasantía, como apoyo a otras tareas (informes, hojas de cálculo, procesos)",
    "Con clientes, como independiente",
    "En mi propio negocio o emprendimiento",
];
const CLIENT_WORK = "Con clientes, como independiente";

// Respuestas de P15 que indican trabajo remunerado (y por eso muestran P16).
export const PAID_FOR = [
    "Solo para organizaciones o clientes en Panamá",
    "Solo para organizaciones o clientes del exterior",
    "Para organizaciones o clientes en Panamá y del exterior",
    "Para mi propio negocio o producto",
];
const JOB_SEEKER = "Busco empleo";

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
    if (q.id === "P15") {
        // Si P08 se respondió sin ningún contexto de trabajo y sin llegar al
        // tope, ya sabemos que no lo hubo. Si llegó al tope, el trabajo pudo
        // quedar fuera por el límite, así que P15 se muestra.
        const contexts = answers.P08 ?? [];
        const work = picked(answers, "P08").some((label) => WORK_CONTEXTS.includes(label));
        return !contexts.length || contexts.length >= QUESTIONS.P08.max || work;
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
    if (q.id === "P15" && picked(answers, "P08").includes(CLIENT_WORK)) {
        hidden.add("No hice trabajo remunerado con Python");
    }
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
// hasta que no cambie nada, porque unas reglas dependen de otras (P08 → P15 → P16,
// P05 → P17).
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
// final. La cantidad de cada premio y las bases están por definir.
// featured: el premio mayor, que se destaca con una etiqueta. icon: Font Awesome.
export type Prize = { name: string; detail: string; icon: string; featured?: boolean };

export const PRIZES: Prize[] = [
    { name: "Un Arduino", detail: "Premio mayor", icon: "fa-microchip", featured: true },
    { name: "Una licencia de JetBrains", detail: "IDE profesional, como PyCharm", icon: "fa-laptop-code" },
    { name: "Camisetas de PyCon Panamá", detail: "Edición 2026", icon: "fa-shirt" },
    { name: "Stickers", detail: "Python Panamá y PyLadies", icon: "fa-note-sticky" },
];

// Minutos estimados por sección, para mostrar cuánto falta.
export const SECTION_MINUTES = [1, 1, 2, 1, 2];

// Contacto opcional, guardado aparte de las respuestas. Cada persona elige por
// separado participar en el sorteo y recibir los resultados.
export type Contact = { name: string; email: string; raffle: boolean; results: boolean };

export const EMPTY_CONTACT: Contact = { name: "", email: "", raffle: false, results: false };

export type ContactErrors = Partial<Record<keyof Contact | "purpose", string>>;

function normalizeName(name: string): string {
    return name.trim().replace(/\s+/g, " ");
}

// Los datos son opcionales: si se deja todo en blanco no hay error. Si se
// empieza a llenarlos, deben estar completos.
export function validateContact(contact: Contact): ContactErrors {
    const name = normalizeName(contact.name);
    const email = contact.email.trim();
    const touched = Boolean(name || email || contact.raffle || contact.results);
    if (!touched) return {};
    const errors: ContactErrors = {};
    if (!name) errors.name = "Escribe tu nombre y apellido.";
    else if (!/^\S+ \S/.test(name)) errors.name = "Escribe también tu apellido.";
    else if (name.length > 150) errors.name = "El nombre admite un máximo de 150 caracteres.";
    if (!email) errors.email = "Escribe tu correo electrónico.";
    else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Revisa el correo: parece incompleto.";
    }
    if (!contact.raffle && !contact.results) {
        errors.purpose = "Marca al menos una opción: el sorteo o los resultados.";
    }
    return errors;
}

export function hasContact(contact: Contact): boolean {
    return Boolean(normalizeName(contact.name) && contact.email.trim() && (contact.raffle || contact.results));
}

export type ContactPayload = {
    nombre: string;
    email: string;
    sorteo: boolean;
    resultados: boolean;
    mayor_de_edad: true;
};

// Contacto para Supabase. La mayoría de edad la confirma P01: los menores no
// llegan a enviar la encuesta.
export function buildContact(contact: Contact): ContactPayload | null {
    if (!hasContact(contact)) return null;
    return {
        nombre: normalizeName(contact.name),
        email: contact.email.trim(),
        sorteo: contact.raffle,
        resultados: contact.results,
        mayor_de_edad: true,
    };
}

// Versión del cuestionario que se guarda con cada envío.
export const SURVEY_VERSION = "2027-piloto-0.4";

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
