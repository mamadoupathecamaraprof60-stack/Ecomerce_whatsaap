'use client';

import { useEffect } from 'react';

/**
 * Charge le bundle JavaScript de Bootstrap 5 uniquement côté client
 * pour activer les composants interactifs natifs (Offcanvas, Modal, Toast, Collapse).
 */
export default function BootstrapClient() {
  useEffect(() => {
    import('bootstrap/dist/js/bootstrap.bundle.min.js');
  }, []);

  return null;
}
