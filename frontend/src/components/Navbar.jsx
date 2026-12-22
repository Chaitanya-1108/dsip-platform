import React, { useState } from 'react';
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
  Cpu,
  Menu,
  X
} from 'lucide-react';
import { setAuthToken } from '../services/api';

export default function Navbar({ activeTab, setActiveTab, user, setUser, onOpenAuth }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setMobileMenuOpen(false);
  };

  const handleNavigate = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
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

  const getButtonStyle = (item, isActive, isMobile = false) => ({
    background: isActive
      ? (item.isRestricted ? 'rgba(234, 179, 8, 0.2)' : 'rgba(59, 130, 246, 0.15)')
      : (item.isRestricted ? 'rgba(234, 179, 8, 0.06)' : 'transparent'),
    border: item.isRestricted
      ? (isActive ? '1px solid rgba(234, 179, 8, 0.5)' : '1px solid rgba(234, 179, 8, 0.2)')
      : 'none',
    color: isActive
      ? (item.isRestricted ? '#facc15' : '#38bdf8')
      : (item.isRestricted ? '#facc15' : '#94a3b8'),
    padding: isMobile ? '11px 14px' : '8px 12px',
    borderRadius: isMobile ? '10px' : '8px',
    fontSize: isMobile ? '0.9rem' : '0.82rem',
    fontWeight: isActive ? '700' : '500',
    display: 'flex',
    alignItems: 'center',
    justifyContent: isMobile ? 'space-between' : 'flex-start',
    gap: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    whiteSpace: 'nowrap',
    width: isMobile ? '100%' : 'auto',
    textAlign: 'left'
  });

  return (
    <header className="navbar-header">
      <div className="navbar-inner">
        {/* Brand */}
        <div
          onClick={() => handleNavigate('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', flexShrink: 0 }}
        >
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(37, 99, 235, 0.4)'
          }}>
            <ShieldAlert size={20} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: '800', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              DSIP <span style={{ fontSize: '0.62rem', fontWeight: '700', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '2px 6px', borderRadius: '4px' }}>PLATFORM</span>
            </div>
            <div className="brand-subtitle" style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '-2px' }}>
              Digital Safety Intelligence Platform
            </div>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="desktop-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                style={getButtonStyle(item, isActive, false)}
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

        {/* Desktop Auth / Profile Area */}
        <div className="desktop-auth">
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

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-drawer" aria-label="Mobile Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                style={getButtonStyle(item, isActive, true)}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icon size={17} color={item.isRestricted ? '#facc15' : undefined} />
                  {item.label}
                </span>
                {item.isRestricted && (
                  <span style={{
                    fontSize: '0.65rem',
                    background: 'rgba(234, 179, 8, 0.2)',
                    color: '#facc15',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontWeight: '800'
                  }}>
                    OWNER
                  </span>
                )}
              </button>
            );
          })}

          <div style={{
            marginTop: '8px',
            paddingTop: '12px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            {user ? (
              <>
                <div style={{
                  background: 'rgba(30, 41, 59, 0.7)',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.86rem',
                  color: '#e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <User size={15} color="#38bdf8" />
                  {user.name}
                </div>
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary"
                  style={{ width: '100%' }}
                >
                  <LogOut size={15} />
                  Log Out
                </button>
              </>
            ) : (
              <button
                onClick={() => { setMobileMenuOpen(false); onOpenAuth(); }}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                <User size={15} />
                Sign In / Register
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
