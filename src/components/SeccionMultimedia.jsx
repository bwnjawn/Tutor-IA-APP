// src/components/SeccionMultimedia.jsx

import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom'; 
import { supabase } from '../supabaseClient';
import SubirMaterial from './SubirMaterial'; 

export default function SeccionMultimedia() {
    
    const { user } = useOutletContext(); 
    const [materiales, setMateriales] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // 🛑 NUEVO ESTADO: Para el buscador
    const [query, setQuery] = useState('');

    // --- FUNCIONES ---

    // 1. LECTURA DE MATERIAL (Actualizada para incluir búsqueda)
    const fetchMaterial = async (searchQuery) => {
        setLoading(true);
        try {
            let queryBuilder = supabase
                .from('material_estudio')
                .select(`
                    *,
                    autor:autor_id(nombre) 
                `)
                .order('created_at', { ascending: false });

            // 🛑 LÓGICA DE BÚSQUEDA: Añadida
            if (searchQuery) {
                // Busca si el 'titulo' O la 'materia' coinciden (ilike es insensible a mayúsculas)
                queryBuilder = queryBuilder.or(`titulo.ilike.%${searchQuery}%,materia.ilike.%${searchQuery}%`);
            }

            const { data, error } = await queryBuilder;

            if (error) throw error;
            setMateriales(data);
        } catch (error) {
            console.error('Error al cargar material de estudio:', error.message);
            setMateriales([]);
        }
        setLoading(false);
    };

    // 2. ELIMINAR MATERIAL (Se mantiene)
    const handleDeleteMaterial = async (materialId, materialTitle) => {
        if (!window.confirm(`¿Estás seguro de eliminar "${materialTitle}"?`)) return;
        try {
            const { error } = await supabase.from('material_estudio').delete().eq('id', materialId);
            if (error) throw error;
            alert(`✅ Material "${materialTitle}" eliminado.`);
            fetchMaterial(query); // Recarga la lista respetando la búsqueda actual
        } catch (error) {
            console.error('Error al eliminar material:', error);
            alert(`Fallo al eliminar: ${error.message}`);
        }
    };

    // 3. REPORTE (Se mantiene)
    const handleReport = (materialId, materialTitle) => {
        alert(`📢 Reportando material: "${materialTitle}".`);
    };

    // --- EFECTOS ---

    // Efecto 1: Carga inicial
    useEffect(() => {
        fetchMaterial(''); // Carga inicial sin búsqueda
    }, []); 

    // 🛑 NUEVO EFECTO: Se ejecuta cuando el usuario DEJA de escribir en el buscador
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchMaterial(query); // Llama a la API con el término de búsqueda
        }, 300); // 300ms de espera (debounce)

        return () => clearTimeout(timeoutId);
    }, [query]); // Se ejecuta cada vez que 'query' cambia


    // --- RENDERIZADO (Aplicando Clases CSS) ---
    return (
        <section id="multimedia" style={{ marginBottom: '40px' }}>
            <h2 style={{ color: 'var(--verde-oscuro)', marginBottom: '20px' }}>Contenido Multimedia y Recursos</h2>

            {user && (
                <SubirMaterial user={user} onUploadExitosa={() => fetchMaterial(query)} />
            )}

            {/* 🛑 NUEVO: Barra de Búsqueda */}
            <div className="card" style={{ marginTop: '20px', marginBottom: '20px' }}>
                <input
                    type="text"
                    placeholder="Buscar por título o tema..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    style={{ margin: 0 }} // El CSS global ya le da estilos
                />
            </div>
            
            {/* LISTADO DE MATERIAL */}
            {loading ? (
                <p>Cargando material...</p>
            ) : (
                <div style={{ marginTop: '20px', display: 'grid', gap: '15px' }}>
                    {materiales.length > 0 ? (
                        materiales.map((material) => (
                            <div key={material.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                                
                                <div style={{ flexGrow: 1, marginRight: '20px' }}>
                                    <h4 style={{ margin: 0, fontSize: '1.1em', color: 'var(--gris-texto)' }}>{material.titulo}</h4>
                                    <p style={{ margin: '3px 0 0 0', fontSize: '0.85em', color: 'var(--gris-texto)' }}>
                                        Tema: <strong>{material.materia}</strong> · Subido por: <strong>{material.autor?.nombre || 'Usuario'}</strong>
                                    </p>
                                    <p style={{ margin: '3px 0 0 0', fontSize: '0.8em', color: '#888' }}>
                                        Fecha: {new Date(material.created_at).toLocaleDateString()}
                                    </p>
                                    <p style={{ margin: '8px 0 0 0', fontSize: '0.9em' }}>
                                        {material.descripcion}
                                    </p>
                                </div>
                                
                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px', alignItems: 'center' }}>
                                    
                                    <a 
                                        href={material.url_archivo} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-primary"
                                        style={{ backgroundColor: '#628f6b', borderColor: '#628f6b5' }}
                                    >
                                        Descargar
                                    </a>
                                    
                                    <button 
                                        onClick={() => handleReport(material.id, material.titulo)}
                                        className="btn" 
                                        style={{ backgroundColor: '#dfb841', borderColor: '#dfb841', color: 'black' }}
                                    >
                                        Reportar
                                    </button>

                                    {user && user.id === material.autor_id && (
                                        <button 
                                            onClick={() => handleDeleteMaterial(material.id, material.titulo)}
                                            className="btn" 
                                            style={{ backgroundColor: '#c15f5f', color: 'white', borderColor: '#dc3545' }}
                                        >
                                            Eliminar
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>No se encontraron materiales que coincidan con la búsqueda.</p>
                    )}
                </div>
            )}
        </section>
    );
}