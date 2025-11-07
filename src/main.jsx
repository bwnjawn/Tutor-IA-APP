// src/main.jsx (Actualizado con Rutas)

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import './index.css'; // Importación de estilos globales

// Importamos las PÁGINAS
import Auth from './pages/Auth.jsx'; 
import SeccionMarketplace from './components/SeccionMarketplace.jsx';
import SeccionGrupos from './components/SeccionGrupos.jsx';
import SeccionMultimedia from './components/SeccionMultimedia.jsx';
import ChatIA from './components/ChatIA.jsx';
// El Dashboard.jsx original ya no se usa como página

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* La Ruta <App /> envuelve a todas las páginas (Layout) */}
        <Route path="/" element={<App />} > 
          
          {/* La página de inicio será el Marketplace */}
          <Route index element={<SeccionMarketplace />} /> 
          
          {/* Las otras páginas de tu navegación */}
          <Route path="grupos" element={<SeccionGrupos />} />
          <Route path="multimedia" element={<SeccionMultimedia />} />
          <Route path="asistente" element={<ChatIA />} />
        </Route>
        
        {/* La autenticación es una ruta separada sin el Layout/Header */}
        <Route path="/auth" element={<Auth />} />

      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);