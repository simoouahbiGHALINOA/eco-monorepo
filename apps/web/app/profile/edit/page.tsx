'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, AlertCircle, CheckCircle, Loader2, User, Mail, Link as LinkIcon, Upload } from 'lucide-react';
import { CldUploadWidget } from 'next-cloudinary';

export default function EditProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', username: '', email: '', avatarUrl: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`/api/protected/user/profile`);
        if (!res.ok) throw new Error('Failed to load profile');
        const data = await res.json();
        if (mounted && data?.user) {
          setForm({
            fullName: data.user.fullName || '',
            username: data.user.username || '',
            email: data.user.email || '',
            avatarUrl: data.user.avatarUrl || '',
          });
        }
      } catch (err: any) {
        setError(err.message || 'Could not load profile');
      } finally {
        setLoading(false);
      }
    })();
    return () => { mounted = false };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleUploadSuccess = (result: any) => {
    const url = result.info?.secure_url;
    if (url) {
      setForm((prev) => ({ ...prev, avatarUrl: url }));
      setSuccess('Avatar uploaded successfully!');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const res = await fetch(`/api/protected/user/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: form.fullName, username: form.username, avatarUrl: form.avatarUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Failed to save profile');
        setSaving(false);
        return;
      }

      setSuccess('Profile saved successfully!');
      setSaving(false);
      setTimeout(() => router.push('/profile'), 1200);
    } catch (err: any) {
      setError(err.message || 'Failed to save profile');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading your profile...</p>
        </div>
      </div>
    );
  }

  const avatarInitial = form.fullName?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%)' }}>
      {/* Header */}
      <div style={{ padding: '2rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-primary)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            onClick={() => router.push('/profile')} 
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            aria-label="Go back to profile"
          >
            <ArrowLeft size={24} color="var(--text-primary)" />
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>Edit Profile</h1>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Update your personal information</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1rem' }}>
        {error && (
          <div style={{
            marginBottom: '1.5rem',
            padding: '1rem',
            background: 'rgba(176, 0, 32, 0.1)',
            border: '1px solid rgba(176, 0, 32, 0.3)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            <AlertCircle size={20} color="var(--danger-color, #b00020)" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
            <p style={{ margin: 0, color: 'var(--danger-color, #b00020)', fontSize: '0.925rem' }}>{error}</p>
          </div>
        )}

        {success && (
          <div style={{
            marginBottom: '1.5rem',
            padding: '1rem',
            background: 'rgba(0, 122, 61, 0.1)',
            border: '1px solid rgba(0, 122, 61, 0.3)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            <CheckCircle size={20} color="var(--success-color, #007a3d)" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
            <p style={{ margin: 0, color: 'var(--success-color, #007a3d)', fontSize: '0.925rem' }}>{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.75rem' }}>
          {/* Avatar Preview with Upload */}
          <div style={{
            padding: '2rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '120px',
              height: '120px',
              borderRadius: '16px',
              background: form.avatarUrl 
                ? `url('${form.avatarUrl}') center/cover`
                : 'linear-gradient(135deg, var(--accent-color), #66b3ff)',
              color: 'white',
              fontSize: '3rem',
              fontWeight: 700,
              margin: '0 auto 1rem',
              flexShrink: 0,
              position: 'relative',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}>
              {!form.avatarUrl && avatarInitial}
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{form.fullName || 'Your Name'}</h3>
            <p style={{ margin: '0.5rem 0 1.5rem 0', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{form.username || '@username'}</p>
            
            {/* Cloudinary Upload Widget */}
            <CldUploadWidget
              uploadPreset="ECO-SYS"
              onSuccess={handleUploadSuccess}
              onError={(error: any) => setError(`Upload failed: ${error.message}`)}
            >
              {({ open }) => (
                <button 
                  type="button"
                  onClick={() => open()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '10px',
                    background: 'var(--accent-color)',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '0.925rem',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)', e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.2)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)', e.currentTarget.style.boxShadow = 'none')}
                >
                  <Upload size={18} />
                  Upload Avatar
                </button>
              )}
            </CldUploadWidget>
          </div>

          {/* Form Fields */}
          <div style={{ display: 'grid', gap: '1rem' }}>
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                fontSize: '0.925rem'
              }}>
                <User size={16} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'text-bottom' }} />
                Full Name
              </label>
              <input 
                id="fullName"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  fontSize: '1rem',
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
              />
            </div>

            {/* Username */}
            <div>
              <label htmlFor="username" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                fontSize: '0.925rem'
              }}>
                <User size={16} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'text-bottom' }} />
                Username
              </label>
              <input 
                id="username"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="john_doe"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  fontSize: '1rem',
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
              />
            </div>

            {/* Email (Read-only) */}
            <div>
              <label htmlFor="email" style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                fontSize: '0.925rem'
              }}>
                <Mail size={16} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'text-bottom' }} />
                Email Address
              </label>
              <input 
                id="email"
                name="email"
                value={form.email}
                readOnly
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  cursor: 'not-allowed',
                  boxSizing: 'border-box'
                }}
              />
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Email cannot be changed here</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button 
              type="submit"
              disabled={saving}
              style={{
                flex: 1,
                padding: '0.875rem 1.5rem',
                borderRadius: '10px',
                background: 'var(--accent-color)',
                color: '#fff',
                border: 'none',
                fontWeight: 600,
                cursor: saving ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                fontSize: '1rem',
                transition: 'all 0.2s ease',
                opacity: saving ? 0.7 : 1
              }}
              onMouseEnter={(e) => !saving && (e.currentTarget.style.transform = 'translateY(-2px)', e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.2)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)', e.currentTarget.style.boxShadow = 'none')}
            >
              {saving ? (
                <>
                  <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Profile
                </>
              )}
            </button>

            <button 
              type="button"
              onClick={() => router.push('/profile')}
              disabled={saving}
              style={{
                padding: '0.875rem 1.5rem',
                borderRadius: '10px',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                fontWeight: 600,
                cursor: saving ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                transition: 'all 0.2s ease',
                opacity: saving ? 0.5 : 1
              }}
              onMouseEnter={(e) => !saving && (e.currentTarget.style.background = 'var(--border-color)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg-secondary)')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
