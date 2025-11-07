import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom'; 
import { supabase } from '../supabaseClient';

// --- Sub-componente: Formulario de Calificación (Corregido) ---
const FormularioCalificacion = ({ ayudantia, user, onNuevaCalificacion }) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comentario, setComentario] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);
    const [exito, setExito] = useState(null);

    const handleSubmitRating = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            setError("Por favor, selecciona al menos una estrella.");
            return;
        }
        
        setEnviando(true);
        setError(null);
        setExito(null);

        try {
            const nuevaCalificacion = {
                tutor_id: ayudantia.tutor.id, 
                estudiante_id: user.id, 
                ayudantia_id: ayudantia.id, 
                puntuacion: rating,
                comentario: comentario
            };

            // Usamos .select() para que Supabase nos devuelva la fila insertada
            const { data, error: dbError } = await supabase
                .from('calificaciones')
                .insert(nuevaCalificacion)
                .select() 
                .single(); 

            if (dbError) throw dbError;
            
            setExito("¡Gracias por tu calificación!");
            setRating(0);
            setComentario('');

            if (onNuevaCalificacion) {
                // Añadimos el nombre del estudiante (que ya conocemos) para la UI
                const calificacionConNombre = {
                    ...data, 
                    estudiante: { 
                        nombre: user.user_metadata?.nombre || 'Tú', 
                        apellido: '' 
                    } 
                };
                onNuevaCalificacion(calificacionConNombre);
            }

        } catch (error) {
            console.error("Error al calificar:", error);
            setError(`Error: ${error.message}`);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div style={{ marginTop: '20px', borderTop: '1px solid var(--gris-borde)', paddingTop: '20px' }}>
            <h4>Calificar esta Ayudantía</h4>
            <form onSubmit={handleSubmitRating}>
                {/* Estrellas */}
                <div style={{ display: 'flex', gap: '5px', cursor: 'pointer', fontSize: '2rem', marginBottom: '10px' }}>
                    {[...Array(5)].map((_, index) => {
                        const ratingValue = index + 1;
                        return (
                            <span 
                                key={ratingValue}
                                style={{ color: ratingValue <= (hoverRating || rating) ? '#ffc107' : '#e0e0e0' }}
                                onClick={() => setRating(ratingValue)}
                                onMouseEnter={() => setHoverRating(ratingValue)}
                                onMouseLeave={() => setHoverRating(0)}
                            >
                                ★
                            </span>
                        );
                    })}
                </div>
                {/* Comentario */}
                <textarea 
                    value={comentario} 
                    onChange={(e) => setComentario(e.target.value)}
                    placeholder="Escribe un comentario breve sobre tu experiencia (opcional)..."
                    style={{ minHeight: '80px', marginBottom: '10px', width: '100%', boxSizing: 'border-box' }}
                />
                <button type="submit" disabled={enviando} className="btn btn-primary">
                    {enviando ? 'Enviando...' : 'Enviar Calificación'}
                </button>
                
                {error && <p style={{ color: '#dc3545', marginTop: '10px' }}>⚠️ {error}</p>}
                {exito && <p style={{ color: 'var(--verde-principal)', marginTop: '10px' }}>✅ {exito}</p>}
            </form>
        </div>
    );
};


// --- Componente Principal del Modal ---
export default function DetallesModal({ ayudantia, onClose, onAyudantiaEliminada }) {
    
    const { user } = useOutletContext();
    const tutor = ayudantia.tutor;

    const [calificaciones, setCalificaciones] = useState([]);
    const [loadingCalificaciones, setLoadingCalificaciones] = useState(true);
    const esPropietario = user && user.id === ayudantia.tutor_id;
    const [reservando, setReservando] = useState(false); // Estado para el botón de reservar

    // 🛑 NUEVA FUNCIÓN: Lógica para el botón "Reservar Ayudantía"
    const handleReservar = async () => {
        if (!user || !tutor) return;
        if (esPropietario) {
            alert("No puedes reservar tu propia ayudantía.");
            return;
        }
        
        setReservando(true);
        const nombreGrupo = `Chat: ${user.email.split('@')[0]} y ${tutor.nombre}`;
        const materiaGrupo = ayudantia.materia;
        
        try {
            // 1. CREAR EL GRUPO PRIVADO
            const { data: grupoData, error: grupoError } = await supabase
                .from('grupos_estudio')
                .insert({
                    nombre: nombreGrupo,
                    materia: materiaGrupo,
                    creador_id: user.id,
                    es_privado: true // Marcado como privado
                })
                .select('id')
                .single();

            if (grupoError) throw grupoError;
            const nuevoGrupoId = grupoData.id;

            // 2. AÑADIR A AMBOS USUARIOS (Estudiante y Tutor)
            const { error: miembroError } = await supabase
                .from('participantes_grupo')
                .insert([
                    { grupo_id: nuevoGrupoId, usuario_id: user.id }, // El estudiante
                    { grupo_id: nuevoGrupoId, usuario_id: tutor.id }  // El tutor
                ]);

            if (miembroError) throw miembroError;

            alert(`✅ ¡Grupo de chat privado creado con ${tutor.nombre}! Puedes verlo en la sección "Módulo de Grupos de Estudio".`);
            onClose(); // Cierra el modal

        } catch (error) {
            console.error('Error al reservar y crear grupo:', error);
            alert(`Fallo al reservar: ${error.message}`);
        } finally {
            setReservando(false);
        }
    };

    // Función de carga de calificaciones
    const fetchCalificaciones = async () => {
        if (!tutor?.id) return; 
        setLoadingCalificaciones(true);
        try {
            const { data, error } = await supabase
                .from('calificaciones')
                .select(`
                    id, puntuacion, comentario, created_at,
                    estudiante:estudiante_id ( nombre, apellido ) 
                `)
                .eq('tutor_id', tutor.id) 
                .order('created_at', { ascending: false });

            if (error) throw error;
            setCalificaciones(data || []);
        } catch (err) {
            console.error("Error cargando calificaciones:", err.message);
        }
        setLoadingCalificaciones(false);
    };

    // useEffect para la carga INICIAL de comentarios
    useEffect(() => {
        fetchCalificaciones();
    }, [tutor.id]);

    // Función para actualizar el estado local (Inmediato)
    const handleNuevaCalificacion = (nuevaCal) => {
        setCalificaciones(prevCalificaciones => [nuevaCal, ...prevCalificaciones]);
    };

    // Función de Eliminación (se mantiene)
    const handleEliminar = async () => {
        if (!window.confirm(`¿Estás seguro de eliminar "${ayudantia.titulo}"?`)) return;
        try {
            const { error } = await supabase.from('ayudantias').delete().eq('id', ayudantia.id); 
            if (error) throw error;
            alert("Ayudantía eliminada con éxito.");
            onAyudantiaEliminada(); 
            onClose(); 
        } catch (error) {
            console.error("Error al eliminar:", error);
            alert(`Error: ${error.message}`);
        }
    };
    
    if (!tutor) {
        return <div>Error al cargar datos del tutor.</div>;
    }

    return (
        <div 
            style={{ 
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
                backgroundColor: 'rgba(0,0,0,0.6)', 
                display: 'flex', justifyContent: 'center', 
                alignItems: 'center', zIndex: 1000
            }}
            onClick={onClose} 
        >
            <div 
                className="card" 
                style={{ 
                    maxWidth: '800px', width: '90%', margin: 0, padding: 0,
                    display: 'grid', gridTemplateColumns: '1fr 1fr',
                    gap: '25px', maxHeight: '90vh',
                }}
                onClick={(e) => e.stopPropagation()} 
            >
                
                {/* --- Columna 1: Imagen y Detalles de Ayudantía --- */}
                <div style={{ padding: '20px', overflowY: 'auto' }}>
                    <div style={{ width: '100%', aspectRatio: '4 / 5', backgroundColor: '#eee', borderRadius: 'var(--radius-suave)', overflow: 'hidden' }}>
                        <img src={tutor.foto_url} alt={`Foto de ${tutor.nombre}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <h3 style={{ marginTop: '15px', color: 'var(--verde-oscuro)' }}>{ayudantia.titulo}</h3>
                    <p><strong>Materia:</strong> {ayudantia.materia}</p>
                    <p><strong>Tipo:</strong> {ayudantia.tipo}</p>
                    {ayudantia.localidad && <p><strong>Localidad:</strong> {ayudantia.localidad}</p>}
                    <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--verde-principal)', margin: '10px 0' }}>
                        ${ayudantia.precio_hora} / hora
                    </p>
                </div>

                {/* --- Columna 2: Info del Tutor y Acciones --- */}
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--gris-borde)', paddingBottom: '10px' }}>
                        <h3 style={{ margin: 0, color: 'var(--verde-oscuro)' }}>Detalles del Tutor</h3>
                        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5em', cursor: 'pointer', color: 'var(--gris-texto)' }}>
                            &times; 
                        </button>
                    </div>

                    <div style={{ flexGrow: 1, marginTop: '20px' }}>
                        <h4>{tutor.nombre} {tutor.apellido}</h4>
                        {tutor.telefono && <p><strong>Contacto:</strong> {tutor.telefono}</p>}
                        <p style={{ marginTop: '15px' }}>{ayudantia.descripcion}</p>

                        <hr style={{margin: '20px 0'}} />

                        {/* SECCIÓN DE LISTADO DE COMENTARIOS */}
                        <div>
                            <h4>Calificaciones y Comentarios ({calificaciones.length})</h4>
                            
                            <div style={{ 
                                maxHeight: '200px', 
                                overflowY: 'auto', 
                                border: '1px solid var(--gris-borde)', 
                                borderRadius: 'var(--radius-suave)', 
                                padding: '10px',
                                background: 'var(--fondo)'
                            }}>
                                {loadingCalificaciones ? (
                                    <p>Cargando comentarios...</p>
                                ) : calificaciones.length > 0 ? (
                                    calificaciones.map(cal => (
                                        <div key={cal.id} style={{ borderBottom: '1px solid var(--gris-borde)', paddingBottom: '10px', marginBottom: '10px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <strong>{cal.estudiante?.nombre || 'Anónimo'}</strong>
                                                <span style={{ color: '#ffc107', fontSize: '0.9rem' }}>
                                                    {'★'.repeat(cal.puntuacion)}
                                                    <span style={{color: '#e0e0e0'}}>{'★'.repeat(5 - cal.puntuacion)}</span>
                                                </span>
                                            </div>
                                            <p style={{ margin: '5px 0 0 0', fontSize: '0.9em' }}>{cal.comentario}</p>
                                            <small style={{ color: '#888' }}>{new Date(cal.created_at).toLocaleDateString()}</small>
                                        </div>
                                    ))
                                ) : (
                                    <p style={{ color: 'var(--gris-texto)', fontStyle: 'italic' }}>
                                        Este tutor aún no tiene calificaciones.
                                    </p>
                                )}
                            </div>

                            {/* Formulario para AÑADIR calificación */}
                            {user && (
                                esPropietario ? (
                                    <p style={{ fontStyle: 'italic', color: 'var(--gris-texto)', marginTop: '10px' }}>
                                        No puedes calificar tu propia ayudantía.
                                    </p>
                                ) : (
                                    <FormularioCalificacion 
                                        ayudantia={ayudantia} 
                                        user={user} 
                                        onClose={onClose} 
                                        onNuevaCalificacion={handleNuevaCalificacion} 
                                    />
                                )
                            )}
                        </div>
                    </div>

                    {/* Botones de Acción (Reservar y Eliminar) */}
                    
                    {esPropietario && (
                         <button 
                            onClick={handleEliminar}
                            className="btn" 
                            style={{ backgroundColor: '#dc3545', color: 'white', borderColor: '#dc3545', width: '100%', marginTop: '10px' }}
                        >
                            Eliminar esta Ayudantía
                        </button>
                    )}
                    
                    {/* 🛑 BOTÓN DE RESERVAR (Ahora funcional) 🛑 */}
                    {!esPropietario && (
                        <button 
                            onClick={handleReservar}
                            disabled={reservando}
                            className="btn btn-primary" 
                            style={{ width: '100%', marginTop: '10px' }}
                        >
                            {reservando ? 'Creando grupo...' : 'Reservar Ayudantía (Crear Chat)'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}