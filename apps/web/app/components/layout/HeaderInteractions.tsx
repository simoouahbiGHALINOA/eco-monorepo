'use client';
import React from 'react';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Settings } from 'lucide-react';
import styles from './Header.module.scss';
import { useLayoutState } from './LayoutStateProvider';

export const LeftToggle = () => {
  const { leftOpen, toggleLeft } = useLayoutState();
  return (
    <button 
      className={styles.toggleButton} 
      onClick={toggleLeft} 
      title={leftOpen ? 'Close Left Sidebar' : 'Open Left Sidebar'}
      aria-label="Toggle Left Sidebar"
    >
      {leftOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
    </button>
  );
};

export const RightToggle = () => {
  const { rightOpen, toggleRight } = useLayoutState();
  return (
    <button 
      className={styles.toggleButton} 
      onClick={toggleRight} 
      title={rightOpen ? 'Close Right Sidebar' : 'Open Right Sidebar'}
      aria-label="Toggle Right Sidebar"
    >
      {rightOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
    </button>
  );
};

export const SettingsToggle = () => {
  const { isSettingsOpen, toggleSettings } = useLayoutState();
  return (
    <button 
      className={styles.toggleButton} 
      onClick={toggleSettings} 
      title="Toggle Settings"
      aria-label="Toggle Settings"
    >
      <Settings size={20} className={isSettingsOpen ? styles.activeIcon : ''} />
    </button>
  );
};