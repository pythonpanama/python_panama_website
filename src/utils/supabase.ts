import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const clients = new Map<string, SupabaseClient>();

// Registros del sitio (formularios cerrados): proyecto pyconpa26-registro.
export function getSupabase() {
    return createPublicClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
}

// Encuesta Panorama de Python en Panamá: proyecto propio, estado-python-panama.
export function getSurveySupabase() {
    return createPublicClient(
        import.meta.env.VITE_SURVEY_SUPABASE_URL,
        import.meta.env.VITE_SURVEY_SUPABASE_KEY,
    );
}

function createPublicClient(url: string | undefined, key: string | undefined) {
    const cached = url && clients.get(url);
    if (cached) return cached;
    if (!url || !key || !url.startsWith('https://')) {
        throw new Error('Supabase public configuration is missing or invalid.');
    }
    // Only public credentials belong in a browser bundle. Never accept service_role.
    if (!key.startsWith('sb_publishable_')) {
        let role: unknown;
        try {
            const payload: unknown = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            role = typeof payload === 'object' && payload !== null && 'role' in payload ? payload.role : undefined;
        } catch {
            throw new Error('Invalid public Supabase key.');
        }
        if (role !== 'anon') throw new Error('Only public Supabase keys are allowed.');
    }
    const client = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    clients.set(url, client);
    return client;
}
