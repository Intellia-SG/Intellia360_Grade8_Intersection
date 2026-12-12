import React from 'react';

export function RoboMascot({ mood = 'idle', size = 'medium' }) {
  const px = size === 'large' ? 110 : size === 'medium' ? 74 : 48;
  return (
    <div
      style={{ width: px, height: px, flexShrink: 0 }}
      title={`AxisBot (${mood})`}
    >
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <linearGradient id="axisBotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e5ff" />
            <stop offset="100%" stopColor="#3f51b5" />
          </linearGradient>
        </defs>
        {/* Antenna */}
        <line x1="50" y1="22" x2="50" y2="10" stroke="#ffd54f" strokeWidth="4" strokeLinecap="round" />
        <circle cx="50" cy="8" r="5" fill="#ffd54f" />
        {/* Head */}
        <rect x="16" y="22" width="68" height="60" rx="18" fill="url(#axisBotGrad)" stroke="#ffffff" strokeWidth="3.5" />
        {/* Visor */}
        <rect x="24" y="34" width="52" height="26" rx="10" fill="#0a0a2e" />
        {/* Eyes */}
        {mood === 'celebrating' ? (
          <>
            <path d="M 32 47 Q 38 40 44 47" stroke="#00e5ff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M 56 47 Q 62 40 68 47" stroke="#00e5ff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="38" cy="47" r="4.5" fill="#00e5ff" />
            <circle cx="62" cy="47" r="4.5" fill="#00e5ff" />
          </>
        )}
        {/* Mouth */}
        {mood === 'thinking' ? (
          <line x1="42" y1="70" x2="58" y2="70" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        ) : mood === 'celebrating' ? (
          <path d="M 38 66 Q 50 76 62 66" stroke="#ffd54f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M 41 67 Q 50 73 59 67" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}
