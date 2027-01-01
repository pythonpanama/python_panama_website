/// <reference types="vite/client" />

/** Año en que se generó el sitio; lo define vite.config.ts. */
declare const __BUILD_YEAR__: number;

interface ImportMetaEnv {
    readonly VITE_SUPABASE_URL?: string;
    readonly VITE_SUPABASE_ANON_KEY?: string;
    readonly VITE_SURVEY_SUPABASE_URL?: string;
    readonly VITE_SURVEY_SUPABASE_KEY?: string;
    readonly VITE_GA_MEASUREMENT_ID?: string;
}
