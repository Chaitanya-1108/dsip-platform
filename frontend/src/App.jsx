import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import UrlScanner from './pages/UrlScanner';
import MessageScanner from './pages/MessageScanner';
import ImageScanner from './pages/ImageScanner';
import PdfScanner from './pages/PdfScanner';
import QrScanner from './pages/QrScanner';
import History from './pages/History';
import Documentation from './pages/Documentation';
import AdminDashboard from './pages/AdminDashboard';
import ScanResultCard from './components/ScanResultCard';
import { api, getAuthToken } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [inspectedAnalysis, setInspectedAnalysis] = useState(null);

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      api.getMe()
        .then((res) => {
          if (res.success && res.user) {
            setUser(res.user);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleViewAnalysis = (analysisData) => {
    setInspectedAnalysis(analysisData);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setInspectedAnalysis(null);
        }}
        user={user}
        setUser={setUser}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main style={{ flex: '1' }}>
        {inspectedAnalysis ? (
          <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#38bdf8' }}>INSPECTING ASSESSMENT</span>
              <button
                onClick={() => setInspectedAnalysis(null)}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                Back to View
              </button>
            </div>
            <ScanResultCard result={inspectedAnalysis} onReset={() => setInspectedAnalysis(null)} />
          </div>
        ) : (
          <>
            {activeTab === 'home' && <Home onNavigate={setActiveTab} />}
            {activeTab === 'dashboard' && <Dashboard onViewAnalysis={handleViewAnalysis} />}
            {activeTab === 'url' && <UrlScanner />}
            {activeTab === 'message' && <MessageScanner />}
            {activeTab === 'image' && <ImageScanner />}
            {activeTab === 'pdf' && <PdfScanner />}
            {activeTab === 'qr' && <QrScanner />}
            {activeTab === 'history' && <History onViewAnalysis={handleViewAnalysis} />}
            {activeTab === 'admin' && <AdminDashboard user={user} onOpenAuth={() => setAuthModalOpen(true)} />}
            {activeTab === 'docs' && <Documentation />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '28px 24px',
        textAlign: 'center',
        background: 'rgba(9, 13, 22, 0.95)',
        color: '#64748b',
        fontSize: '0.82rem'
      }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <b>Digital Safety Intelligence Platform (DSIP)</b> • Master Integrated Security System
          </div>
          <div>
            Powered by Random Forest ML • Tesseract OCR • PyMuPDF • OpenCV QR & UPI
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />
    </div>
  );
}
