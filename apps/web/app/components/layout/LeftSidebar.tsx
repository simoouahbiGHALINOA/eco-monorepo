'use client';
import React from 'react';
import styles from './LeftSidebar.module.scss';
import { 
  Home, 
  LayoutDashboard, 
  Settings, 
  User, 
  ChevronRight 
} from 'lucide-react';
import Link from 'next/link';
import { useLayoutState } from './LayoutStateProvider';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home, href: '/' },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
];

export const LeftSidebar: React.FC<{ children?: React.ReactNode, className?: string }> = ({ children, className }) => {
  const { leftOpen } = useLayoutState();

  return (
    <aside 
      className={`${styles.sidebar} ${!leftOpen ? styles.collapsed : ''} ${className || ''}`}
    >
      <div className={styles.content}>
        <div className={styles.navGroup}>
          <div className={styles.groupLabel}>Main Menu</div>
          {NAV_ITEMS.map((item) => (
            <Link key={item.id} href={item.href} className={styles.navButton}>
              <item.icon size={20} className={styles.icon} />
              <span className={styles.label}>{item.label}</span>
              <ChevronRight size={14} className={styles.arrow} />
            </Link>
          ))}
        </div>
        
        <div className={styles.divider} />
        
        {children && (
          <div className={styles.childrenContainer}>
            {children}
          </div>
        )}
      </div>
    </aside>
  );
};
