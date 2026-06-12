'use client';

import { useEffect, useState, ReactNode } from 'react';

interface ClientOnlyProps {
  children: ReactNode;
  ssrOnce?: boolean;
}

/**
 * ClientOnly wrapper to prevent hydration mismatch by ensuring
 * children are only rendered on the client side.
 */
export default function ClientOnly({ children, ssrOnce = false }: ClientOnlyProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <>{children}</>;
}
