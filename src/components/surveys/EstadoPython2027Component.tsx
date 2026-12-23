import { useEffect, useRef, useState } from "react";
import { getSurveySupabase } from "../../utils/supabase";
import {
    Answers,
    Contact,
    EMPTY_CONTACT,
    PRIZES,
    SECTION_MINUTES,
    SURVEY_CLOSES_LABEL,
    SURVEY_SECTIONS,
    SurveyQuestion,
    buildSubmission,
    checkEligibility,
    cleanAnswers,
    hasContact,
    isSurveyClosed,
    cleanEmailInput,
    emailError,
    questionApplies,
    sectionApplies,
    selectionHint,
    submissionRejection,
    toggleOption,
    usesDropdown,
    validateContact,
    visibleOptions,
    type ContactErrors,
} from "./estadoPython2027Survey";
import { ContactFields } from "./SurveyContact";

// Enfoca el primer campo con error, en el orden en que aparecen.
function focusFirstError(idPrefix: string, errors: ContactErrors) {
    const order: (keyof ContactErrors)[] = ["name", "email"];
    const first = order.find((field) => errors[field]);
    if (first) document.getElementById(`${idPrefix}-${first}`)?.focus();
}

// Pantalla para quien no cumple los filtros (P01–P03). Debe coincidir con las
// opciones marcadas con «#» en estadoPython2027Survey.ts.
const INELIGIBLE_TEXT =
    "Esta encuesta es para personas mayores de edad, con vínculo con Panamá o con la comunidad Python Panamá, que hayan usado Python alguna vez.";

// sent: envió la encuesta · ineligible: no cumple los filtros. Solo participa
// en el sorteo quien completa la encuesta y deja sus datos al final.
type Ending = { kind: "sent"; raffle: boolean } | { kind: "ineligible" };

// El avance se guarda en sessionStorage: sobrevive a una recarga accidental,
// pero se borra al cerrar la pestaña y al terminar.
const STORAGE_KEY = "estado-python-2027";

type Saved = { step: number; answers: Answers; contact: Contact };

function loadSaved(): Saved | null {
    try {
        const raw = typeof window === "undefined" ? null : window.sessionStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as Saved) : null;
    } catch {
        return null;
    }
}

// Marca en localStorage de que este navegador ya envió la encuesta. Frena los
// duplicados accidentales; quien comparte el equipo puede responder de nuevo.
const SENT_KEY = "estado-python-2027-enviada";

function readSentMark(): boolean {
    try {
        return window.localStorage.getItem(SENT_KEY) !== null;
    } catch {
        return false;
    }
}

function writeSentMark(sent: boolean) {
    try {
        if (sent) window.localStorage.setItem(SENT_KEY, new Date().toISOString());
        else window.localStorage.removeItem(SENT_KEY);
    } catch {
        // Sin almacenamiento la marca no se guarda; la encuesta sigue funcionando.
    }
}

function clearSaved() {
    try {
        window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        // Sin almacenamiento disponible no hay nada que borrar.
    }
}

// Las respuestas se envían a Supabase (proyecto propio estado-python-panama) por la
// función submit_estado_python_2027, que guarda el contacto del sorteo en una
// tabla aparte. El esquema está en el historial de migraciones de ese proyecto.
const SUBMIT_ERROR =
    "No pudimos enviar tus respuestas. Revisa tu conexión e inténtalo de nuevo: no perdiste nada de lo que marcaste.";

function submitError(error: unknown): string {
    const message = typeof error === "object" && error && "message" in error ? String(error.message) : "";
    if (/cerró/.test(message)) {
        return `La encuesta cerró el ${SURVEY_CLOSES_LABEL}. ¡Gracias por tu interés!`;
    }
    if (/Demasiados envíos/.test(message)) {
        return "Estamos recibiendo muchas respuestas a la vez. Espera unos minutos y vuelve a intentarlo: tus respuestas siguen aquí.";
    }
    return SUBMIT_ERROR;
}

export function EstadoPython2027Component() {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Answers>({});
    const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [ending, setEnding] = useState<Ending | null>(null);
    const [restored, setRestored] = useState(false);
    const [sending, setSending] = useState(false);
    const [submitFailure, setSubmitFailure] = useState("");
    const [alreadySent, setAlreadySent] = useState(false);
    // Se calcula después de montar: el HTML prerenderizado se genera antes del cierre.
    const [closed, setClosed] = useState(false);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const firstRender = useRef(true);

    // Recupera el avance después de montar, para no romper el prerenderizado.
    useEffect(() => {
        if (isSurveyClosed()) {
            setClosed(true);
            clearSaved();
            return;
        }
        if (readSentMark()) {
            setAlreadySent(true);
            return;
        }
        const saved = loadSaved();
        if (saved && saved.step >= 0 && saved.step < SURVEY_SECTIONS.length) {
            setStep(saved.step);
            setAnswers(cleanAnswers(saved.answers ?? {}));
            setContact({ ...EMPTY_CONTACT, ...saved.contact });
            setRestored(saved.step > 0);
        }
    }, []);

    useEffect(() => {
        if (ending || closed) return;
        try {
            window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ step, answers, contact }));
        } catch {
            // Modo privado o almacenamiento lleno: la encuesta sigue funcionando.
        }
    }, [step, answers, contact, ending, closed]);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        headingRef.current?.focus();
        window.scrollTo(0, 0);
    }, [step, ending]);

    const section = SURVEY_SECTIONS[step];
    // Secciones que le tocan a esta persona: quien dejó Python se salta
    // la sección 3, «tú.usa(python)». El avance y los minutos se cuentan sobre estas.
    const activeSections = SURVEY_SECTIONS.flatMap((_, i) => (i === 0 || sectionApplies(i, answers) ? [i] : []));
    const position = Math.max(activeSections.indexOf(step), 0);
    const total = activeSections.length;
    const isLast = position === total - 1;
    const minutesLeft = activeSections.slice(position).reduce((sum, i) => sum + SECTION_MINUTES[i], 0);
    // La portada muestra la encuesta completa, sin depender de lo que se marque.
    const totalMinutes = SECTION_MINUTES.reduce((sum, m) => sum + m, 0);
    const percent = Math.round((position / total) * 100);
    const fullHero = step === 0 && !ending && !alreadySent && !closed;

    // Cada cambio pasa por cleanAnswers: si una respuesta oculta preguntas u
    // opciones (por ejemplo, P03 = «Hace más de 12 meses»), lo que ya se había
    // marcado en ellas se borra y no llega al envío.
    function setAnswer(id: string, selection: number[]) {
        setAnswers((prev) => {
            const next = { ...prev, [id]: selection };
            if (!selection.length) delete next[id];
            return cleanAnswers(next);
        });
    }

    function choose(q: SurveyQuestion, index: number) {
        const result = toggleOption(q, answers[q.id] ?? [], index);
        setErrors((prev) => ({ ...prev, [q.id]: result.error ?? "" }));
        setAnswer(q.id, result.selection);
    }

    function updateContact(field: keyof Contact, value: string | boolean) {
        const clean = field === "email" && typeof value === "string" ? cleanEmailInput(value) : value;
        setContact((prev) => ({ ...prev, [field]: clean }));
        if (field === "name" || field === "email") setErrors((prev) => ({ ...prev, [`contact-${field}`]: "" }));
    }

    // Si ya escribió algo, al salir del campo se dice qué le falta al correo.
    function checkEmail() {
        if (!contact.email) return;
        setErrors((prev) => ({ ...prev, "contact-email": emailError(contact.email) ?? "" }));
    }

    const contactErrors: ContactErrors = {
        name: errors["contact-name"],
        email: errors["contact-email"],
    };

    function finish(result: Ending) {
        clearSaved();
        setAnswers({});
        setContact(EMPTY_CONTACT);
        setErrors({});
        setEnding(result);
    }

    async function submit() {
        setSending(true);
        setSubmitFailure("");
        try {
            const result = await getSurveySupabase().rpc("submit_estado_python_2027", {
                p_envio: buildSubmission(answers, contact),
            });
            if (result.error) throw result.error;
            const rejection = submissionRejection(result.data as unknown);
            if (rejection) throw new Error(rejection);
            writeSentMark(true);
            finish({ kind: "sent", raffle: hasContact(contact) });
        } catch (error) {
            setSubmitFailure(submitError(error));
        } finally {
            setSending(false);
        }
    }

    function next() {
        if (sending) return;
        if (step === 0) {
            const gate = checkEligibility(answers);
            if (gate.status === "missing") {
                setErrors((prev) => ({ ...prev, [gate.id]: "Selecciona una opción para continuar." }));
                document.querySelector<HTMLElement>(`#${gate.id} input, #${gate.id} select`)?.focus();
                return;
            }
            if (gate.status === "ineligible") return finish({ kind: "ineligible" });
        }
        if (isLast) {
            // El contacto es opcional, pero si se marcó el sorteo,
            // el nombre y el correo deben estar completos.
            const found = validateContact(contact);
            if (Object.keys(found).length) {
                setErrors((prev) => ({
                    ...prev,
                    "contact-name": found.name ?? "",
                    "contact-email": found.email ?? "",
                }));
                return focusFirstError("contact", found);
            }
            return void submit();
        }
        setRestored(false);
        setStep(activeSections[position + 1]);
    }

    function renderQuestion(q: SurveyQuestion) {
        const selected = answers[q.id] ?? [];
        const required = step === 0;
        const error = errors[q.id];

        const visible = visibleOptions(q, answers);

        if (usesDropdown(q)) {
            return (
                <div key={q.id} id={q.id} className="survey-question" aria-invalid={error ? true : undefined}>
                    <label className="survey-legend" htmlFor={`${q.id}-select`}>
                        {q.label}
                    </label>
                    <div className="survey-hint">{required ? "Obligatoria" : "Opcional"}</div>
                    <select
                        id={`${q.id}-select`}
                        className="survey-select"
                        value={selected[0] ?? ""}
                        aria-describedby={`${q.id}-error`}
                        onChange={(e) => {
                            setErrors((prev) => ({ ...prev, [q.id]: "" }));
                            setAnswer(q.id, e.target.value === "" ? [] : [Number(e.target.value)]);
                        }}
                    >
                        <option value="">Selecciona una opción</option>
                        {visible.map((index) => (
                            <option key={q.options[index].label} value={index}>
                                {q.options[index].label}
                            </option>
                        ))}
                    </select>
                    <strong id={`${q.id}-error`} className="survey-error" role="alert">
                        {error}
                    </strong>
                </div>
            );
        }

        const compact = visible.every((i) => q.options[i].label.length <= 34) && visible.length > 3;
        return (
            <fieldset key={q.id} id={q.id} className="survey-question" aria-invalid={error ? true : undefined}>
                <legend className="survey-legend">{q.label}</legend>
                <div className="survey-hint">{selectionHint(q, required)}</div>
                <div className={compact ? "survey-options survey-options-grid" : "survey-options"}>
                    {visible.map((index) => (
                        <label key={q.options[index].label} className="survey-option">
                            <input
                                type={q.max === 1 ? "radio" : "checkbox"}
                                name={q.id}
                                checked={selected.includes(index)}
                                onChange={() => choose(q, index)}
                            />
                            <span>{q.options[index].label}</span>
                        </label>
                    ))}
                </div>
                {!required && q.max === 1 && selected.length > 0 && (
                    <button type="button" className="survey-clear" onClick={() => setAnswer(q.id, [])}>
                        Quitar selección
                    </button>
                )}
                <strong className="survey-error" role="alert">
                    {error}
                </strong>
            </fieldset>
        );
    }

    function renderContact() {
        return (
            // Cierra la serie de títulos en código: la sección 5 anuncia «Ya casi
            // llegas al return». El subtítulo dice en claro qué es y que es opcional.
            <section className="survey-prize-card" aria-labelledby="survey-prize-title survey-prize-kicker">
                <h3 id="survey-prize-title" className="survey-title-code">
                    return gracias
                </h3>
                <p id="survey-prize-kicker" className="survey-prize-kicker">
                    Sorteo · Opcional
                </p>
                <p>
                    Si quieres participar en el sorteo, márcalo y te pediremos tu nombre y correo. ¿Prefieres no dejar tus datos? No pasa nada: envía tus respuestas y nos ayudan igual.
                </p>
                <ContactFields contact={contact} errors={contactErrors} onChange={updateContact} onEmailBlur={checkEmail} idPrefix="contact" />
            </section>
        );
    }

    function contactOutcome(raffle: boolean) {
        return raffle && <p>Ya participas en el sorteo. Si ganas, te escribiremos al correo que dejaste.</p>;
    }

    return (
        <main className="survey-page">
            {/* La portada completa solo se muestra en la primera sección; en las
                demás queda compacta para que las preguntas se vean enseguida. */}
            <section className={fullHero ? "survey-hero" : "survey-hero survey-hero-compact"}>
                <div className="container">
                    <span className="survey-kicker">Encuesta 2027</span>
                    <h1>Panorama de Python en Panamá</h1>
                    {fullHero && (
                        <>
                            <p className="survey-lema">
                                Python en la era de la Inteligencia Artificial. Construir. Comprender. Transformar.
                            </p>
                            <p>
                                Cuéntanos cómo usas Python y ayúdanos a darle forma a lo que viene en la comunidad
                                de Python en Panamá.
                            </p>
                            <ul className="survey-facts" aria-label="Datos de la encuesta">
                                <li>
                                    <i className="fa-regular fa-clock" aria-hidden="true" /> {totalMinutes} minutos
                                </li>
                                <li>
                                    <i className="fa-solid fa-user-shield" aria-hidden="true" /> Respuestas confidenciales
                                </li>
                                <li>
                                    <i className="fa-regular fa-calendar" aria-hidden="true" /> Hasta el {SURVEY_CLOSES_LABEL}
                                </li>
                            </ul>
                            <div className="survey-prizes">
                                <p className="survey-prizes-title" id="survey-prizes-title">
                                    <i className="fa-solid fa-gift" aria-hidden="true" /> Participa en el sorteo de
                                </p>
                                <ul aria-labelledby="survey-prizes-title">
                                    {PRIZES.map((prize) => (
                                        <li
                                            key={prize.name}
                                            className={prize.featured ? "survey-prize survey-prize-featured" : "survey-prize"}
                                        >
                                            <span className="survey-prize-icon" aria-hidden="true">
                                                <i className={`fa-solid ${prize.icon}`} />
                                            </span>
                                            <span className="survey-prize-text">
                                                <strong>{prize.name}</strong>
                                                {prize.featured ? (
                                                    <span className="survey-prize-badge">{prize.detail}</span>
                                                ) : (
                                                    <span>{prize.detail}</span>
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <p className="survey-notice">
                                Para participar en el sorteo, completa la encuesta y deja tu nombre y correo
                                al final. Los premios son limitados, cada persona participa una sola vez y la
                                entrega es solo en Panamá.
                            </p>
                        </>
                    )}
                </div>
            </section>

            <section className="survey-body">
                <div className="container">
                    {closed ? (
                        <div className="survey-ending">
                            <i className="fa-solid fa-calendar-check survey-ending-icon" aria-hidden="true" />
                            <h2 ref={headingRef} tabIndex={-1}>
                                La encuesta cerró
                            </h2>
                            <p>{`Recibimos respuestas hasta el ${SURVEY_CLOSES_LABEL}. ¡Gracias a todas las personas que participaron!`}</p>
                            <a className="survey-button" href="/">
                                Volver al inicio
                            </a>
                        </div>
                    ) : alreadySent && !ending ? (
                        <div className="survey-ending">
                            <i className="fa-solid fa-circle-check survey-ending-icon" aria-hidden="true" />
                            <h2 ref={headingRef} tabIndex={-1}>
                                Ya recibimos tu respuesta
                            </h2>
                            <p>Esta encuesta ya se envió desde este dispositivo. ¡Gracias por participar!</p>
                            <a className="survey-button" href="/">
                                Volver al inicio
                            </a>
                            {/* Para equipos compartidos (laboratorios, la computadora de la
                                casa). Se recuerda la regla antes del enlace y no se ofrece
                                «responder de nuevo»: el sorteo admite un correo una sola vez. */}
                            <p className="survey-fine-print survey-shared-device">
                                Cada persona responde una sola vez y participa una sola vez en el sorteo.
                                ¿Es un equipo compartido, como en un laboratorio?{" "}
                                <button
                                    type="button"
                                    className="survey-clear"
                                    onClick={() => {
                                        writeSentMark(false);
                                        setAlreadySent(false);
                                    }}
                                >
                                    Abrir la encuesta para alguien que aún no ha respondido
                                </button>
                            </p>
                        </div>
                    ) : ending?.kind === "ineligible" ? (
                        <div className="survey-ending">
                            <i className="fa-solid fa-hand-holding-heart survey-ending-icon" aria-hidden="true" />
                            <h2 ref={headingRef} tabIndex={-1}>
                                Gracias por tu interés
                            </h2>
                            <p>{INELIGIBLE_TEXT}</p>
                            <p>Si quieres empezar con Python, te esperamos en nuestros cursos y talleres.</p>
                            <div className="survey-ending-actions">
                                <a className="survey-button" href="/formacion">
                                    Conoce los cursos y talleres
                                </a>
                                <a className="survey-button survey-button-secondary" href="/">
                                    Volver al inicio
                                </a>
                            </div>
                        </div>
                    ) : ending ? (
                        <div className="survey-ending">
                            <i className="fa-solid fa-circle-check survey-ending-icon" aria-hidden="true" />
                            <h2 ref={headingRef} tabIndex={-1}>
                                ¡Gracias por completar la encuesta!
                            </h2>
                            {/* Cierre breve: una invitación, no un discurso. */}
                            <p>Recibimos tus respuestas. ¿Nos vemos en el próximo PyCafé?</p>
                            {contactOutcome(ending.raffle)}
                            {/* Guiño: __init__ es el «inicio» de una clase en Python. El lector de
                                pantalla dice «Volver al inicio». */}
                            <a className="survey-button" href="/" aria-label="Volver al inicio">
                                Volver al <code>__init__</code>
                            </a>
                        </div>
                    ) : (
                        <>
                            <div className="survey-progress-meta">
                                <span>{`Sección ${position + 1} de ${total}`}</span>
                                <span>{minutesLeft <= 1 ? "Menos de 1 minuto" : `Unos ${minutesLeft} minutos`}</span>
                            </div>
                            <div
                                className="survey-progress"
                                role="progressbar"
                                aria-label="Avance de la encuesta"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={percent}
                            >
                                <span style={{ width: `${Math.max(percent, 4)}%` }} />
                            </div>

                            {restored && (
                                <p className="survey-restored" role="status">
                                    Retomamos donde lo dejaste.
                                </p>
                            )}

                            <p className="survey-section-code" aria-hidden="true">{section.code}</p>
                            <h2 ref={headingRef} tabIndex={-1}>
                                {section.title}
                            </h2>
                            <p className="survey-description">{section.description}</p>

                            {section.questions.filter((q) => questionApplies(q, answers)).map(renderQuestion)}

                            {isLast && renderContact()}


                            {isLast && submitFailure && (
                                <p className="survey-submit-error" role="alert">
                                    {submitFailure}
                                </p>
                            )}

                            <nav className="survey-nav" aria-label="Secciones de la encuesta">
                                <button
                                    type="button"
                                    className="survey-button survey-button-secondary"
                                    onClick={() => setStep(activeSections[position - 1])}
                                    hidden={position === 0}
                                    disabled={sending}
                                >
                                    Atrás
                                </button>
                                <button
                                    type="button"
                                    className="survey-button"
                                    onClick={next}
                                    disabled={sending}
                                    aria-busy={sending || undefined}
                                >
                                    {isLast ? (sending ? "Enviando…" : "Enviar respuestas") : "Continuar"}
                                </button>
                            </nav>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}
