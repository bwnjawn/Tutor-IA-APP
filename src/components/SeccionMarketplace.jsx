// src/components/SeccionMarketplace.jsx

import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import AyudantiaCard from './AyudantiaCard';
import DetallesModal from './DetallesModal'; // <-- Importamos el Modal de Detalles

// --- Lista Fija de Asignaturas (para el filtro) ---
const ASIGNATURAS_POR_AREA = [
    { area: 'Ingeniería (Matemáticas y Física)', materias: ['Cálculo I', 'Cálculo II', 'Cálculo III (Multivariable)', 'Álgebra Lineal', 'Ecuaciones Diferenciales', 'Física Mecánica', 'Física (Electricidad y Mag.)'] },
    { area: 'Ingeniería (Computación)', materias: ['Programación (Fundamentos)', 'Programación Orientada a Objetos', 'Estructuras de Datos', 'Bases de Datos'] },
    { area: 'Ingeniería (Otras)', materias: ['Estática', 'Resistencia de Materiales', 'Termodinámica', 'Química General'] },
    { area: 'Arquitectura', materias: ['Taller de Proyectos', 'Historia de la Arquitectura', 'Materiales de Construcción', 'Estructuras (Arquitectura)', 'Software (AutoCAD/Revit)'] },
    { area: 'Medicina (Ciencias Básicas)', materias: ['Anatomía', 'Fisiología', 'Bioquímica', 'Histología', 'Fisiopatología', 'Farmacología'] }
];

// --- Sub-componente para Filtro de Estrellas Clickeable ---
const StarRatingFilter = ({ currentRating, onChange }) => {
    return (
        <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>Calificación Mínima:</label>
            <div style={{ display: 'flex', gap: '2px', cursor: 'pointer' }}>
                {[...Array(5)].map((_, index) => {
                    const ratingValue = index + 1;
                    return (
                        <span 
                            key={ratingValue}
                            style={{ 
                                fontSize: '2rem', 
                                color: ratingValue <= currentRating ? '#ffc107' : 'var(--gris-borde)',
                                transition: 'color 0.2s',
                                padding: '0 2px'
                            }}
                            onClick={() => onChange(ratingValue)}
                        >★</span>
                    );
                })}
                {currentRating > 0 && (
                    <button onClick={() => onChange(0)} className="btn" style={{ background: 'none', color: '#dc3545', marginLeft: '10px', padding: '0 5px' }}>
                        (Limpiar)
                    </button>
                )}
            </div>
        </div>
    );
};

// --- Componente Principal del Marketplace ---
export default function SeccionMarketplace() {
    
    const [ayudantias, setAyudantias] = useState([]);
    const [filtros, setFiltros] = useState({
        materia: '',
        minCalificacion: 0,
        maxPrecio: 50000,
        tipo: '', 
        localidad: ''
    });
    const [loading, setLoading] = useState(true);
    const [modalData, setModalData] = useState(null); // Estado para el modal de detalles

    // 1. LECTURA Y FILTRADO DE AYUDANTÍAS (ACTUALIZADO)
    const fetchAyudantias = async (currentFiltros) => { 
        setLoading(true);
        try {
            // Solicitamos todos los datos del tutor que necesitamos en el modal
            let query = supabase
                .from('ayudantias')
                .select(`
                    *, 
                    tutor:tutor_id( 
                        id,
                        nombre, 
                        apellido, 
                        foto_url, 
                        telefono, 
                        promedio_calificacion 
                    ) 
                `)
                .eq('disponible', true)
                .order('created_at', { ascending: false });

            // Aplicar filtros de Supabase
            if (currentFiltros.materia) {
                query = query.eq('materia', currentFiltros.materia);
            }
            if (currentFiltros.maxPrecio < 50000) {
                query = query.lte('precio_hora', currentFiltros.maxPrecio);
            }
            if (currentFiltros.tipo) {
                query = query.eq('tipo', currentFiltros.tipo);
            }
            if (currentFiltros.localidad) {
                query = query.ilike('localidad', `%${currentFiltros.localidad}%`);
            }

            const { data, error } = await query;
            if (error) throw error;
            
            const ayudantiasFiltradas = data.filter(ayudantia => 
                (ayudantia.tutor?.promedio_calificacion || 0) >= currentFiltros.minCalificacion
            );
            
            setAyudantias(ayudantiasFiltradas);

        } catch (error) { 
            console.error('Error al cargar ayudantías:', error.message);
            setAyudantias([]); 
        }
        setLoading(false);
    };

    // 2. MANEJO DE CAMBIO DE FILTROS (Unificado)
    const handleFiltroChange = (e) => {
        const { name, value } = e.target;
        const valorProcesado = (name === 'minCalificacion' || name === 'maxPrecio') ? parseFloat(value) : value;
        setFiltros(prev => ({ ...prev, [name]: valorProcesado }));
    };
    
    // 3. MANEJO DE CAMBIO DE ESTRELLAS
    const handleStarChange = (newRating) => {
        setFiltros(prev => ({ ...prev, minCalificacion: newRating }));
    };
    
    // 4. FUNCIÓN CALLBACK PARA CUANDO SE ELIMINA UNA AYUDANTÍA
    const handleAyudantiaEliminada = () => {
        fetchAyudantias(filtros); // Refresca la lista de ayudantías
    };

    // --- EFECTOS ---
    useEffect(() => {
        fetchAyudantias(filtros);
    }, []); 

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchAyudantias(filtros);
        }, 300); 
        return () => clearTimeout(timeoutId);
    }, [filtros]);


    if (loading && !modalData) { 
        return <div style={{ padding: '50px', textAlign: 'center' }}>Cargando Ayudantías...</div>;
    }

    // --- RENDERIZADO (Filtros Corregidos) ---
    return (
        <section id="ayudantes">
            
            <div className="card" style={{ marginBottom: '30px' }}>
                <h2 style={{ marginTop: 0, color: 'var(--verde-oscuro)' }}>Filtrar Ayudantías</h2>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '25px', marginTop: '15px' }}>
                    
                    {/* FILTRO DE MATERIA */}
                    <div>
                        <label style={{ fontWeight: 'bold' }}>Materia:</label>
                        <select name="materia" value={filtros.materia} onChange={handleFiltroChange}>
                            <option value="">Todas las Materias</option>
                            {ASIGNATURAS_POR_AREA.map(area => (
                                <optgroup label={area.area} key={area.area}>
                                    {area.materias.map(materia => (
                                        <option value={materia} key={materia}>{materia}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>

                    {/* FILTRO TIPO */}
                    <div>
                        <label style={{ fontWeight: 'bold' }}>Tipo:</label>
                        <select name="tipo" value={filtros.tipo} onChange={handleFiltroChange}>
                            <option value="">Todas</option>
                            <option value="Online">Online</option>
                            <option value="Presencial">Presencial</option>
                            <option value="Ambas">Ambas</option>
                        </select>
                    </div>

                    {/* FILTRO LOCALIDAD */}
                    <div>
                        <label style={{ fontWeight: 'bold' }}>Localidad (Presencial):</label>
                        <input 
                            type="text" 
                            name="localidad" 
                            placeholder="Ej: Santiago" 
                            value={filtros.localidad} 
                            onChange={handleFiltroChange}
                        />
                    </div>

                    {/* FILTRO DE PRECIO */}
                    <div>
                        <label style={{ fontWeight: 'bold', display: 'block' }}>
                            Precio Máximo: ${Intl.NumberFormat('es-CL').format(filtros.maxPrecio)}
                        </label>
                        <input 
                            type="range" 
                            name="maxPrecio" 
                            min="5000" max="50000" step="1000" 
                            value={filtros.maxPrecio} 
                            onChange={handleFiltroChange}
                            className="custom-slider" 
                        />
                    </div>
                    
                    {/* FILTRO DE ESTRELLAS */}
                    <div style={{gridColumn: '1 / -1'}}>
                        <StarRatingFilter 
                            currentRating={filtros.minCalificacion} 
                            onChange={handleStarChange} 
                        />
                    </div>
                </div>
            </div>

            {/* --- LISTADO DE AYUDANTÍAS --- */}
            
            <h2 style={{ color: 'var(--verde-oscuro)', marginBottom: '20px' }}> Ayudantías Disponibles ({ayudantias.length})</h2>

            <div className="feed" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {ayudantias.length > 0 ? (
                    ayudantias.map((ayudantia) => (
                        <AyudantiaCard 
                            key={ayudantia.id} 
                            ayudantia={ayudantia}
                            onVerDetalles={() => setModalData(ayudantia)} 
                        />
                    ))
                ) : (
                    <p style={{ color: '#dc3545', gridColumn: '1 / -1' }}>
                        No hay ayudantías publicadas que coincidan con los filtros.
                    </p>
                )}
            </div>

            {/* --- VENTANA MODAL DE DETALLES --- */}
            {modalData && (
                <DetallesModal 
                    ayudantia={modalData} 
                    onClose={() => setModalData(null)} 
                    onAyudantiaEliminada={handleAyudantiaEliminada} // Pasa la función de refresco
                />
            )}
        </section>
    );
}