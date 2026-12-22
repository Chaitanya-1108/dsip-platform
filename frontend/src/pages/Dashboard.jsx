import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Globe,
  MessageSquare,
  Image,
  FileText,
  QrCode,
  RefreshCw,
  Download,
  Eye
} from 'lucide-react';
import { api } from '../services/api';

export default function Dashboard({ onViewAnalysis }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.getDashboard();
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px', color: '#94a3b8' }}>
        <RefreshCw size={32} className="pulse-glow" style={{ margin: '0 auto 16px auto' }} />
        <div>Connecting to Central Threat Telemetry...</div>
      </div>
    );
  }

  const summary = data?.summary || {
    total_analyses: 0,
    threats_detected: 0,
    safe_inputs: 0,
    critical_threats: 0
  };
  const risks = data?.risk_distribution || { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
  const types = data?.type_distribution || { url: 0, message: 0, image: 0, pdf: 0, qr: 0 };
  const recent = data?.recent_analyses || [];

  const totalScans = Math.max(summary.total_analyses, 1);

  return (
    <div className="page-container" style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Title & Refresh */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={24} color="#38bdf8" />
            Security Intelligence Dashboard
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginTop: '4px' }}>
            Cross-module security metrics, active threat vectors, and real-time triage statistics.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchDashboard} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'pulse-glow' : ''} />
          Refresh Data
        </button>
      </div>

      {/* 4 Summary Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px',
        marginBottom: '28px'
      }}>
        {/* Total Analyses */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: '600' }}>TOTAL ANALYSES</span>
            <div style={{ background: 'rgba(59, 130, 246, 0.15)', padding: '8px', borderRadius: '8px' }}>
              <Activity size={18} color="#3b82f6" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800' }}>{summary.total_analyses}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>Across 5 intelligence modules</div>
        </div>

        {/* Threats Detected */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.82rem', color: '#fb923c', fontWeight: '600' }}>THREATS DETECTED</span>
            <div style={{ background: 'rgba(249, 115, 22, 0.15)', padding: '8px', borderRadius: '8px' }}>
              <AlertTriangle size={18} color="#f97316" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#fb923c' }}>{summary.threats_detected}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>Phishing, fraud & malware</div>
        </div>

        {/* Critical Alerts */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.82rem', color: '#f87171', fontWeight: '600' }}>CRITICAL ALERTS</span>
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', padding: '8px', borderRadius: '8px' }}>
              <ShieldAlert size={18} color="#ef4444" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#f87171' }}>{summary.critical_threats}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>Immediate danger (score 76-100)</div>
        </div>

        {/* Safe Inputs */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.82rem', color: '#34d399', fontWeight: '600' }}>SAFE INPUTS</span>
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '8px', borderRadius: '8px' }}>
              <ShieldCheck size={18} color="#10b981" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#34d399' }}>{summary.safe_inputs}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>Verified benign content</div>
        </div>
      </div>

      {/* Middle Section: Risk Distribution & Type Breakdown */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
        gap: '20px',
        marginBottom: '28px'
      }}>
        {/* Risk Level Distribution */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Threat Severity Distribution</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { label: 'CRITICAL (76-100)', count: risks.CRITICAL, color: '#ef4444', pct: Math.round((risks.CRITICAL / totalScans) * 100) },
              { label: 'HIGH (51-75)', count: risks.HIGH, color: '#f97316', pct: Math.round((risks.HIGH / totalScans) * 100) },
              { label: 'MEDIUM (26-50)', count: risks.MEDIUM, color: '#f59e0b', pct: Math.round((risks.MEDIUM / totalScans) * 100) },
              { label: 'LOW / SAFE (0-25)', count: risks.LOW, color: '#10b981', pct: Math.round((risks.LOW / totalScans) * 100) },
            ].map((item, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                  <span style={{ color: '#e2e8f0', fontWeight: '600' }}>{item.label}</span>
                  <span style={{ color: '#94a3b8' }}>{item.count} ({item.pct}%)</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${item.pct}%`,
                    height: '100%',
                    background: item.color,
                    borderRadius: '4px',
                    transition: 'width 0.8s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Intelligence Type Distribution */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Analysis Channels</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
            {[
              { label: 'URL Intel', count: types.url, icon: Globe, color: '#3b82f6' },
              { label: 'Messages', count: types.message, icon: MessageSquare, color: '#8b5cf6' },
              { label: 'Images / OCR', count: types.image, icon: Image, color: '#06b6d4' },
              { label: 'PDF Documents', count: types.pdf, icon: FileText, color: '#10b981' },
              { label: 'QR / UPI', count: types.qr, icon: QrCode, color: '#f59e0b' },
            ].map((t, idx) => {
              const Icon = t.icon;
              return (
                <div key={idx} style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  padding: '16px 12px',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                  textAlign: 'center'
                }}>
                  <Icon size={20} color={t.color} style={{ margin: '0 auto 8px auto' }} />
                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#f1f5f9' }}>{t.count}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>{t.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Analyses Feed Table */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Recent Threat Telemetry Feed</h3>
        {recent.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
            No analyses recorded yet. Run a scan from any of the specialized modules.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: '#64748b', textAlign: 'left' }}>
                  <th style={{ padding: '12px 8px' }}>Analysis ID</th>
                  <th style={{ padding: '12px 8px' }}>Channel</th>
                  <th style={{ padding: '12px 8px' }}>Target Reference</th>
                  <th style={{ padding: '12px 8px' }}>Classification</th>
                  <th style={{ padding: '12px 8px' }}>Risk</th>
                  <th style={{ padding: '12px 8px' }}>Score</th>
                  <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((rec) => (
                  <tr
                    key={rec.analysis_id}
                    style={{
                      borderBottom: '1px solid rgba(148, 163, 184, 0.08)',
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <td style={{ padding: '12px 8px', fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>
                      {rec.analysis_id}
                    </td>
                    <td style={{ padding: '12px 8px', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8' }}>
                      {rec.analysis_type}
                    </td>
                    <td style={{ padding: '12px 8px', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#e2e8f0' }}>
                      {rec.input_reference}
                    </td>
                    <td style={{ padding: '12px 8px', fontWeight: '600' }}>
                      {rec.classification}
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <span className={`risk-badge risk-badge-${(rec.risk_level || 'low').toLowerCase()}`}>
                        {rec.risk_level}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px', fontWeight: '700', color: '#ffffff' }}>
                      {rec.threat_score} / 100
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => onViewAnalysis && onViewAnalysis(rec.result)}
                          title="View Details"
                        >
                          <Eye size={13} />
                        </button>
                        <a
                          href={api.getPdfReportUrl(rec.analysis_id)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '0.75rem', textDecoration: 'none' }}
                          title="Download PDF"
                        >
                          <Download size={13} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
