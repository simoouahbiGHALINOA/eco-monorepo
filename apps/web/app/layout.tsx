import React from 'react';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import { metadata as seoMetadata } from './seo';
import { LayoutStateProvider } from './components/layout/LayoutStateProvider';
import ClientOnly from './components/ui/ClientOnly';
import SessionProviderWrapper from './components/auth/SessionProviderWrapper';
import Header from './components/layout/Header';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { RightSidebar } from './components/layout/RightSidebar';
import { MainContent } from './components/layout/MainContent';
import { SettingRightSideBare } from './components/features/settings/SettingRightSideBare';
import Footer from './components/layout/Footer';
import './globals.scss';
import styles from './layout.module.scss';

export const metadata = {
  ...seoMetadata,
};

const ThemeScript = () => {
  const themeScript = `
    (function() {
      try {
        const theme = localStorage.getItem('theme') || 'system';
        const effectiveTheme = theme === 'system' 
          ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
          : theme;
        document.documentElement.setAttribute('data-theme', effectiveTheme);
        document.documentElement.style.colorScheme = effectiveTheme;
      } catch (e) {}
    })();
  `;
  return (
    <script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      suppressHydrationWarning
    />
  );
};

const ServiceWorkerInit = () => {
  const swScript = `
    // Only register the service worker in production/non-localhost environments
    try {
      const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
      if ('serviceWorker' in navigator && !isLocalhost) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('/sw.js').catch(() => {});
        });
      }
    } catch (e) {}
  `;
  return (
    <script
      dangerouslySetInnerHTML={{ __html: swScript }}
      suppressHydrationWarning
    />
  );
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <ThemeScript />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <LayoutStateProvider>
            <ClientOnly>
              <SessionProviderWrapper>
                <div className={`${styles.layoutContainer} ${styles['layout-shell']}`}>
                  <Header />
                  <div className={styles.layoutContent}>
                    <LeftSidebar />
                    <MainContent>{children}</MainContent>
                    <RightSidebar />
                    <SettingRightSideBare />
                  </div>
                  <Footer />
                </div>
              </SessionProviderWrapper>
            </ClientOnly>
          </LayoutStateProvider>
        </ThemeProvider>
        <ServiceWorkerInit />
      </body>
    </html>
  );
}
