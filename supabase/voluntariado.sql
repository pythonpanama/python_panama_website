-- Inscripciones de voluntariado (/quiero-ayudar/inscripcion), proyecto estado-python-panama.
-- El navegador no accede a las tablas: solo ejecuta submit_voluntariado.
-- Los ids de áreas y disponibilidad deben coincidir con
-- src/components/about-us/volunteerForm.ts.

-- Convocatoria abierta en una fecha, o null si están cerradas (hora de Panamá):
-- diciembre y enero = 'AAAA-1' (primer semestre); junio y julio = 'AAAA-2' (PyCon Panamá).
-- Diciembre cuenta para el año siguiente. Debe coincidir con openSemester en volunteerForm.ts.
create function public._convocatoria_voluntariado(p_fecha timestamptz) returns text
language sql immutable set search_path to ''
as $$
    select case extract(month from f)::int
        when 12 then (extract(year from f)::int + 1) || '-1'
        when 1 then extract(year from f)::int || '-1'
        when 6 then extract(year from f)::int || '-2'
        when 7 then extract(year from f)::int || '-2'
    end
    from (select p_fecha at time zone 'America/Panama' as f) x;
$$;
revoke all on function public._convocatoria_voluntariado(timestamptz) from public, anon, authenticated;

create table public.voluntariado_inscripciones (
    id bigint generated always as identity primary key,
    fecha timestamptz not null default now(),
    convocatoria text not null check (convocatoria ~ '^[0-9]{4}-[12]$'),
    nombre text not null check (char_length(nombre) between 3 and 150
        and nombre ~ '^[^ ]+ [^ ]' and nombre ~ '^[[:alpha:]][[:alpha:] ''’.-]*$'),
    email text not null check (char_length(email) <= 254
        and email ~ '^[a-z0-9_%][a-z0-9_%+-]*(\.[a-z0-9_%+-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$'),
    ciudad text not null check (char_length(ciudad) between 2 and 100
        and ciudad ~ '^[[:alpha:]][[:alpha:] ''’.,-]*$'),
    areas text[] not null check (cardinality(areas) between 1 and 2
        and array_position(areas, null) is null
        and areas <@ array['eventos', 'ensenar', 'conferencistas', 'web', 'contenido', 'python-route']),
    disponibilidad text not null check (disponibilidad in ('diario', 'entre-semana-dia', 'entre-semana-noche',
        'fines-de-semana', 'ocasional', 'flexible')),
    -- «¿Qué sabes hacer?», opcional.
    habilidades text check (char_length(habilidades) between 1 and 300),
    mayor_de_edad_y_conducta boolean not null check (mayor_de_edad_y_conducta),
    acepta_uso_datos boolean not null check (acepta_uso_datos)
);
-- Una inscripción por correo en cada convocatoria.
create unique index voluntariado_inscripciones_email on public.voluntariado_inscripciones (email, convocatoria);

-- Control de frecuencia: hash con sal de la IP, nunca la IP. Se borra a la hora.
create table public.voluntariado_limites (
    clave text not null,
    ventana timestamptz not null,
    envios int not null default 1,
    primary key (clave, ventana)
);
create table public.voluntariado_secreto (
    unico boolean primary key default true check (unico),
    sal text not null default gen_random_uuid()::text || gen_random_uuid()::text
);
insert into public.voluntariado_secreto default values;

alter table public.voluntariado_inscripciones enable row level security;
alter table public.voluntariado_limites enable row level security;
alter table public.voluntariado_secreto enable row level security;
revoke all on public.voluntariado_inscripciones, public.voluntariado_limites, public.voluntariado_secreto
    from public, anon, authenticated;

create function public.submit_voluntariado(p_envio jsonb) returns jsonb
language plpgsql security definer set search_path to ''
as $$
declare
    -- 20 envíos por conexión (un evento comparte wifi) y 100 en total, cada 10 minutos.
    c_ip constant int := 20;
    c_global constant int := 100;
    v_ventana timestamptz := to_timestamp(floor(extract(epoch from now()) / 600) * 600);
    v_convocatoria text := public._convocatoria_voluntariado(now());
    v_ip text;
    v_cuenta int;
begin
    if v_convocatoria is null then
        return jsonb_build_object('ok', false, 'error', 'Inscripciones cerradas');
    end if;

    -- Supabase reemplaza x-forwarded-for por la IP real.
    select 'ip:' || encode(sha256(convert_to(coalesce(nullif(btrim(split_part(
        nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ',', 1)), ''),
        'desconocida') || s.sal, 'UTF8')), 'hex')
    into v_ip from public.voluntariado_secreto s;

    delete from public.voluntariado_limites where ventana < now() - interval '1 hour';
    insert into public.voluntariado_limites as l (clave, ventana) values (v_ip, v_ventana)
    on conflict (clave, ventana) do update set envios = l.envios + 1 returning envios into v_cuenta;
    if v_cuenta > c_ip then
        return jsonb_build_object('ok', false, 'error', 'Demasiados envíos');
    end if;
    -- Solo llega aquí lo que no pasó el límite por IP: una conexión no agota el cupo de todos.
    insert into public.voluntariado_limites as l (clave, ventana) values ('global', v_ventana)
    on conflict (clave, ventana) do update set envios = l.envios + 1 returning envios into v_cuenta;
    if v_cuenta > c_global then
        return jsonb_build_object('ok', false, 'error', 'Demasiados envíos');
    end if;

    -- Las restricciones de la tabla validan todo; cualquier fallo es un envío no válido.
    begin
        insert into public.voluntariado_inscripciones
            (convocatoria, nombre, email, ciudad, areas, disponibilidad, habilidades,
             mayor_de_edad_y_conducta, acepta_uso_datos)
        select v_convocatoria,
               btrim(regexp_replace(normalize(p_envio->>'nombre', NFC), '\s+', ' ', 'g')),
               lower(btrim(p_envio->>'email')),
               btrim(regexp_replace(normalize(p_envio->>'ciudad', NFC), '\s+', ' ', 'g')),
               array(select distinct jsonb_array_elements_text(p_envio->'areas')),
               p_envio->>'disponibilidad',
               nullif(btrim(regexp_replace(normalize(p_envio->>'habilidades', NFC), '\s+', ' ', 'g')), ''),
               (p_envio->'mayor_de_edad_y_conducta') = 'true'::jsonb,
               (p_envio->'acepta_uso_datos') = 'true'::jsonb
        -- Correo repetido: se conserva la primera inscripción y no se revela que existe.
        on conflict (email, convocatoria) do nothing;
    exception when others then
        return jsonb_build_object('ok', false, 'error', 'Envío no válido');
    end;
    return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.submit_voluntariado(jsonb) from public, authenticated;
grant execute on function public.submit_voluntariado(jsonb) to anon;

-- Conservación: 12 meses (RETENTION_MONTHS en volunteerForm.ts). Todos los días, 3:10 a. m. de Panamá.
select cron.schedule('voluntariado-borrar-antiguas', '10 8 * * *', $$
    delete from public.voluntariado_inscripciones where fecha < now() - interval '12 months';
    delete from public.voluntariado_limites where ventana < now() - interval '1 hour';
$$);

-- Copia por correo a quien se inscribe, con Resend. La clave está en Supabase › Vault como
-- resend_api_key; nunca va aquí. Sin la clave, o si el envío falla, la inscripción se guarda igual.
-- «habilidades» no se incluye: es texto libre y se podría usar para enviar spam a un correo ajeno.
-- Por lo mismo se separan los puntos de nombre y ciudad: así no se convierten en enlaces.
create extension if not exists pg_net with schema extensions;

create function public._correo_voluntariado(p public.voluntariado_inscripciones) returns jsonb
language sql stable set search_path to ''
as $$
    select jsonb_build_object(
        'from', 'Python Panamá <hola@mail.pythonpanama.org>',
        'to', jsonb_build_array(p.email),
        'reply_to', 'pythonpanama4@gmail.com',
        'subject', 'Recibimos tu inscripción de voluntariado',
        'text', concat_ws(E'\n',
            'Hola, ' || d.nombre || ':',
            '',
            'Gracias por inscribirte como voluntario en Python Panamá. Esta es una copia de tus datos:',
            '',
            'Ciudad: ' || d.ciudad,
            'Áreas: ' || d.areas,
            'Disponibilidad: ' || d.disponibilidad,
            '',
            'Te escribiremos por correo para agendar una reunión.',
            '',
            'Si quieres corregir o eliminar tus datos, o si no te inscribiste tú, responde a este correo.',
            '',
            'Python Panamá',
            'https://pythonpanama.org'),
        -- Colores de public/css/Palette.css: los correos no leen variables CSS.
        'html', concat(
            '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Recibimos tu inscripción de voluntariado</title></head>',
            '<body style="margin:0;padding:0;background:#ffffff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">',
            '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;border:2px solid #0039ed;border-radius:12px;font-family:Montserrat,Arial,sans-serif;font-size:16px;line-height:1.6;color:#4b5563"><tr><td style="padding:32px 28px">',
            '<img src="https://pythonpanama.org/logo.png" width="72" height="72" alt="Python Panamá" style="display:block;border:0">',
            '<h1 style="margin:16px 0 0;font-size:28px;line-height:1.2;color:#0039ed">¡Gracias por sumarte!</h1>',
            '<div style="width:56px;height:4px;margin:14px 0 24px;background:#ffcf00;border-radius:2px;font-size:0;line-height:0">&nbsp;</div>',
            '<p style="margin:0 0 16px">Hola, ', d.nombre, ':</p>',
            '<p style="margin:0 0 20px">Recibimos tu inscripción como voluntario en Python Panamá. Esta es una copia de tus datos:</p>',
            '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-left:3px solid #0069f8;font-size:16px;line-height:1.5;color:#111827">',
            '<tr><td style="padding:2px 0 12px 16px"><strong style="color:#0039ed">Ciudad</strong><br>', d.ciudad, '</td></tr>',
            '<tr><td style="padding:0 0 12px 16px"><strong style="color:#0039ed">Áreas</strong><br>', d.areas, '</td></tr>',
            '<tr><td style="padding:0 0 2px 16px"><strong style="color:#0039ed">Disponibilidad</strong><br>', d.disponibilidad, '</td></tr></table>',
            '<p style="margin:24px 0 0">Te escribiremos por correo para agendar una reunión.</p>',
            '<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e5e7eb;font-size:14px">Si quieres corregir o eliminar tus datos, o si no te inscribiste tú, responde a este correo.</p>',
            '<p style="margin:12px 0 0;font-size:14px"><a href="https://pythonpanama.org" style="color:#0039ed">pythonpanama.org</a></p>',
            '</td></tr></table></td></tr></table></body></html>'))
    -- La tabla solo admite letras y «'’.,-» en nombre y ciudad: no pueden traer HTML.
    from (select
        regexp_replace(p.nombre, '\.(?=\S)', '. ', 'g') as nombre,
        regexp_replace(p.ciudad, '\.(?=\S)', '. ', 'g') as ciudad,
        (select string_agg(a.nombre, ', ' order by a.orden)
            from (values (1, 'eventos', 'Organizar eventos'),
                         (2, 'ensenar', 'Enseñar y acompañar'),
                         (3, 'conferencistas', 'Apoyar a conferencistas'),
                         (4, 'web', 'Mejorar nuestros sitios web'),
                         (5, 'contenido', 'Crear contenido'),
                         (6, 'python-route', 'Apoyar Python Route')) as a(orden, id, nombre)
            where a.id = any (p.areas)) as areas,
        (select o.nombre
            from (values ('diario', 'Todos los días'),
                         ('entre-semana-dia', 'De lunes a viernes, durante el día'),
                         ('entre-semana-noche', 'De lunes a viernes, por la noche'),
                         ('fines-de-semana', 'Sábados y domingos'),
                         ('ocasional', 'Solo en algunas fechas'),
                         ('flexible', 'Tengo horario flexible')) as o(id, nombre)
            where o.id = p.disponibilidad) as disponibilidad) d;
$$;
revoke all on function public._correo_voluntariado(public.voluntariado_inscripciones) from public, anon, authenticated;

create function public._enviar_copia_voluntariado() returns trigger
language plpgsql security definer set search_path to ''
as $$
declare
    v_clave text;
begin
    select decrypted_secret into v_clave from vault.decrypted_secrets where name = 'resend_api_key';
    if v_clave is not null then
        perform net.http_post(
            url := 'https://api.resend.com/emails',
            headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_clave),
            body := public._correo_voluntariado(new));
    end if;
    return null;
exception when others then
    raise warning 'No se pudo enviar la copia de voluntariado: %', sqlstate;
    return null;
end;
$$;
revoke all on function public._enviar_copia_voluntariado() from public, anon, authenticated;

-- Un correo repetido no inserta fila, así que tampoco recibe otra copia.
create trigger voluntariado_enviar_copia after insert on public.voluntariado_inscripciones
    for each row execute function public._enviar_copia_voluntariado();
