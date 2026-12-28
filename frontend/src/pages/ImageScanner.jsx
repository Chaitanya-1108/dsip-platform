import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Upload, Zap, FileText, CheckCircle2 } from 'lucide-react';
import ScanResultCard from '../components/ScanResultCard';
import { api } from '../services/api';

export default function ImageScanner() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
      setResult(null);
    }
  };

  const handleNewScan = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setResult(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScan = async (e) => {
    e?.preventDefault();
    if (!selectedFile) return;
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await api.analyzeImage(selectedFile);
      if (res.success) {
        setResult(res);
      } else {
        setError(res.error || 'Failed to analyze image file.');
      }
    } catch (err) {
      setError('Connection error with multimedia OCR intelligence engine.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#51bbfe', fontWeight: '700', fontSize: '0.85rem' }}>
          <ImageIcon size={16} />
          MODULE 1 • MULTIMEDIA & DOCUMENT INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', marginTop: '6px' }}>Screenshot & Image Threat Scanner</h1>
        <p style={{ color: '#b8c7d4', fontSize: '0.95rem', marginTop: '4px' }}>
          Applies computer vision filters (CLAHE, Otsu thresholding), Tesseract OCR, QR detection, and automated URL extraction to uncover deceptive screens.
        </p>
      </div>

      {/* Upload Dropzone Card */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <form onSubmit={handleScan}>
          <label className="dropzone" style={{ display: 'block', marginBottom: '20px' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {previewUrl ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <img
                  src={previewUrl}
                  alt="Upload preview"
                  style={{ maxHeight: '220px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                />
                <div style={{ fontSize: '0.85rem', color: '#51bbfe', fontWeight: '600' }}>
                  {selectedFile?.name} ({Math.round((selectedFile?.size || 0) / 1024)} KB)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#b8c7d4' }}>Click to select a different image</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'rgba(81, 187, 254, 0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#51bbfe'
                }}>
                  <Upload size={28} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1rem', color: '#f4f7f9' }}>
                    Click or Drag & Drop suspicious screenshot / image
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#8ea2b2', marginTop: '4px' }}>
                    Supports PNG, JPEG, JPG, WEBP, BMP (up to 16 MB)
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
              {loading ? 'Running Preprocessing & OCR...' : (
                <>
                  <Zap size={16} />
                  Analyze Image Threat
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
        <ScanResultCard
          result={result}
          onReset={handleNewScan}
        />
      )}
    </div>
  );
}
