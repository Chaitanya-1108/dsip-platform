import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, Zap } from 'lucide-react';

export default function ThreatScoreGauge({ score = 0, riskLevel = 'LOW', confidence = 90 }) {
  const radius = 64;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = '#8bc4a3';
  let bgGlow = 'rgba(75, 104, 88, 0.2)';
  let Icon = ShieldCheck;

  if (riskLevel === 'MEDIUM') {
    color = '#e6e49f';
    bgGlow = 'rgba(230, 228, 159, 0.2)';
    Icon = AlertTriangle;
  } else if (riskLevel === 'HIGH') {
    color = '#e09f7d';
    bgGlow = 'rgba(224, 159, 125, 0.2)';
    Icon = AlertTriangle;
  } else if (riskLevel === 'CRITICAL') {
    color = '#c85b74';
    bgGlow = 'rgba(200, 91, 116, 0.3)';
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
            stroke="#243b4a"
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
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#b8c7d4', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            / 100 Score
          </span>
        </div>
      </div>

      <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div className={`risk-badge risk-badge-${riskLevel.toLowerCase()}`}>
          <Icon size={14} />
          {riskLevel} RISK
        </div>
        <span style={{ fontSize: '0.75rem', color: '#8ea2b2' }}>
          • {confidence}% Confidence
        </span>
      </div>
    </div>
  );
}
