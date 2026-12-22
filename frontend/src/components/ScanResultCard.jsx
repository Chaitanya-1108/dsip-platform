import React, { useState } from 'react';
import {
  Download,
  FileCode,
  ExternalLink,
  Shield,
  AlertTriangle,
  QrCode,
  FileText,
  CreditCard,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import ThreatScoreGauge from './ThreatScoreGauge';
import ThreatIndicatorsList from './ThreatIndicatorsList';
import { api } from '../services/api';

export default function ScanResultCard({ result, onReset }) {
  const [activeTab, setActiveTab] = useState('indicators');

  if (!result) return null;

  const analysisId = result.analysis_id || 'DSIP-ANALYSIS';
  const score = result.threat_score || 0;
  const riskLevel = result.risk_level || 'LOW';
  const classification = result.classification || 'UNKNOWN';
  const confidence = result.confidence || 90;
  const indicators = result.indicators || [];

  const handleDownloadPdf = () => {
    window.open(api.getPdfReportUrl(analysisId), '_blank');
  };

  const handleExportJson = () => {
    window.open(api.getJsonReportUrl(analysisId), '_blank');
  };

  const isHighRisk = score >= 50;

  return (
    <div className="glass-card" style={{ padding: '28px', marginTop: '24px' }}>
      {/* Header Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '20px',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              fontWeight: '600',
              color: '#38bdf8',
              background: 'rgba(56, 189, 248, 0.1)',
              padding: '4px 10px',
              borderRadius: '6px'
            }}>
              {analysisId}
            </span>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              {new Date(result.timestamp || Date.now()).toLocaleTimeString()}
            </span>
          </div>
          <h2 style={{ fontSize: '1.4rem', marginTop: '6px' }}>
            Threat Intelligence Assessment
          </h2>
        </div>

        <div className="mobile-action-row" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={handleExportJson} title="Export Raw JSON">
            <FileCode size={16} />
            JSON
          </button>
          <button className="btn btn-primary" onClick={handleDownloadPdf} title="Download Formal PDF Report">
            <Download size={16} />
            Download PDF Report
          </button>
          {onReset && (
            <button className="btn btn-secondary" onClick={onReset} title="Scan New Target">
              <RefreshCw size={16} />
              New Scan
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Gauge & Overview */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
        gap: '24px',
        marginBottom: '28px',
        alignItems: 'center'
      }}>
        <div style={{
          background: 'rgba(15, 23, 42, 0.5)',
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <ThreatScoreGauge score={score} riskLevel={riskLevel} confidence={confidence} />
          <div style={{ marginTop: '14px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>Classification</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: isHighRisk ? '#f87171' : '#34d399' }}>
              {classification}
            </div>
          </div>
        </div>

        {/* Safety Recommendation Banner */}
        <div style={{
          background: isHighRisk ? 'rgba(239, 68, 68, 0.08)' : 'rgba(16, 185, 129, 0.08)',
          border: `1px solid ${isHighRisk ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
          padding: '24px',
          borderRadius: '16px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            {isHighRisk ? (
              <AlertTriangle size={20} color="#f87171" />
            ) : (
              <CheckCircle2 size={20} color="#34d399" />
            )}
            <span style={{ fontWeight: '700', fontSize: '1rem', color: isHighRisk ? '#fca5a5' : '#86efac' }}>
              Actionable Guidance
            </span>
          </div>
          <p style={{ fontSize: '0.95rem', color: '#cbd5e1', lineHeight: '1.5' }}>
            {result.recommended_action || "Maintain standard digital security vigilance."}
          </p>

          <div style={{ marginTop: '16px', fontSize: '0.78rem', color: '#94a3b8' }}>
            <b>Analysis Target:</b>{' '}
            <span style={{ fontFamily: 'var(--font-mono)', color: '#f1f5f9' }}>
              {result.url || result.file_name || (result.message ? result.message.slice(0, 60) + '...' : 'Uploaded Input')}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '12px',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '16px',
        overflowX: 'auto'
      }}>
        <button
          onClick={() => setActiveTab('indicators')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'indicators' ? '2px solid var(--accent-blue)' : '2px solid transparent',
            color: activeTab === 'indicators' ? '#ffffff' : '#64748b',
            padding: '10px 16px',
            fontSize: '0.88rem',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Shield size={16} />
          Threat Indicators ({indicators.length})
        </button>

        <button
          onClick={() => setActiveTab('extracted')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'extracted' ? '2px solid var(--accent-blue)' : '2px solid transparent',
            color: activeTab === 'extracted' ? '#ffffff' : '#64748b',
            padding: '10px 16px',
            fontSize: '0.88rem',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <FileText size={16} />
          Extracted Content & Findings
        </button>

        <button
          onClick={() => setActiveTab('technical')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'technical' ? '2px solid var(--accent-blue)' : '2px solid transparent',
            color: activeTab === 'technical' ? '#ffffff' : '#64748b',
            padding: '10px 16px',
            fontSize: '0.88rem',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <FileCode size={16} />
          Technical & Explainability Details
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'indicators' && (
        <ThreatIndicatorsList indicators={indicators} />
      )}

      {activeTab === 'extracted' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* OCR text if present */}
          {result.ocr_text && (
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: '600', color: '#e2e8f0', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={16} color="#38bdf8" />
                OCR Extracted Text
              </div>
              <pre style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                color: '#94a3b8',
                background: '#090d16',
                padding: '12px',
                borderRadius: '8px',
                whiteSpace: 'pre-wrap',
                maxHeight: '200px',
                overflowY: 'auto'
              }}>
                {result.ocr_text}
              </pre>
            </div>
          )}

          {/* Payment breakdown if present */}
          {result.payment && (
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: '600', color: '#e2e8f0', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CreditCard size={16} color="#f59e0b" />
                Decoded UPI / Payment Payload
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                <div style={{ background: '#090d16', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Payee Name (pn)</div>
                  <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{result.payment.payee || 'N/A'}</div>
                </div>
                <div style={{ background: '#090d16', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Payment VPA (pa)</div>
                  <div style={{ fontWeight: '600', color: '#38bdf8' }}>{result.payment.payment_address || 'N/A'}</div>
                </div>
                <div style={{ background: '#090d16', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Amount (am)</div>
                  <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{result.payment.amount ? `₹${result.payment.amount}` : 'Open / Unrestricted'}</div>
                </div>
                <div style={{ background: '#090d16', padding: '10px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Transaction Note (tn)</div>
                  <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{result.payment.transaction_note || 'None'}</div>
                </div>
              </div>
            </div>
          )}

          {/* Extracted URLs */}
          {(result.extracted_urls || result.extracted_content?.urls || []).length > 0 && (
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: '600', color: '#e2e8f0', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ExternalLink size={16} color="#3b82f6" />
                Discovered Hyperlinks
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {(result.extracted_urls || result.extracted_content?.urls || []).map((u, idx) => (
                  <li key={idx} style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                    background: '#090d16',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    color: '#38bdf8',
                    wordBreak: 'break-all'
                  }}>
                    {u}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Page-aware URLs if in PDF */}
          {result.extracted_content?.page_urls?.length > 0 && (
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: '600', color: '#e2e8f0', marginBottom: '8px' }}>
                Page-by-Page Discovered Links
              </div>
              {result.extracted_content.page_urls.map((p, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  background: '#090d16',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  marginBottom: '6px',
                  alignItems: 'center'
                }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#f1f5f9' }}>{p.url}</span>
                  <span style={{ fontSize: '0.75rem', background: '#1e293b', padding: '2px 8px', borderRadius: '4px', color: '#94a3b8' }}>
                    Page {p.page} • {p.classification} ({p.threat_score})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'technical' && (
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <div style={{ fontWeight: '600', color: '#e2e8f0', marginBottom: '12px' }}>
            Feature Vectors & Engine Diagnostics
          </div>
          <pre style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: '#38bdf8',
            background: '#090d16',
            padding: '16px',
            borderRadius: '8px',
            maxHeight: '300px',
            overflowY: 'auto'
          }}>
            {JSON.stringify(result.features || result.technical_details || result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
