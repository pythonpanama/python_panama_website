// Cuestionario del piloto «Estado de Python en Panamá 2027» (versión 0.2).
// La ficha del proyecto, el plan del piloto y la propuesta de análisis viven en
// el repositorio interno de coordinación. Si cambias una pregunta o una opción,
// actualiza también allí el registro de versiones: los códigos P01–P24 deben
// conservarse para comparar ediciones.

export type SurveyOption = { label: string; exclusive?: boolean };

export type SurveyQuestion = {
    id: string;
    label: string;
    // 1 = una opción; 0 = todas las que correspondan; n > 1 = hasta n opciones.
    max: number;
    options: SurveyOption[];
};

export type SurveySection = {
    title: string;
    description: string;
    questions: SurveyQuestion[];
};

export type Answers = Record<string, number[]>;

// Las opciones que empiezan con «!» son excluyentes: al marcarlas se desmarcan
// las demás, y viceversa.
function question(id: string, label: string, max: number, options: string): SurveyQuestion {
    return {
        id,
        label,
        max,
        options: options.split("|").map((option) =>
            option.startsWith("!") ? { label: option.slice(1), exclusive: true } : { label: option },
        ),
    };
}

export const SURVEY_SECTIONS: SurveySection[] = [
    {
        title: "Antes de empezar",
        description:
            "Tres preguntas rápidas para confirmar que la encuesta es para ti. Son las únicas obligatorias: el resto puedes saltarlo si no aplica.",
        questions: [
            question("P01", "¿Tienes 18 años o más?", 1, "Sí|No|Prefiero no responder"),
            question("P02", "¿Vives, estudias o trabajas actualmente en Panamá?", 1, "Sí|No"),
            question(
                "P03",
                "En los últimos 12 meses, ¿has escrito, modificado o ejecutado código en Python, aunque haya sido en una clase o tutorial?",
                1,
                "Sí|No|No estoy seguro/a",
            ),
        ],
    },
    {
        title: "Tu experiencia",
        description: "Incluye lo que haces en clases, por tu cuenta y en el trabajo.",
        questions: [
            question(
                "P04",
                "¿Dónde resides habitualmente?",
                1,
                "Bocas del Toro|Coclé|Colón|Chiriquí|Darién|Herrera|Los Santos|Panamá|Panamá Oeste|Veraguas|Comarca Emberá-Wounaan|Comarca Guna Yala|Comarca Naso Tjër Di|Comarca Ngäbe-Buglé|Comarca Guna de Madugandí|Comarca Guna de Wargandí|Otra zona de Panamá|Fuera de Panamá|Prefiero no responder",
            ),
            question(
                "P05",
                "¿Qué haces actualmente?",
                0,
                "Estudio en una institución educativa|Aprendo por mi cuenta|Trabajo por cuenta ajena|Trabajo de forma independiente o dirijo un negocio|Enseño o investigo|Busco empleo|Otra situación",
            ),
            question(
                "P06",
                "¿Cuánto tiempo llevas usando Python?",
                1,
                "Menos de 1 año|De 1 a menos de 3 años|De 3 a menos de 6 años|De 6 a menos de 11 años|11 años o más",
            ),
            question("P07", "¿Es Python tu lenguaje de programación principal?", 1, "Sí|No|No tengo uno principal"),
            question(
                "P08",
                "¿En qué contextos usaste Python en los últimos 12 meses?",
                0,
                "Trabajo remunerado|Estudios o formación|Docencia o investigación|Proyectos personales|Código abierto o voluntariado|Otro contexto",
            ),
        ],
    },
    {
        title: "Cómo usas Python",
        description:
            "Piensa en los últimos 12 meses. Si estás empezando, también cuentan los ejercicios de práctica.",
        questions: [
            question(
                "P09",
                "¿Con qué frecuencia usaste Python?",
                1,
                "Todos o casi todos los días|Algunas veces por semana|Algunas veces al mes|Con menos frecuencia",
            ),
            question(
                "P10",
                "¿A qué actividad dedicaste más tiempo con Python?",
                1,
                "Aprender a programar|Automatizar tareas o trabajar con hojas de cálculo|Desarrollar sitios web o API|Analizar o visualizar datos|Construir procesos de datos|Crear modelos de aprendizaje automático o aplicaciones de IA|Administrar sistemas o infraestructura|Probar software|Enseñar|Investigar o hacer cálculo científico|Programar dispositivos o robots|Otra actividad",
            ),
            question(
                "P11",
                "¿Qué herramientas o bibliotecas utilizaste?",
                0,
                "Django|Flask|FastAPI|pandas|NumPy|Polars|Matplotlib o seaborn|scikit-learn|PyTorch o TensorFlow|Streamlit|openpyxl|pytest|Otras|!No utilicé herramientas ni bibliotecas de terceros|!No sé",
            ),
            question(
                "P12",
                "¿Dónde escribiste o ejecutaste código?",
                0,
                "VS Code|PyCharm|Jupyter Notebook o JupyterLab|Google Colab|IDLE|Terminal o consola interactiva|Otro entorno",
            ),
            question(
                "P13",
                "¿Cómo gestionaste paquetes o entornos?",
                0,
                "pip|venv o virtualenv|uv|Conda|Poetry|Otro método|!No gestioné paquetes ni entornos|!No sé",
            ),
            question(
                "P14",
                "¿Para qué usaste asistentes de IA al programar con Python?",
                0,
                "Entender conceptos o código|Generar código|Corregir errores|Escribir pruebas|Documentar o revisar código|Otra tarea|!No usé asistentes de IA",
            ),
        ],
    },
    {
        title: "Python y el trabajo",
        description: "Nos interesa tanto tu experiencia laboral como lo que buscas en Panamá.",
        questions: [
            question(
                "P15",
                "En los últimos 12 meses, ¿para quién realizaste trabajo remunerado con Python?",
                1,
                "Solo para organizaciones o clientes en Panamá|Solo para organizaciones o clientes del exterior|Para ambos|Por cuenta propia, sin clientes directos|No hice trabajo remunerado con Python|Prefiero no responder",
            ),
            question(
                "P16",
                "¿En qué sector usaste más Python en ese trabajo?",
                1,
                "Tecnología o telecomunicaciones|Banca, seguros o finanzas|Logística, transporte marítimo, puertos o Canal|Comercio o distribución|Educación o investigación|Gobierno o servicios públicos|Salud|Turismo|Agroindustria o ambiente|Otro sector|Prefiero no responder",
            ),
            question(
                "P17",
                "¿Qué te ayudaría más a conseguir o mejorar un trabajo con Python en Panamá?",
                2,
                "Pasantías o primeras oportunidades|Vacantes con requisitos claros|Práctica de entrevistas|Inglés técnico|Proyectos para mi portafolio|Mentoría profesional|Conocer empresas que usan Python|Otra cosa|!No es una meta actual",
            ),
        ],
    },
    {
        title: "Aprendizaje y comunidad",
        description: "Puedes responder aunque nunca hayas participado en una actividad de Python Panamá.",
        questions: [
            question(
                "P18",
                "¿Cómo aprendiste Python en los últimos 12 meses?",
                0,
                "Clases en colegio, instituto o universidad|Cursos en línea|Videos o transmisiones|Documentación, libros o artículos|Asistentes de IA|Proyectos propios o del trabajo|Comunidades, talleres o mentoría|Otra vía|!No estudié Python en ese periodo",
            ),
            question(
                "P19",
                "¿En qué actividades de Python Panamá participaste en los últimos 12 meses?",
                0,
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
                "¿Qué horarios te funcionan para una sesión en vivo en hora de Panamá?",
                0,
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

// P16 solo aplica si P15 indica trabajo remunerado (sus cuatro primeras opciones).
export function sectorApplies(answers: Answers): boolean {
    const work = answers.P15?.[0];
    return work !== undefined && work < 4;
}

export function selectionHint(q: SurveyQuestion, required: boolean): string {
    const hint = q.max === 1 ? "Elige una opción" : q.max ? `Elige hasta ${q.max}` : "Marca todas las que correspondan";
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

// P01–P03 son filtros: cada una necesita un «Sí» (primera opción) para continuar.
export function checkEligibility(answers: Answers): GateResult {
    for (const q of SURVEY_SECTIONS[0].questions) {
        const answer = answers[q.id];
        if (!answer?.length) return { status: "missing", id: q.id };
        if (answer[0] !== 0) return { status: "ineligible" };
    }
    return { status: "ok" };
}

// Obsequios: participan quienes dejen sus datos y envíen la encuesta.
// La cantidad de cada obsequio y las bases del sorteo están por definir.
export const PRIZES = [
    { name: "Un Arduino", detail: "Premio mayor del sorteo" },
    { name: "Camisetas de PyCon Panamá", detail: "Python Panamá" },
    { name: "Stickers", detail: "Python Panamá y PyLadies" },
];

// Minutos estimados por sección, para mostrar cuánto falta.
export const SECTION_MINUTES = [1, 1, 2, 1, 2];

export type Contact = { name: string; email: string; consent: boolean };

export const EMPTY_CONTACT: Contact = { name: "", email: "", consent: false };

// Los datos de contacto son opcionales. Si se empieza a llenarlos, hacen falta
// el nombre, un correo válido y el consentimiento. Devuelve los errores por campo.
export function validateContact(contact: Contact): Partial<Record<keyof Contact, string>> {
    const name = contact.name.trim();
    const email = contact.email.trim();
    if (!name && !email && !contact.consent) return {};
    const errors: Partial<Record<keyof Contact, string>> = {};
    if (!name) errors.name = "Escribe tu nombre para entregarte el obsequio.";
    else if (name.length > 150) errors.name = "El nombre admite un máximo de 150 caracteres.";
    if (!email) errors.email = "Escribe tu correo para avisarte si ganas.";
    else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Revisa el correo: parece incompleto.";
    }
    if (!contact.consent) errors.consent = "Marca la casilla para participar por los obsequios.";
    return errors;
}

export function hasContact(contact: Contact): boolean {
    return Boolean(contact.name.trim() && contact.email.trim() && contact.consent);
}

// Versión del cuestionario que se guarda con cada envío.
export const SURVEY_VERSION = "2027-piloto-0.3";

export type Submission = {
    version: string;
    respuestas: Record<string, string[]>;
    contacto: { nombre: string; email: string; consentimiento: true } | null;
};

// Arma el envío para submit_estado_python_2027. P01–P03 son filtros y no se
// envían; P16 solo si aplica. Las respuestas van como textos de las opciones.
export function buildSubmission(answers: Answers, contact: Contact): Submission {
    const respuestas: Record<string, string[]> = {};
    for (const section of SURVEY_SECTIONS.slice(1)) {
        for (const q of section.questions) {
            const selected = answers[q.id];
            if (!selected?.length) continue;
            if (q.id === "P16" && !sectorApplies(answers)) continue;
            respuestas[q.id] = selected.map((i) => q.options[i].label);
        }
    }
    return {
        version: SURVEY_VERSION,
        respuestas,
        contacto: hasContact(contact)
            ? { nombre: contact.name.trim(), email: contact.email.trim(), consentimiento: true }
            : null,
    };
}
