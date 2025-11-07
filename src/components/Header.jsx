// src/components/Header.jsx

import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/TutorIA.png'; // 🛑 Asegúrate que esta ruta sea correcta y que el archivo existe

// Recibe 'onCrearAyudantia' (que ahora es "Ser Ayudante")
export default function Header({ user, onLogout, onCrearAyudantia }) { 
    
    const activeStyle = {
        backgroundColor: 'var(--fondo)',
        color: 'var(--verde-principal)',
        fontWeight: 700
    };

    return (
        <header style={{ 
            backgroundColor: 'var(--blanco)', 
            padding: '1rem 2rem', 
            borderBottom: '1px solid var(--gris-borde)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
            
            {/* Contenedor del Logo y Título */}
            <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
                {/* 🛑 CORRECCIÓN: Reemplazamos el '●' por el logo */}
                <img 
                    src={logo} 
                    alt="Tutor IA Logo" 
                    // 🛑 Ajustamos el tamaño del logo para que sea similar al texto del título (1.2rem es 19.2px por defecto, 1.5rem es 24px)
                    style={{ height: '100px', width: '150px' }} // Ajuste para que visualmente sea similar a 1.2rem de texto
                />
                <span style={{ fontWeight: 900, fontSize: '1.7rem', color: 'var(--verde-oscuro)' }}>TUTOR IA</span>
            </Link>

            {/* Navegación (Enlaces a Rutas) */}
            <nav style={{ display: 'flex', gap: '20px' }}>
                <NavLink to="/" className="nav-link" style={({ isActive }) => isActive ? activeStyle : undefined} end>Ayudantes</NavLink>
                <NavLink to="/grupos" className="nav-link" style={({ isActive }) => isActive ? activeStyle : undefined}>Grupos</NavLink>
                <NavLink to="/multimedia" className="nav-link" style={({ isActive }) => isActive ? activeStyle : undefined}>Multimedia</NavLink>
                <NavLink to="/asistente" className="nav-link" style={({ isActive }) => isActive ? activeStyle : undefined}>TUTOR IA</NavLink>
            </nav>

            {/* Autenticación y Botón de Acción */}
            <div style={{ display: 'flex', gap: '10px' }}>
                {user ? (
                    <>
                        {/* El botón "Ser Ayudante" usa la prop onCrearAyudantia */}
                        <button onClick={onCrearAyudantia} className="btn btn-primary">
                            Ser Ayudante
                        </button>
                        
                        <button onClick={onLogout} className="btn btn-outline">
                            Cerrar Sesión
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/auth" className="btn btn-outline">Login</Link>
                        <Link to="/auth" className="btn btn-primary">Registro</Link>
                    </>
                )}
            </div>
        </header>
    );
}