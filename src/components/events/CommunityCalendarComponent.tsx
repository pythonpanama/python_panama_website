import { useEffect, useState } from "react";
import {
    CALENDAR_MONTHS,
    CALENDAR_YEAR,
    CalendarEntry,
    CalendarKind,
    formatDays,
    formatWithMonth,
    KIND_LABELS,
    nextEvent,
} from "./communityCalendar";

const MEETUP_URL = "https://www.meetup.com/es-ES/Python-Panama/";
const PDF_URL = "/calendario/calendario-python-panama-2027.pdf";
const WEEK = ["L", "M", "M", "J", "V", "S", "D"];

export function CommunityCalendarComponent() {
    // La fecha se lee en el navegador: el HTML se genera una vez y puede abrirse meses después.
    const [next, setNext] = useState<CalendarEntry>();

    useEffect(() => setNext(nextEvent(Date.now())), []);

    return (
        <div role="main" className="main calendario">
            <div className="container">
                <h1>Calendario <span>{CALENDAR_YEAR}</span></h1>
                <p>
                    Las actividades de Python Panamá y las conferencias de Python que
                    seguimos este año.
                </p>
                {next && (
                    <p className="calendario-next">
                        <strong>Próxima actividad:</strong> {next.title}, {formatWithMonth(next)}.
                    </p>
                )}

                <p>
                    <a href={PDF_URL} target="_blank" rel="noopener noreferrer">Descargar en PDF</a>
                </p>

                <ul className="calendario-legend">
                    {(Object.keys(KIND_LABELS) as CalendarKind[]).map((kind) => (
                        <li key={kind}>
                            <span className={`calendario-mark is-${kind}`} aria-hidden="true"></span>
                            {KIND_LABELS[kind]}
                        </li>
                    ))}
                </ul>

                <div className="calendario-months">
                    {CALENDAR_MONTHS.map(({ name, offset, days, entries }) => (
                        <section key={name}>
                            <h2>{name}</h2>
                            {/* La lista de abajo dice lo mismo que la cuadrícula. */}
                            <div className="calendario-grid" aria-hidden="true">
                                {WEEK.map((day, index) => <b key={index}>{day}</b>)}
                                {days.map(({ day, kind }) => (
                                    <span
                                        key={day}
                                        className={kind && `is-${kind}`}
                                        style={day === 1 ? { gridColumnStart: offset + 1 } : undefined}
                                    >
                                        {day}
                                    </span>
                                ))}
                            </div>
                            <ul className="calendario-list">
                                {entries.map((entry) => (
                                    <li key={entry.start} className={`is-${entry.kind}`}>
                                        <span className="calendario-date">{formatDays(entry)}</span>
                                        <span>
                                            {entry.url
                                                ? <a href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title}</a>
                                                : <span className="calendario-title">{entry.title}</span>}
                                            {entry.detail && <small>{entry.detail}</small>}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>

                <section className="calendario-more">
                    <h2>Cómo participar</h2>
                    <dl>
                        <div>
                            <dt>PyCafés</dt>
                            <dd>
                                Encuentros abiertos para conversar, aprender y programar.
                                Son los sábados, de 2:00 a 5:00 p. m., en cafeterías de la
                                ciudad. La sede de cada uno se anuncia antes del encuentro.
                            </dd>
                        </div>
                        <div>
                            <dt>Inscripción</dt>
                            <dd>
                                Las sedes y los detalles se publican en{" "}
                                <a href={MEETUP_URL} target="_blank" rel="noopener noreferrer">Meetup</a>{" "}
                                y en nuestras <a href="/contacto">redes sociales</a>.
                            </dd>
                        </div>
                        <div>
                            <dt>Python Route</dt>
                            <dd>
                                Las fechas de los talleres se publican en su{" "}
                                <a href="/python-route/agenda">agenda</a> cuando están confirmadas.
                            </dd>
                        </div>
                    </dl>
                </section>
            </div>
        </div>
    );
}
