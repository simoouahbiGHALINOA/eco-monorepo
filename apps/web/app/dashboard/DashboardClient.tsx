'use client';

import React from 'react';
import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import styles from './dashboard.module.scss';

export default function DashboardClient() {
  const handleLogout = async () => {
    await signOut({
      redirect: true,
      callbackUrl: '/auth/login',
    });
  };

  return (
    <section className={styles.logoutSection}>
      <h3 className={styles.sectionTitle}>Account Actions</h3>
      <button onClick={handleLogout} className={styles.logoutButton}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
      <p className={styles.logoutHint}>
        You will be redirected to the home page when you logout.
      </p>
    </section>
  );
}
