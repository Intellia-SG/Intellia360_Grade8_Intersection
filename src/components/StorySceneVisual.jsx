import React from 'react';

export function StorySceneVisual({ scene }) {
  if (scene === 'sports') {
    return (
      <svg viewBox="0 0 320 260" width="100%" height="100%" aria-label="School Sports Day: Cricket and Football">
        <defs>
          <linearGradient id="skySports" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect width="320" height="260" fill="url(#skySports)" />
        {/* Field */}
        <rect x="0" y="168" width="320" height="92" fill="#166534" />
        <line x1="160" y1="168" x2="160" y2="260" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="5 4" />

        {/* Left: Cricket Zone */}
        <circle cx="82" cy="112" r="58" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="2.5" />
        {/* Stumps */}
        <line x1="50" y1="138" x2="50" y2="176" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="58" y1="138" x2="58" y2="176" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="66" y1="138" x2="66" y2="176" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="48" y1="138" x2="68" y2="138" stroke="#f59e0b" strokeWidth="3" />
        {/* Cricket Bat & Red Ball */}
        <g transform="translate(94, 96) rotate(22)">
          <rect x="-4" y="-34" width="8" height="24" rx="3" fill="#0ea5e9" />
          <rect x="-9" y="-10" width="18" height="44" rx="4" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
        </g>
        <circle cx="116" cy="136" r="9" fill="#ef4444" stroke="#fecaca" strokeWidth="1.5" />
        <text x="82" y="42" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">🏏 CRICKET (A)</text>

        {/* Right: Football Zone */}
        <circle cx="238" cy="112" r="58" fill="rgba(192,132,252,0.16)" stroke="#c084fc" strokeWidth="2.5" />
        {/* Goal Net */}
        <rect x="218" y="132" width="52" height="40" fill="rgba(255,255,255,0.06)" stroke="#e2e8f0" strokeWidth="2.5" />
        <line x1="231" y1="132" x2="231" y2="172" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        <line x1="244" y1="132" x2="244" y2="172" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        <line x1="257" y1="132" x2="257" y2="172" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        {/* Football */}
        <circle cx="212" cy="158" r="14" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
        <polygon points="212,150 218,155 216,162 208,162 206,155" fill="#1e293b" />
        <text x="238" y="42" fill="#c084fc" fontSize="13" fontWeight="900" textAnchor="middle">⚽ FOOTBALL (B)</text>

        {/* Center Overlap Badge */}
        <rect x="96" y="192" width="128" height="46" rx="14" fill="rgba(15,23,42,0.92)" stroke="#facc15" strokeWidth="2.5" />
        <text x="160" y="212" fill="#facc15" fontSize="11.5" fontWeight="900" textAnchor="middle">BOTH CLUBS (A ∩ B)</text>
        <text x="160" y="229" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">Priya &amp; Aman</text>
      </svg>
    );
  }

  if (scene === 'food') {
    return (
      <svg viewBox="0 0 320 260" width="100%" height="100%" aria-label="Favourite Food: Pizza and Burgers">
        <rect width="320" height="260" fill="#1e1b4b" />
        {/* Table */}
        <rect x="18" y="174" width="284" height="22" rx="8" fill="#78350f" stroke="#b45309" strokeWidth="2" />

        {/* Left: Pizza */}
        <circle cx="84" cy="108" r="56" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="2.5" />
        <polygon points="84,72 118,136 50,136" fill="#facc15" stroke="#ea580c" strokeWidth="3" strokeLinejoin="round" />
        <path d="M 48 134 Q 84 146 120 134" fill="none" stroke="#d97706" strokeWidth="7" strokeLinecap="round" />
        <circle cx="84" cy="106" r="5" fill="#dc2626" />
        <circle cx="72" cy="122" r="4.5" fill="#dc2626" />
        <circle cx="96" cy="122" r="4.5" fill="#16a34a" />
        <text x="84" y="38" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">🍕 PIZZA (A)</text>

        {/* Right: Burger */}
        <circle cx="236" cy="108" r="56" fill="rgba(192,132,252,0.14)" stroke="#c084fc" strokeWidth="2.5" />
        <path d="M 204 102 Q 236 74 268 102 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
        <rect x="200" y="104" width="72" height="7" rx="3" fill="#22c55e" />
        <rect x="202" y="112" width="68" height="10" rx="4" fill="#78350f" />
        <rect x="206" y="110" width="60" height="4" rx="2" fill="#facc15" />
        <rect x="204" y="123" width="64" height="11" rx="5" fill="#d97706" />
        <text x="236" y="38" fill="#c084fc" fontSize="13" fontWeight="900" textAnchor="middle">🍔 BURGER (B)</text>

        {/* Center Overlap Badge */}
        <rect x="94" y="204" width="132" height="44" rx="14" fill="rgba(15,23,42,0.92)" stroke="#facc15" strokeWidth="2.5" />
        <text x="160" y="222" fill="#facc15" fontSize="11.5" fontWeight="900" textAnchor="middle">LIKE BOTH (A ∩ B)</text>
        <text x="160" y="239" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">Kabir &amp; Tanya</text>
      </svg>
    );
  }

  if (scene === 'library') {
    return (
      <svg viewBox="0 0 320 260" width="100%" height="100%" aria-label="School Library: Storybooks and Comics">
        <rect width="320" height="260" fill="#172554" />
        {/* Library Shelves */}
        <rect x="20" y="168" width="280" height="12" rx="4" fill="#92400e" />

        {/* Left: Storybooks */}
        <circle cx="84" cy="108" r="56" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="2.5" />
        <rect x="52" y="96" width="16" height="48" rx="2" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
        <rect x="70" y="88" width="18" height="56" rx="2" fill="#2563eb" stroke="#bae6fd" strokeWidth="1.5" />
        <rect x="90" y="94" width="16" height="50" rx="2" fill="#0d9488" stroke="#99f6e4" strokeWidth="1.5" />
        <text x="84" y="38" fill="#38bdf8" fontSize="12.5" fontWeight="900" textAnchor="middle">📖 STORYBOOKS (A)</text>

        {/* Right: Comics */}
        <circle cx="236" cy="108" r="56" fill="rgba(192,132,252,0.14)" stroke="#c084fc" strokeWidth="2.5" />
        <rect x="208" y="84" width="56" height="58" rx="4" fill="#faf5ff" stroke="#a855f7" strokeWidth="2.5" />
        <rect x="214" y="90" width="20" height="20" rx="2" fill="#facc15" />
        <rect x="238" y="90" width="20" height="20" rx="2" fill="#38bdf8" />
        <rect x="214" y="114" width="44" height="22" rx="2" fill="#f43f5e" />
        <polygon points="236,117 240,124 247,125 241,130 243,136 236,133 229,136 231,130 225,125 232,124" fill="#fef08a" />
        <text x="236" y="38" fill="#c084fc" fontSize="12.5" fontWeight="900" textAnchor="middle">💥 COMICS (B)</text>

        {/* Center Overlap Badge */}
        <rect x="94" y="198" width="132" height="46" rx="14" fill="rgba(15,23,42,0.92)" stroke="#facc15" strokeWidth="2.5" />
        <text x="160" y="217" fill="#facc15" fontSize="11.5" fontWeight="900" textAnchor="middle">READ BOTH (A ∩ B)</text>
        <text x="160" y="235" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">Vivaan &amp; Diya</text>
      </svg>
    );
  }

  // Music & Dance Club
  return (
    <svg viewBox="0 0 320 260" width="100%" height="100%" aria-label="Music and Dance Club">
      <rect width="320" height="260" fill="#1e1b4b" />
      {/* Stage Floor */}
      <ellipse cx="160" cy="184" rx="134" ry="20" fill="rgba(250,204,21,0.14)" stroke="rgba(250,204,21,0.4)" strokeWidth="2" />

      {/* Left: Music */}
      <circle cx="84" cy="108" r="56" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="2.5" />
      <text x="64" y="96" fill="#38bdf8" fontSize="26" fontWeight="900">♪</text>
      <text x="96" y="122" fill="#bae6fd" fontSize="28" fontWeight="900">♫</text>
      <rect x="56" y="126" width="56" height="18" rx="3" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
      <rect x="64" y="126" width="5" height="11" fill="#0f172a" />
      <rect x="75" y="126" width="5" height="11" fill="#0f172a" />
      <rect x="92" y="126" width="5" height="11" fill="#0f172a" />
      <text x="84" y="38" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">🎵 MUSIC (A)</text>

      {/* Right: Dance */}
      <circle cx="236" cy="108" r="56" fill="rgba(192,132,252,0.14)" stroke="#c084fc" strokeWidth="2.5" />
      {/* Stylized Dancer */}
      <circle cx="236" cy="80" r="9" fill="#f0abfc" />
      <path d="M 236 90 L 236 118 M 214 96 L 236 102 L 258 88 M 236 118 L 220 144 M 236 118 L 254 140" stroke="#e879f9" strokeWidth="5" strokeLinecap="round" fill="none" />
      <text x="236" y="38" fill="#c084fc" fontSize="13" fontWeight="900" textAnchor="middle">💃 DANCE (B)</text>

      {/* Center Overlap Badge */}
      <rect x="94" y="200" width="132" height="46" rx="14" fill="rgba(15,23,42,0.92)" stroke="#facc15" strokeWidth="2.5" />
      <text x="160" y="219" fill="#facc15" fontSize="11.5" fontWeight="900" textAnchor="middle">IN BOTH (A ∩ B)</text>
      <text x="160" y="236" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">Pooja &amp; Sam</text>
    </svg>
  );
}
