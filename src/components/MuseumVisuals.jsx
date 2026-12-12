import React from 'react';

/* Consistent 2D Character Art: Leo, Professor Mira, Robo */
export function LeoCharacter({ x = 0, y = 0, scale = 1, pose = 'curious' }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Shadow */}
      <ellipse cx="0" cy="40" rx="18" ry="5" fill="rgba(0,0,0,0.22)" />
      {/* Boots */}
      <rect x="-11" y="28" width="8" height="10" rx="4" fill="#451a03" />
      <rect x="3" y="28" width="8" height="10" rx="4" fill="#451a03" />
      {/* Explorer Vest & Cyan Shirt */}
      <rect x="-14" y="2" width="28" height="28" rx="8" fill="#0ea5e9" stroke="#ffffff" strokeWidth="1.8" />
      <rect x="-12" y="4" width="9" height="24" rx="3" fill="#d97706" />
      <rect x="3" y="4" width="9" height="24" rx="3" fill="#d97706" />
      {/* Cyan Scarf */}
      <path d="M -11 2 Q 0 11 11 2" stroke="#38bdf8" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* Head */}
      <circle cx="0" cy="-14" r="14" fill="#fde68a" stroke="#78350f" strokeWidth="1.4" />
      {/* Spiky Chestnut Hair */}
      <path d="M -14 -16 Q -10 -31 0 -27 Q 8 -33 14 -16 Q 6 -22 0 -20 Q -7 -22 -14 -16 Z" fill="#7c2d12" />
      {/* Eyes & Expression */}
      <circle cx="-5" cy="-13" r="2.1" fill="#0f172a" />
      <circle cx="5" cy="-13" r="2.1" fill="#0f172a" />
      <path
        d={pose === 'celebrate' ? 'M -5 -6 Q 0 0 5 -6' : 'M -4 -6 Q 0 -3 4 -6'}
        stroke="#0f172a"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      {/* Magnifier Prop */}
      <circle cx="19" cy="10" r="6" fill="rgba(56,189,248,0.28)" stroke="#facc15" strokeWidth="2.2" />
      <line x1="23" y1="15" x2="28" y2="21" stroke="#78350f" strokeWidth="2.6" strokeLinecap="round" />
      {/* Name Tag */}
      <rect x="-22" y="42" width="44" height="15" rx="7.5" fill="#ffffff" stroke="#0ea5e9" strokeWidth="1.6" />
      <text x="0" y="52.5" fill="#0f172a" fontSize="9.5" fontWeight="900" textAnchor="middle">Leo</text>
    </g>
  );
}

export function MiraCharacter({ x = 0, y = 0, scale = 1, holding = 'tablet' }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="42" rx="19" ry="5" fill="rgba(0,0,0,0.22)" />
      <rect x="-10" y="30" width="7" height="10" rx="3.5" fill="#312e81" />
      <rect x="3" y="30" width="7" height="10" rx="3.5" fill="#312e81" />
      {/* Scientist Lab Coat over Teal Top */}
      <rect x="-15" y="0" width="30" height="32" rx="9" fill="#0d9488" />
      <rect x="-15" y="0" width="12" height="32" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
      <rect x="3" y="0" width="12" height="32" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
      {/* Head */}
      <circle cx="0" cy="-15" r="14" fill="#fed7aa" stroke="#7c2d12" strokeWidth="1.4" />
      {/* Bun Hair */}
      <circle cx="0" cy="-31" r="7.5" fill="#4c1d95" />
      <path d="M -14 -16 Q 0 -30 14 -16 Q 6 -21 0 -20 Q -6 -21 -14 -16 Z" fill="#4c1d95" />
      {/* Glasses */}
      <circle cx="-5" cy="-14" r="4.3" fill="rgba(255,255,255,0.25)" stroke="#7c3aed" strokeWidth="1.6" />
      <circle cx="5" cy="-14" r="4.3" fill="rgba(255,255,255,0.25)" stroke="#7c3aed" strokeWidth="1.6" />
      <line x1="-0.7" y1="-14" x2="0.7" y2="-14" stroke="#7c3aed" strokeWidth="1.6" />
      <circle cx="-5" cy="-14" r="1.5" fill="#0f172a" />
      <circle cx="5" cy="-14" r="1.5" fill="#0f172a" />
      <path d="M -4 -6.5 Q 0 -3.5 4 -6.5" stroke="#0f172a" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      {/* Glowing Tablet */}
      {holding === 'tablet' && (
        <rect x="-24" y="8" width="14" height="17" rx="3" fill="#1e1b4b" stroke="#facc15" strokeWidth="1.8" />
      )}
      <rect x="-32" y="44" width="64" height="15" rx="7.5" fill="#ffffff" stroke="#7c3aed" strokeWidth="1.6" />
      <text x="0" y="54.5" fill="#0f172a" fontSize="9" fontWeight="900" textAnchor="middle">Prof. Mira</text>
    </g>
  );
}

export function MiniRobo({ x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <line x1="0" y1="-22" x2="0" y2="-14" stroke="#facc15" strokeWidth="2.5" />
      <circle cx="0" cy="-24" r="4" fill="#facc15" />
      <rect x="-15" y="-14" width="30" height="24" rx="9" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" />
      <rect x="-10" y="-9" width="20" height="14" rx="5" fill="#0f172a" />
      <circle cx="-4.5" cy="-3" r="2.2" fill="#38bdf8" />
      <circle cx="4.5" cy="-3" r="2.2" fill="#38bdf8" />
      <path d="M -4 2 Q 0 5 4 2" stroke="#4ade80" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <rect x="-19" y="-5" width="4" height="8" rx="2" fill="#facc15" />
      <rect x="15" y="-5" width="4" height="8" rx="2" fill="#facc15" />
    </g>
  );
}

/* Crisp SVG Museum Treasure Objects */
export function TreasureIcon({ id, x = 0, y = 0, size = 28, showLabel = true }) {
  const s = size / 32;
  const labels = {
    apple: 'Apple',
    ball: 'Ball',
    car: 'Car',
    flower: 'Flower',
    orange: 'Orange',
    clock: 'Clock',
    box: 'Box',
    star: 'Star',
    toy: 'Toy',
    leaf: 'Leaf',
    triangle: 'Triangle',
    rectangle: 'Rect',
    marble: 'Red Marble',
    gem: 'Red Gem',
    coin: 'Gold Coin',
    key: 'Gold Key',
    giant_ball: 'Big Red Ball'
  };

  return (
    <g transform={`translate(${x}, ${y})`}>
      <g transform={`scale(${s})`}>
        {id === 'apple' && (
          <>
            <path d="M -2 -12 Q 2 -18 8 -14 Q 3 -9 -2 -12 Z" fill="#22c55e" />
            <line x1="0" y1="-13" x2="0" y2="-8" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="0" cy="2" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.8" />
            <ellipse cx="-4" cy="-2" rx="2.5" ry="4" fill="rgba(255,255,255,0.35)" transform="rotate(-20 -4 -2)" />
          </>
        )}
        {(id === 'ball' || id === 'giant_ball') && (
          <>
            <circle cx="0" cy="0" r={id === 'giant_ball' ? 14 : 11} fill="#dc2626" stroke="#ffffff" strokeWidth="1.8" />
            <path d="M -9 -3 Q 0 4 9 -3" stroke="#fca5a5" strokeWidth="2.2" fill="none" />
            <circle cx="-4" cy="-5" r="2.5" fill="rgba(255,255,255,0.4)" />
          </>
        )}
        {id === 'marble' && (
          <>
            <circle cx="0" cy="0" r="8.5" fill="#ef4444" stroke="#fef08a" strokeWidth="2" />
            <circle cx="-2.5" cy="-2.5" r="2" fill="#ffffff" opacity="0.7" />
          </>
        )}
        {id === 'car' && (
          <>
            <rect x="-14" y="-2" width="28" height="10" rx="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M -8 -2 L -4 -9 L 6 -9 L 10 -2 Z" fill="#f87171" stroke="#ffffff" strokeWidth="1.4" />
            <rect x="-3" y="-7" width="7" height="4" rx="1" fill="#bae6fd" />
            <circle cx="-8" cy="9" r="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="8" cy="9" r="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
          </>
        )}
        {id === 'flower' && (
          <>
            {[0, 72, 144, 216, 288].map(deg => (
              <circle
                key={deg}
                cx={8 * Math.cos((deg * Math.PI) / 180)}
                cy={8 * Math.sin((deg * Math.PI) / 180)}
                r="5.5"
                fill="#ef4444"
                stroke="#fecaca"
                strokeWidth="1"
              />
            ))}
            <circle cx="0" cy="0" r="4.5" fill="#facc15" />
          </>
        )}
        {id === 'orange' && (
          <>
            <circle cx="0" cy="1" r="11" fill="#f97316" stroke="#c2410c" strokeWidth="1.8" />
            <ellipse cx="3" cy="-10" rx="4" ry="2.2" fill="#22c55e" transform="rotate(-20 3 -10)" />
            <circle cx="-4" cy="-3" r="2.2" fill="rgba(255,255,255,0.35)" />
          </>
        )}
        {id === 'clock' && (
          <>
            <circle cx="0" cy="0" r="12" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="0" y1="0" x2="0" y2="-7" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="0" y1="0" x2="6" y2="3" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
            <circle cx="0" cy="0" r="1.8" fill="#0f172a" />
          </>
        )}
        {id === 'coin' && (
          <>
            <circle cx="0" cy="0" r="8.5" fill="#facc15" stroke="#b45309" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="5" fill="none" stroke="#fef08a" strokeWidth="1.2" />
          </>
        )}
        {id === 'star' && (
          <polygon
            points="0,-13 3.5,-4 13,-4 5.5,2 8.5,11 0,6 -8.5,11 -5.5,2 -13,-4 -3.5,-4"
            fill="#38bdf8"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
        )}
        {id === 'box' && (
          <>
            <rect x="-11" y="-11" width="22" height="22" rx="3" fill="#a855f7" stroke="#ffffff" strokeWidth="1.8" />
            <line x1="-11" y1="-2" x2="11" y2="-2" stroke="#facc15" strokeWidth="2.5" />
          </>
        )}
        {id === 'triangle' && (
          <polygon points="0,-12 12,10 -12,10" fill="#fb923c" stroke="#ffffff" strokeWidth="1.8" />
        )}
        {id === 'rectangle' && (
          <rect x="-14" y="-8" width="28" height="16" rx="2.5" fill="#14b8a6" stroke="#ffffff" strokeWidth="1.8" />
        )}
        {id === 'toy' && (
          <>
            <rect x="-10" y="-8" width="20" height="18" rx="4" fill="#facc15" stroke="#b45309" strokeWidth="1.6" />
            <circle cx="-4" cy="-1" r="2" fill="#0f172a" />
            <circle cx="4" cy="-1" r="2" fill="#0f172a" />
            <path d="M -3 4 Q 0 7 3 4" stroke="#0f172a" strokeWidth="1.6" fill="none" />
          </>
        )}
        {id === 'leaf' && (
          <path d="M -10 8 Q -8 -10 10 -10 Q 10 8 -10 8 Z" fill="#22c55e" stroke="#dcfce7" strokeWidth="1.6" />
        )}
        {id === 'gem' && (
          <polygon points="0,-10 9,0 0,10 -9,0" fill="#ef4444" stroke="#fef08a" strokeWidth="1.8" />
        )}
        {id === 'key' && (
          <>
            <rect x="-10" y="-4" width="6" height="8" rx="2" fill="#facc15" stroke="#b45309" strokeWidth="1.4" />
            <rect x="-4" y="-1.5" width="14" height="3" fill="#facc15" />
            <rect x="6" y="1.5" width="3" height="4" fill="#facc15" />
          </>
        )}
      </g>
      {showLabel && (
        <text x="0" y={size * 0.65 + 7} fill="#f8fafc" fontSize="8.8" fontWeight="800" textAnchor="middle">
          {labels[id] || id}
        </text>
      )}
    </g>
  );
}

export function MuseumBackdrop({ title = "Magical Treasure Museum" }) {
  return (
    <>
      <defs>
        <linearGradient id="museumWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="65%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="museumFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="100%" stopColor="#2e1065" />
        </linearGradient>
      </defs>
      <rect width="340" height="250" rx="16" fill="url(#museumWall)" />
      {/* Museum Pillars */}
      <rect x="14" y="34" width="16" height="156" rx="3" fill="rgba(255,255,255,0.08)" />
      <rect x="310" y="34" width="16" height="156" rx="3" fill="rgba(255,255,255,0.08)" />
      {/* Marble Floor */}
      <path d="M 0 184 L 340 184 L 340 250 L 0 250 Z" fill="url(#museumFloor)" />
      <line x1="0" y1="184" x2="340" y2="184" stroke="rgba(250,204,21,0.35)" strokeWidth="2" />
      {/* Floating Magical Sparkles */}
      {[42, 95, 168, 245, 298].map((sx, i) => (
        <circle key={sx} cx={sx} cy={38 + (i % 3) * 18} r={2.2 + (i % 2)} fill="#fde047" opacity="0.65" />
      ))}
      {/* Header Pill */}
      <rect x="12" y="10" width="168" height="22" rx="11" fill="rgba(15,23,42,0.88)" stroke="#facc15" strokeWidth="1.6" />
      <text x="96" y="24.5" fill="#fde047" fontSize="9.8" fontWeight="900" textAnchor="middle">{title}</text>
    </>
  );
}

/* Chapter 1 Entrance & Chapter 9 Celebration Visuals */
export function MuseumSceneArt({ scene }) {
  if (scene === 'entrance') {
    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Magical Treasure Museum Entrance">
        <MuseumBackdrop title="🏛️ Magical Treasure Museum" />
        {/* Glowing Museum Doors */}
        <rect x="116" y="54" width="108" height="130" rx="54" fill="rgba(56,189,248,0.16)" stroke="#facc15" strokeWidth="3" />
        <rect x="126" y="64" width="42" height="120" rx="20" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
        <rect x="172" y="64" width="42" height="120" rx="20" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
        {/* Treasure Shelves */}
        <rect x="26" y="76" width="66" height="8" rx="3" fill="#b45309" />
        <TreasureIcon id="apple" x={45} y={62} size={22} showLabel={false} />
        <TreasureIcon id="star" x={74} y={62} size={22} showLabel={false} />
        <rect x="248" y="76" width="66" height="8" rx="3" fill="#b45309" />
        <TreasureIcon id="ball" x={267} y={62} size={22} showLabel={false} />
        <TreasureIcon id="clock" x={296} y={62} size={22} showLabel={false} />

        {/* Broken Sorting Machine Indicator */}
        <rect x="104" y="40" width="132" height="24" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
        <text x="170" y="55.5" fill="#b91c1c" fontSize="9.5" fontWeight="900" textAnchor="middle">⚠ Sorting Machine Stopped!</text>

        <LeoCharacter x={92} y={168} scale={0.95} />
        <MiraCharacter x={200} y={166} scale={0.95} />
        <MiniRobo x={274} y={182} scale={0.92} />
      </svg>
    );
  }

  // Chapter 9 Final Treasure Celebration
  return (
    <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Final Treasure Chest Unlocked">
      <MuseumBackdrop title="🏆 Museum Restored!" />
      {/* Glowing Open Treasure Chest */}
      <ellipse cx="170" cy="148" rx="70" ry="34" fill="rgba(250,204,21,0.22)" className="lab-pulse-ring" />
      <path d="M 134 128 Q 170 96 206 128 Z" fill="#92400e" stroke="#facc15" strokeWidth="2.5" />
      <rect x="132" y="130" width="76" height="44" rx="8" fill="#78350f" stroke="#facc15" strokeWidth="2.5" />
      <circle cx="152" cy="126" r="6" fill="#38bdf8" />
      <circle cx="170" cy="122" r="7" fill="#facc15" />
      <circle cx="188" cy="126" r="6" fill="#ef4444" />

      <rect x="64" y="44" width="212" height="32" rx="12" fill="#ffffff" stroke="#16a34a" strokeWidth="2.2" />
      <text x="170" y="64" fill="#15803d" fontSize="11.5" fontWeight="900" textAnchor="middle">✨ A ∩ B &amp; A ∩ B ∩ C Restored! ✨</text>

      <LeoCharacter x={78} y={170} scale={0.95} pose="celebrate" />
      <MiraCharacter x={256} y={168} scale={0.95} holding="none" />
      <MiniRobo x={170} y={78} scale={0.95} />
    </svg>
  );
}
