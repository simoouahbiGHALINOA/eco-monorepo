import { useEffect, useState } from 'react';

/**
 * Hook that returns true after the component has mounted on the client.
 * This is used to prevent hydration mismatches when rendering theme-dependent
 * or browser-only content.
 */
export function useIsMounted() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted;
}
