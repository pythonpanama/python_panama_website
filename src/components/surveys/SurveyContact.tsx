// Datos de contacto de la encuesta «Panorama de Python en Panamá»: la tarjeta
// opcional al final. Solo participa en el sorteo quien completa la encuesta.
// El contacto se guarda aparte de las respuestas (ver estadoPython2027Survey.ts).
// Primero se marca el sorteo; el nombre y el correo solo aparecen después,
// como las preguntas que solo se muestran si aplican.
import {
    Contact,
    ContactErrors,
    PRIZES,
    RAFFLE_DATE_LABEL,
    RAFFLE_REPLY_DAYS,
    RETENTION_DAYS,
    SURVEY_CLOSES_LABEL,
} from "./estadoPython2027Survey";

type FieldsProps = {
    contact: Contact;
    errors: ContactErrors;
    onChange: (field: keyof Contact, value: string | boolean) => void;
    // Al salir del correo se revisa que tenga forma de correo.
    onEmailBlur: () => void;
    // Prefijo de los id, para que dos formularios no choquen en la misma página.
    idPrefix: string;
};

// «un Arduino y una licencia de JetBrains»: solo la primera letra en minúscula,
// para respetar los nombres propios.
function joinNames(prizes: typeof PRIZES): string {
    const names = prizes.map((prize) => prize.name.charAt(0).toLowerCase() + prize.name.slice(1));
    return names.length > 1 ? `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}` : names.join("");
}

// Los premios fijos van primero; los que dependen del inventario, aparte.
function prizeList(): string {
    const fixed = joinNames(PRIZES.filter((prize) => !prize.byStock));
    const stock = joinNames(PRIZES.filter((prize) => prize.byStock));
    return stock
        ? `${fixed}. Además, ${stock}, según el inventario disponible y a criterio de Python Panamá`
        : fixed;
}

export function ContactFields({ contact, errors, onChange, onEmailBlur, idPrefix }: FieldsProps) {
    const id = (field: string) => `${idPrefix}-${field}`;
    const wantsSomething = contact.raffle;
    return (
        <>
            <fieldset className="survey-purposes">
                <legend className="survey-visually-hidden">Sorteo</legend>
                <label className="survey-option survey-consent">
                    <input
                        id={id("raffle")}
                        type="checkbox"
                        checked={contact.raffle}
                        onChange={(e) => onChange("raffle", e.target.checked)}
                    />
                    <span>
                        <strong>Quiero participar en el sorteo</strong>
                        <small>Te escribiremos solo si ganas, para coordinar la entrega del premio.</small>
                    </span>
                </label>
            </fieldset>
            {wantsSomething && (
                <div className="survey-fields">
                    <div className="survey-field">
                        <label htmlFor={id("name")}>Nombre y apellido</label>
                        <input
                            id={id("name")}
                            type="text"
                            autoComplete="name"
                            maxLength={150}
                            value={contact.name}
                            onChange={(e) => onChange("name", e.target.value)}
                            aria-invalid={errors.name ? true : undefined}
                            aria-describedby={id("name-error")}
                        />
                        <strong id={id("name-error")} className="survey-error" role="alert">
                            {errors.name}
                        </strong>
                    </div>
                    <div className="survey-field">
                        <label htmlFor={id("email")}>Correo electrónico</label>
                        <input
                            id={id("email")}
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            autoCapitalize="none"
                            spellCheck={false}
                            placeholder="nombre@correo.com"
                            maxLength={254}
                            value={contact.email}
                            onChange={(e) => onChange("email", e.target.value)}
                            onBlur={onEmailBlur}
                            aria-invalid={errors.email ? true : undefined}
                            aria-describedby={id("email-error")}
                        />
                        <strong id={id("email-error")} className="survey-error" role="alert">
                            {errors.email}
                        </strong>
                    </div>
                </div>
            )}
            {/* Aviso de la Ley 81 de 2019 (Panamá): para qué se usan los datos, dónde
                se guardan, hasta cuándo y cómo ejercer los derechos. Se muestra siempre,
                antes de marcar el sorteo, para que el consentimiento sea informado. */}
            <div className="survey-fine-print survey-privacy">
                <p className="survey-privacy-title" id={id("privacy-title")}>
                    <i className="fa-solid fa-lock" aria-hidden="true" /> Protección de datos personales · Ley 81 de
                    2019
                </p>
                <ul aria-labelledby={id("privacy-title")}>
                    <li>
                        <strong>Para qué:</strong> Python Panamá usa tu nombre y correo solo para el sorteo y para
                        escribirte si ganas.
                    </li>
                    <li>
                        <strong>Tus respuestas</strong> son confidenciales: los resultados se publican agrupados, sin
                        nombres.
                    </li>
                    <li>
                        <strong>Dónde se guardan:</strong> en Supabase, nuestro proveedor de base de datos, con
                        servidores en Estados Unidos. No los compartimos con nadie más ni los usamos con fines
                        comerciales.
                    </li>
                    <li>
                        <strong>Hasta cuándo:</strong> borramos tu nombre y correo {RETENTION_DAYS} días después de
                        entregar los premios.
                    </li>
                    <li>
                        <strong>Tus derechos:</strong> para consultarlos, corregirlos, eliminarlos o retirarte del
                        sorteo, escribe a <a href="mailto:pythonpanama4@gmail.com">pythonpanama4@gmail.com</a>.
                    </li>
                </ul>
                <p>Al marcar el sorteo, aceptas este uso y las bases del sorteo.</p>
            </div>
            {/* Bases del sorteo, plegables para no alargar la tarjeta. */}
            <details className="survey-fine-print survey-rules">
                <summary>Bases del sorteo</summary>
                <ul>
                    <li>
                        <strong>Quién participa:</strong> personas mayores de edad que completen la encuesta y marquen el
                        sorteo. Cada persona participa una sola vez.
                    </li>
                    <li>
                        <strong>Hasta cuándo:</strong> puedes participar hasta las 11:59 p. m. del{" "}
                        {SURVEY_CLOSES_LABEL} (hora de Panamá).
                    </li>
                    <li>
                        <strong>Premios:</strong> {prizeList()}.
                    </li>
                    <li>
                        <strong>Cómo se elige:</strong> al azar, el {RAFFLE_DATE_LABEL}, entre las participaciones válidas.
                        Se excluyen los correos falsos o repetidos.
                    </li>
                    <li>
                        <strong>Aviso:</strong> escribimos por correo a quien gane. Si no responde en{" "}
                        {RAFFLE_REPLY_DAYS} días, ese premio se sortea de nuevo.
                    </li>
                    <li>
                        <strong>Entrega:</strong> solo en Panamá; los premios no se envían al exterior.
                    </li>
                </ul>
            </details>
        </>
    );
}

