// src/components/ChatGrupo.jsx

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';

export default function ChatGrupo({ grupoId, user }) {
    // --- ESTADOS ---
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState(''); // <-- Nombre correcto: setNewMessage
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const chatContainerRef = useRef(null); 
    const [grupoInfo, setGrupoInfo] = useState(null); 

    // Función para desplazarse al final del chat
    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    };

    // Función principal de carga de historial y suscripción
    useEffect(() => {
        if (!grupoId) return;

        const fetchMessages = async () => {
            setLoading(true);
            setError(null);
            try {
                // 1. Obtener información del grupo para el título del chat
                const { data: grupoData, error: grupoError } = await supabase
                    .from('grupos_estudio')
                    .select('nombre')
                    .eq('id', grupoId)
                    .single();

                if (grupoError) throw grupoError;
                setGrupoInfo(grupoData); 

                // 2. Obtener historial de mensajes
                const { data: messagesData, error: messagesError } = await supabase
                    .from('mensajes') 
                    .select(`
                        id,
                        contenido,
                        created_at,
                        emisor_id,
                        emisor:emisor_id(nombre, apellido)
                    `)
                    .eq('grupo_id', grupoId)
                    .order('created_at', { ascending: true });

                if (messagesError) throw messagesError;
                setMessages(messagesData || []);
                scrollToBottom();

            } catch (err) {
                console.error("Error cargando mensajes o grupo:", err.message);
                setError(`Error al cargar el chat: ${err.message}`);
            } finally {
                setLoading(false);
            }
        };

        // 3. Suscribirse a los cambios en TIEMPO REAL
        const subscription = supabase
            .channel(`chat_grupo_${grupoId}`)
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'mensajes', filter: `grupo_id=eq.${grupoId}` },
                async (payload) => {
                    const { data: emisorData } = await supabase
                        .from('usuarios')
                        .select('nombre, apellido')
                        .eq('id', payload.new.emisor_id)
                        .maybeSingle(); // Usar maybeSingle por si el usuario es borrado

                    const newMsg = {
                        ...payload.new,
                        emisor: emisorData || { nombre: 'Miembro' } 
                    };

                    setMessages((prev) => [...prev, newMsg]);
                    scrollToBottom();
                }
            )
            .subscribe();

        fetchMessages(); // Llama a la carga inicial

        // Limpieza
        return () => {
            supabase.removeChannel(subscription);
        };
    }, [grupoId]);


    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Función para enviar un nuevo mensaje
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || !grupoId) return;

        try {
            const { error: dbError } = await supabase
                .from('mensajes') 
                .insert({
                    grupo_id: grupoId,
                    emisor_id: user.id,
                    contenido: newMessage,
                });

            if (dbError) throw dbError;

            setNewMessage(''); // Limpiamos el input
            
        } catch (err) {
            console.error('Error al enviar mensaje:', err.message);
            setError(`Fallo al enviar: ${err.message}`);
        }
    };


    // --- RENDERIZADO ---
    if (loading) return <p style={{ textAlign: 'center', padding: '20px' }}>Cargando chat...</p>;
    if (error) return <p style={{ color: '#dc3545', textAlign: 'center', padding: '20px' }}>{error}</p>; 


    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '600px', 
            backgroundColor: 'var(--fondo)', 
            borderRadius: 'var(--radius-grande)', 
            boxShadow: 'var(--sombra)', 
            border: '1px solid var(--gris-borde)', 
            overflow: 'hidden', 
            marginTop: '20px' 
        }}>
            {/* Encabezado del chat (Nombre del Grupo) */}
            <div style={{
                padding: '15px 20px',
                backgroundColor: 'var(--verde-principal)', 
                color: 'white', 
                borderBottom: '1px solid var(--verde-oscuro)',
                fontWeight: 'bold',
                fontSize: '1.1em',
                textAlign: 'center'
            }}>
                {grupoInfo ? `Chat del Grupo: ${grupoInfo.nombre}` : 'Chat del Grupo'}
            </div>

            {/* Contenedor de Mensajes */}
            <div
                ref={chatContainerRef} // Referencia para el scroll
                style={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                }}
            >
                {messages.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--gris-texto)', fontStyle: 'italic' }}>
                        Sé el primero en enviar un mensaje.
                    </p>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg.id}
                            style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: msg.emisor_id === user?.id ? 'flex-end' : 'flex-start'
                            }}
                        >
                            <div
                                style={{
                                    maxWidth: '70%',
                                    padding: '12px 18px',
                                    borderRadius: '20px', 
                                    wordBreak: 'break-word',
                                    backgroundColor:
                                        msg.emisor_id === user?.id
                                            ? 'var(--verde-principal)' 
                                            : 'var(--gris-borde)',     
                                    color: msg.emisor_id === user?.id ? 'white' : 'var(--gris-texto)',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)', 
                                    textAlign: msg.emisor_id === user?.id ? 'right' : 'left'
                                }}
                            >
                                {msg.emisor_id !== user?.id && (
                                    <strong style={{ display: 'block', marginBottom: '5px', fontSize: '0.9em' }}>
                                        {msg.emisor?.nombre} {msg.emisor?.apellido?.charAt(0)}.
                                    </strong>
                                )}
                                {msg.contenido}
                                <span style={{ display: 'block', fontSize: '0.7em', color: msg.emisor_id === user?.id ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)', marginTop: '5px' }}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Formulario para enviar mensajes */}
            <form onSubmit={handleSendMessage} style={{
                display: 'flex',
                padding: '15px 20px',
                borderTop: '1px solid var(--gris-borde)',
                backgroundColor: 'var(--fondo)' 
            }}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)} // <-- 🛑 CORRECCIÓN: Usamos setNewMessage
                    placeholder="Escribe tu mensaje..."
                    disabled={!user}
                    style={{
                        flexGrow: 1,
                        padding: '10px 15px',
                        borderRadius: 'var(--radius-suave)',
                        border: '1px solid var(--gris-borde)',
                        marginRight: '10px',
                        fontSize: '1em',
                        boxSizing: 'border-box'
                    }}
                />
                <button
                    type="submit"
                    disabled={!user || !newMessage.trim()}
                    className="btn btn-primary"
                    style={{ padding: '10px 20px', fontSize: '1em' }}
                >
                    Enviar
                </button>
            </form>
        </div>
    );
}