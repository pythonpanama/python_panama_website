// Datos y validación de la inscripción de voluntariado (/quiero-ayudar).
// Las mismas reglas están en supabase/voluntariado.sql: si cambias un id,
// actualiza y aplica también ese archivo.
import { buildContact, validateContact } from "../surveys/estadoPython2027Survey.ts";

// Dos convocatorias al año, en meses completos y hora de Panamá.
export const CALLS = [
    { semester: 1, months: "Diciembre y enero" },
    { semester: 2, months: "Junio y julio" },
] as const;

// Panamá está siempre en UTC-5, sin horario de verano.
function panamaMonth(now: Date) {
    const local = new Date(now.getTime() - 5 * 3600 * 1000);
    return { month: local.getUTCMonth() + 1, year: local.getUTCFullYear() };
}

// Semestre de la convocatoria abierta, o null si están cerradas.
// Debe coincidir con _convocatoria_voluntariado en supabase/voluntariado.sql.
export function openSemester(now: Date): 1 | 2 | null {
    const { month } = panamaMonth(now);
    if (month === 12 || month === 1) return 1;
    return month === 6 || month === 7 ? 2 : null;
}

// Próxima apertura cuando las inscripciones están cerradas.
export function nextOpening(now: Date): string {
    const { month, year } = panamaMonth(now);
    return `1 de ${month < 6 ? "junio" : "diciembre"} de ${year}`;
}

// Lo que la persona debe saber antes de inscribirse.
export const STEPS = [
    { title: "Te inscribes", text: "Llenas el formulario y eliges en qué te gustaría ayudar." },
    { title: "Conversamos", text: "Te escribimos por correo y agendamos una reunión." },
    { title: "Colaboras", text: "Acordamos una tarea y la haces junto al equipo." },
];

export const BENEFITS = [
    { title: "Experiencia", text: "Participas en eventos y proyectos reales." },
    { title: "Aprendizaje", text: "Aprendes a organizar, enseñar, comunicar o programar." },
    { title: "Contactos", text: "Conoces a otras personas que usan Python." },
    { title: "Impacto", text: "Ayudas a que más personas aprendan Python." },
];

type Commitment = { title: string; text: string; link?: { text: string; href: string } };

export const COMMITMENT: Commitment[] = [
    { title: "Tienes 18 años o más", text: "Por ahora no aceptamos menores de edad." },
    { title: "Cumples tu tarea", text: "Avisa con tiempo si no puedes." },
    { title: "Nos cuidamos", text: "Seguimos nuestro", link: { text: "Código de Conducta", href: "/codigo-de-conducta" } },
    { title: "Es voluntario", text: "Todos donamos nuestro tiempo." },
];

// Qué se hace en cada área, según la convocatoria. Sin texto para un semestre,
// el área no se ofrece en él (Python Route es del primero).
type Area = { id: string; name: string; tasks: Partial<Record<1 | 2, string>> };

export const AREAS: Area[] = [
    { id: "eventos", name: "Organizar eventos", tasks: {
        1: "Ayudas a preparar PyCafés y talleres: lugar, registro y bienvenida.",
        2: "Apoyas en PyCon Panamá: registro, orientación, logística y atención a los asistentes.",
    } },
    { id: "ensenar", name: "Enseñar y acompañar", tasks: {
        1: "Resuelves dudas y acompañas a quienes empiezan con Python.",
        2: "Apoyas en los talleres de PyCon Panamá: resuelves dudas y acompañas la práctica.",
    } },
    { id: "conferencistas", name: "Apoyar a conferencistas", tasks: {
        1: "Los recibes, los presentas y ayudas con el sonido, el proyector y las preguntas.",
        2: "Los acompañas en PyCon Panamá: presentación, tiempos, sonido, transmisión y preguntas.",
    } },
    { id: "web", name: "Mejorar nuestros sitios web", tasks: {
        1: "Programas, corriges errores o compruebas que todo funcione.",
        2: "Programas, corriges errores o pruebas el sitio de PyCon Panamá.",
    } },
    { id: "contenido", name: "Crear contenido", tasks: {
        1: "Tomas fotos, grabas o editas videos, diseñas, escribes o publicas en redes.",
        2: "Difundes PyCon Panamá con fotos, videos, diseños, textos y publicaciones en redes.",
    } },
    { id: "python-route", name: "Apoyar Python Route", tasks: {
        1: "Preparas materiales o acompañas talleres fuera de la capital.",
    } },
];

export const AVAILABILITY = [
    { id: "diario", name: "Todos los días" },
    { id: "entre-semana-dia", name: "De lunes a viernes, durante el día" },
    { id: "entre-semana-noche", name: "De lunes a viernes, por la noche" },
    { id: "fines-de-semana", name: "Sábados y domingos" },
    { id: "ocasional", name: "Solo en algunas fechas" },
    { id: "flexible", name: "Tengo horario flexible" },
];

export const areasFor = (semester: 1 | 2) => AREAS.filter(({ tasks }) => tasks[semester]);

// Debe coincidir con el borrado automático de supabase/voluntariado.sql.
export const RETENTION_MONTHS = 12;

// Áreas que se pueden elegir como máximo; el mismo límite de la tabla.
export const AREAS_MAX = 2;

// Largo máximo de «¿Qué sabes hacer?»; el mismo de la tabla.
export const SKILLS_MAX = 300;

export type Volunteer = {
    areas: string[];
    name: string;
    email: string;
    city: string;
    availability: string;
    skills: string;
    adult: boolean;
    consent: boolean;
};

export const EMPTY_VOLUNTEER: Volunteer = { areas: [], name: "", email: "", city: "", availability: "", skills: "", adult: false, consent: false };

export type VolunteerErrors = Partial<Record<keyof Volunteer, string>>;

const CITY_RE = /^\p{L}[\p{L} '’.,-]*$/u;
const cleanText = (text: string) => text.normalize("NFC").trim().replace(/\s+/g, " ");

export function validateVolunteer(data: Volunteer): VolunteerErrors {
    const errors: VolunteerErrors = {};
    if (!data.areas.length) errors.areas = "Elige al menos un área.";
    else if (data.areas.length > AREAS_MAX) errors.areas = `Elige ${AREAS_MAX} áreas como máximo.`;
    // Mismas reglas de nombre y correo que el contacto de la encuesta.
    const contact = validateContact({ name: data.name, email: data.email, raffle: true });
    if (contact.name) errors.name = contact.name;
    if (contact.email) errors.email = contact.email;
    const city = cleanText(data.city);
    if (!city) errors.city = "Escribe tu ciudad.";
    else if (city.length < 2 || city.length > 100 || !CITY_RE.test(city)) errors.city = "Escribe tu ciudad solo con letras.";
    if (!data.availability) errors.availability = "Elige tu disponibilidad.";
    if (cleanText(data.skills).length > SKILLS_MAX) errors.skills = `Usa ${SKILLS_MAX} caracteres como máximo.`;
    if (!data.adult) errors.adult = "Marca esta casilla para poder inscribirte.";
    if (!data.consent) errors.consent = "Marca esta casilla para poder inscribirte.";
    return errors;
}

export function buildVolunteer(data: Volunteer) {
    const contact = buildContact({ name: data.name, email: data.email, raffle: true });
    return {
        nombre: contact?.nombre,
        email: contact?.email,
        ciudad: cleanText(data.city),
        areas: data.areas,
        disponibilidad: data.availability,
        habilidades: cleanText(data.skills) || null,
        mayor_de_edad_y_conducta: data.adult,
        acepta_uso_datos: data.consent,
    };
}
