// src/components/ChatIA.jsx - CÓDIGO FINAL COMPLETO Y FUNCIONAL

import React, { useState, useRef, useEffect } from 'react';
// Importamos el cliente Supabase ya inicializado globalmente
import { supabase } from '../supabaseClient'; 

// Nombre de la Edge Function desplegada
const FUNCTION_NAME = 'tutor-ia-chat';

// Estado inicial del sistema para el historial de mensajes
const initialMessage = {
  role: 'ia',
  text: '¡Hola! Soy tu TUTOR IA. Estoy listo para ayudarte con explicaciones académicas y resúmenes. ¿Qué necesitas hoy?',
};

// Componente principal del Chat
const ChatIA = () => {
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  // Desplazarse automáticamente al último mensaje
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Función para manejar el envío del mensaje
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();

    // 1. Agregar el mensaje del usuario al historial
    setMessages(prevMessages => [...prevMessages, { role: 'user', text: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      // OBTENER SESIÓN Y TOKEN DE AUTORIZACIÓN
      const { data: { session } } = await supabase.auth.getSession();
      const anonKey = supabase.anonKey; 
      const token = session?.access_token || anonKey; 

      // 1. Obtener la URL de la Edge Function (¡REEMPLAZA ESTO!)
      const EDGE_FUNCTION_URL = 'https://dvkaycbzgydwsqfooquc.supabase.co/functions/v1/tutor-ia-chat'; 
      
      // 2. Realizar la llamada HTTP fetch directa (soluciona el problema de JSON y Headers)
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
            // CRÍTICO: Usamos el token correcto
            'Authorization': `Bearer ${token}`,
            'apikey': anonKey,
            // CRÍTICO: El header que resuelve el error 'Unexpected end of JSON input'
            'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ prompt: userMessage }),
      });

      // 3. Procesar la respuesta
      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.error) throw new Error(data.error); // Error devuelto por el servidor de IA

      // 4. Agregar la respuesta de la IA al historial
      setMessages(prevMessages => [...prevMessages, { role: 'ia', text: data.response }]);
      
    } catch (error) {
      console.error('Error al llamar a la IA:', error.message);
      setMessages(prevMessages => [...prevMessages, { role: 'ia', text: `Error de comunicación. Intenta de nuevo. (${error.message})` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="asistente" style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '1.5em', marginBottom: '15px' }}>🤖 Asistente TUTOR IA</h2>
      
      <div style={{ maxWidth: '800px', margin: '0 auto', border: '1px solid #ccc', borderRadius: '8px', display: 'flex', flexDirection: 'column', height: '60vh', backgroundColor: '#fff' }}>
        
        {/* Contenedor de mensajes */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column' }}>
          {messages.map((msg, index) => (
            <div 
              key={index} 
              style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                marginBottom: '10px',
              }}
            >
              <div 
                style={{
                    maxWidth: '70%',
                    padding: '10px',
                    borderRadius: '15px',
                    backgroundColor: msg.role === 'user' ? '#007bff' : '#f0f0f0',
                    color: msg.role === 'user' ? 'white' : '#333',
                    fontSize: '0.9em',
                }}
              >
                <strong style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
                  {msg.role === 'user' ? 'Tú' : 'TUTOR IA'}
                </strong>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} /> {/* Referencia para el scroll */}
          
          {/* Indicador de carga */}
          {isLoading && (
             <div style={{ padding: '10px', color: '#888' }}>
                 TUTOR IA está pensando...
             </div>
          )}
        </div>

        {/* Formulario de entrada */}
        <form onSubmit={handleSend} style={{ padding: '10px', borderTop: '1px solid #ccc', display: 'flex' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Escribe tu pregunta aquí…"
            style={{ flex: 1, padding: '10px', border: '1px solid #ddd', borderRadius: '5px 0 0 5px' }}
          />
          <button
            type="submit"
            disabled={isLoading}
            style={{
                padding: '10px 15px', 
                backgroundColor: '#007bff', 
                color: 'white', 
                border: 'none', 
                borderRadius: '0 5px 5px 0', 
                cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            Enviar
          </button>
        </form>
      </div>
    </section>
  );
};

export default ChatIA;