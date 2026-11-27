import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './auth';
import { AvisoServidor } from './AvisoServidor';
// A fonte dos títulos vem junto com o site (sem depender do Google Fonts).
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import '@fontsource/oswald/700.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <AvisoServidor />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
