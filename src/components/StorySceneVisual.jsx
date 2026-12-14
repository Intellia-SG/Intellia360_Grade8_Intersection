import React from 'react';

function Character({
  x,
  y,
  name,
  shirt = '#38bdf8',
  hair = '#1e293b',
  skin = '#fde68a',
  isGirl = false,
  prop = null,
  badge = null,
  scale = 1
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {isGirl && (
        <>
          <circle cx="-15" cy="-14" r="5.5" fill={hair} />
          <circle cx="15" cy="-14" r="5.5" fill={hair} />
          <circle cx="-12.5" cy="-14" r="2" fill="#facc15" />
          <circle cx="12.5" cy="-14" r="2" fill="#facc15" />
        </>
      )}
      <rect x="-13" y="2" width="26" height="24" rx="8" fill={shirt} stroke="#ffffff" strokeWidth="2" />
      <circle cx="0" cy="-14" r="13.5" fill={skin} stroke="#475569" strokeWidth="1.5" />
      <path d="M -12.5 -18 Q 0 -30 12.5 -18 Q 6 -23 0 -22 Q -6 -23 -12.5 -18 Z" fill={hair} />
      <circle cx="-4.5" cy="-13" r="1.9" fill="#0f172a" />
      <circle cx="4.5" cy="-13" r="1.9" fill="#0f172a" />
      <path d="M -4 -7 Q 0 -3.5 4 -7" stroke="#0f172a" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <rect x="-8.5" y="26" width="5.5" height="8" rx="2.5" fill="#334155" />
      <rect x="3" y="26" width="5.5" height="8" rx="2.5" fill="#334155" />

      {prop && (
        <text x="17" y="6" fontSize="13" textAnchor="middle">{prop}</text>
      )}
      {badge && (
        <g transform="translate(0, 14)">
          <rect x="-17" y="-7" width="34" height="13" rx="5" fill="rgba(255,255,255,0.92)" />
          <text x="0" y="2.5" fill="#0f172a" fontSize="8" fontWeight="900" textAnchor="middle">{badge}</text>
        </g>
      )}
      {name && (
        <>
          <rect x="-25" y="36" width="50" height="16" rx="8" fill="#ffffff" stroke={shirt} strokeWidth="2" />
          <text x="0" y="47.5" fill="#0f172a" fontSize="9.5" fontWeight="900" textAnchor="middle">{name}</text>
        </>
      )}
    </g>
  );
}

function FestBackdrop({ tag = "Great School Fest" }) {
  return (
    <>
      <defs>
        <linearGradient id="festSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="65%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="festLawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <rect width="340" height="250" rx="16" fill="url(#festSky)" />
      <circle cx="298" cy="36" r="22" fill="#fde047" />
      <circle cx="298" cy="36" r="30" fill="#fef08a" opacity="0.35" />
      <ellipse cx="110" cy="38" rx="22" ry="10" fill="#ffffff" opacity="0.92" />
      <ellipse cx="220" cy="30" rx="18" ry="9" fill="#ffffff" opacity="0.88" />
      {/* Bunting Flags */}
      <path d="M 10 42 Q 170 68 330 42" stroke="#475569" strokeWidth="1.5" fill="none" />
      {[34, 68, 102, 136, 170, 204, 238, 272, 306].map((fx, idx) => {
        const colors = ['#f43f5e', '#facc15', '#38bdf8', '#a855f7', '#22c55e'];
        const fy = 45 + Math.sin((fx / 340) * Math.PI) * 14;
        return <polygon key={fx} points={`${fx - 7},${fy} ${fx + 7},${fy} ${fx},${fy + 13}`} fill={colors[idx % colors.length]} />;
      })}
      {/* Lawn */}
      <path d="M 0 182 Q 110 166 220 180 T 340 175 L 340 250 L 0 250 Z" fill="url(#festLawn)" />
      {/* Top Location Pill */}
      <rect x="12" y="10" width="150" height="22" rx="11" fill="#ffffff" stroke="#7c3aed" strokeWidth="1.8" />
      <text x="87" y="24.5" fill="#5b21b6" fontSize="10" fontWeight="900" textAnchor="middle">{tag}</text>
    </>
  );
}

export function StorySceneVisual({ scene, activeClub = 'all', onSelectClub = null }) {
  // Scene 1: Welcome to the School Festival Entrance
  if (scene === 'fest_entrance') {
    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="School Festival Entrance">
        <FestBackdrop tag="🎪 Annual School Fest" />
        {/* Festival Archway */}
        <rect x="78" y="64" width="14" height="114" rx="4" fill="#b45309" />
        <rect x="248" y="64" width="14" height="114" rx="4" fill="#b45309" />
        <rect x="64" y="54" width="212" height="28" rx="12" fill="#4c1d95" stroke="#facc15" strokeWidth="2.5" />
        <text x="170" y="72.5" fill="#facc15" fontSize="12" fontWeight="900" textAnchor="middle">✨ GREAT SCHOOL FEST ✨</text>

        {/* Mini Club Stalls Behind */}
        <rect x="18" y="114" width="52" height="58" rx="6" fill="#0284c7" stroke="#ffffff" strokeWidth="1.8" />
        <text x="44" y="136" fill="#ffffff" fontSize="14" textAnchor="middle">💃</text>
        <text x="44" y="154" fill="#e0f2fe" fontSize="8.5" fontWeight="900" textAnchor="middle">DANCE</text>

        <rect x="270" y="114" width="52" height="58" rx="6" fill="#7e22ce" stroke="#ffffff" strokeWidth="1.8" />
        <text x="296" y="136" fill="#ffffff" fontSize="14" textAnchor="middle">🎵</text>
        <text x="296" y="154" fill="#f3e8ff" fontSize="8.5" fontWeight="900" textAnchor="middle">MUSIC</text>

        {/* Coordinator Speech Bubble */}
        <rect x="98" y="88" width="144" height="38" rx="11" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2" />
        <text x="170" y="104" fill="#0369a1" fontSize="9.5" fontWeight="900" textAnchor="middle">Coordinator Meera:</text>
        <text x="170" y="118" fill="#0f172a" fontSize="9.5" fontWeight="800" textAnchor="middle">"Who is in &gt;1 club?"</text>

        {/* Characters */}
        <Character x={106} y={176} name="Riya" shirt="#0ea5e9" hair="#312e81" isGirl badge="💃" scale={0.92} />
        <Character x={170} y={170} name="Coordinator" shirt="#be123c" hair="#1e293b" isGirl prop="📋" scale={1} />
        <Character x={234} y={176} name="Aman" shirt="#f59e0b" badge="💃+🎵" scale={0.92} />
      </svg>
    );
  }

  // Scene 2: Meet the Three Activity Clubs (Dance A, Music B, Art C)
  if (scene === 'meet_clubs') {
    const clubs = [
      { id: 'A', x: 14, color: '#0284c7', bg: 'rgba(255,255,255,0.92)', icon: '💃', title: 'Dance (Set A)', members: 'Riya, Aman, Priya, Rahul', sub: 'Stage & Rhythm' },
      { id: 'B', x: 120, color: '#7e22ce', bg: 'rgba(255,255,255,0.92)', icon: '🎵', title: 'Music (Set B)', members: 'Aman, Priya, Sneha, Karan', sub: 'Guitar & Notes' },
      { id: 'C', x: 226, color: '#059669', bg: 'rgba(255,255,255,0.92)', icon: '🎨', title: 'Art (Set C)', members: 'Priya, Sneha, Kabir, Diya', sub: 'Paint & Canvas' }
    ];

    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Dance, Music, and Art Clubs">
        <FestBackdrop tag="🏫 3 Festival Clubs" />

        {clubs.map(c => {
          const highlighted = activeClub === 'all' || activeClub === c.id;
          return (
            <g
              key={c.id}
              onClick={() => onSelectClub && onSelectClub(c.id)}
              style={{ cursor: onSelectClub ? 'pointer' : 'default', opacity: highlighted ? 1 : 0.48 }}
            >
              <rect x={c.x} y="56" width="100" height="174" rx="14" fill={c.bg} stroke={c.color} strokeWidth={activeClub === c.id ? 3.5 : 2.2} />
              <circle cx={c.x + 50} cy="88" r="21" fill={`${c.color}22`} stroke={c.color} strokeWidth="2" />
              <text x={c.x + 50} y="95" fontSize="22" textAnchor="middle">{c.icon}</text>
              <text x={c.x + 50} y="124" fill={c.color} fontSize="10.5" fontWeight="900" textAnchor="middle">{c.title}</text>
              <text x={c.x + 50} y="138" fill="#64748b" fontSize="8.5" fontWeight="700" textAnchor="middle">{c.sub}</text>

              {c.members.split(',').map((m, idx) => {
                const nm = m.trim();
                const isShared = nm === 'Priya' || nm === 'Aman' || nm === 'Sneha';
                return (
                  <g key={nm}>
                    <rect
                      x={c.x + 12}
                      y={148 + idx * 19}
                      width="76"
                      height="15"
                      rx="7"
                      fill={isShared ? '#fef08a' : '#f1f5f9'}
                      stroke={isShared ? '#d97706' : '#cbd5e1'}
                      strokeWidth="1.2"
                    />
                    <text x={c.x + 50} y={158.5 + idx * 19} fill="#0f172a" fontSize="9" fontWeight="800" textAnchor="middle">
                      {nm}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    );
  }

  // Scene 6: Festival Completed Celebration!
  return (
    <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Festival Mission Completed Celebration">
      <FestBackdrop tag="🎉 Mission Complete!" />
      {/* Confetti Ribbons */}
      {[38, 88, 134, 196, 248, 294].map((cx, idx) => (
        <circle key={cx} cx={cx} cy={56 + (idx % 3) * 14} r="4.5" fill={['#f43f5e', '#facc15', '#38bdf8', '#a855f7'][idx % 4]} />
      ))}

      {/* Celebration Banner */}
      <rect x="44" y="48" width="252" height="44" rx="14" fill="#ffffff" stroke="#16a34a" strokeWidth="2.5" />
      <text x="170" y="67" fill="#15803d" fontSize="12" fontWeight="900" textAnchor="middle">🏆 GREAT SCHOOL FEST READY! 🏆</text>
      <text x="170" y="83" fill="#0f172a" fontSize="10" fontWeight="800" textAnchor="middle">All Common Club Teams Found: A ∩ B &amp; A ∩ B ∩ C</text>

      {/* Happy Characters Together */}
      <Character x={54} y={172} name="Riya" shirt="#0ea5e9" hair="#312e81" isGirl badge="💃" scale={0.9} />
      <Character x={112} y={168} name="Aman" shirt="#f59e0b" badge="💃+🎵" scale={0.95} />
      <Character x={170} y={162} name="Priya" shirt="#10b981" hair="#1e293b" isGirl prop="🏆" badge="ALL 3!" scale={1.04} />
      <Character x={228} y={168} name="Sneha" shirt="#a855f7" hair="#312e81" isGirl badge="🎵+🎨" scale={0.95} />
      <Character x={286} y={172} name="Meera" shirt="#be123c" hair="#1e293b" isGirl prop="🎉" scale={0.9} />
    </svg>
  );
}
