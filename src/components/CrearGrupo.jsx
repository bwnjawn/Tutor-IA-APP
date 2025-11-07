// src/components/CrearGrupo.jsx

import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function CrearGrupo({ user, onCreacionExitosa }) {
    const [nombreGrupo, setNombreGrupo] = useState('');
    const [materiaGrupo, setMateriaGrupo] = useState('');
    const [esPrivado, setEsPrivado] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [exito, setExito] = useState(null);

    // Opciones de materias restringidas (¡Puedes expandir esta lista!)
    const materiasDisponibles = [
        "Matemáticas",
        "Física",
        "Química",
        "Biología",
        "Historia",
        "Lenguaje",
        "Programación",
        "Economía",
        "Derecho",
        "Inglés",
        "Otros" // Opción para cualquier otra materia
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            setError("Debes iniciar sesión para crear un grupo.");
            return;
        }
        if (!nombreGrupo.trim() || !materiaGrupo.trim()) {
            setError("Por favor, completa el nombre y la materia del grupo.");
            return;
        }

        setLoading(true);
        setError(null);
        setExito(null);

        try {
            const { data, error: dbError } = await supabase
                .from('grupos_estudio')
                .insert({
                    nombre: nombreGrupo,
                    materia: materiaGrupo,
                    creador_id: user.id,
                    es_privado: esPrivado,
                })
                .select()
                .single();

            if (dbError) throw dbError;

            // Añadir al creador automáticamente al grupo
            const { error: participanteError } = await supabase
                .from('participantes_grupo')
                .insert({ grupo_id: data.id, usuario_id: user.id });

            if (participanteError) throw participanteError;

            setExito(`✅ Grupo "${nombreGrupo}" creado exitosamente y te has unido.`);
            setNombreGrupo('');
            setMateriaGrupo('');
            setEsPrivado(false);
            if (onCreacionExitosa) {
                onCreacionExitosa(); // Notifica al padre para recargar la lista de grupos
            }

        } catch (err) {
            console.error('Error al crear el grupo:', err);
            setError(`Fallo al crear el grupo: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        // 🛑 ESTILO: Contenedor principal con sombra y bordes redondeados (Airbnb style)
        <div style={{
            padding: '25px',
            backgroundColor: 'var(--fondo)', // Color de fondo claro
            borderRadius: 'var(--radius-grande)', // Bordes redondeados
            boxShadow: 'var(--sombra)', // Sombra definida en tu CSS global
            marginBottom: '20px', // Espacio abajo
            border: '1px solid var(--gris-borde)' // Borde sutil
        }}>
            <h3 style={{ color: 'var(--verde-oscuro)', marginBottom: '20px' }}>Crear Nuevo Grupo de Estudio</h3>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '15px' }}>
                <input
                    type="text"
                    placeholder="Nombre del Grupo (ej. Ayudantía Cálculo 1)"
                    value={nombreGrupo}
                    onChange={(e) => setNombreGrupo(e.target.value)}
                    required
                    style={{
                        padding: '12px 15px',
                        borderRadius: 'var(--radius-suave)',
                        border: '1px solid var(--gris-borde)',
                        fontSize: '1em',
                        width: '100%',
                        boxSizing: 'border-box'
                    }}
                />
                
                {/* 🛑 MATERIA RESTRINGIDA: Ahora es un select */}
                <select
                    value={materiaGrupo}
                    onChange={(e) => setMateriaGrupo(e.target.value)}
                    required
                    style={{
                        padding: '12px 15px',
                        borderRadius: 'var(--radius-suave)',
                        border: '1px solid var(--gris-borde)',
                        fontSize: '1em',
                        width: '100%',
                        boxSizing: 'border-box',
                        backgroundColor: 'white',
                        appearance: 'none', // Quita el estilo por defecto del navegador
                        backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23000000%22%20d%3D%22M287%2C118.8L146.2%2C259.4L5.4%2C118.8C-1.8%2C111.5-1.8%2C100.3%2C5.4%2C93c7.2-7.2%2C18.4-7.2%2C25.6%2C0l115.2%2C115.2l115.2-115.2c7.2-7.2%2C18.4-7.2%2C25.6%2C0C294.2%2C100.3%2C294.2%2C111.5%2C287%2C118.8z%22%2F%3E%3C%2Fsvg%3E")',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 15px center',
                        backgroundSize: '12px'
                    }}
                >
                    <option value="" disabled>Selecciona una materia</option>
                    {materiasDisponibles.map((materia) => (
                        <option key={materia} value={materia}>{materia}</option>
                    ))}
                </select>

                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--gris-texto)' }}>
                    <input
                        type="checkbox"
                        checked={esPrivado}
                        onChange={(e) => setEsPrivado(e.target.checked)}
                        style={{ transform: 'scale(1.2)' }}
                    />
                    Grupo Privado (Solo invitados pueden unirse)
                </label>

                <button
                    type="submit"
                    disabled={loading || !user}
                    className="btn btn-primary" // Clase CSS de tu botón primario
                    style={{ width: '100%', padding: '12px', fontSize: '1.1em' }}
                >
                    {loading ? 'Creando...' : 'Crear Grupo'}
                </button>

                {error && <p style={{ color: 'var(--color-error)', marginTop: '10px' }}>⚠️ {error}</p>}
                {exito && <p style={{ color: 'var(--verde-principal)', marginTop: '10px' }}>✅ {exito}</p>}
            </form>
        </div>
    );
}