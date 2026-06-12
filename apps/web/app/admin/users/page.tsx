'use client';

import React, { useState, useEffect, useCallback } from 'react';
import styles from './users.module.scss';

interface User {
  id: string;
  email: string;
  username: string;
  fullName: string | null;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  isVerified: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [managingUser, setManagingUser] = useState<{ user: User; isOpen: boolean }>({
    user: {} as User,
    isOpen: false,
  });
  const [updatingRole, setUpdatingRole] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}`);
      if (!response.ok) {
        if (response.status === 403) throw new Error('Forbidden: Admin access required');
        throw new Error('Failed to fetch users');
      }
      const data = await response.json();
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [fetchUsers]);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    setUpdatingRole(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update role');
      }

      setManagingUser({ user: {} as User, isOpen: false });
      await fetchUsers();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingRole(false);
    }
  };

  if (error) {
    return (
      <div className={styles.adminUsersContainer}>
        <div className={styles.errorState}>
          <h3>Error</h3>
          <p>{error}</p>
          <button className={`${styles.btn} ${styles.primary}`} onClick={() => fetchUsers()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.adminUsersContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>User Management</h1>
        <div className={styles.searchContainer}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by username or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.tableContainer}>
        {loading && users.length === 0 ? (
          <div className={styles.loadingState}>Loading users...</div>
        ) : (
          <table className={styles.usersTable}>
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Full Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.fullName || '—'}</td>
                  <td>
                    <span className={`${styles.badge} ${styles[user.role.toLowerCase()]}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${user.isVerified ? styles.verified : styles.unverified}`}>
                      {user.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td>
                    <button 
                      className={styles.manageBtn} 
                      onClick={() => setManagingUser({ user, isOpen: true })}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {managingUser.isOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalHeader}>Edit User Role</h2>
            <p style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
              Changing the role for <strong>{managingUser.user.username}</strong>
            </p>
            <select 
              className={styles.roleSelect}
              aria-label="Select User Role"
              defaultValue={managingUser.user.role}
              onChange={(e) => {
                const newRole = e.target.value as any;
                // We don't set state for the role here to avoid re-renders, 
                // but we use the event value in the handleUpdateRole call
              }}
              id="role-selector"
            >
              <option value="USER">USER</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <div className={styles.modalActions}>
              <button 
                className={`${styles.btn} ${styles.secondary}`} 
                onClick={() => setManagingUser({ user: {} as User, isOpen: false })}
                disabled={updatingRole}
              >
                Cancel
              </button>
              <button 
                className={`${styles.btn} ${styles.primary}`} 
                onClick={() => {
                  const selector = document.getElementById('role-selector') as HTMLSelectElement;
                  handleUpdateRole(managingUser.user.id, selector.value);
                }}
                disabled={updatingRole}
              >
                {updatingRole ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
