import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { fijarUsuarioId } from './api';
import App from './App';
import { store } from './store';
import './estilos.css';

// Cada vez que cambia la sesión, la API empieza a mandar el header X-Usuario-Id correcto.
store.subscribe(() => fijarUsuarioId(store.getState().sesion.usuario?.id ?? null));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
