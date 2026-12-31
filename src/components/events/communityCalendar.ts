// Calendario público de la comunidad (/calendario). Solo van fechas confirmadas.
// Para agregar o mover una, edita PYCAFE_DATES, OTHER_EVENTS o HOLIDAYS y reemplaza
// también el PDF de public/calendario/.
export const CALENDAR_YEAR = 2027;

export type CalendarKind = "pycon" | "meetup" | "pycafe" | "externa" | "feriado";

export type CalendarEntry = {
    // Fechas en formato AAAA-MM-DD; «end» solo si dura más de un día.
    start: string;
    end?: string;
    kind: CalendarKind;
    title: string;
    detail?: string;
    url?: string;
};

export const KIND_LABELS: Record<CalendarKind, string> = {
    pycon: "PyCon Panamá",
    meetup: "Python Meetup",
    pycafe: "PyCafé",
    externa: "Conferencia internacional",
    feriado: "Feriado nacional",
};

const PYCAFE_DATES = [
    "2027-01-16", "2027-01-30", "2027-02-13", "2027-02-27", "2027-03-20", "2027-04-03",
    "2027-04-17", "2027-05-08", "2027-05-22", "2027-06-05", "2027-06-26", "2027-07-10",
    "2027-07-24", "2027-08-07", "2027-08-21", "2027-09-04", "2027-09-18", "2027-10-02",
    "2027-10-16", "2027-10-30", "2027-11-13", "2027-12-04",
];

const byDate = (a: CalendarEntry, b: CalendarEntry) => a.start.localeCompare(b.start);

const OTHER_EVENTS: CalendarEntry[] = [
    { start: "2027-04-21", kind: "meetup", title: "Python Meetup", detail: "Sede y hora por anunciar" },
    {
        start: "2027-05-12",
        end: "2027-05-18",
        kind: "externa",
        title: "PyCon US 2027",
        detail: "Long Beach, Estados Unidos",
        url: "https://us.pycon.org/2027/",
    },
    {
        start: "2027-08-26",
        end: "2027-08-29",
        kind: "externa",
        title: "PyCon Latam 2027",
        detail: "Punta Cana, República Dominicana",
        url: "https://www.pylatam.org/",
    },
    { start: "2027-09-22", kind: "meetup", title: "Python Meetup", detail: "Sede y hora por anunciar" },
    {
        start: "2027-10-22",
        end: "2027-10-23",
        kind: "pycon",
        title: "PyCon Panamá 2027",
        detail: "Sede por anunciar",
    },
];

export const EVENTS: CalendarEntry[] = [
    ...PYCAFE_DATES.map((start): CalendarEntry => ({ start, kind: "pycafe", title: "PyCafé" })),
    ...OTHER_EVENTS,
].sort(byDate);

export const HOLIDAYS: CalendarEntry[] = [
    { start: "2027-01-01", kind: "feriado", title: "Año Nuevo" },
    { start: "2027-01-09", kind: "feriado", title: "Día de los Mártires" },
    { start: "2027-02-09", kind: "feriado", title: "Martes de Carnaval" },
    { start: "2027-03-26", kind: "feriado", title: "Viernes Santo" },
    { start: "2027-05-01", kind: "feriado", title: "Día del Trabajador" },
    { start: "2027-11-03", kind: "feriado", title: "Separación de Panamá de Colombia" },
    { start: "2027-11-05", kind: "feriado", title: "Consolidación de la Separación (Colón)" },
    { start: "2027-11-10", kind: "feriado", title: "Primer Grito de Independencia" },
    {
        start: "2027-11-28",
        end: "2027-11-29",
        kind: "feriado",
        title: "Independencia de España",
        detail: "Se descansa el lunes 29",
    },
    { start: "2027-12-08", kind: "feriado", title: "Día de las Madres" },
    { start: "2027-12-20", kind: "feriado", title: "Día de Duelo Nacional" },
    { start: "2027-12-25", kind: "feriado", title: "Navidad" },
];

const ENTRIES = [...EVENTS, ...HOLIDAYS].sort(byDate);

const MONTHS = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
    "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const WEEKDAYS = ["Dom.", "Lun.", "Mar.", "Mié.", "Jue.", "Vie.", "Sáb."];

// Todo se calcula en UTC para que el build y el navegador den el mismo resultado.
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);

export type CalendarMonth = {
    name: string;
    // Casillas vacías antes del día 1, con la semana empezando el lunes.
    offset: number;
    days: { day: number; kind?: CalendarKind }[];
    entries: CalendarEntry[];
};

export const CALENDAR_MONTHS: CalendarMonth[] = MONTHS.map((name, index) => {
    const prefix = `${CALENDAR_YEAR}-${String(index + 1).padStart(2, "0")}`;
    const length = new Date(Date.UTC(CALENDAR_YEAR, index + 1, 0)).getUTCDate();
    return {
        name,
        offset: (toDate(`${prefix}-01`).getUTCDay() + 6) % 7,
        days: Array.from({ length }, (_, i) => {
            const date = `${prefix}-${String(i + 1).padStart(2, "0")}`;
            return { day: i + 1, kind: ENTRIES.find(({ start, end }) => start <= date && date <= (end ?? start))?.kind };
        }),
        entries: ENTRIES.filter(({ start }) => start.startsWith(prefix)),
    };
});

// «Sáb. 16» o «Mié. 12 – mar. 18»: el mes ya lo dice el título de cada bloque.
export function formatDays({ start, end }: CalendarEntry): string {
    const label = (day: string) => `${WEEKDAYS[toDate(day).getUTCDay()]} ${toDate(day).getUTCDate()}`;
    return end ? `${label(start)} – ${label(end).toLowerCase()}` : label(start);
}

export function formatWithMonth(entry: CalendarEntry): string {
    return `${formatDays(entry).toLowerCase()} de ${MONTHS[toDate(entry.start).getUTCMonth()].toLowerCase()}`;
}

// Actividad en curso o siguiente, según la fecha de Panamá (UTC−5, sin horario de verano).
export function nextEvent(now: number): CalendarEntry | undefined {
    const today = new Date(now - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
    return EVENTS.find(({ start, end }) => (end ?? start) >= today);
}
