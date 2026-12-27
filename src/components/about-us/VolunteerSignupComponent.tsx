import { useEffect, useRef, useState } from "react";
import { getSurveySupabase } from "../../utils/supabase";
import { cleanEmailInput, submissionRejection } from "../surveys/estadoPython2027Survey";
import {
    areasFor,
    AREAS_MAX,
    AVAILABILITY,
    buildVolunteer,
    EMPTY_VOLUNTEER,
    openSemester,
    RETENTION_MONTHS,
    SKILLS_MAX,
    validateVolunteer,
    Volunteer,
    VolunteerErrors,
} from "./volunteerForm";
import { VolunteerClosed } from "./VolunteerClosed";

const EMAIL = "pythonpanama4@gmail.com";
const FIELDS = ["areas", "name", "email", "city", "availability", "skills", "adult", "consent"] as const;

export function VolunteerSignupComponent() {
    const [data, setData] = useState<Volunteer>(EMPTY_VOLUNTEER);
    const [errors, setErrors] = useState<VolunteerErrors>({});
    const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
    const title = useRef<HTMLHeadingElement>(null);
    // La fecha se lee en el navegador: el HTML se genera una vez y puede abrirse meses después.
    const [now, setNow] = useState<Date | null>(null);
    const semester = now && openSemester(now);

    useEffect(() => setNow(new Date()), []);

    useEffect(() => {
        if (status !== "sent") return;
        title.current?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
    }, [status]);

    function change<K extends keyof Volunteer>(field: K, value: Volunteer[K]) {
        setData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    function toggleArea(id: string) {
        change("areas", data.areas.includes(id) ? data.areas.filter((area) => area !== id) : [...data.areas, id]);
    }

    const skillsLeft = SKILLS_MAX - data.skills.length;

    async function submit() {
        if (status === "sending") return;
        const found = validateVolunteer(data);
        setErrors(found);
        const first = FIELDS.find((field) => found[field]);
        if (first) {
            document.querySelector<HTMLElement>(`.ayudar [name="${first}"]`)?.focus();
            return;
        }
        setStatus("sending");
        try {
            const result = await getSurveySupabase().rpc("submit_voluntariado", { p_envio: buildVolunteer(data) });
            if (result.error || submissionRejection(result.data as unknown)) throw new Error("rejected");
            setData(EMPTY_VOLUNTEER);
            setStatus("sent");
        } catch {
            setStatus("failed");
        }
    }

    // Une cada campo con su mensaje de error para los lectores de pantalla.
    const described = (field: keyof Volunteer) => ({
        name: field,
        "aria-invalid": errors[field] ? true : undefined,
        "aria-describedby": `ayudar-${field}-error`,
    });
    const errorText = (field: keyof Volunteer) => (
        <span id={`ayudar-${field}-error`} className="ayudar-error" role="alert">{errors[field]}</span>
    );

    if (status === "sent") {
        return (
            <div role="main" className="main ayudar">
                <div className="container">
                    <h1 ref={title} tabIndex={-1}>¡Gracias por <span>sumarte!</span></h1>
                    <p>
                        Recibimos tu inscripción. Te escribiremos por correo
                        para agendar una reunión.
                    </p>
                    <a className="ayudar-button" href="https://linktr.ee/pythonpanama" target="_blank" rel="noopener noreferrer">
                        Unirme a la comunidad
                    </a>
                    <p className="ayudar-note">
                        ¿Necesitas cambiar algún dato? Escríbenos a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div role="main" className="main ayudar">
            <div className="container">
                <h1>Inscríbete como <span>voluntario</span></h1>
                <p>
                    Ayúdanos a hacer crecer nuestra comunidad.{" "}
                    <a className="ayudar-back" href="/quiero-ayudar">Ver cómo funciona</a>
                </p>

                {now && !semester && <VolunteerClosed now={now} />}

                {semester && <form noValidate onSubmit={(event) => { event.preventDefault(); void submit(); }}>
                    <fieldset>
                        <legend>¿Cómo quieres ayudar?</legend>
                        <p className="ayudar-hint">Puedes elegir hasta {AREAS_MAX} opciones.</p>
                        <div className="ayudar-areas">
                            {areasFor(semester).map((area) => (
                                <label key={area.id}>
                                    <span>
                                        <strong>{area.name}</strong>
                                        {area.tasks[semester]}
                                    </span>
                                    <input
                                        type="checkbox"
                                        {...described("areas")}
                                        checked={data.areas.includes(area.id)}
                                        disabled={data.areas.length >= AREAS_MAX && !data.areas.includes(area.id)}
                                        onChange={() => toggleArea(area.id)}
                                    />
                                </label>
                            ))}
                        </div>
                        {errorText("areas")}
                    </fieldset>

                    <fieldset>
                        <legend>Tus datos</legend>
                        <div className="ayudar-fields">
                            <div>
                                <label htmlFor="ayudar-name">Nombre y apellido</label>
                                <input id="ayudar-name" {...described("name")} type="text" autoComplete="name" maxLength={150} required
                                    value={data.name} onChange={(e) => change("name", e.target.value)} />
                                {errorText("name")}
                            </div>
                            <div>
                                <label htmlFor="ayudar-email">Correo electrónico</label>
                                <input id="ayudar-email" {...described("email")} type="email" autoComplete="email" maxLength={254} required
                                    value={data.email} onChange={(e) => change("email", cleanEmailInput(e.target.value))} />
                                {errorText("email")}
                            </div>
                            <div>
                                <label htmlFor="ayudar-city">Ciudad</label>
                                <input id="ayudar-city" {...described("city")} type="text" autoComplete="address-level2" maxLength={100} required
                                    value={data.city} onChange={(e) => change("city", e.target.value)} />
                                {errorText("city")}
                            </div>
                            <div>
                                <label htmlFor="ayudar-availability">¿Cuándo puedes ayudar?</label>
                                <select id="ayudar-availability" {...described("availability")} required
                                    value={data.availability} onChange={(e) => change("availability", e.target.value)}>
                                    <option value="">Elige tu disponibilidad</option>
                                    {AVAILABILITY.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                                </select>
                                {errorText("availability")}
                            </div>
                            <div className="ayudar-wide">
                                <label htmlFor="ayudar-skills">¿Qué sabes hacer? <span>(opcional)</span></label>
                                <textarea id="ayudar-skills" {...described("skills")} aria-describedby="ayudar-skills-count ayudar-skills-error" rows={4} maxLength={SKILLS_MAX}
                                    placeholder="Por ejemplo: diseño o logística"
                                    value={data.skills} onChange={(e) => change("skills", e.target.value)} />
                                <span id="ayudar-skills-count" className="ayudar-count">
                                    {skillsLeft === 1 ? "Queda 1 carácter" : `Quedan ${skillsLeft} caracteres`} de {SKILLS_MAX}
                                </span>
                                {errorText("skills")}
                            </div>
                        </div>
                    </fieldset>

                    <label className="ayudar-consent">
                        <input type="checkbox" {...described("adult")} required
                            checked={data.adult} onChange={(e) => change("adult", e.target.checked)} />
                        <span>
                            Tengo 18 años o más y acepto
                            el <a href="/codigo-de-conducta" target="_blank" rel="noopener noreferrer">Código de Conducta</a>.
                        </span>
                    </label>
                    {errorText("adult")}

                    <label className="ayudar-consent">
                        <input type="checkbox" {...described("consent")} required
                            checked={data.consent} onChange={(e) => change("consent", e.target.checked)} />
                        <span>Acepto que Python Panamá use mis datos para contactarme sobre el voluntariado.</span>
                    </label>
                    {errorText("consent")}

                    <details className="ayudar-privacy">
                        <summary>Cómo cuidamos tus datos</summary>
                        <p>
                            Solo los usa Python Panamá para coordinar el voluntariado. Se guardan en Supabase,
                            nuestro proveedor de base de datos, con servidores en Estados Unidos, y se borran a
                            los {RETENTION_MONTHS} meses. Para enviarte una copia de tu inscripción usamos Resend,
                            nuestro proveedor de correo, también en Estados Unidos. No los compartimos con
                            nadie más. Según la Ley 81 de 2019, puedes pedir consultarlos, corregirlos o
                            eliminarlos.
                        </p>
                        <p>
                            ¿Tienes dudas? Escríbenos a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                        </p>
                    </details>

                    <button type="submit" className="ayudar-button" disabled={status === "sending"}>
                        {status === "sending" ? "Enviando…" : "Inscribirme"}
                    </button>
                    <div role="alert">
                        {status === "failed" && (
                            <p className="ayudar-error">
                                No pudimos guardar tu inscripción. Inténtalo de nuevo en unos minutos o escríbenos
                                a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                            </p>
                        )}
                    </div>
                </form>}

                {/* Con el formulario abierto, el contacto está en «Cómo cuidamos tus datos». */}
                {now && !semester && <p className="ayudar-note">
                    ¿Tienes dudas? Escríbenos a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                </p>}
            </div>
        </div>
    );
}
