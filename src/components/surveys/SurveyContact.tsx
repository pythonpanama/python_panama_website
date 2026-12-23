// Datos de contacto de la encuesta «Panorama de Python en Panamá»: la tarjeta
// opcional al final. Solo participa en el sorteo quien completa la encuesta.
// El contacto se guarda aparte de las respuestas (ver estadoPython2027Survey.ts).
import { Contact, ContactErrors } from "./estadoPython2027Survey";

type FieldsProps = {
    contact: Contact;
    errors: ContactErrors;
    onChange: (field: keyof Contact, value: string | boolean) => void;
    // Prefijo de los id, para que dos formularios no choquen en la misma página.
    idPrefix: string;
};

export function ContactFields({ contact, errors, onChange, idPrefix }: FieldsProps) {
    const id = (field: string) => `${idPrefix}-${field}`;
    return (
        <>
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
                        maxLength={254}
                        value={contact.email}
                        onChange={(e) => onChange("email", e.target.value)}
                        aria-invalid={errors.email ? true : undefined}
                        aria-describedby={id("email-error")}
                    />
                    <strong id={id("email-error")} className="survey-error" role="alert">
                        {errors.email}
                    </strong>
                </div>
            </div>
            <fieldset className="survey-purposes" aria-describedby={id("purpose-error")}>
                <legend className="survey-visually-hidden">Para qué quieres dejar tus datos</legend>
                <label className="survey-option survey-consent">
                    <input
                        id={id("raffle")}
                        type="checkbox"
                        checked={contact.raffle}
                        onChange={(e) => onChange("raffle", e.target.checked)}
                    />
                    <span>
                        Quiero participar en el sorteo. Python Panamá me escribirá solo para avisarme si gano y
                        coordinar la entrega del premio.
                    </span>
                </label>
                <label className="survey-option survey-consent">
                    <input
                        id={id("results")}
                        type="checkbox"
                        checked={contact.results}
                        onChange={(e) => onChange("results", e.target.checked)}
                    />
                    <span>Quiero recibir los resultados de la encuesta por correo.</span>
                </label>
                <strong id={id("purpose-error")} className="survey-error" role="alert">
                    {errors.purpose}
                </strong>
            </fieldset>
            <p className="survey-fine-print">
                Usaremos tus datos solo para lo que marques. Se guardan aparte de tus respuestas, que siguen siendo
                anónimas.
            </p>
        </>
    );
}

