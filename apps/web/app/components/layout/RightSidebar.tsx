'use client';
import React from 'react';
import styles from './RightSidebar.module.scss';
import { useLayoutState } from './LayoutStateProvider';

export const RightSidebar: React.FC<{ children?: React.ReactNode, className?: string }> = ({ children, className }) => {
  const { rightOpen } = useLayoutState();

  return (
    <aside 
      className={`${styles.sidebar} ${!rightOpen ? styles.collapsed : ''} ${className || ''}`}
    >
      <div className={styles.content}>
        {children}
      </div>
    </aside>
  );
};
