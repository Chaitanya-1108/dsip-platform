import React, { useState } from 'react';
import {
  Globe,
  MessageSquare,
  Image,
  FileText,
  QrCode,
  ShieldCheck,
  ArrowRight,
  Zap,
  Sparkles,
  Lock,
  Cpu
} from 'lucide-react';
import ScanResultCard from '../components/ScanResultCard';
import { api } from '../services/api';

export default function Home({ onNavigate }) {
  const [quickInput, setQuickInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleQuickAnalyze = async (e) => {
    e?.preventDefault();
    if (!quickInput.trim()) return;
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const text = quickInput.trim();
      let res;
      // Auto-detect if URL or Message
      if (/^https?:\/\//i.test(text) || /^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/.test(text)) {
        res = await api.analyzeUrl(text);
      } else {
        res = await api.analyzeMessage(text);
      }

      if (res.success) {
        setResult(res);
      } else {
        setError(res.error || 'Failed to complete quick analysis.');
      }
    } catch (err) {
      setError('Connection error with intelligence engines.');
    } finally {
      setLoading(false);
    }
  };

  const loadSample = (type) => {
    setError('');
    setResult(null);
    if (type === 'phish_url') {
      setQuickInput('http://192.168.1.1/login-verify-paypal.com/update');
    } else if (type === 'safe_url') {
      setQuickInput('https://wikipedia.org/wiki/Computer_security');
    } else if (type === 'urgent_sms') {
      setQuickInput('URGENT: Your bank account is locked! Click http://192.168.1.1/verify to send your OTP now or account will be closed.');
    }
  };

  const modules = [
    {
      id: 'url',
      title: 'Web & URL Threat Intelligence',
      desc: 'Machine learning classification across 22+ lexical and structural domain features with explainable indicator breakdown.',
      icon: Globe,
      color: '#3b82f6',
      badge: 'ML Random Forest'
    },
    {
      id: 'message',
      title: 'Communication Threat Intelligence',
      desc: 'NLP heuristics detecting urgency manipulation, credential theft, OTP harvesting, and embedded link risk integration.',
      icon: MessageSquare,
      color: '#8b5cf6',
      badge: 'NLP + Regex'
    },
    {
      id: 'image',
      title: 'Multimedia & Screenshot OCR',
      desc: 'Tesseract OCR engine with image preprocessing (CLAHE + Otsu), extracting hidden text, URLs, and QR codes.',
      icon: Image,
      color: '#06b6d4',
      badge: 'Tesseract OCR'
    },
    {
      id: 'pdf',
      title: 'Document & PDF Intelligence',
      desc: 'Digital layer extraction & scanned image rendering, providing page-by-page risk mapping for phishing links and codes.',
      icon: FileText,
      color: '#10b981',
      badge: 'PyMuPDF'
    },
    {
      id: 'qr',
      title: 'QR Code & Payment Intelligence',
      desc: 'OpenCV multi-QR decoding, payload classification, and UPI financial risk analysis to prevent debit authorization scams.',
      icon: QrCode,
      color: '#f59e0b',
      badge: 'OpenCV + UPI'
    }
  ];

  return (
    <div style={{ padding: '40px 24px', maxWidth: '1240px', margin: '0 auto' }}>
      {/* Hero Section */}
      <div style={{ textAlign: 'center', maxWidth: '850px', margin: '0 auto 48px auto' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '9999px',
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          color: '#60a5fa',
          fontSize: '0.8rem',
          fontWeight: '700',
          marginBottom: '20px'
        }}>
          <Sparkles size={14} />
          Unified Multi-Vector Cyber Defense System
        </div>

        <h1 style={{
          fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
          fontWeight: '800',
          lineHeight: '1.15',
          background: 'linear-gradient(135deg, #ffffff 30%, #94a3b8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '20px'
        }}>
          Transform Digital Content Into Actionable Threat Intelligence
        </h1>

        <p style={{ fontSize: '1.1rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '32px' }}>
          Analyze suspicious URLs, SMS / chat messages, screenshots, scanned PDFs, and QR codes through 
          interconnected AI and heuristic engines with standardized 0–100 threat scoring.
        </p>

        {/* Quick Scanner Bar */}
        <form onSubmit={handleQuickAnalyze} className="glass-card" style={{
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 10px 35px rgba(0, 0, 0, 0.5)',
          border: '1px solid rgba(99, 102, 241, 0.3)'
        }}>
          <input
            type="text"
            placeholder="Paste suspicious URL or message here for instant threat triage..."
            className="input-field"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            style={{ border: 'none', background: 'transparent', padding: '14px 18px', fontSize: '1rem' }}
          />
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ padding: '14px 28px', whiteSpace: 'nowrap', fontSize: '0.95rem' }}
          >
            {loading ? 'Evaluating...' : (
              <>
                <Zap size={16} />
                Analyze Threat
              </>
            )}
          </button>
        </form>

        {/* Preset Sample Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '14px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Try preset examples:</span>
          <button
            type="button"
            onClick={() => loadSample('phish_url')}
            className="btn btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          >
            Phishing IP URL
          </button>
          <button
            type="button"
            onClick={() => loadSample('urgent_sms')}
            className="btn btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          >
            Urgent OTP SMS
          </button>
          <button
            type="button"
            onClick={() => loadSample('safe_url')}
            className="btn btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          >
            Safe Domain
          </button>
        </div>

        {error && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '10px',
            color: '#fca5a5',
            fontSize: '0.88rem'
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Quick Analysis Result Card */}
      {result && (
        <div style={{ marginBottom: '50px' }}>
          <ScanResultCard result={result} onReset={() => setResult(null)} />
        </div>
      )}

      {/* Modules Feature Grid */}
      <div style={{ marginTop: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Five Specialized Intelligence Engines</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Integrated modular pipelines communicating through normalized threat models.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                className="glass-card glass-card-interactive"
                style={{ padding: '24px', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                onClick={() => onNavigate(mod.id)}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: `rgba(${parseInt(mod.color.slice(1,3),16)}, ${parseInt(mod.color.slice(3,5),16)}, ${parseInt(mod.color.slice(5,7),16)}, 0.15)`,
                      border: `1px solid ${mod.color}40`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={22} color={mod.color} />
                    </div>
                    <span style={{
                      fontSize: '0.72rem',
                      fontFamily: 'var(--font-mono)',
                      background: 'rgba(30, 41, 59, 0.6)',
                      color: '#94a3b8',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-color)'
                    }}>
                      {mod.badge}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', marginBottom: '8px' }}>{mod.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: '1.5' }}>
                    {mod.desc}
                  </p>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: mod.color,
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '20px'
                }}>
                  Launch Scanner <ArrowRight size={14} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
