// src/App.jsx (CORREGIDO Y SIMPLIFICADO)

import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom'; 
import { supabase } from './supabaseClient';
import Header from './components/Header'; 
import CrearAyudantia from './components/CrearAyudantia'; // Importamos el formulario para el modal

export default function App() {
    // --- LÓGICA DE SESIÓN (Simplificada) ---
    const [session, setSession] = useState(null); 
    const [loading, setLoading] = useState(true); 
    
    // 🛑 ESTADOS DE ROL ELIMINADOS (esTutor, haPostulado)
    
    // NUEVO ESTADO para controlar el modal de "Crear Ayudantía"
    const [showCrearAyudantiaModal, setShowCrearAyudantiaModal] = useState(false);
    
    const location = useLocation(); 
    const navigate = useNavigate(); 
    const user = session?.user ?? null; 

    // Función de Logout
    const handleLogout = async () => {
        await supabase.auth.signOut();
    };
    
    // 🛑 FUNCIÓN 'checkTutorStatus' ELIMINADA (Ya no es necesaria)

    // --- EFECTO 1: MANEJO DE SESIÓN (Se ejecuta SOLO UNA VEZ) ---
    useEffect(() => {
        setLoading(true);
        
        // Función que actualiza la sesión
        const handleAuthChange = (session) => {
             setSession(session); 
             setLoading(false); // Termina la carga
        };
        
        // 1. Carga inicial de la sesión
        supabase.auth.getSession().then(({ data: { session } }) => {
            handleAuthChange(session);
        });

        // 2. Listener para cambios (Login/Logout)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                handleAuthChange(session); // Actualiza la sesión en Login/Logout
            }
        );

        return () => { 
            subscription.unsubscribe(); 
        };
    }, []); // Arreglo de dependencias VACÍO.

    // --- EFECTO 2: MANEJO DE REDIRECCIÓN (Anti-Bucle) ---
    useEffect(() => {
        if (loading) return; // No hacer nada hasta que la sesión esté cargada

        const isAuthPage = location.pathname === '/auth';
        
        if (!session && !isAuthPage) {
            navigate('/auth'); // No logueado -> A /auth
        } else if (session && isAuthPage) {
            navigate('/'); // Logueado y en /auth -> A Inicio
        }
        
    }, [session, loading, location.pathname, navigate]); 

    
    // --- RENDERIZADO ---

    // 1. Si estamos en /auth, lo renderizamos (Auth.jsx)
    if (location.pathname === '/auth') {
         return <Outlet context={{ session }} />; 
    }

    // 2. Si está cargando (y no estamos en /auth)
    if (loading) {
        return <div style={{ padding: '50px', textAlign: 'center' }}>Cargando sesión...</div>;
    }
    
    // 3. Si no está logueado (estado intermedio antes de redirigir)
    if (!session) {
         return <div style={{ padding: '50px', textAlign: 'center' }}>Redirigiendo a login...</div>;
    }

    // 4. RENDERIZADO DEL LAYOUT (Logueado y no cargando)
    return (
        <div style={{ backgroundColor: 'var(--fondo)', minHeight: '100vh' }}>
            
            {/* El Header ahora controla la apertura del modal */}
            <Header 
                user={user} 
                onLogout={handleLogout} 
                onCrearAyudantia={() => setShowCrearAyudantiaModal(true)} // Pasa la función
            /> 

            <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
                {/* Outlet renderiza la PÁGINA actual (Marketplace, Grupos, etc.) */}
                {/* 🛑 Ya no pasamos roles, solo el usuario */}
                <Outlet context={{ user }} />
            </main>

            {/* --- VENTANA MODAL EMERGENTE DE CREAR AYUDANTÍA --- */}
            {showCrearAyudantiaModal && (
                <div style={{ 
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
                    backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', 
                    alignItems: 'center', zIndex: 2000 
                }}>
                    <div className="card" style={{ maxWidth: '600px', width: '90%', margin: 0, padding: 0 }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid var(--gris-borde)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: 'var(--verde-oscuro)' }}>Publicar Nueva Ayudantía</h3>
                            <button onClick={() => setShowCrearAyudantiaModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5em', cursor: 'pointer', color: 'var(--gris-texto)' }}>
                                &times;
                            </button>
                        </div>
                        
                        <div style={{ padding: '20px' }}>
                            <CrearAyudantia 
                                user={user} 
                                onCreacionExitosa={() => {
                                    setShowCrearAyudantiaModal(false);
                                    window.location.reload(); // Recarga la página para ver la nueva ayudantía
                                }} 
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}