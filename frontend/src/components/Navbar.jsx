import React from 'react';
import {
  ShieldAlert,
  LayoutDashboard,
  Globe,
  MessageSquare,
  Image,
  FileText,
  QrCode,
  History,
  BookOpen,
  User,
  LogOut,
  Home,
  Cpu
} from 'lucide-react';
import { setAuthToken } from '../services/api';

export default function Navbar({ activeTab, setActiveTab, user, setUser, onOpenAuth }) {
  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'url', label: 'URL Intel', icon: Globe },
    { id: 'message', label: 'Message Intel', icon: MessageSquare },
    { id: 'image', label: 'Image & OCR', icon: Image },
    { id: 'pdf', label: 'Document PDF', icon: FileText },
    { id: 'qr', label: 'QR & UPI', icon: QrCode },
    { id: 'history', label: 'History', icon: History },
    { id: 'admin', label: 'Model Intel', icon: Cpu, isRestricted: true },
    { id: 'docs', label: 'Docs', icon: BookOpen },
  ];

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      background: 'rgba(9, 13, 22, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-color)',
      padding: '0 24px'
    }}>
      <div style={{
        maxWidth: '1360px',
        margin: '0 auto',
        height: '70px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px'
      }}>
        {/* Brand */}
        <div
          onClick={() => setActiveTab('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
        >
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(37, 99, 235, 0.4)'
          }}>
            <ShieldAlert size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              DSIP <span style={{ fontSize: '0.65rem', fontWeight: '700', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '2px 6px', borderRadius: '4px' }}>PLATFORM</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '-2px' }}>
              Digital Safety Intelligence Platform
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          overflowX: 'auto',
          maxWidth: '800px',
          padding: '4px 0'
        }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  background: isActive
                    ? (item.isRestricted ? 'rgba(234, 179, 8, 0.2)' : 'rgba(59, 130, 246, 0.15)')
                    : (item.isRestricted ? 'rgba(234, 179, 8, 0.06)' : 'transparent'),
                  border: item.isRestricted
                    ? (isActive ? '1px solid rgba(234, 179, 8, 0.5)' : '1px solid rgba(234, 179, 8, 0.2)')
                    : 'none',
                  color: isActive
                    ? (item.isRestricted ? '#facc15' : '#38bdf8')
                    : (item.isRestricted ? '#facc15' : '#94a3b8'),
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontSize: '0.82rem',
                  fontWeight: isActive ? '700' : '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap'
                }}
              >
                <Icon size={15} color={item.isRestricted ? '#facc15' : undefined} />
                {item.label}
                {item.isRestricted && (
                  <span style={{
                    fontSize: '0.62rem',
                    background: 'rgba(234, 179, 8, 0.2)',
                    color: '#facc15',
                    padding: '1px 5px',
                    borderRadius: '4px',
                    fontWeight: '800'
                  }}>
                    OWNER
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Auth / Profile Area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                background: 'rgba(30, 41, 59, 0.7)',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                color: '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <User size={14} color="#38bdf8" />
                {user.name}
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                title="Log out"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="btn btn-primary"
              style={{ padding: '8px 16px', fontSize: '0.82rem' }}
            >
              <User size={14} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
