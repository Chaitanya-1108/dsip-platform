import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, Zap } from 'lucide-react';

export default function ThreatScoreGauge({ score = 0, riskLevel = 'LOW', confidence = 90 }) {
  const radius = 64;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = '#10b981';
  let bgGlow = 'rgba(16, 185, 129, 0.2)';
  let Icon = ShieldCheck;

  if (riskLevel === 'MEDIUM') {
    color = '#f59e0b';
    bgGlow = 'rgba(245, 158, 11, 0.2)';
    Icon = AlertTriangle;
  } else if (riskLevel === 'HIGH') {
    color = '#f97316';
    bgGlow = 'rgba(249, 115, 22, 0.2)';
    Icon = AlertTriangle;
  } else if (riskLevel === 'CRITICAL') {
    color = '#ef4444';
    bgGlow = 'rgba(239, 68, 68, 0.3)';
    Icon = ShieldAlert;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: '160px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              filter: `drop-shadow(0 0 10px ${color})`
            }}
          />
        </svg>

        {/* Center label */}
        <div style={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center'
        }}>
          <span style={{ fontSize: '2.2rem', fontWeight: '800', lineHeight: 1, color: '#ffffff' }}>
            {score}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            / 100 Score
          </span>
        </div>
      </div>

      <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div className={`risk-badge risk-badge-${riskLevel.toLowerCase()}`}>
          <Icon size={14} />
          {riskLevel} RISK
        </div>
        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
          • {confidence}% Confidence
        </span>
      </div>
    </div>
  );
}
