import { useEffect, useState } from "react";
import { BENEFITS, CALLS, COMMITMENT, openSemester, STEPS } from "./volunteerForm";
import { VolunteerClosed } from "./VolunteerClosed";

export function VolunteerComponent() {
    // La fecha se lee en el navegador: el HTML se genera una vez y puede abrirse meses después.
    const [now, setNow] = useState<Date | null>(null);
    const semester = now && openSemester(now);

    useEffect(() => setNow(new Date()), []);

    const signup = now && !semester
        ? <VolunteerClosed now={now} />
        : <a className="ayudar-button" href="/quiero-ayudar/inscripcion">Inscríbete</a>;

    return (
        <div role="main" className="main ayudar">
            <div className="container">
                <h1>Súmate al <span>voluntariado</span></h1>
                <p>
                    Python Panamá funciona gracias a voluntarios.
                    Comparte tu experiencia y crezcamos en comunidad.
                    Buscamos profesionales que quieran aportar lo que saben.
                </p>

                <section className="ayudar-section">
                    <h2>Cómo funciona</h2>
                    <ol className="ayudar-steps">
                        {STEPS.map(({ title, text }) => (
                            <li key={title}><strong>{title}</strong>{text}</li>
                        ))}
                    </ol>
                </section>

                <section className="ayudar-section">
                    <h2>Qué obtienes</h2>
                    <ul className="ayudar-benefits">
                        {BENEFITS.map(({ title, text }) => (
                            <li key={title}><strong>{title}</strong>{text}</li>
                        ))}
                    </ul>
                </section>

                {signup}

                <section className="ayudar-section">
                    <h2>Antes de inscribirte</h2>
                    <dl>
                        {COMMITMENT.map(({ title, text, link }) => (
                            <div key={title}>
                                <dt>{title}</dt>
                                <dd>{text}{link && <> <a href={link.href}>{link.text}</a>.</>}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className="ayudar-section ayudar-calls">
                    <h2>Cuándo puedes inscribirte</h2>
                    <ul>
                        {CALLS.map((call) => (
                            <li key={call.semester}><strong>{call.months}</strong></li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
}
