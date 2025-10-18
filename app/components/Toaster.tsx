'use client';

import { Toaster as SonnerToaster } from 'sonner';

export const Toaster = () => (
  <SonnerToaster
    position="top-center"
    richColors
    closeButton
    toastOptions={{
      className:
        'backdrop-blur-xl border border-white/20 bg-slate-900/75 text-white shadow-glass rounded-2xl py-3 px-4',
      duration: 2600
    }}
  />
);
