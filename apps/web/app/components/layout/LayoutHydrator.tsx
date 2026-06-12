'use client';

import React from 'react';
import { useLayoutState } from './LayoutStateProvider';
import styles from '../../layout.module.scss';
import ClientOnly from '../ui/ClientOnly';

export default function LayoutHydrator({ children }: { children: React.ReactNode }) {
  const { leftOpen, rightOpen, isSettingsOpen } = useLayoutState();
  
  // We use a data attribute on a wrapper to communicate state to CSS
  // without causing a full re-render of the static shell if possible,
  // although since this is a client component, it will trigger hydration.
  return (
    <ClientOnly>
      <div 
        className={`layout-hydrator ${styles.hydrated}`} 
        data-left-open={leftOpen} 
        data-right-open={rightOpen} 
        data-settings-open={isSettingsOpen}
      >
        {children}
      </div>
    </ClientOnly>
  );
}
