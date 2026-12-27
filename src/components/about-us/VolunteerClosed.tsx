import { nextOpening } from "./volunteerForm";

export function VolunteerClosed({ now }: { now: Date }) {
    return (
        <section className="ayudar-closed">
            <h2>Las inscripciones abren el {nextOpening(now)}</h2>
            <p>Mientras tanto, únete a la comunidad para enterarte de las próximas actividades.</p>
            <a className="ayudar-button" href="https://linktr.ee/pythonpanama" target="_blank" rel="noopener noreferrer">
                Unirme a la comunidad
            </a>
        </section>
    );
}
