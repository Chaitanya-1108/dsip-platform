import React, { useState } from 'react';
import { Globe, Zap, AlertCircle, Sparkles } from 'lucide-react';
import ScanResultCard from '../components/ScanResultCard';
import { api } from '../services/api';

export default function UrlScanner() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async (e) => {
    e?.preventDefault();
    if (!url.trim()) return;
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await api.analyzeUrl(url.trim());
      if (res.success) {
        setResult(res);
      } else {
        setError(res.error || 'Failed to analyze URL.');
      }
    } catch (err) {
      setError('Connection error with URL intelligence engine.');
    } finally {
      setLoading(false);
    }
  };

  const setPreset = (presetUrl) => {
    setUrl(presetUrl);
    setError('');
    setResult(null);
  };

  const handleNewScan = () => {
    setResult(null);
    setUrl('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page-container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#51bbfe', fontWeight: '700', fontSize: '0.85rem' }}>
          <Globe size={16} />
          MODULE 4 • WEB THREAT INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', marginTop: '6px' }}>Web & URL Threat Intelligence Engine</h1>
        <p style={{ color: '#b8c7d4', fontSize: '0.95rem', marginTop: '4px' }}>
          Inspects URLs using trained Random Forest machine learning models combined with 22+ structural, lexical, and heuristic domain indicators.
        </p>
      </div>

      {/* Input Form Card */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <form onSubmit={handleScan}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#eef3f7', marginBottom: '8px' }}>
            Target URL Address
          </label>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              required
              placeholder="e.g. http://192.168.1.1/login-verify-paypal.com/update"
              className="input-field"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              style={{ flex: '1', minWidth: 'min(100%, 240px)' }}
            />
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ padding: '12px 28px' }}
            >
              {loading ? 'Evaluating Model...' : (
                <>
                  <Zap size={16} />
                  Analyze URL
                </>
              )}
            </button>
          </div>
        </form>

        {/* Preset Samples */}
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: '#8ea2b2' }}>Test presets:</span>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            onClick={() => setPreset('http://192.168.1.1/login-verify-paypal.com/update-security')}
          >
            Phishing IP Host
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            onClick={() => setPreset('http://apple-support-security-recovery.xyz/login.php')}
          >
            High-Risk TLD Phishing
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            onClick={() => setPreset('https://wikipedia.org/wiki/Phishing')}
          >
            Safe Wikipedia Domain
          </button>
        </div>

        {error && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            background: 'rgba(200, 91, 116, 0.12)',
            border: '1px solid rgba(200, 91, 116, 0.3)',
            borderRadius: '10px',
            color: '#ffb3c3',
            fontSize: '0.88rem'
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Result Display */}
      {result && (
        <ScanResultCard result={result} onReset={handleNewScan} />
      )}
    </div>
  );
}
