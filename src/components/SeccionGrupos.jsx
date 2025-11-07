// src/components/SeccionGrupos.jsx

import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom'; 
import { supabase } from '../supabaseClient';
import CrearGrupo from './CrearGrupo';
import ChatGrupo from './ChatGrupo';

export default function SeccionGrupos() {
    
    const { user } = useOutletContext(); 

    // --- ESTADOS ---
    const [grupos, setGrupos] = useState([]);
    const [misGruposIds, setMisGruposIds] = useState(new Set()); 
    const [grupoAbiertoId, setGrupoAbiertoId] = useState(null); 
    const [mensajeGrupo, setMensajeGrupo] = useState(null); 
    const [loadingGrupos, setLoadingGrupos] = useState(true);
    
    // 🛑 NUEVO ESTADO PARA EL BUSCADOR
    const [terminoBusqueda, setTerminoBusqueda] = useState('');
    const [resultadosBusqueda, setResultadosBusqueda] = useState([]);


    // --- FUNCIONES ---
    
    // 1. LECTURA DE GRUPOS
    const fetchGrupos = async (userId) => {
        setLoadingGrupos(true);
        try {
            let userGroups = new Set();
            if (userId) {
                const { data: participaciones } = await supabase.from('participantes_grupo').select('grupo_id').eq('usuario_id', userId);
                
                if (participaciones) {
                    userGroups = new Set(participaciones.map(p => p.grupo_id));
                    setMisGruposIds(userGroups);
                }
            }

            const { data: gruposData, error: gruposError } = await supabase.from('grupos_estudio').select(`*, participantes:participantes_grupo(count)`).order('created_at', { ascending: false });

            if (gruposError) throw gruposError;
            
            const gruposConMembresia = gruposData.map(grupo => ({
                ...grupo,
                es_miembro: userGroups.has(grupo.id),
                num_participantes: grupo.participantes[0]?.count || 0,
            }));

            setGrupos(gruposConMembresia);
            setResultadosBusqueda(gruposConMembresia); // Inicialmente, todos los grupos son resultados

        } catch (error) {
            console.error('Error al cargar grupos:', error.message);
            setGrupos([]);
            setResultadosBusqueda([]);
        }
        setLoadingGrupos(false);
    };

    // 2. FUNCIÓN PARA UNIRSE A UN GRUPO
    const handleJoinGroup = async (grupoId, grupoNombre) => {
        if (!user) { setMensajeGrupo({ type: 'error', text: "Debes iniciar sesión para unirte a un grupo." }); return; }
        setMensajeGrupo(null); 
        
        try {
            const { error } = await supabase.from('participantes_grupo').insert({ grupo_id: grupoId, usuario_id: user.id });
            
            if (error) {
                if (error.code === '23505') { throw new Error("Ya eres miembro de este grupo."); }
                throw error;
            }
            
            setMensajeGrupo({ type: 'success', text: `✅ Te uniste al grupo: ${grupoNombre}` });
            await fetchGrupos(user.id); 
            
        } catch (error) {
            console.error('Error al unirse al grupo:', error);
            setMensajeGrupo({ type: 'error', text: `Fallo: ${error.message}` });
        }
    };

    // 🛑 NUEVA FUNCIÓN: Lógica del buscador
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setTerminoBusqueda(query);

        if (query.length > 0) {
            const filtered = grupos.filter(grupo => 
                grupo.nombre.toLowerCase().includes(query) || 
                grupo.id.toLowerCase().includes(query) || // Buscar por ID
                grupo.materia.toLowerCase().includes(query)
            );
            setResultadosBusqueda(filtered);
        } else {
            setResultadosBusqueda(grupos); // Mostrar todos los grupos si la búsqueda está vacía
        }
    };


    // --- EFECTOS ---
    useEffect(() => {
        fetchGrupos(user?.id);
    }, [user]);


    // --- RENDERIZADO (Aplicando Clases CSS) ---
    return (
        <section id="grupos" style={{ marginBottom: '40px' }}>
            <h2 style={{ color: 'var(--verde-oscuro)', marginBottom: '20px' }}>Módulo de Grupos de Estudio</h2>
            
            {/* 🛑 ESTÉTICA: Fondo y borde de 'Crear Grupo' ahora usa la paleta verde */}
            <div className="card" style={{ backgroundColor: '#f0f5f1', border: '1px solid var(--verde-principal)' }}>
                <CrearGrupo user={user} onCreacionExitosa={() => fetchGrupos(user.id)} />
            </div>
            
            {mensajeGrupo && (
                <div 
                    style={{ 
                        padding: '10px', marginTop: '20px', borderRadius: 'var(--radius-suave)',
                        backgroundColor: mensajeGrupo.type === 'success' ? '#d4edda' : '#f8d7da',
                        color: mensajeGrupo.type === 'success' ? '#155724' : '#721c24',
                        fontWeight: 'bold',
                    }}
                >
                    {mensajeGrupo.text}
                </div>
            )}
            
            {/* 🛑 BUSCADOR DE GRUPOS */}
            <div style={{ marginTop: '20px', marginBottom: '30px' }}>
                <input
                    type="text"
                    placeholder="Buscar grupos por nombre, materia o ID..."
                    value={terminoBusqueda}
                    onChange={handleSearch}
                    style={{
                        padding: '12px 15px',
                        borderRadius: 'var(--radius-suave)',
                        border: '1px solid var(--gris-borde)',
                        fontSize: '1em',
                        width: '100%',
                        boxSizing: 'border-box'
                    }}
                />
            </div>


            {/* LISTADO DE GRUPOS */}
            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                {loadingGrupos ? (
                    <p>Cargando grupos...</p>
                ) : resultadosBusqueda.length > 0 ? ( // Usamos resultadosBusqueda aquí
                    resultadosBusqueda.map((grupo) => (
                        // 🛑 ESTÉTICA: Borde verde
                        <div key={grupo.id} className="card" style={{ border: `1px solid ${grupo.es_privado ? 'var(--gris-texto)' : 'var(--verde-principal)'}` }}>
                            <h4 style={{ margin: 0, color: 'var(--gris-texto)' }}>{grupo.nombre}</h4>
                            <p style={{ fontSize: '0.9em', color: 'var(--gris-texto)', margin: '5px 0' }}>Materia: {grupo.materia}</p>
                            
                            {/* 🛑 MOSTRAR ID DEL GRUPO */}
                            <p style={{ fontSize: '0.8em', color: 'var(--gris-claro)', margin: '5px 0' }}>ID: {grupo.id}</p>

                            <p style={{ fontSize: '0.9em', fontWeight: 'bold' }}>Miembros: {grupo.num_participantes || 0}</p>
                            <p style={{ fontSize: '0.8em', fontStyle: 'italic', color: grupo.es_privado ? 'var(--gris-texto)' : 'var(--verde-principal)' }}>
                                Estado: {grupo.es_privado ? 'Privado' : 'Público'}
                            </p>

                            {/* 🛑 ESTÉTICA: Botones usan clases CSS */}
                            {grupo.es_miembro ? (
                                <button 
                                    onClick={() => setGrupoAbiertoId(grupo.id)} 
                                    className="btn btn-primary" // Botón verde
                                    style={{ marginTop: '10px', width: '100%' }}
                                >
                                    Ver Chat
                                </button>
                            ) : grupo.es_privado ? (
                                <button disabled className="btn" style={{ marginTop: '10px', width: '100%' }}>Necesitas Invitación</button>
                            ) : (
                                <button 
                                    onClick={() => handleJoinGroup(grupo.id, grupo.nombre)} 
                                    className="btn btn-outline" // Botón contorno verde
                                    style={{ marginTop: '10px', width: '100%' }}
                                >
                                    Unirme
                                </button>
                            )}
                        </div>
                    ))
                ) : (
                    <p>No hay grupos disponibles. ¡Sé el primero en crear uno!</p>
                )}
            </div>

            {/* --- VENTANA MODAL DEL CHAT DE GRUPO --- */}
            {grupoAbiertoId && (
                <div style={{ 
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', 
                    alignItems: 'center', zIndex: 1000
                }}>
                    <div className="card" style={{ maxWidth: '800px', width: '90%', padding: '20px', margin: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--gris-borde)', paddingBottom: '10px' }}>
                            <h3 style={{ margin: 0, color: 'var(--verde-oscuro)' }}>Chat del Grupo</h3>
                            <button onClick={() => setGrupoAbiertoId(null)} style={{ background: 'none', border: 'none', fontSize: '1.5em', cursor: 'pointer', color: 'var(--gris-texto)' }}>
                                &times; 
                            </button>
                        </div>
                        
                        <ChatGrupo grupoId={grupoAbiertoId} user={user} />
                    </div>
                </div>
            )}
        </section>
    );
}