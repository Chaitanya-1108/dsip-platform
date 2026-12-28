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
import { setAuthToken, setAdminKey } from '../services/api';

export default function Navbar({ activeTab, setActiveTab, user, setUser, onOpenAuth }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setAuthToken(null);
    setAdminKey(null);
    setUser(null);
    setMobileMenuOpen(false);
    if (activeTab === 'admin') {
      setActiveTab('home');
    }
  };

  const handleNavigate = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const allNavItems = [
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

  // Model Intel is only visible to signed-in users (and still requires the unlock key)
  const navItems = allNavItems.filter((item) => !item.isRestricted || Boolean(user));

  const getButtonStyle = (item, isActive, isMobile = false) => ({
    background: isActive
      ? (item.isRestricted ? 'rgba(230, 228, 159, 0.2)' : 'rgba(81, 187, 254, 0.15)')
      : (item.isRestricted ? 'rgba(230, 228, 159, 0.06)' : 'transparent'),
    border: item.isRestricted
      ? (isActive ? '1px solid rgba(230, 228, 159, 0.5)' : '1px solid rgba(230, 228, 159, 0.2)')
      : 'none',
    color: isActive
      ? (item.isRestricted ? '#e6e49f' : '#51bbfe')
      : (item.isRestricted ? '#e6e49f' : '#b8c7d4'),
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
            background: 'linear-gradient(135deg, #51bbfe 0%, #cab6cd 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 18px rgba(81, 187, 254, 0.35)'
          }}>
            <ShieldAlert size={20} color="#0d1f2d" />
          </div>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: '800', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
              DSIP <span style={{ fontSize: '0.62rem', fontWeight: '700', background: 'rgba(81, 187, 254, 0.15)', color: '#51bbfe', padding: '2px 6px', borderRadius: '4px' }}>PLATFORM</span>
            </div>
            <div className="brand-subtitle" style={{ fontSize: '0.68rem', color: '#8ea2b2', marginTop: '-2px' }}>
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
                <Icon size={15} color={item.isRestricted ? '#e6e49f' : undefined} />
                {item.label}
                {item.isRestricted && (
                  <span style={{
                    fontSize: '0.62rem',
                    background: 'rgba(54, 21, 30, 0.85)',
                    color: '#e6e49f',
                    border: '1px solid rgba(230, 228, 159, 0.3)',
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
                background: 'rgba(28, 49, 64, 0.7)',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                color: '#eef3f7',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <User size={14} color="#51bbfe" />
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
                  <Icon size={17} color={item.isRestricted ? '#e6e49f' : undefined} />
                  {item.label}
                </span>
                {item.isRestricted && (
                  <span style={{
                    fontSize: '0.65rem',
                    background: 'rgba(54, 21, 30, 0.85)',
                    color: '#e6e49f',
                    border: '1px solid rgba(230, 228, 159, 0.3)',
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
                  background: 'rgba(28, 49, 64, 0.7)',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.86rem',
                  color: '#eef3f7',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <User size={15} color="#51bbfe" />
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
