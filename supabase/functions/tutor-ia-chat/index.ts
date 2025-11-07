// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"

console.log("Hello from Functions!")

Deno.serve(async (req) => {
  const { name } = await req.json()
  const data = {
    message: `Hello ${name}!`,
  }

  return new Response(
    JSON.stringify(data),
    { headers: { "Content-Type": "application/json" } },
  )
})

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/tutor-ia-chat' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
// supabase/functions/tutor-ia-chat/index.ts - Versión Final con FETCH

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

// Clave API se lee de la variable secreta (GEMINI_API_KEY)
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

serve(async (req) => {
    
    // Headers CORS para permitir la comunicación con el frontend de localhost
    const corsHeaders = {
        'Access-Control-Allow-Origin': 'http://localhost:5173', 
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    };
    
    // Manejo de la solicitud OPTIONS (Preflight Request)
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: corsHeaders });
    }

    try {
        // Obtenemos el prompt del cuerpo
        const { prompt } = await req.json();

        if (!prompt || !GEMINI_API_KEY) {
            // Este es el error que ocurre si la clave es nula o el prompt está vacío
            return new Response(JSON.stringify({ error: 'La clave de IA no está configurada correctamente en el servidor.' }), { status: 500, headers: corsHeaders });
        }

        // 2. LLAMADA HTTP FETCH DIRECTA A LA API DE GEMINI
        const geminiResponse = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: `Eres TUTOR IA, un asistente educativo profesional. Responde al estudiante: ${prompt}` }] }],
                config: {
                    temperature: 0.7,
                },
            }),
        });
        
        const geminiData = await geminiResponse.json();

        if (!geminiResponse.ok || geminiData.error) {
            // Captura errores de la API de Google (ej. clave inválida, límite)
            console.error('API Error:', geminiData.error);
            throw new Error('La API de Gemini devolvió un error: ' + (geminiData.error?.message || 'Error desconocido.'));
        }
        
        // Extrae el texto de la respuesta
        const aiResponseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || 'No pude generar una respuesta.';

        // 3. Devolver la respuesta al frontend
        return new Response(JSON.stringify({ response: aiResponseText }), {
            status: 200,
            headers: { 
                ...corsHeaders,
                'Content-Type': 'application/json',
            },
        });

    } catch (error) {
        console.error("Error en la Edge Function:", error);
        return new Response(JSON.stringify({ error: `Error interno: ${error.message}` }), { status: 500, headers: corsHeaders });
    }
});