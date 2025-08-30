'use client';

import { useStore } from '@/lib/store';
import { useEffect, useRef } from 'react';

function StoreInitializer() {
  const initialized = useRef(false);
  const { fetchSystemSettings } = useStore();

  useEffect(() => {
    // Evita a re-inicialização em modo de desenvolvimento com StrictMode
    if (!initialized.current) {
      fetchSystemSettings();
      initialized.current = true;
    }
  }, [fetchSystemSettings]);

  return null; // Este componente não renderiza nada
}

export default StoreInitializer;
