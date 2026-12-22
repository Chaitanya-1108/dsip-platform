import React, { useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, ShieldCheck, Tag } from 'lucide-react';

export default function ThreatIndicatorsList({ indicators = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  if (!indicators || indicators.length === 0) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        background: 'rgba(16, 185, 129, 0.05)',
        border: '1px solid rgba(16, 185, 129, 0.2)',
        borderRadius: '12px',
        color: '#34d399'
      }}>
        <ShieldCheck size={28} style={{ margin: '0 auto 8px auto' }} />
        <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>No Threat Indicators Detected</div>
        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
          Content cleared heuristic and algorithmic security verification rules.
        </div>
      </div>
    );
  }

  const getSeverityPill = (severity) => {
    const sev = (severity || 'LOW').toUpperCase();
    const styles = {
      CRITICAL: { bg: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: 'rgba(239, 68, 68, 0.4)' },
      HIGH: { bg: 'rgba(249, 115, 22, 0.2)', color: '#fb923c', border: 'rgba(249, 115, 22, 0.4)' },
      MEDIUM: { bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', border: 'rgba(245, 158, 11, 0.4)' },
      LOW: { bg: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: 'rgba(16, 185, 129, 0.4)' }
    }[sev] || { bg: 'rgba(148, 163, 184, 0.2)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.4)' };

    return (
      <span style={{
        padding: '2px 8px',
        borderRadius: '6px',
        fontSize: '0.7rem',
        fontWeight: '700',
        background: styles.bg,
        color: styles.color,
        border: `1px solid ${styles.border}`,
        letterSpacing: '0.04em'
      }}>
        {sev}
      </span>
    );
  };

  const getSourceTag = (source) => {
    const labels = {
      url_intelligence: 'Web Threat ML',
      communication_intelligence: 'NLP / Social Eng',
      qr_intelligence: 'QR Decoder',
      payment_analysis: 'UPI Payment Risk',
      multimedia_intelligence: 'OCR Engine',
      document_analysis: 'PDF Document Inspector'
    };
    return labels[source] || source || 'Security Engine';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {indicators.map((ind, idx) => {
        const isExpanded = expandedIndex === idx;
        return (
          <div
            key={idx}
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid rgba(148, 163, 184, 0.12)',
              borderRadius: '12px',
              padding: '14px 16px',
              transition: 'all 0.2s ease',
              cursor: 'pointer'
            }}
            onClick={() => setExpandedIndex(isExpanded ? null : idx)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                {getSeverityPill(ind.severity)}
                <span style={{ fontWeight: '600', fontSize: '0.92rem', color: '#f1f5f9' }}>
                  {ind.title}
                </span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.72rem',
                  color: '#64748b',
                  background: 'rgba(30, 41, 59, 0.6)',
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}>
                  <Tag size={11} />
                  {getSourceTag(ind.source)}
                </span>
              </div>
              <div style={{ color: '#64748b' }}>
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
            </div>

            <div style={{
              marginTop: '8px',
              fontSize: '0.84rem',
              color: '#94a3b8',
              lineHeight: '1.4'
            }}>
              {ind.description}
            </div>
          </div>
        );
      })}
    </div>
  );
}
