// src/components/SeccionUsuario.jsx

import React from 'react';
import { useOutletContext } from 'react-router-dom';
import CrearAyudantia from './CrearAyudantia'; // Asumo que esta ruta es correcta
import PostularTutor from './PostularTutor';       // Asumo que esta ruta es correcta

// Recibe la función de callback onAyudantiaCreada (para refrescar el marketplace)
export default function SeccionUsuario({ onAyudantiaCreada }) {
    
    // 1. Obtenemos los datos de la sesión y roles desde App.jsx
    //    Esto es CRÍTICO para que aparezca la opción de Crear Ayudantía.
    const { user, esTutor, haPostulado, setHaPostulado } = useOutletContext(); 

    // Este componente no debería renderizar si no hay usuario (App.jsx lo maneja)
    if (!user) {
        return null;
    }

    // --- RENDERIZADO DEL CUADRO DE ROL Y POSTULACIÓN ---
    return (
        <div className="card" style={{ marginBottom: '30px' }}>
            <p style={{ margin: '0 0 10px 0', fontWeight: '600', fontSize: '1.1rem' }}>
                Sesión Iniciada como: <strong>{user.email}</strong>
            </p>
            <hr style={{ margin: '15px 0', border: 'none', borderTop: '1px solid var(--gris-borde)' }} />
            
            {/* LÓGICA CONDICIONAL CLAVE: Chequeo de esTutor */}
            {esTutor ? (
                // CASO 1: Es Tutor Aprobado (Puede Crear Ayudantías)
                <div style={{ color: 'var(--verde-oscuro)', fontWeight: 'bold' }}>
                     <p style={{marginBottom: '10px'}}>✅ ¡Eres Tutor Aprobado! Publica tus Ayudantías:</p>
                     <CrearAyudantia user={user} onCreacionExitosa={onAyudantiaCreada} /> 
                </div>
            ) : haPostulado ? (
                // CASO 2: Postuló pero está Pendiente
                 <p style={{ color: '#E6A23C', fontWeight: 'bold' }}>⏳ Postulación Enviada. Espera la revisión.</p>
            ) : (
                // CASO 3: Usuario Estándar (Debe Postularse)
                <div>
                     <p style={{marginBottom: '10px'}}>¿Quieres ser tutor? Completa tu postulación:</p>
                     {/* La función onPostulacionExitosa actualiza el estado haPostulado a true en App.jsx */}
                     <PostularTutor user={user} onPostulacionExitosa={() => setHaPostulado(true)} />
                </div>
            )}
        </div>
    );
}