'use client';

import React from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Settings } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './Header.module.scss';
import { LeftToggle, RightToggle, SettingsToggle } from './HeaderInteractions';

const Header: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isAuthenticated = status === 'authenticated';
  const isLoading = status === 'loading';

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/', redirect: true });
    router.refresh();
  };

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <LeftToggle />
        <div className={styles.brand}>
          <Link href="/" className={styles.brandLink}>
            <span className={styles.logoIcon}>ECO</span>
            <span className={styles.brandName}>Ecosystem</span>
          </Link>
        </div>
      </div>

      <div className={styles.rightSection}>
        {!isLoading && !isAuthenticated ? (
          <div className={styles.authControls}>
            <Link href="/auth/login" className={styles.authButton}>
              Login
            </Link>
            <Link href="/auth/register" className={styles.authButton}>
              Register
            </Link>
          </div>
        ) : isAuthenticated ? (
          <button
            className={styles.authButton}
            onClick={handleSignOut}
          >
            Sign out
          </button>
        ) : null}

        <SettingsToggle />
        <RightToggle />
      </div>
    </header>
  );
};

export default Header;
