import React from 'react';
import { BookOpen, Shield, Cpu, Code, CheckCircle, Database } from 'lucide-react';

export default function Documentation() {
  return (
    <div className="page-container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#51bbfe', fontWeight: '700', fontSize: '0.85rem' }}>
          <BookOpen size={16} />
          DSIP MASTER SPECIFICATION & ARCHITECTURE
        </div>
        <h1 style={{ fontSize: '2.2rem', marginTop: '6px' }}>Platform Architecture & Technical Reference</h1>
        <p style={{ color: '#b8c7d4', fontSize: '1rem', marginTop: '6px' }}>
          Consolidated technical documentation covering the 4 core intelligence modules, unified REST API contracts, and risk normalization logic.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {/* Section 1: Standardized Risk Scale */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={20} color="#51bbfe" />
            Standardized Risk Scoring Framework (Section 9)
          </h2>
          <p style={{ fontSize: '0.9rem', color: '#b8c7d4', marginBottom: '16px' }}>
            Threat scores range between 0 and 100, combining machine learning output with heuristic indicators. Classification and risk level remain distinct.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div style={{ background: 'rgba(75, 104, 88, 0.1)', border: '1px solid rgba(75, 104, 88, 0.3)', padding: '14px', borderRadius: '10px' }}>
              <div style={{ fontWeight: '700', color: '#9be0b8' }}>0 – 25 : LOW / SAFE</div>
              <div style={{ fontSize: '0.78rem', color: '#d5dfe7', marginTop: '4px' }}>Legitimate, verified content with standard protocols.</div>
            </div>
            <div style={{ background: 'rgba(230, 228, 159, 0.1)', border: '1px solid rgba(230, 228, 159, 0.3)', padding: '14px', borderRadius: '10px' }}>
              <div style={{ fontWeight: '700', color: '#e6e49f' }}>26 – 50 : MEDIUM RISK</div>
              <div style={{ fontSize: '0.78rem', color: '#d5dfe7', marginTop: '4px' }}>Suspicious parameters or unverified domains. Caution required.</div>
            </div>
            <div style={{ background: 'rgba(224, 159, 125, 0.1)', border: '1px solid rgba(224, 159, 125, 0.3)', padding: '14px', borderRadius: '10px' }}>
              <div style={{ fontWeight: '700', color: '#f3b593' }}>51 – 75 : HIGH RISK</div>
              <div style={{ fontSize: '0.78rem', color: '#d5dfe7', marginTop: '4px' }}>Strong indicators of credential harvesting or impersonation.</div>
            </div>
            <div style={{ background: 'rgba(200, 91, 116, 0.15)', border: '1px solid rgba(200, 91, 116, 0.4)', padding: '14px', borderRadius: '10px' }}>
              <div style={{ fontWeight: '700', color: '#ff9eb2' }}>76 – 100 : CRITICAL</div>
              <div style={{ fontSize: '0.78rem', color: '#d5dfe7', marginTop: '4px' }}>Severe danger: active phishing, debit fraud trap, or malware.</div>
            </div>
          </div>
        </div>

        {/* Section 2: Four Specialized Modules */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={20} color="#51bbfe" />
            Specialized Intelligence Engines
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ borderLeft: '3px solid #51bbfe', paddingLeft: '14px' }}>
              <div style={{ fontWeight: '700', color: '#f4f7f9' }}>1. Web Threat Intelligence (Module 4)</div>
              <div style={{ fontSize: '0.85rem', color: '#b8c7d4', marginTop: '4px' }}>
                Features 22+ numerical and lexical attributes: URL length, domain Shannon entropy, IP address detection, Punycode/IDN spoofing, suspicious authentication keywords, and high-risk TLDs. Analyzed via trained Random Forest classifiers.
              </div>
            </div>

            <div style={{ borderLeft: '3px solid #cab6cd', paddingLeft: '14px' }}>
              <div style={{ fontWeight: '700', color: '#f4f7f9' }}>2. Communication Threat Intelligence (Module 4)</div>
              <div style={{ fontSize: '0.85rem', color: '#b8c7d4', marginTop: '4px' }}>
                NLP regex patterns detecting urgency triggers (&quot;account suspended&quot;, &quot;immediate action required&quot;), financial lures (&quot;lottery prize&quot;, &quot;refund&quot;), and OTP/credential manipulation. Seamlessly extracts and routes embedded URLs to the Web engine.
              </div>
            </div>

            <div style={{ borderLeft: '3px solid #51bbfe', paddingLeft: '14px' }}>
              <div style={{ fontWeight: '700', color: '#f4f7f9' }}>3. Multimedia & Document Intelligence (Module 1)</div>
              <div style={{ fontSize: '0.85rem', color: '#b8c7d4', marginTop: '4px' }}>
                Integrates Tesseract OCR with adaptive Otsu thresholding and CLAHE contrast enhancement. PyMuPDF processes digital documents and renders scanned pages to images for OCR fallback. Preserves page-by-page locations for extracted links and QR codes.
              </div>
            </div>

            <div style={{ borderLeft: '3px solid #e6e49f', paddingLeft: '14px' }}>
              <div style={{ fontWeight: '700', color: '#f4f7f9' }}>4. QR Intelligence System (Module 3)</div>
              <div style={{ fontSize: '0.85rem', color: '#b8c7d4', marginTop: '4px' }}>
                OpenCV QR detection with multi-QR support. Parses UPI parameters (<span style={{ fontFamily: 'var(--font-mono)' }}>upi://pay?pa=...&amp;pn=...</span>) and scores deceptive merchant names, personal VPA disguises, and debit traps.
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: REST API Endpoints */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code size={20} color="#8bc4a3" />
            Central REST API Contracts
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
            {[
              { method: 'POST', path: '/api/analyze/url', desc: 'Analyzes URL structure & runs ML inference' },
              { method: 'POST', path: '/api/analyze/message', desc: 'Analyzes SMS/email & extracts links' },
              { method: 'POST', path: '/api/analyze/image', desc: 'OCR screenshot analysis & QR detection' },
              { method: 'POST', path: '/api/analyze/pdf', desc: 'Multi-page digital/scanned PDF threat scan' },
              { method: 'POST', path: '/api/analyze/qr', desc: 'Decodes QR & analyzes UPI payment fraud' },
              { method: 'GET', path: '/api/dashboard', desc: 'Returns platform metrics and risk distribution' },
              { method: 'GET', path: '/api/history', desc: 'Lists user past analyses with filtering' },
              { method: 'GET', path: '/api/reports/:id/pdf', desc: 'Generates and downloads formal PDF report' },
            ].map((apiItem, idx) => (
              <div key={idx} style={{ background: '#0d1f2d', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{
                    fontSize: '0.68rem',
                    fontWeight: '800',
                    background: apiItem.method === 'POST' ? 'rgba(81, 187, 254, 0.2)' : 'rgba(75, 104, 88, 0.2)',
                    color: apiItem.method === 'POST' ? '#51bbfe' : '#9be0b8',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}>
                    {apiItem.method}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#f4f7f9' }}>{apiItem.path}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#b8c7d4' }}>{apiItem.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
