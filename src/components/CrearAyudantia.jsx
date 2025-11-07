// src/components/CrearAyudantia.jsx

import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

// --- Definición de Asignaturas ---
const ASIGNATURAS_POR_AREA = [
    { area: 'Ingeniería (Matemáticas y Física)', materias: ['Cálculo I', 'Cálculo II', 'Cálculo III (Multivariable)', 'Álgebra Lineal', 'Ecuaciones Diferenciales', 'Física Mecánica', 'Física (Electricidad y Mag.)'] },
    { area: 'Ingeniería (Computación)', materias: ['Programación (Fundamentos)', 'Programación Orientada a Objetos', 'Estructuras de Datos', 'Bases de Datos'] },
    { area: 'Ingeniería (Otras)', materias: ['Estática', 'Resistencia de Materiales', 'Termodinámica', 'Química General'] },
    { area: 'Arquitectura', materias: ['Taller de Proyectos', 'Historia de la Arquitectura', 'Materiales de Construcción', 'Estructuras (Arquitectura)', 'Software (AutoCAD/Revit)'] },
    { area: 'Medicina (Ciencias Básicas)', materias: ['Anatomía', 'Fisiología', 'Bioquímica', 'Histología', 'Fisiopatología', 'Farmacología'] }
];

export default function CrearAyudantia({ user, onCreacionExitosa }) {
    
    // --- ESTADOS PARA EL FORMULARIO ---
    const [nombre, setNombre] = useState(user?.user_metadata?.nombre || '');
    const [apellido, setApellido] = useState('');
    const [telefono, setTelefono] = useState('');
    const [titulo, setTitulo] = useState('');
    const [asignatura, setAsignatura] = useState('');
    const [descripcionRamo, setDescripcionRamo] = useState('');
    const [precio, setPrecio] = useState('');
    const [tipo, setTipo] = useState('Online'); 
    const [localidad, setLocalidad] = useState(''); 
    
    const [fileToUpload, setFileToUpload] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);
    const user_id = user?.id;

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) setFileToUpload(file);
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user_id || enviando || !nombre || !apellido || !asignatura || !descripcionRamo || !fileToUpload || !precio) {
            setError('Por favor, complete todos los campos requeridos (incluyendo precio y foto).');
            return;
        }

        setEnviando(true);
        setError(null);
        let finalFotoUrl = '';

        try {
            // 1. SUBIR LA FOTO DE PERFIL
            const filePath = `${user_id}/foto-perfil-${Date.now()}`;
            const { error: uploadError } = await supabase.storage
                .from('tutor_files')
                .upload(filePath, fileToUpload, { upsert: true });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabase.storage.from('tutor_files').getPublicUrl(filePath);
            finalFotoUrl = publicUrlData.publicUrl;

            // 2. ACTUALIZAR EL PERFIL DEL USUARIO (Tabla 'usuarios')
            // 🛑 CORRECCIÓN: Añadimos 'es_tutor: true'
            const { error: perfilError } = await supabase
                .from('usuarios')
                .update({ 
                    nombre: nombre,
                    apellido: apellido,
                    telefono: telefono || null,
                    foto_url: finalFotoUrl,
                    es_tutor: true // <-- ¡AQUÍ ESTÁ LA CORRECCIÓN!
                })
                .eq('id', user_id);

            if (perfilError) throw perfilError;

            // 3. INSERTAR LA NUEVA AYUDANTÍA (Tabla 'ayudantias')
            // Ahora la RLS de 'ayudantias' (que comprueba es_tutor) SÍ PASARÁ.
            const { error: ayudantiaError } = await supabase
                .from('ayudantias')
                .insert([
                    {
                        tutor_id: user_id, 
                        titulo: titulo,
                        materia: asignatura,
                        descripcion: descripcionRamo,
                        precio_hora: parseFloat(precio),
                        tipo: tipo, 
                        localidad: tipo === 'Presencial' || tipo === 'Ambas' ? localidad : null
                    }
                ]);

            if (ayudantiaError) throw ayudantiaError;

            alert('✅ ¡Tu perfil de tutor y tu ayudantía han sido creados!');
            
            if (onCreacionExitosa) {
                onCreacionExitosa(); 
            }

        } catch (error) {
            console.error('Error al crear ayudantía:', error);
            setError(`Error: ${error.message || error.error_description}`);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '15px' }}>
                
                <h4 style={{ color: 'var(--verde-oscuro)', margin: 0 }}>Tus Datos de Tutor</h4>
                {/* Campos de Perfil */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                        <label>Nombre:</label>
                        <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>
                    <div>
                        <label>Apellido:</label>
                        <input type="text" value={apellido} onChange={(e) => setApellido(e.target.value)} required />
                    </div>
                </div>
                <div>
                    <label>Contacto (Opcional):</label>
                    <input type="text" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Ej: +569..." />
                </div>
                <div>
                    <label>Foto de Perfil:</label>
                    <input type="file" accept="image/*" onChange={handleFileSelect} required style={{ border: 'none', padding: '0' }} />
                </div>

                <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px solid var(--gris-borde)' }} />
                
                <h4 style={{ color: 'var(--verde-oscuro)', margin: 0 }}>Datos de tu Primera Ayudantía</h4>
                {/* Campos de Ayudantía */}
                <div>
                    <label>Título de la Ayudantía:</label>
                    <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} required placeholder="Ej: Clases de Cálculo I" />
                </div>
                <div>
                    <label>Asignatura (Materia):</label>
                    <select id="asignatura" value={asignatura} onChange={(e) => setAsignatura(e.target.value)} required>
                        <option value="" disabled>Selecciona una asignatura...</option>
                        {ASIGNATURAS_POR_AREA.map(area => (
                            <optgroup label={area.area} key={area.area}>
                                {area.materias.map(materia => (
                                    <option value={materia} key={materia}>{materia}</option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                </div>
                <div>
                    <label>Precio por Hora ($ CLP):</label>
                    <input type="number" value={precio} min="0" step="1000" onChange={(e) => setPrecio(e.target.value)} required placeholder="Ej: 10000" />
                </div>
                <div>
                    <label>Tipo de Ayudantía:</label>
                    <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                        <option value="Online">Online</option>
                        <option value="Presencial">Presencial</option>
                        <option value="Ambas">Ambas</option>
                    </select>
                </div>
                {(tipo === 'Presencial' || tipo === 'Ambas') && (
                    <div>
                        <label>Localidad (Presencial):</label>
                        <input type="text" value={localidad} onChange={(e) => setLocalidad(e.target.value)} required placeholder="Ej: Santiago, Chile" />
                    </div>
                )}
                <div>
                    <label>Descripción del Ramo:</label>
                    <textarea value={descripcionRamo} onChange={(e) => setDescripcionRamo(e.target.value)} required placeholder="Describe tu experiencia..." />
                </div>
                
                <button type="submit" disabled={enviando} className="btn btn-primary" style={{marginTop: '10px'}}>
                    {enviando ? 'Publicando...' : 'Publicar Ayudantía'}
                </button>

                {error && <p style={{ color: '#dc3545', fontWeight: 'bold' }}>⚠️ {error}</p>}
            </form>
        </div>
    );
}