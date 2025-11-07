// src/routes/Auth.jsx

import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/TutorIA.png'; // 🛑 Asegúrate que esta ruta sea correcta

export default function Auth() {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [nombre, setNombre] = useState(''); // Para el registro
    const [apellido, setApellido] = useState(''); // Para el registro
    const [isRegistering, setIsRegistering] = useState(false); // Para alternar entre login/registro
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleAuth = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);

        try {
            let authResponse;
            if (isRegistering) {
                // Lógica para REGISTRO
                if (!nombre || !apellido) {
                    throw new Error('Por favor, ingresa tu nombre y apellido.');
                }
                authResponse = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            nombre,
                            apellido,
                        },
                    },
                });
            } else {
                // Lógica para LOGIN
                authResponse = await supabase.auth.signInWithPassword({ email, password });
            }

            const { data, error: authError } = authResponse;

            if (authError) {
                throw authError;
            }

            if (data.user) {
                alert(isRegistering ? '¡Registro exitoso! Por favor, verifica tu correo electrónico para activar tu cuenta.' : '¡Inicio de sesión exitoso!');
                navigate('/'); // Redirige al inicio si el inicio de sesión es directo
            } else if (isRegistering && !data.user && !data.session) {
                // Caso específico de registro donde se envía correo de verificación
                 alert('¡Registro exitoso! Por favor, revisa tu correo electrónico para verificar tu cuenta y luego inicia sesión.');
                 // No redirigir automáticamente, se espera la verificación.
            }

        } catch (error) {
            console.error('Error de autenticación:', error);
            setError(error.message || 'Ocurrió un error inesperado durante la autenticación.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            // 🛑 ESTILO: Degradado de fondo inspirado en Airbnb con tus colores
            background: 'linear-gradient(135deg, var(--verde-claro) 0%, var(--gris-borde) 100%)',
            padding: '20px'
        }}>
            {/* 🛑 ESTILO: Contenedor tipo tarjeta central */}
            <div style={{
                backgroundColor: 'var(--blanco)',
                padding: '40px',
                borderRadius: 'var(--radius-grande)', // Bordes redondeados
                boxShadow: '0 10px 30px rgba(0,0,0,0.15)', // Sombra más pronunciada
                width: '100%',
                maxWidth: '400px',
                textAlign: 'center'
            }}>
                {/* 🛑 ESTILO: Logo de TutorIA */}
                <img 
                    src={logo} 
                    alt="Tutor IA Logo" 
                    style={{ 
                        height: '300px', // Tamaño visible del logo
                        marginBottom: '1px', 
                        filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.1))' // Sombra sutil en el logo
                    }} 
                />
                
                <h2 style={{
                    color: 'var(--verde-oscuro)',
                    marginBottom: '25px',
                    fontSize: '1.8em',
                    fontWeight: 'bold'
                }}>
                    {isRegistering ? 'Regístrate' : 'Inicia Sesión'} en Tutor IA
                </h2>

                <form onSubmit={handleAuth} style={{ display: 'grid', gap: '20px' }}>
                    
                    {/* Campos de Registro (solo si isRegistering es true) */}
                    {isRegistering && (
                        <>
                            {/* 🛑 ESTILO: Input con icono simulado */}
                            <div className="input-with-icon">
                                <span className="icon">👤</span> {/* Icono de usuario */}
                                <input
                                    type="text"
                                    placeholder="Nombre"
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    required
                                    style={{
                                        padding: '12px 15px 12px 45px', // Espacio para el icono
                                        borderRadius: 'var(--radius-grande)', // Bordes muy redondeados
                                        border: '1px solid var(--gris-borde)',
                                        backgroundColor: 'var(--fondo)', // Fondo gris claro
                                        width: '100%',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>
                            {/* 🛑 ESTILO: Input con icono simulado */}
                            <div className="input-with-icon">
                                <span className="icon">👥</span> {/* Icono de grupo (apellido) */}
                                <input
                                    type="text"
                                    placeholder="Apellido"
                                    value={apellido}
                                    onChange={(e) => setApellido(e.target.value)}
                                    required
                                    style={{
                                        padding: '12px 15px 12px 45px',
                                        borderRadius: 'var(--radius-grande)',
                                        border: '1px solid var(--gris-borde)',
                                        backgroundColor: 'var(--fondo)',
                                        width: '100%',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>
                        </>
                    )}

                    {/* Campo Email */}
                    {/* 🛑 ESTILO: Input con icono simulado */}
                    <div className="input-with-icon">
                        <span className="icon">📧</span> {/* Icono de email */}
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{
                                padding: '12px 15px 12px 45px',
                                borderRadius: 'var(--radius-grande)',
                                border: '1px solid var(--gris-borde)',
                                backgroundColor: 'var(--fondo)',
                                width: '100%',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    {/* Campo Contraseña */}
                    {/* 🛑 ESTILO: Input con icono simulado */}
                    <div className="input-with-icon">
                        <span className="icon">🔒</span> {/* Icono de candado */}
                        <input
                            type="password"
                            placeholder="Contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{
                                padding: '12px 15px 12px 45px',
                                borderRadius: 'var(--radius-grande)',
                                border: '1px solid var(--gris-borde)',
                                backgroundColor: 'var(--fondo)',
                                width: '100%',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>
                    
                    {/* Mensajes de Error */}
                    {error && <p style={{ color: '#dc3545', margin: '0', fontSize: '0.9em' }}>{error}</p>}

                    {/* 🛑 ESTILO: Botón de envío principal */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            backgroundColor: 'var(--verde-principal)', // Color principal
                            color: 'white',
                            padding: '14px 25px',
                            borderRadius: 'var(--radius-grande)', // Bordes muy redondeados
                            border: 'none',
                            fontSize: '1.1em',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'background-color 0.3s ease',
                            marginTop: '10px'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--verde-oscuro)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--verde-principal)'}
                    >
                        {loading ? 'Cargando...' : (isRegistering ? 'Registrarse' : 'Iniciar Sesión')}
                    </button>
                </form>

                {/* 🛑 ESTILO: Enlace para alternar entre login/registro */}
                <p style={{ marginTop: '25px', fontSize: '0.95em', color: 'var(--gris-texto)' }}>
                    {isRegistering ? '¿Ya tienes una cuenta?' : '¿No tienes una cuenta?'} {' '}
                    <span
                        onClick={() => setIsRegistering(!isRegistering)}
                        style={{
                            color: 'var(--verde-principal)', // Color principal
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            textDecoration: 'underline'
                        }}
                    >
                        {isRegistering ? 'Inicia Sesión' : 'Regístrate Ahora'}
                    </span>
                </p>
            </div>
        </div>
    );
}