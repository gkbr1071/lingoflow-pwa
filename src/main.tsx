import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// Register Workbox Service Worker for offline-first PWA support
registerSW({
  immediate: true,
  onOfflineReady() {
    // App assets & core dictionary are precached for offline use
    console.info('[LingoFlow PWA] Çevrimdışı kullanım için hazır.');
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
