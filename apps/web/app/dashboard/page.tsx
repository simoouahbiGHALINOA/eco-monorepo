import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { prisma } from '@eco/database';
import { LogOut, Settings, Edit2 } from 'lucide-react';
import Link from 'next/link';
import DashboardClient from './DashboardClient';
import styles from './dashboard.module.scss';

export const metadata = {
  title: 'Dashboard - ECO',
  description: 'User dashboard and profile',
};

export default async function DashboardPage() {
  const session = await getSession();

  if (!session || !session.user) {
    redirect('/auth/login');
  }

  // Fetch full user data from database
  const user = await prisma.user.findUnique({
    where: { id: session.user.id as string },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      avatarUrl: true,
      role: true,
      createdAt: true,
      isVerified: true,
      mfaEnabled: true,
    },
  });

  if (!user) {
    redirect('/auth/login');
  }

  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.dashboardHeader}>
        <div className={styles.headerContent}>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSubtitle}>Welcome back to your workspace</p>
        </div>
      </div>

      <div className={styles.dashboardContent}>
        {/* Profile Card */}
        <section className={styles.profileCard}>
          <div className={styles.profileHeader}>
            <div className={styles.avatarContainer}>
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName || user.username}
                  className={styles.avatar}
                />
              ) : (
                <div className={styles.avatarPlaceholder}>
                  {(user.fullName || user.username)?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <div className={styles.profileInfo}>
              <h2 className={styles.userName}>
                Welcome, {user.fullName || user.username}!
              </h2>
              <p className={styles.userSubtitle}>Manage your account & settings</p>
            </div>
          </div>

          <div className={styles.profileActions}>
            <Link href="/settings" className={styles.actionButton}>
              <Settings size={18} />
              <span>Settings</span>
            </Link>
            <Link href="/profile/edit" className={styles.actionButton}>
              <Edit2 size={18} />
              <span>Edit Profile</span>
            </Link>
          </div>
        </section>

        {/* User Information Grid */}
        <section className={styles.infoGrid}>
          <div className={styles.infoCard}>
            <h3 className={styles.infoLabel}>Email Address</h3>
            <p className={styles.infoValue}>{user.email}</p>
          </div>

          <div className={styles.infoCard}>
            <h3 className={styles.infoLabel}>Username</h3>
            <p className={styles.infoValue}>@{user.username}</p>
          </div>

          <div className={styles.infoCard}>
            <h3 className={styles.infoLabel}>Account Role</h3>
            <div className={styles.roleBadge}>
              <span className={`${styles.badge} ${styles[user.role.toLowerCase()]}`}>
                {user.role}
              </span>
            </div>
          </div>

          <div className={styles.infoCard}>
            <h3 className={styles.infoLabel}>Member Since</h3>
            <p className={styles.infoValue}>
              {new Date(user.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>

          <div className={styles.infoCard}>
            <h3 className={styles.infoLabel}>Email Verified</h3>
            <div className={styles.statusBadge}>
              <span
                className={`${styles.status} ${
                  user.isVerified ? styles.verified : styles.unverified
                }`}
              >
                {user.isVerified ? '✓ Verified' : '○ Unverified'}
              </span>
            </div>
          </div>

          <div className={styles.infoCard}>
            <h3 className={styles.infoLabel}>2FA Status</h3>
            <div className={styles.statusBadge}>
              <span
                className={`${styles.status} ${
                  user.mfaEnabled ? styles.enabled : styles.disabled
                }`}
              >
                {user.mfaEnabled ? '✓ Enabled' : '○ Disabled'}
              </span>
            </div>
          </div>
        </section>

        {/* Activity & Stats */}
        <section className={styles.statsSection}>
          <h3 className={styles.sectionTitle}>Quick Stats</h3>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statValue}>1</div>
              <div className={styles.statLabel}>Active Sessions</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>0</div>
              <div className={styles.statLabel}>Recent Activities</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>100%</div>
              <div className={styles.statLabel}>Security Score</div>
            </div>
          </div>
        </section>

        {/* Logout Component */}
        <DashboardClient />
      </div>
    </div>
  );
}

