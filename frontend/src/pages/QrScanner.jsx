import React, { useState } from 'react';
import { QrCode, Upload, Zap, CreditCard, ExternalLink, ShieldCheck } from 'lucide-react';
import ScanResultCard from '../components/ScanResultCard';
import { api } from '../services/api';

export default function QrScanner() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
      setResult(null);
    }
  };

  const handleScan = async (e) => {
    e?.preventDefault();
    if (!selectedFile) return;
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await api.analyzeQr(selectedFile);
      if (res.success) {
        setResult(res);
      } else {
        setError(res.error || 'Failed to decode or analyze QR code.');
      }
    } catch (err) {
      setError('Connection error with QR intelligence engine.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontWeight: '700', fontSize: '0.85rem' }}>
          <QrCode size={16} />
          MODULE 3 • QR & PAYMENT INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', marginTop: '6px' }}>QR Code & UPI Payment Fraud Inspector</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginTop: '4px' }}>
          Decodes single or multiple QR codes, categorizes payloads (URL, UPI, Contact, WiFi), and checks for reverse-charge payment traps.
        </p>
      </div>

      {/* Upload Dropzone Card */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <form onSubmit={handleScan}>
          <label className="dropzone" style={{ display: 'block', marginBottom: '20px' }}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {previewUrl ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <img
                  src={previewUrl}
                  alt="QR preview"
                  style={{ maxHeight: '200px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                />
                <div style={{ fontSize: '0.85rem', color: '#f59e0b', fontWeight: '600' }}>
                  {selectedFile?.name} ({Math.round((selectedFile?.size || 0) / 1024)} KB)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Click to select a different QR code</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'rgba(245, 158, 11, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#f59e0b'
                }}>
                  <QrCode size={28} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1rem', color: '#f1f5f9' }}>
                    Click or Drag & Drop QR code image or payment barcode
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                    Supports PNG, JPEG, WEBP (supports camera snapshots)
                  </div>
                </div>
              </div>
            )}
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={!selectedFile || loading}
              className="btn btn-primary"
              style={{ padding: '12px 28px' }}
            >
              {loading ? 'Decoding QR & Checking UPI...' : (
                <>
                  <Zap size={16} />
                  Decode & Inspect QR
                </>
              )}
            </button>
          </div>
        </form>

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

      {/* Result Display */}
      {result && (
        <ScanResultCard
          result={result}
          onReset={() => {
            setResult(null);
            setSelectedFile(null);
            setPreviewUrl(null);
          }}
        />
      )}
    </div>
  );
}
