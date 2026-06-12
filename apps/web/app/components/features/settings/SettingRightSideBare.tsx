'use client';

import React from 'react';
import { useTheme } from '@/components/ui/ThemeProvider';
import { useLayoutState } from '@/components/layout/LayoutStateProvider';
import ClientOnly from '@/components/ui/ClientOnly';
import styles from './SettingRightSideBare.module.scss';

export const SettingRightSideBare: React.FC = () => {
  const { isSettingsOpen, toggleSettings } = useLayoutState();
  const { theme, setTheme } = useTheme();

  const themes: { id: 'light' | 'dark' | 'system'; label: string; icon: string }[] = [
    { id: 'light', label: 'Light', icon: '☀️' },
    { id: 'dark', label: 'Dark', icon: '🌙' },
    { id: 'system', label: 'System', icon: '💻' },
  ];

  return (
    <aside className={`${styles.sidebar} ${!isSettingsOpen ? styles.collapsed : ''}`}>
      <div className={styles.content}>
        <header className={styles.header}>
          <h2 className={styles.title}>Settings</h2>
          <button 
            onClick={toggleSettings} 
            className={styles.closeButton} 
            aria-label="Close settings"
          >
            ✕
          </button>
        </header>

        <div className={styles.section}>
          <label className={styles.sectionLabel}>Appearance</label>
          <p className={styles.sectionDescription}>
            Customize how the application looks on your device.
          </p>
          
          <div className={styles.themeGrid}>
            <ClientOnly>
              {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`${styles.themeOption} ${theme === t.id ? styles.active : ''}`}
                    aria-current={theme === t.id ? 'true' : 'false'}
                    aria-label={`Select ${t.label} theme`}
                  >
                  <span className={styles.icon} aria-hidden="true">{t.icon}</span>
                  <span className={styles.label}>{t.label}</span>
                  {theme === t.id && <span className={styles.activeIndicator} aria-hidden="true" />}
                </button>
              ))}
            </ClientOnly>
          </div>
        </div>

        <div className={styles.footer}>
          <p className={styles.version}>v1.0.4-stable</p>
        </div>
      </div>
    </aside>
  );
};
