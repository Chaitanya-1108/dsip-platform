import React, { useState, useEffect } from 'react';
import {
  History as HistoryIcon,
  Search,
  Filter,
  Download,
  Eye,
  Trash2,
  RefreshCw,
  FileCode
} from 'lucide-react';
import { api } from '../services/api';
import ScanResultCard from '../components/ScanResultCard';

export default function History({ onViewAnalysis }) {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.getHistory(typeFilter, search);
      if (res.success) {
        setHistoryList(res.analyses || []);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [typeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDelete = async (analysisId) => {
    if (!window.confirm(`Delete analysis record ${analysisId}?`)) return;
    try {
      const res = await api.deleteHistory(analysisId);
      if (res.success) {
        setHistoryList(historyList.filter(item => item.analysis_id !== analysisId));
        if (selectedRecord?.analysis_id === analysisId) setSelectedRecord(null);
      }
    } catch (err) {
      alert('Failed to delete record.');
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <HistoryIcon size={24} color="#38bdf8" />
            Threat Analysis History
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginTop: '4px' }}>
            Comprehensive log of past submissions, extracted indicators, and downloadable security reports.
          </p>
        </div>

        <button className="btn btn-secondary" onClick={fetchHistory} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'pulse-glow' : ''} />
          Refresh History
        </button>
      </div>

      {/* Selected Item View */}
      {selectedRecord && (
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#38bdf8' }}>INSPECTING HISTORICAL RECORD</span>
            <button
              onClick={() => setSelectedRecord(null)}
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            >
              Close Detail
            </button>
          </div>
          <ScanResultCard result={selectedRecord.result} onReset={() => setSelectedRecord(null)} />
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="glass-card" style={{ padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          {/* Type Filter Buttons */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
            {['all', 'url', 'message', 'image', 'pdf', 'qr'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`btn ${typeFilter === t ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.78rem', textTransform: 'uppercase' }}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', minWidth: 0, flex: '1 1 220px', maxWidth: '400px', width: '100%' }}>
            <input
              type="text"
              placeholder="Search reference or ID..."
              className="input-field"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '0.85rem' }}
            />
            <button type="submit" className="btn btn-secondary" style={{ padding: '8px 14px' }}>
              <Search size={15} />
            </button>
          </form>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-card" style={{ padding: '24px' }}>
        {historyList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            No analysis records match your filter criteria.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: '#64748b', textAlign: 'left' }}>
                  <th style={{ padding: '12px 8px' }}>Date</th>
                  <th style={{ padding: '12px 8px' }}>Analysis ID</th>
                  <th style={{ padding: '12px 8px' }}>Type</th>
                  <th style={{ padding: '12px 8px' }}>Reference</th>
                  <th style={{ padding: '12px 8px' }}>Classification</th>
                  <th style={{ padding: '12px 8px' }}>Risk</th>
                  <th style={{ padding: '12px 8px' }}>Threat Score</th>
                  <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {historyList.map((item) => (
                  <tr
                    key={item.analysis_id}
                    style={{
                      borderBottom: '1px solid rgba(148, 163, 184, 0.08)',
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <td style={{ padding: '12px 8px', color: '#94a3b8', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                      {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '12px 8px', fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>
                      {item.analysis_id}
                    </td>
                    <td style={{ padding: '12px 8px', textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8' }}>
                      {item.analysis_type}
                    </td>
                    <td style={{ padding: '12px 8px', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#f1f5f9' }}>
                      {item.input_reference}
                    </td>
                    <td style={{ padding: '12px 8px', fontWeight: '600' }}>
                      {item.classification}
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <span className={`risk-badge risk-badge-${(item.risk_level || 'low').toLowerCase()}`}>
                        {item.risk_level}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px', fontWeight: '700', color: '#ffffff' }}>
                      {item.threat_score} / 100
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => setSelectedRecord(item)}
                          title="Inspect Details"
                        >
                          <Eye size={13} />
                        </button>
                        <a
                          href={api.getPdfReportUrl(item.analysis_id)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '0.75rem', textDecoration: 'none' }}
                          title="Download PDF"
                        >
                          <Download size={13} />
                        </a>
                        <button
                          className="btn btn-danger"
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => handleDelete(item.analysis_id)}
                          title="Delete Record"
                        >
                          <Trash2 size={13} />
                        </button>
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
