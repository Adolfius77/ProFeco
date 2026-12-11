import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { OfertasEnVivoProvider } from './ws/OfertasEnVivo.jsx';
import './estilos.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <OfertasEnVivoProvider>
          <App />
        </OfertasEnVivoProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
