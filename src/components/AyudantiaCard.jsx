// src/components/AyudantiaCard.jsx

import React from 'react';

// 1. Recibe 'onVerDetalles' como prop
export default function AyudantiaCard({ ayudantia, onVerDetalles }) {
    
    const renderEstrellas = (rating) => {
        const estrellasLlenas = Math.round(rating);
        const estrellasVacias = 5 - estrellasLlenas;
        return (
            <>
                {[...Array(estrellasLlenas)].map((_, i) => <span key={`f-${i}`} style={{ color: '#ffc107' }}>★</span>)}
                {[...Array(estrellasVacias)].map((_, i) => <span key={`e-${i}`} style={{ color: '#e0e0e0' }}>★</span>)}
            </>
        );
    };

    const rating = ayudantia.tutor?.promedio_calificacion?.toFixed(1) || 0;
    const nombreTutor = ayudantia.tutor?.nombre || 'Tutor';
    const fotoTutor = ayudantia.tutor?.foto_url;

    return (
        <article className="card" style={{ border: '1px solid var(--gris-borde)' }}>
            
            {/* Imagen 4:5 */}
            <div style={{ 
                width: '100%', 
                aspectRatio: '4 / 5', 
                backgroundColor: '#eee', 
                borderRadius: 'var(--radius-suave)', 
                marginBottom: '15px',
                overflow: 'hidden' 
            }}>
                {fotoTutor ? (
                    <img src={fotoTutor} alt={`Foto de ${nombreTutor}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>
                        (Sin Imagen)
                    </div>
                )}
            </div>

            <div className="tutor-content">
                {/* Rating */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '10px' }}>
                    <div className="stars">{renderEstrellas(rating)}</div>
                    <span className="score" style={{ fontWeight: 'bold' }}>{rating > 0 ? rating : 'N/A'}</span>
                </div>

                {/* Título y Nombre */}
                <h3 style={{ fontSize: '1.2rem', color: 'var(--verde-oscuro)', marginBottom: '5px' }}>
                    {ayudantia.titulo}
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--gris-texto)', marginBottom: '10px' }}>
                    Por: <strong>{nombreTutor}</strong>
                </p>

                <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--verde-principal)', marginBottom: '15px' }}>
                    ${ayudantia.precio_hora} / hora
                </p>

                {/* Tags (Materia) */}
                <div className="tags" style={{ marginBottom: '20px' }}>
                    <span style={{ 
                        backgroundColor: 'var(--fondo)', color: 'var(--gris-texto)',
                        padding: '4px 12px', borderRadius: 'var(--radius-total)', 
                        fontSize: '0.8rem', border: '1px solid var(--gris-borde)'
                    }}>
                        {ayudantia.materia}
                    </span>
                </div>

                {/* 2. Botón "Detalles" */}
                <div className="actions">
                    <button 
                        onClick={onVerDetalles} // <-- Llama a la función del padre
                        className="btn btn-primary" 
                        style={{ width: '100%' }}
                    >
                        Detalles
                    </button>
                </div>
            </div>
        </article>
    );
}