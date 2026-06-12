'use client';
import React from 'react';
import { useLayoutState } from './LayoutStateProvider';
import styles from './MainContent.module.scss';

interface MainContentProps {
  children: React.ReactNode;
}

export const MainContent: React.FC<MainContentProps> = ({
  children,
}) => {
  const { leftOpen, rightOpen, closeAll } = useLayoutState();

  const handleMainClick = (e: React.MouseEvent) => {
    closeAll();
  };

  return (
    <main 
      onClick={handleMainClick}
      className={`
        ${styles.mainContent} 
        ${leftOpen ? styles.leftOpen : ''} 
        ${rightOpen ? styles.rightOpen : ''}
      `}
    >
      <div className={styles.safeArea}>
        {children}
      </div>
    </main>
  );
};
