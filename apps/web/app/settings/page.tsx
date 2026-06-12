'use client';

import React, { useState } from 'react';
import { Bell, Lock, Eye, Database, Zap, ChevronRight } from 'lucide-react';

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('notifications');

  const sections = [
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'privacy', label: 'Privacy', icon: Eye },
    { id: 'data', label: 'Data & Storage', icon: Database },
    { id: 'system', label: 'System', icon: Zap },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <header style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
        <h1 style={{
          fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
          fontWeight: 700,
          color: 'var(--text-primary)',
          margin: '0 0 0.5rem 0',
          background: 'linear-gradient(135deg, var(--accent-color), #66b3ff)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          Settings
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: 0 }}>
          Configure your application preferences and settings
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '2rem', minHeight: '500px' }}>
        <aside style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          height: 'fit-content',
          position: 'sticky',
          top: 0,
        }}>
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  background: activeSection === section.id ? 'var(--accent-color)' : 'transparent',
                  color: activeSection === section.id ? 'white' : 'var(--text-primary)',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <Icon size={20} />
                <span style={{ flex: 1, textAlign: 'left' }}>{section.label}</span>
                <ChevronRight size={18} />
              </button>
            );
          })}
        </aside>

        <main style={{ paddingBottom: '2rem' }}>
          {activeSection === 'notifications' && (
            <SettingsSection title="Notification Settings" description="Manage how you receive notifications">
              <ToggleSetting label="Email Notifications" description="Receive important updates via email" defaultChecked={true} />
              <ToggleSetting label="Push Notifications" description="Receive browser push notifications" defaultChecked={true} />
              <ToggleSetting label="SMS Notifications" description="Receive SMS alerts for critical events" defaultChecked={false} />
              <ToggleSetting label="Marketing Communications" description="Receive promotional emails and newsletters" defaultChecked={false} />
            </SettingsSection>
          )}

          {activeSection === 'security' && (
            <SettingsSection title="Security Settings" description="Protect your account with security options">
              <div style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.25rem 0' }}>Password</h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Last changed 3 months ago.</p>
                </div>
                <button style={{ padding: '0.5rem 1rem', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Change</button>
              </div>
              <ToggleSetting label="Two-Factor Authentication" description="Add an extra layer of security" defaultChecked={true} />
              <ToggleSetting label="Login Alerts" description="Get notified when your account is accessed" defaultChecked={true} />
            </SettingsSection>
          )}

          {activeSection === 'privacy' && (
            <SettingsSection title="Privacy Settings" description="Control how your data is used">
              <ToggleSetting label="Profile Visibility" description="Make your profile visible to others" defaultChecked={true} />
              <ToggleSetting label="Activity Status" description="Let others see when you're online" defaultChecked={true} />
              <ToggleSetting label="Search Engine Indexing" description="Allow indexing by search engines" defaultChecked={false} />
              <ToggleSetting label="Analytics" description="Help us improve by sharing usage data" defaultChecked={true} />
              <div style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
                <h4 style={{ fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.75rem 0' }}>Data Retention</h4>
                <select style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}>
                  <option>Keep for 1 month</option>
                  <option>Keep for 3 months</option>
                  <option>Keep for 1 year</option>
                </select>
              </div>
            </SettingsSection>
          )}

          {activeSection === 'data' && (
            <SettingsSection title="Data & Storage" description="Manage your data and storage">
              <div style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <h4 style={{ fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Storage Usage</h4>
                  <span style={{ fontWeight: 600, color: 'var(--accent-color)' }}>2.4 GB / 10 GB</span>
                </div>
                <div style={{
                  height: '12px',
                  background: 'var(--bg-primary)',
                  borderRadius: '6px',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--accent-color), #66b3ff)',
                    width: '24%',
                    transition: 'width 0.3s ease',
                  }} />
                </div>
              </div>
              <button style={{ width: '100%', padding: '1rem', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Request Data Export</button>
            </SettingsSection>
          )}

          {activeSection === 'system' && (
            <SettingsSection title="System Settings" description="Configure system-level preferences">
              <div style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '1.5rem' }}>
                <h4 style={{ fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.75rem 0' }}>Language</h4>
                <select style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}>
                  <option>English (US)</option>
                  <option>English (UK)</option>
                  <option>Spanish</option>
                </select>
              </div>
              <ToggleSetting label="Auto-Updates" description="Automatically install updates" defaultChecked={true} />
              <ToggleSetting label="Debug Mode" description="Show developer information" defaultChecked={false} />
              <div style={{
                padding: '1.5rem',
                background: 'var(--bg-secondary)',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
              }}>
                <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}><strong>App Version:</strong> 1.0.4-stable</p>
                <p style={{ margin: 0, color: 'var(--text-primary)' }}><strong>Last Updated:</strong> June 4, 2026</p>
              </div>
            </SettingsSection>
          )}
        </main>
      </div>
    </div>
  );
}

function SettingsSection({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.25rem 0' }}>{title}</h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.875rem' }}>{description}</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {children}
      </div>
    </section>
  );
}

function ToggleSetting({ label, description, defaultChecked }: { label: string; description: string; defaultChecked: boolean }) {
  const [checked, setChecked] = React.useState(defaultChecked);

  return (
    <div style={{
      padding: '1.5rem',
      background: 'var(--bg-secondary)',
      borderRadius: '8px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <div style={{ flex: 1 }}>
        <h4 style={{ fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.25rem 0' }}>{label}</h4>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        style={{
          width: '20px',
          height: '20px',
          cursor: 'pointer',
          marginLeft: '1rem',
          accentColor: 'var(--accent-color)',
        }}
      />
    </div>
  );
}
