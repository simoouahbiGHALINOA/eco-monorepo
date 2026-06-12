'use client';
import React from 'react';
import styles from './Footer.module.scss';

const Footer: React.FC = () => {
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.container}>
        <span className={styles.license}>
          License © {year || ' '}
        </span>
        <span className={styles.logo} aria-label="Company Logo">
          LOGO
        </span>
      </div>
    </footer>
  );
};

export default Footer;
