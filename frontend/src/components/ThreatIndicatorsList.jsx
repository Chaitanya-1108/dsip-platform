import React, { useState } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, ShieldCheck, Tag } from 'lucide-react';

export default function ThreatIndicatorsList({ indicators = [] }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  if (!indicators || indicators.length === 0) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        background: 'rgba(75, 104, 88, 0.05)',
        border: '1px solid rgba(75, 104, 88, 0.2)',
        borderRadius: '12px',
        color: '#9be0b8'
      }}>
        <ShieldCheck size={28} style={{ margin: '0 auto 8px auto' }} />
        <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>No Threat Indicators Detected</div>
        <div style={{ fontSize: '0.8rem', color: '#b8c7d4', marginTop: '4px' }}>
          Content cleared heuristic and algorithmic security verification rules.
        </div>
      </div>
    );
  }

  const getSeverityPill = (severity) => {
    const sev = (severity || 'LOW').toUpperCase();
    const styles = {
      CRITICAL: { bg: 'rgba(200, 91, 116, 0.2)', color: '#ff9eb2', border: 'rgba(200, 91, 116, 0.4)' },
      HIGH: { bg: 'rgba(224, 159, 125, 0.2)', color: '#f3b593', border: 'rgba(224, 159, 125, 0.4)' },
      MEDIUM: { bg: 'rgba(230, 228, 159, 0.2)', color: '#e6e49f', border: 'rgba(230, 228, 159, 0.4)' },
      LOW: { bg: 'rgba(75, 104, 88, 0.2)', color: '#9be0b8', border: 'rgba(75, 104, 88, 0.4)' }
    }[sev] || { bg: 'rgba(84, 106, 123, 0.2)', color: '#b8c7d4', border: 'rgba(84, 106, 123, 0.4)' };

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
              background: 'rgba(13, 31, 45, 0.6)',
              border: '1px solid rgba(84, 106, 123, 0.12)',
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
                <span style={{ fontWeight: '600', fontSize: '0.92rem', color: '#f4f7f9' }}>
                  {ind.title}
                </span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.72rem',
                  color: '#8ea2b2',
                  background: 'rgba(28, 49, 64, 0.6)',
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}>
                  <Tag size={11} />
                  {getSourceTag(ind.source)}
                </span>
              </div>
              <div style={{ color: '#8ea2b2' }}>
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
            </div>

            <div style={{
              marginTop: '8px',
              fontSize: '0.84rem',
              color: '#b8c7d4',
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
