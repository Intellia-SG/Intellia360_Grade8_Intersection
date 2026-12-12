import React from 'react';

function StudentAvatar({ x, y, name, shirt = '#38bdf8', hair = '#1e293b', isGirl = false, badge = null }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Hair / Pigtails */}
      {isGirl && (
        <>
          <circle cx="-16" cy="-14" r="6" fill={hair} />
          <circle cx="16" cy="-14" r="6" fill={hair} />
          <circle cx="-13" cy="-14" r="2.2" fill="#facc15" />
          <circle cx="13" cy="-14" r="2.2" fill="#facc15" />
        </>
      )}
      {/* Body */}
      <rect x="-14" y="2" width="28" height="24" rx="8" fill={shirt} stroke="#ffffff" strokeWidth="2" />
      {/* Head */}
      <circle cx="0" cy="-14" r="14" fill="#fde68a" stroke="#475569" strokeWidth="1.5" />
      <path d="M -13 -18 Q 0 -30 13 -18 Q 7 -23 0 -22 Q -7 -23 -13 -18 Z" fill={hair} />
      {/* Eyes & Smile */}
      <circle cx="-5" cy="-13" r="2" fill="#0f172a" />
      <circle cx="5" cy="-13" r="2" fill="#0f172a" />
      <path d="M -4 -7 Q 0 -3 4 -7" stroke="#0f172a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* Legs */}
      <rect x="-9" y="26" width="6" height="8" rx="3" fill="#334155" />
      <rect x="3" y="26" width="6" height="8" rx="3" fill="#334155" />
      {/* Name Pill */}
      <rect x="-26" y="36" width="52" height="17" rx="8.5" fill="#ffffff" stroke={shirt} strokeWidth="2" />
      <text x="0" y="48" fill="#0f172a" fontSize="10" fontWeight="900" textAnchor="middle">{name}</text>
      {badge && (
        <g transform="translate(0, 14)">
          <rect x="-18" y="-8" width="36" height="15" rx="6" fill="#ffffff" />
          <text x="0" y="3" fill="#0f172a" fontSize="8.5" fontWeight="900" textAnchor="middle">{badge}</text>
        </g>
      )}
    </g>
  );
}

function DayBackdrop({ tag = "School Activity Day" }) {
  return (
    <>
      <defs>
        <linearGradient id="storySky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="68%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="storyMeadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>
      <rect width="340" height="250" rx="16" fill="url(#storySky)" />
      {/* Sun & Clouds */}
      <circle cx="294" cy="40" r="24" fill="#fde047" opacity="0.9" />
      <circle cx="294" cy="40" r="32" fill="#fef08a" opacity="0.35" />
      <ellipse cx="145" cy="42" rx="22" ry="11" fill="#ffffff" opacity="0.92" />
      <ellipse cx="160" cy="45" rx="16" ry="9" fill="#ffffff" opacity="0.92" />
      <ellipse cx="235" cy="34" rx="18" ry="9" fill="#ffffff" opacity="0.88" />
      {/* Meadow Hills */}
      <path d="M 0 175 Q 90 155 180 172 T 340 168 L 340 250 L 0 250 Z" fill="#a7f3d0" opacity="0.7" />
      <path d="M 0 185 Q 110 170 220 184 T 340 178 L 340 250 L 0 250 Z" fill="url(#storyMeadow)" />
      {/* Top Location Pill */}
      <rect x="14" y="12" width="142" height="24" rx="12" fill="#ffffff" stroke="#a855f7" strokeWidth="1.8" />
      <text x="85" y="28" fill="#5b21b6" fontSize="10.5" fontWeight="900" textAnchor="middle">{tag}</text>
    </>
  );
}

export function StorySceneVisual({ scene }) {
  // Panel 1: Meet the Clubs (Cricket A & Football B)
  if (scene === 'clubs_intro') {
    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Meet the Cricket and Football Clubs">
        <DayBackdrop tag="🏫 School Activity Fair" />
        {/* Speech Bubble */}
        <rect x="86" y="46" width="186" height="44" rx="14" fill="#ffffff" stroke="#f59e0b" strokeWidth="2.2" />
        <text x="179" y="64" fill="#b45309" fontSize="10" fontWeight="900" textAnchor="middle">🏏 Cricket  &amp;  ⚽ Football</text>
        <text x="179" y="80" fill="#0f172a" fontSize="11" fontWeight="900" textAnchor="middle">"Who loves BOTH sports?"</text>

        {/* Left Sign */}
        <rect x="18" y="102" width="106" height="24" rx="10" fill="#0284c7" />
        <text x="71" y="118" fill="#ffffff" fontSize="10" fontWeight="900" textAnchor="middle">Set A · Cricket</text>

        {/* Right Sign */}
        <rect x="216" y="102" width="106" height="24" rx="10" fill="#7e22ce" />
        <text x="269" y="118" fill="#ffffff" fontSize="10" fontWeight="900" textAnchor="middle">Set B · Football</text>

        <StudentAvatar x={52} y={168} name="Rahul" shirt="#0ea5e9" badge="🏏" />
        <StudentAvatar x={136} y={168} name="Priya" shirt="#f59e0b" hair="#312e81" isGirl badge="🏏+⚽" />
        <StudentAvatar x={204} y={168} name="Aman" shirt="#f59e0b" badge="🏏+⚽" />
        <StudentAvatar x={288} y={168} name="Riya" shirt="#9333ea" hair="#1e293b" isGirl badge="⚽" />
      </svg>
    );
  }

  // Panel 2: Circles Overlap -> Common Elements A ∩ B
  if (scene === 'venn_concept') {
    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="How two circles overlap at A intersect B">
        <DayBackdrop tag="🔮 Overlap = Common" />
        <rect x="74" y="44" width="192" height="36" rx="12" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2" />
        <text x="170" y="60" fill="#0369a1" fontSize="10.5" fontWeight="900" textAnchor="middle">In BOTH Set A and Set B:</text>
        <text x="170" y="74" fill="#0f172a" fontSize="11" fontWeight="900" textAnchor="middle">A ∩ B = &#123;Priya, Aman&#125;</text>

        {/* Overlapping Circles */}
        <circle cx="122" cy="154" r="64" fill="rgba(14,165,233,0.28)" stroke="#0284c7" strokeWidth="3" />
        <circle cx="218" cy="154" r="64" fill="rgba(147,51,234,0.26)" stroke="#7e22ce" strokeWidth="3" />
        <path d="M 170 100.8 A 64 64 0 0 1 170 207.2 A 64 64 0 0 1 170 100.8 Z" fill="rgba(250,204,21,0.72)" stroke="#d97706" strokeWidth="3" />

        <text x="86" y="130" fill="#0c4a6e" fontSize="11" fontWeight="900" textAnchor="middle">Cricket Only</text>
        <text x="86" y="152" fill="#0f172a" fontSize="11.5" fontWeight="800" textAnchor="middle">Rahul</text>
        <text x="86" y="169" fill="#0f172a" fontSize="11.5" fontWeight="800" textAnchor="middle">Sneha</text>

        <text x="170" y="134" fill="#92400e" fontSize="10.5" fontWeight="900" textAnchor="middle">A ∩ B</text>
        <text x="170" y="155" fill="#0f172a" fontSize="12.5" fontWeight="900" textAnchor="middle">Priya</text>
        <text x="170" y="173" fill="#0f172a" fontSize="12.5" fontWeight="900" textAnchor="middle">Aman</text>

        <text x="254" y="130" fill="#581c87" fontSize="11" fontWeight="900" textAnchor="middle">Football Only</text>
        <text x="254" y="152" fill="#0f172a" fontSize="11.5" fontWeight="800" textAnchor="middle">Riya</text>
        <text x="254" y="169" fill="#0f172a" fontSize="11.5" fontWeight="800" textAnchor="middle">Karan</text>
      </svg>
    );
  }

  // Panel 3: Canteen Food Story (Pizza ∩ Burgers)
  if (scene === 'food') {
    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Favourite Food: Pizza and Burgers">
        <DayBackdrop tag="🍽️ School Canteen" />
        <rect x="68" y="44" width="204" height="36" rx="12" fill="#ffffff" stroke="#ea580c" strokeWidth="2" />
        <text x="170" y="60" fill="#c2410c" fontSize="10.5" fontWeight="900" textAnchor="middle">🍕 Pizza  ∩  🍔 Burgers</text>
        <text x="170" y="74" fill="#0f172a" fontSize="11" fontWeight="900" textAnchor="middle">Kabir &amp; Tanya love BOTH!</text>

        {/* Left Tray: Pizza */}
        <rect x="24" y="96" width="84" height="58" rx="14" fill="rgba(255,255,255,0.9)" stroke="#0284c7" strokeWidth="2.4" />
        <polygon points="66,104 88,140 44,140" fill="#facc15" stroke="#ea580c" strokeWidth="2.5" />
        <circle cx="66" cy="124" r="3.5" fill="#dc2626" />
        <circle cx="59" cy="133" r="3" fill="#16a34a" />
        <text x="66" y="150" fill="#0369a1" fontSize="9.5" fontWeight="900" textAnchor="middle">Aarav, Meera</text>

        {/* Right Tray: Burger */}
        <rect x="232" y="96" width="84" height="58" rx="14" fill="rgba(255,255,255,0.9)" stroke="#7e22ce" strokeWidth="2.4" />
        <path d="M 252 122 Q 274 102 296 122 Z" fill="#f59e0b" />
        <rect x="250" y="123" width="48" height="5" rx="2" fill="#22c55e" />
        <rect x="252" y="129" width="44" height="8" rx="3" fill="#78350f" />
        <text x="274" y="150" fill="#6b21a8" fontSize="9.5" fontWeight="900" textAnchor="middle">Dev, Nisha</text>

        {/* Center Shared Students */}
        <StudentAvatar x={138} y={168} name="Kabir" shirt="#f59e0b" badge="🍕+🍔" />
        <StudentAvatar x={202} y={168} name="Tanya" shirt="#f59e0b" hair="#312e81" isGirl badge="🍕+🍔" />
      </svg>
    );
  }

  // Panel 4: School Library (Storybooks ∩ Comics)
  if (scene === 'library') {
    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="School Library: Storybooks and Comics">
        <DayBackdrop tag="📚 School Library" />
        <rect x="66" y="44" width="208" height="36" rx="12" fill="#ffffff" stroke="#0d9488" strokeWidth="2" />
        <text x="170" y="60" fill="#0f766e" fontSize="10.5" fontWeight="900" textAnchor="middle">📖 Storybooks  ∩  💥 Comics</text>
        <text x="170" y="74" fill="#0f172a" fontSize="11" fontWeight="900" textAnchor="middle">Vivaan &amp; Diya read BOTH!</text>

        {/* Left Shelf: Storybooks */}
        <rect x="22" y="96" width="88" height="58" rx="14" fill="rgba(255,255,255,0.9)" stroke="#0284c7" strokeWidth="2.4" />
        <rect x="38" y="106" width="13" height="30" rx="2" fill="#0284c7" />
        <rect x="54" y="102" width="14" height="34" rx="2" fill="#2563eb" />
        <rect x="71" y="106" width="13" height="30" rx="2" fill="#0d9488" />
        <text x="66" y="149" fill="#0369a1" fontSize="9.5" fontWeight="900" textAnchor="middle">Sana, Rohan</text>

        {/* Right Shelf: Comics */}
        <rect x="230" y="96" width="88" height="58" rx="14" fill="rgba(255,255,255,0.9)" stroke="#7e22ce" strokeWidth="2.4" />
        <rect x="256" y="102" width="36" height="34" rx="4" fill="#faf5ff" stroke="#a855f7" strokeWidth="2" />
        <polygon points="274,107 277,114 284,115 279,120 280,127 274,123 268,127 269,120 264,115 271,114" fill="#facc15" />
        <text x="274" y="149" fill="#6b21a8" fontSize="9.5" fontWeight="900" textAnchor="middle">Arjun, Ira</text>

        <StudentAvatar x={138} y={168} name="Vivaan" shirt="#10b981" badge="📖+💥" />
        <StudentAvatar x={202} y={168} name="Diya" shirt="#10b981" hair="#1e293b" isGirl badge="📖+💥" />
      </svg>
    );
  }

  // Panel 5: Special Cases (Disjoint ∅ vs Subset A ⊂ B)
  if (scene === 'special_cases') {
    return (
      <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Disjoint Sets and Subsets">
        <DayBackdrop tag="✨ Special Cases" />
        {/* Left Card: Disjoint */}
        <rect x="18" y="48" width="144" height="148" rx="16" fill="rgba(255,255,255,0.94)" stroke="#f43f5e" strokeWidth="2.2" />
        <text x="90" y="68" fill="#be123c" fontSize="11" fontWeight="900" textAnchor="middle">Disjoint Sets (∅)</text>
        <circle cx="56" cy="118" r="28" fill="rgba(14,165,233,0.22)" stroke="#0284c7" strokeWidth="2.2" />
        <circle cx="124" cy="118" r="28" fill="rgba(147,51,234,0.22)" stroke="#7e22ce" strokeWidth="2.2" />
        <text x="56" y="122" fill="#0f172a" fontSize="10" fontWeight="800" textAnchor="middle">1, 3, 5</text>
        <text x="124" y="122" fill="#0f172a" fontSize="10" fontWeight="800" textAnchor="middle">2, 4, 6</text>
        <text x="90" y="168" fill="#e11d48" fontSize="11" fontWeight="900" textAnchor="middle">No Overlap → ∅</text>
        <text x="90" y="184" fill="#475569" fontSize="9.5" fontWeight="700" textAnchor="middle">Zero shared items</text>

        {/* Right Card: Subset */}
        <rect x="178" y="48" width="144" height="148" rx="16" fill="rgba(255,255,255,0.94)" stroke="#eab308" strokeWidth="2.2" />
        <text x="250" y="68" fill="#a16207" fontSize="11" fontWeight="900" textAnchor="middle">Subset (A ⊂ B)</text>
        <circle cx="250" cy="120" r="42" fill="rgba(147,51,234,0.18)" stroke="#7e22ce" strokeWidth="2.2" />
        <circle cx="250" cy="126" r="24" fill="rgba(250,204,21,0.45)" stroke="#d97706" strokeWidth="2.2" />
        <text x="250" y="92" fill="#6b21a8" fontSize="9.5" fontWeight="900" textAnchor="middle">B: 2,4,6,8</text>
        <text x="250" y="130" fill="#0f172a" fontSize="10" fontWeight="900" textAnchor="middle">A: 2, 4</text>
        <text x="250" y="176" fill="#b45309" fontSize="10.5" fontWeight="900" textAnchor="middle">A ∩ B = A</text>
      </svg>
    );
  }

  // Panel 6: Music & Dance Counting Formula n(A ∩ B)
  return (
    <svg viewBox="0 0 340 250" width="100%" height="100%" aria-label="Music and Dance Counting Overlap">
      <DayBackdrop tag="🎵 Music &amp; Dance Club" />
      <rect x="52" y="44" width="236" height="44" rx="14" fill="#ffffff" stroke="#16a34a" strokeWidth="2.2" />
      <text x="170" y="62" fill="#15803d" fontSize="10.5" fontWeight="900" textAnchor="middle">Class of 30 · 3 in Neither → 27 in Clubs</text>
      <text x="170" y="79" fill="#0f172a" fontSize="11.5" fontWeight="900" textAnchor="middle">18 Music + 15 Dance − 27 = 6 in BOTH!</text>

      {/* Formula Steps Box */}
      <rect x="34" y="102" width="272" height="62" rx="14" fill="rgba(255,255,255,0.92)" stroke="#0ea5e9" strokeWidth="2" />
      <text x="86" y="124" fill="#0369a1" fontSize="11" fontWeight="900" textAnchor="middle">🎵 Music: 18</text>
      <text x="170" y="124" fill="#b45309" fontSize="12" fontWeight="900" textAnchor="middle">A ∩ B = 6</text>
      <text x="254" y="124" fill="#7e22ce" fontSize="11" fontWeight="900" textAnchor="middle">💃 Dance: 15</text>
      <text x="170" y="148" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">Formula: n(A ∩ B) = n(A) + n(B) − n(A ∪ B)</text>

      <StudentAvatar x={116} y={176} name="Pooja" shirt="#f59e0b" hair="#312e81" isGirl badge="🎵+💃" />
      <StudentAvatar x={224} y={176} name="Sam" shirt="#f59e0b" badge="🎵+💃" />
    </svg>
  );
}
