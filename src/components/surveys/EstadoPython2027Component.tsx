import { useEffect, useRef, useState } from "react";
import { getSurveySupabase } from "../../utils/supabase";
import {
    Answers,
    Contact,
    EMPTY_CONTACT,
    PRIZES,
    SECTION_MINUTES,
    SURVEY_SECTIONS,
    SurveyQuestion,
    buildSubmission,
    checkEligibility,
    hasContact,
    sectorApplies,
    selectionHint,
    toggleOption,
    validateContact,
} from "./estadoPython2027Survey";

const INELIGIBLE_MESSAGE =
    "Gracias por tu interés. Esta edición está dirigida a mayores de edad que viven, estudian o trabajan en Panamá y han usado Python en los últimos 12 meses.";

// El avance se guarda en sessionStorage: sobrevive a una recarga accidental,
// pero se borra al cerrar la pestaña y al terminar.
const STORAGE_KEY = "estado-python-2027";

// Las listas largas de una sola opción (provincias) se muestran como desplegable.
const SELECT_THRESHOLD = 12;

type Saved = { step: number; answers: Answers; contact: Contact };

function loadSaved(): Saved | null {
    try {
        const raw = typeof window === "undefined" ? null : window.sessionStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as Saved) : null;
    } catch {
        return null;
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
    const [ending, setEnding] = useState<{ title: string; withPrize: boolean } | null>(null);
    const [restored, setRestored] = useState(false);
    const [sending, setSending] = useState(false);
    const [submitFailure, setSubmitFailure] = useState("");
    const headingRef = useRef<HTMLHeadingElement>(null);
    const firstRender = useRef(true);

    // Recupera el avance después de montar, para no romper el prerenderizado.
    useEffect(() => {
        const saved = loadSaved();
        if (saved && saved.step >= 0 && saved.step < SURVEY_SECTIONS.length) {
            setStep(saved.step);
            setAnswers(saved.answers ?? {});
            setContact({ ...EMPTY_CONTACT, ...saved.contact });
            setRestored(saved.step > 0);
        }
    }, []);

    useEffect(() => {
        if (ending) return;
        try {
            window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ step, answers, contact }));
        } catch {
            // Modo privado o almacenamiento lleno: la encuesta sigue funcionando.
        }
    }, [step, answers, contact, ending]);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        headingRef.current?.focus();
        window.scrollTo(0, 0);
    }, [step, ending]);

    const section = SURVEY_SECTIONS[step];
    const total = SURVEY_SECTIONS.length;
    const minutesLeft = SECTION_MINUTES.slice(step).reduce((sum, m) => sum + m, 0);
    const totalMinutes = SECTION_MINUTES.reduce((sum, m) => sum + m, 0);
    const percent = Math.round((step / total) * 100);
    const entered = hasContact(contact);

    function setAnswer(id: string, selection: number[]) {
        setAnswers((prev) => {
            const next = { ...prev, [id]: selection };
            if (!selection.length) delete next[id];
            if (id === "P15" && !sectorApplies(next)) delete next.P16;
            return next;
        });
    }

    function choose(q: SurveyQuestion, index: number) {
        const result = toggleOption(q, answers[q.id] ?? [], index);
        setErrors((prev) => ({ ...prev, [q.id]: result.error ?? "" }));
        setAnswer(q.id, result.selection);
    }

    function updateContact(field: keyof Contact, value: string | boolean) {
        setContact((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [`contact-${field}`]: "" }));
    }

    function finish(title: string, withPrize: boolean) {
        clearSaved();
        setAnswers({});
        setContact(EMPTY_CONTACT);
        setErrors({});
        setEnding({ title, withPrize });
    }

    async function submit() {
        setSending(true);
        setSubmitFailure("");
        try {
            const { error } = await getSurveySupabase().rpc("submit_estado_python_2027", {
                p_envio: buildSubmission(answers, contact),
            });
            if (error) throw error;
            finish("¡Gracias por completar la encuesta!", entered);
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
                document.querySelector<HTMLInputElement>(`#${gate.id} input`)?.focus();
                return;
            }
            // Sin elegibilidad, el contacto también se descarta.
            if (gate.status === "ineligible") return finish(INELIGIBLE_MESSAGE, false);

            const contactErrors = validateContact(contact);
            const fields = Object.keys(contactErrors) as (keyof Contact)[];
            if (fields.length) {
                setErrors((prev) => ({
                    ...prev,
                    ...Object.fromEntries(fields.map((f) => [`contact-${f}`, contactErrors[f] ?? ""])),
                }));
                document.getElementById(`contact-${fields[0]}`)?.focus();
                return;
            }
        }
        if (step === total - 1) return void submit();
        setRestored(false);
        setStep(step + 1);
    }

    function renderQuestion(q: SurveyQuestion) {
        const selected = answers[q.id] ?? [];
        const required = step === 0;
        const error = errors[q.id];

        if (q.max === 1 && q.options.length > SELECT_THRESHOLD) {
            return (
                <div key={q.id} id={q.id} className="survey-question">
                    <label className="survey-legend" htmlFor={`${q.id}-select`}>
                        {q.label}
                    </label>
                    <div className="survey-hint">{required ? "Obligatoria" : "Opcional"}</div>
                    <select
                        id={`${q.id}-select`}
                        className="survey-select"
                        value={selected[0] ?? ""}
                        onChange={(e) => setAnswer(q.id, e.target.value === "" ? [] : [Number(e.target.value)])}
                    >
                        <option value="">Selecciona una opción</option>
                        {q.options.map((option, index) => (
                            <option key={option.label} value={index}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            );
        }

        const compact = q.options.every((o) => o.label.length <= 34) && q.options.length > 3;
        return (
            <fieldset key={q.id} id={q.id} className="survey-question" aria-invalid={error ? true : undefined}>
                <legend className="survey-legend">{q.label}</legend>
                <div className="survey-hint">{selectionHint(q, required)}</div>
                <div className={compact ? "survey-options survey-options-grid" : "survey-options"}>
                    {q.options.map((option, index) => (
                        <label key={option.label} className="survey-option">
                            <input
                                type={q.max === 1 ? "radio" : "checkbox"}
                                name={q.id}
                                checked={selected.includes(index)}
                                onChange={() => choose(q, index)}
                            />
                            <span>{option.label}</span>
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
            <section className="survey-prize-card" aria-labelledby="survey-prize-title">
                <h3 id="survey-prize-title">Participa por los obsequios · Opcional</h3>
                <p>
                    Deja tu nombre y correo, termina la encuesta y entras al sorteo. Usaremos estos
                    datos solo para avisarte y entregarte el obsequio. Se guardan aparte de tus
                    respuestas, que siguen siendo anónimas.
                </p>
                <div className="survey-fields">
                    <div className="survey-field">
                        <label htmlFor="contact-name">Nombre</label>
                        <input
                            id="contact-name"
                            type="text"
                            autoComplete="name"
                            maxLength={150}
                            value={contact.name}
                            onChange={(e) => updateContact("name", e.target.value)}
                            aria-invalid={errors["contact-name"] ? true : undefined}
                            aria-describedby="contact-name-error"
                        />
                        <strong id="contact-name-error" className="survey-error" role="alert">
                            {errors["contact-name"]}
                        </strong>
                    </div>
                    <div className="survey-field">
                        <label htmlFor="contact-email">Correo electrónico</label>
                        <input
                            id="contact-email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            maxLength={254}
                            value={contact.email}
                            onChange={(e) => updateContact("email", e.target.value)}
                            aria-invalid={errors["contact-email"] ? true : undefined}
                            aria-describedby="contact-email-error"
                        />
                        <strong id="contact-email-error" className="survey-error" role="alert">
                            {errors["contact-email"]}
                        </strong>
                    </div>
                </div>
                <label className="survey-option survey-consent">
                    <input
                        id="contact-consent"
                        type="checkbox"
                        checked={contact.consent}
                        onChange={(e) => updateContact("consent", e.target.checked)}
                    />
                    <span>
                        Acepto que Python Panamá me contacte por correo solo para el sorteo y la
                        entrega de obsequios de esta encuesta.
                    </span>
                </label>
                <strong className="survey-error" role="alert">
                    {errors["contact-consent"]}
                </strong>
                <p className="survey-fine-print">
                    Si prefieres no participar, deja estos campos vacíos y continúa.
                </p>
            </section>
        );
    }

    return (
        <main className="survey-page">
            <section className="survey-hero">
                <div className="container">
                    <span className="survey-kicker">Encuesta · Piloto 2027</span>
                    <h1>Estado de Python en Panamá</h1>
                    <p>
                        Cuéntanos cómo usas Python y qué te ayudaría a avanzar. Con tus respuestas
                        planificamos los talleres, meetups y PyCon Panamá.
                    </p>
                    <ul className="survey-facts" aria-label="Datos de la encuesta">
                        <li>
                            <i className="fa-regular fa-clock" aria-hidden="true" /> {totalMinutes} minutos
                        </li>
                        <li>
                            <i className="fa-solid fa-list-check" aria-hidden="true" /> {total} secciones
                        </li>
                        <li>
                            <i className="fa-solid fa-user-shield" aria-hidden="true" /> Respuestas anónimas
                        </li>
                    </ul>
                    <div className="survey-prizes">
                        <span className="survey-prizes-title">
                            <i className="fa-solid fa-gift" aria-hidden="true" /> Obsequios por completarla
                        </span>
                        <ul>
                            {PRIZES.map((prize) => (
                                <li key={prize.name}>
                                    <strong>{prize.name}</strong>
                                    <span>{prize.detail}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="survey-notice">
                        Participa en el sorteo quien deje su nombre y correo y envíe la encuesta. Un
                        correo cuenta una sola vez. Publicaremos las bases antes del sorteo.
                    </p>
                </div>
            </section>

            <section className="survey-body">
                <div className="container">
                    {ending ? (
                        <div className="survey-ending">
                            <i className="fa-solid fa-circle-check survey-ending-icon" aria-hidden="true" />
                            <h2 ref={headingRef} tabIndex={-1}>
                                {ending.title}
                            </h2>
                            <p>Recibimos tus respuestas. Nos ayudan a planificar lo que viene para la comunidad.</p>
                            {ending.withPrize && (
                                <p>
                                    Ya participas por los obsequios. Si ganas, te escribiremos al correo
                                    que dejaste.
                                </p>
                            )}
                            <a className="survey-button" href="/">
                                Volver al inicio
                            </a>
                        </div>
                    ) : (
                        <>
                            <div className="survey-progress-meta">
                                <span>{`Sección ${step + 1} de ${total}`}</span>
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

                            {step > 0 && entered && (
                                <p className="survey-entered">
                                    <i className="fa-solid fa-gift" aria-hidden="true" /> Estás participando por
                                    los obsequios. Termina la encuesta para que cuente.
                                </p>
                            )}

                            <h2 ref={headingRef} tabIndex={-1}>
                                {section.title}
                            </h2>
                            <p className="survey-description">{section.description}</p>

                            {section.questions.map((q) =>
                                q.id === "P16" && !sectorApplies(answers) ? null : renderQuestion(q),
                            )}

                            {step === 0 && renderContact()}

                            {step === total - 1 && submitFailure && (
                                <p className="survey-submit-error" role="alert">
                                    {submitFailure}
                                </p>
                            )}

                            <nav className="survey-nav" aria-label="Secciones de la encuesta">
                                <button
                                    type="button"
                                    className="survey-button survey-button-secondary"
                                    onClick={() => setStep(step - 1)}
                                    hidden={step === 0}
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
                                    {step === total - 1 ? (sending ? "Enviando…" : "Enviar respuestas") : "Continuar"}
                                </button>
                            </nav>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}
