import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Auto-reload on Vite chunk loading errors (occurs during live deployments)
window.addEventListener('vite:preloadError', () => {
  window.location.reload();
});
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason?.message?.match(/Failed to fetch dynamically imported module/i) || 
      event.reason?.message?.match(/Importing a module script failed/i)) {
    event.preventDefault();
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
