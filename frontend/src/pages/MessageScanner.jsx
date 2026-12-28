import React, { useState } from 'react';
import { MessageSquare, Zap, AlertCircle } from 'lucide-react';
import ScanResultCard from '../components/ScanResultCard';
import { api } from '../services/api';

export default function MessageScanner() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async (e) => {
    e?.preventDefault();
    if (!message.trim()) return;
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await api.analyzeMessage(message.trim());
      if (res.success) {
        setResult(res);
      } else {
        setError(res.error || 'Failed to analyze message.');
      }
    } catch (err) {
      setError('Connection error with communication intelligence engine.');
    } finally {
      setLoading(false);
    }
  };

  const setPreset = (presetMsg) => {
    setMessage(presetMsg);
    setError('');
    setResult(null);
  };

  const handleNewScan = () => {
    setResult(null);
    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page-container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#cab6cd', fontWeight: '700', fontSize: '0.85rem' }}>
          <MessageSquare size={16} />
          MODULE 4 • COMMUNICATION THREAT INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', marginTop: '6px' }}>Communication & Social Engineering Detector</h1>
        <p style={{ color: '#b8c7d4', fontSize: '0.95rem', marginTop: '4px' }}>
          Analyzes SMS, Email, and instant messaging for coercion, urgency lures, credential harvesting, and extracts embedded links for URL threat analysis.
        </p>
      </div>

      {/* Input Form Card */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <form onSubmit={handleScan}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#eef3f7', marginBottom: '8px' }}>
            Message Content (SMS, Email, or Chat)
          </label>
          <textarea
            required
            rows={5}
            placeholder="Paste raw SMS text, email body, or chat message here..."
            className="input-field"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{ resize: 'vertical', minHeight: '120px', marginBottom: '16px' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            {/* Presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: '#8ea2b2' }}>Test presets:</span>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setPreset('URGENT: Your State Bank account is suspended due to missing KYC. Click http://192.168.1.1/verify to enter your OTP immediately or account will be permanently blocked.')}
              >
                Urgent KYC Scam
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setPreset('Congratulations! You have won $10,000 cash prize in the international crypto lottery. Claim reward now at http://win-crypto-prize.xyz/claim')}
              >
                Lottery / Prize Scam
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setPreset('Hi Chaitanya, can you please review the attached slide deck when you get a chance? Thanks!')}
              >
                Safe Message
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ padding: '12px 28px' }}
            >
              {loading ? 'Evaluating NLP...' : (
                <>
                  <Zap size={16} />
                  Analyze Message
                </>
              )}
            </button>
          </div>
        </form>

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
