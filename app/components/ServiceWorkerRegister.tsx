'use client';

import { useEffect } from 'react';

const SW_PATH = '/sw.js';

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const register = async () => {
      try {
        if (process.env.NODE_ENV !== 'production') {
          const registrations = await navigator.serviceWorker.getRegistrations();
          await Promise.all(registrations.map((registration) => registration.unregister()));
          return;
        }
        await navigator.serviceWorker.register(SW_PATH, { scope: '/' });
      } catch (error) {
        console.warn('Service worker registration failed', error);
      }
    };

    void register();
  }, []);

  return null;
}
