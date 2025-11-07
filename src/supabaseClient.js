// src/supabaseClient.js

import { createClient } from '@supabase/supabase-js';

// Las variables se acceden con import.meta.env en proyectos Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Faltan claves de Supabase. Revisa tu archivo .env");
}

// ESTA LÍNEA ES LA CLAVE: DEBE EXPORTAR la constante 'supabase'
export const supabase = createClient(supabaseUrl, supabaseAnonKey);