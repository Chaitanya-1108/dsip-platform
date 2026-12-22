import React, { useState } from 'react';
import { FileText, Upload, Zap, BookOpen, Layers } from 'lucide-react';
import ScanResultCard from '../components/ScanResultCard';
import { api } from '../services/api';

export default function PdfScanner() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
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
      const res = await api.analyzePdf(selectedFile);
      if (res.success) {
        setResult(res);
      } else {
        setError(res.error || 'Failed to analyze PDF document.');
      }
    } catch (err) {
      setError('Connection error with document intelligence engine.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: '700', fontSize: '0.85rem' }}>
          <FileText size={16} />
          MODULE 1 • DOCUMENT INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', marginTop: '6px' }}>PDF & Document Threat Inspector</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginTop: '4px' }}>
          Differentiates digital PDFs from scanned image PDFs, renders pages for OCR fallback, and tracks threat locations by page number.
        </p>
      </div>

      {/* Upload Dropzone Card */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <form onSubmit={handleScan}>
          <label className="dropzone" style={{ display: 'block', marginBottom: '20px' }}>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {selectedFile ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'rgba(16, 185, 129, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10b981'
                }}>
                  <FileText size={28} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1rem', color: '#f1f5f9' }}>
                    {selectedFile.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
                    {Math.round(selectedFile.size / 1024)} KB • Click to change file
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'rgba(16, 185, 129, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10b981'
                }}>
                  <Upload size={28} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1rem', color: '#f1f5f9' }}>
                    Click or Drag & Drop PDF Document
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                    Supports Digital & Scanned PDFs (up to 16 MB)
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
              {loading ? 'Analyzing Pages & OCR...' : (
                <>
                  <Zap size={16} />
                  Analyze PDF Document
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
          }}
        />
      )}
    </div>
  );
}
