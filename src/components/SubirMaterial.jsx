// src/components/SubirMaterial.jsx

import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

// --- Definición de Asignaturas (Lista Fija) ---
const ASIGNATURAS_POR_AREA = [
    { area: 'Ingeniería (Matemáticas y Física)', materias: ['Cálculo I', 'Cálculo II', 'Cálculo III (Multivariable)', 'Álgebra Lineal', 'Ecuaciones Diferenciales', 'Física Mecánica', 'Física (Electricidad y Mag.)'] },
    { area: 'Ingeniería (Computación)', materias: ['Programación (Fundamentos)', 'Programación Orientada a Objetos', 'Estructuras de Datos', 'Bases de Datos'] },
    { area: 'Ingeniería (Otras)', materias: ['Estática', 'Resistencia de Materiales', 'Termodinámica', 'Química General'] },
    { area: 'Arquitectura', materias: ['Taller de Proyectos', 'Historia de la Arquitectura', 'Materiales de Construcción', 'Estructuras (Arquitectura)', 'Software (AutoCAD/Revit)'] },
    { area: 'Medicina (Ciencias Básicas)', materias: ['Anatomía', 'Fisiología', 'Bioquímica', 'Histología', 'Fisiopatología', 'Farmacología'] }
];

export default function SubirMaterial({ user, onUploadExitosa }) {
    const [titulo, setTitulo] = useState('');
    const [materia, setMateria] = useState(''); // Estado para el <select>
    const [descripcion, setDescripcion] = useState(''); 
    const [fileToUpload, setFileToUpload] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

    const user_id = user?.id;

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            setFileToUpload(file);
            setError(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user_id || enviando || !titulo || !materia || !descripcion || !fileToUpload) {
            setError('Por favor, complete todos los campos y suba un archivo.');
            return;
        }

        setEnviando(true);
        setError(null);
        let finalFileUrl = '';
        const bucketName = 'tutor_files'; 

        try {
            // 1. SUBIDA DEL ARCHIVO AL STORAGE
            const filePath = `${user_id}/material/${materia}-${Date.now()}-${fileToUpload.name}`;
            
            const { error: uploadError } = await supabase.storage
                .from(bucketName) 
                .upload(filePath, fileToUpload);

            if (uploadError) throw uploadError;

            // 2. GENERAR URL DE DESCARGA
            const urlBase = 'https://dvkaycbzgydwsqfooquc.supabase.co'; 
            finalFileUrl = `${urlBase}/storage/v1/object/public/${bucketName}/${filePath}`;
            
            // 3. INSERCIÓN EN LA TABLA 'material_estudio'
            const { error: dbError } = await supabase
                .from('material_estudio')
                .insert([
                    {
                        autor_id: user_id, 
                        titulo: titulo,
                        materia: materia, // <-- Se guarda el valor del <select>
                        descripcion: descripcion,
                        url_archivo: finalFileUrl,
                    }
                ]);

            if (dbError) throw dbError;
            
            alert('✅ Material subido con éxito.');
            setTitulo(''); setMateria(''); setDescripcion(''); setFileToUpload(null);
            
            if (onUploadExitosa) onUploadExitosa(); // Recarga la lista
        } catch (error) {
            console.error('Error durante la subida de material:', error);
            setError(`Error: ${error.message || error.error_description}.`);
        } finally {
            setEnviando(false);
        }
    };

    // --- RENDERIZADO (Aplicando Estilos) ---
    return (
        <div 
            className="card" 
            style={{ 
                backgroundColor: '#f0f5f1', // Verde pálido
                border: '1px solid var(--verde-principal)' 
            }}
        >
            <h4 style={{ color: 'var(--verde-oscuro)', marginBottom: '20px' }}>📂 Subir Nuevo Material de Estudio</h4>
            
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '15px' }}>
                
                <input type="text" placeholder="Título del Documento" value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
                
                {/* 🛑 CORRECCIÓN: Input de Materia cambiado a Select */}
                <select 
                    value={materia} 
                    onChange={(e) => setMateria(e.target.value)} 
                    required
                >
                    <option value="" disabled>Selecciona la materia...</option>
                    {ASIGNATURAS_POR_AREA.map(area => (
                        <optgroup label={area.area} key={area.area}>
                            {area.materias.map(materia => (
                                <option value={materia} key={materia}>{materia}</option>
                            ))}
                        </optgroup>
                    ))}
                </select>

                <textarea placeholder="Descripción del material..." value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required style={{ minHeight: '50px' }}/>
                
                <input 
                    type="file" 
                    accept=".pdf,.doc,.docx,image/*" 
                    onChange={handleFileSelect} 
                    disabled={enviando} 
                    style={{
                        padding: '10px',
                        border: '1px solid var(--gris-borde)',
                        borderRadius: 'var(--radius-suave)',
                        backgroundColor: 'var(--blanco)'
                    }}
                />
                
                {fileToUpload && <p style={{color: 'var(--verde-principal)', margin: '0 0 5px 0'}}>Archivo listo: {fileToUpload.name}</p>}
                
                <button 
                    type="submit" 
                    disabled={enviando || !fileToUpload} 
                    className="btn btn-primary"
                >
                    {enviando ? 'Registrando...' : 'Subir Material'}
                </button>

                {error && <p style={{ color: '#dc3545', marginTop: '10px' }}>⚠️ {error}</p>}
            </form>
        </div>
    );
}