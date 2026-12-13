import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    Promise.all([
      navigator.serviceWorker.getRegistrations().then((regs) =>
        Promise.all(regs.map((reg) => reg.unregister().catch(() => false)))
      ),
      typeof window !== 'undefined' && 'caches' in window
        ? window.caches.keys().then((keys) => Promise.all(keys.map((k) => window.caches.delete(k))))
        : Promise.resolve([]),
    ])
      .then(([unregistered]) => {
        const hadAnyReg = Array.isArray(unregistered) && unregistered.some(Boolean);
        if ((hadController || hadAnyReg) && typeof sessionStorage !== 'undefined') {
          const reloadKey = 'mae_sw_dev_cleaned_reload';
          if (!sessionStorage.getItem(reloadKey)) {
            sessionStorage.setItem(reloadKey, '1');
            window.location.reload();
          }
        }
      })
      .catch(() => {});
  } else {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
