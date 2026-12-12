import React from 'react';

function splitLines(text, maxPerLine = 11) {
  if (!text) return [];
  const items = String(text)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (items.length <= 1) return items;
  const lines = [];
  let curr = '';
  for (const item of items) {
    if (!curr) {
      curr = item;
    } else if ((curr + ', ' + item).length <= maxPerLine) {
      curr += ', ' + item;
    } else {
      lines.push(curr);
      curr = item;
    }
  }
  if (curr) lines.push(curr);
  return lines;
}

export function IntersectionDiagram({ diagramData, size = 210 }) {
  if (!diagramData) return null;

  const { mode = 'venn' } = diagramData;

  // 1. Overlapping Two-Set Venn Diagram
  if (mode === 'venn') {
    const {
      labelA = 'Set A',
      labelB = 'Set B',
      onlyA = '',
      both = '?',
      onlyB = '',
      highlight = 'both',
      caption = 'SET INTERSECTION: A ∩ B'
    } = diagramData;

    const onlyALines = splitLines(onlyA, 10);
    const bothLines = splitLines(both, 9);
    const onlyBLines = splitLines(onlyB, 10);

    const renderLines = (lines, x, centerY, color, fontSize = 11.5) => {
      if (!lines.length) {
        return (
          <text x={x} y={centerY + 4} fill={color} fontSize={fontSize} fontWeight="800" textAnchor="middle">
            ∅
          </text>
        );
      }
      const step = 15;
      const startY = centerY - ((lines.length - 1) * step) / 2 + 4;
      return lines.map((line, i) => (
        <text key={i} x={x} y={startY + i * step} fill={color} fontSize={fontSize} fontWeight="800" textAnchor="middle">
          {line}
        </text>
      ));
    };

    const aHighlighted = highlight === 'A' || highlight === 'all';
    const bHighlighted = highlight === 'B' || highlight === 'all';
    const bothHighlighted = highlight === 'both' || highlight === 'all';

    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.25} height={size * 0.82} viewBox="0 0 280 184" style={{ maxWidth: '100%', height: 'auto' }}>
          <text x="82" y="22" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">{labelA}</text>
          <text x="198" y="22" fill="#c084fc" fontSize="12" fontWeight="900" textAnchor="middle">{labelB}</text>

          <circle
            cx="104"
            cy="96"
            r="64"
            fill={aHighlighted ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.13)'}
            stroke="#38bdf8"
            strokeWidth={aHighlighted ? 3.5 : 2.5}
          />
          <circle
            cx="176"
            cy="96"
            r="64"
            fill={bHighlighted ? 'rgba(192,132,252,0.28)' : 'rgba(192,132,252,0.13)'}
            stroke="#c084fc"
            strokeWidth={bHighlighted ? 3.5 : 2.5}
          />

          <path
            d="M 140 43.2 A 64 64 0 0 1 140 148.8 A 64 64 0 0 1 140 43.2 Z"
            fill={bothHighlighted ? 'rgba(250,204,21,0.36)' : 'rgba(250,204,21,0.14)'}
            stroke="#facc15"
            strokeWidth={bothHighlighted ? 3 : 2}
          />

          {renderLines(onlyALines, 70, 96, '#e2e8f0', 11)}
          {renderLines(bothLines, 140, 96, '#fef08a', 12.5)}
          {renderLines(onlyBLines, 210, 96, '#e2e8f0', 11)}

          <text x="140" y="175" fill="#facc15" fontSize="10.8" fontWeight="900" textAnchor="middle">
            {caption}
          </text>
        </svg>
      </div>
    );
  }

  // 2. Three-Set Venn Diagram (A ∩ B ∩ C) for Worlds 9 & 10
  if (mode === 'venn3') {
    const {
      labelA = 'A',
      labelB = 'B',
      labelC = 'C',
      onlyA = '1',
      onlyB = '5',
      onlyC = '9',
      ab = '2',
      ac = '4',
      bc = '6',
      abc = '3',
      caption = 'TRIPLE INTERSECTION: A ∩ B ∩ C'
    } = diagramData;

    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.25} height={size * 0.88} viewBox="0 0 280 198" style={{ maxWidth: '100%', height: 'auto' }}>
          <circle cx="112" cy="78" r="52" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="168" cy="78" r="52" fill="rgba(192,132,252,0.15)" stroke="#c084fc" strokeWidth="2.5" />
          <circle cx="140" cy="122" r="52" fill="rgba(52,211,153,0.15)" stroke="#34d399" strokeWidth="2.5" />

          {/* Center triple intersection highlight */}
          <circle cx="140" cy="94" r="16" fill="rgba(250,204,21,0.38)" stroke="#facc15" strokeWidth="2.4" />

          <text x="64" y="34" fill="#38bdf8" fontSize="11.5" fontWeight="900" textAnchor="middle">{labelA}</text>
          <text x="216" y="34" fill="#c084fc" fontSize="11.5" fontWeight="900" textAnchor="middle">{labelB}</text>
          <text x="140" y="182" fill="#34d399" fontSize="11.5" fontWeight="900" textAnchor="middle">{labelC}</text>

          <text x="92" y="68" fill="#e2e8f0" fontSize="11" fontWeight="800" textAnchor="middle">{onlyA}</text>
          <text x="188" y="68" fill="#e2e8f0" fontSize="11" fontWeight="800" textAnchor="middle">{onlyB}</text>
          <text x="140" y="150" fill="#e2e8f0" fontSize="11" fontWeight="800" textAnchor="middle">{onlyC}</text>

          <text x="140" y="60" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">{ab}</text>
          <text x="108" y="108" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">{ac}</text>
          <text x="172" y="108" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">{bc}</text>

          <text x="140" y="98" fill="#fef08a" fontSize="12" fontWeight="900" textAnchor="middle">{abc}</text>
          <text x="140" y="194" fill="#facc15" fontSize="10" fontWeight="900" textAnchor="middle">{caption}</text>
        </svg>
      </div>
    );
  }

  // 3. Disjoint Sets (A ∩ B = ∅)
  if (mode === 'venn_disjoint') {
    const { labelA = 'Set X', labelB = 'Set Y', itemsA = '', itemsB = '' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.25} height={size * 0.82} viewBox="0 0 280 184" style={{ maxWidth: '100%', height: 'auto' }}>
          <text x="74" y="24" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">{labelA}</text>
          <text x="206" y="24" fill="#c084fc" fontSize="12" fontWeight="900" textAnchor="middle">{labelB}</text>

          <circle cx="74" cy="96" r="54" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="2.8" />
          <circle cx="206" cy="96" r="54" fill="rgba(192,132,252,0.16)" stroke="#c084fc" strokeWidth="2.8" />

          <text x="74" y="100" fill="#e2e8f0" fontSize="12" fontWeight="800" textAnchor="middle">{itemsA}</text>
          <text x="206" y="100" fill="#e2e8f0" fontSize="12" fontWeight="800" textAnchor="middle">{itemsB}</text>

          <text x="140" y="100" fill="#fb7185" fontSize="15" fontWeight="900" textAnchor="middle">∅</text>
          <text x="140" y="175" fill="#cbd5e1" fontSize="10.8" fontWeight="900" textAnchor="middle">
            DISJOINT SETS: ZERO OVERLAP
          </text>
        </svg>
      </div>
    );
  }

  // 4. Subset Diagram (A ⊂ B)
  if (mode === 'venn_subset') {
    const { labelA = 'Set A', labelB = 'Set B', innerItems = '', outerItems = '' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.25} height={size * 0.82} viewBox="0 0 280 184" style={{ maxWidth: '100%', height: 'auto' }}>
          <circle cx="140" cy="92" r="68" fill="rgba(192,132,252,0.15)" stroke="#c084fc" strokeWidth="2.8" />
          <circle cx="140" cy="102" r="38" fill="rgba(250,204,21,0.28)" stroke="#facc15" strokeWidth="2.8" />

          <text x="140" y="42" fill="#c084fc" fontSize="11.5" fontWeight="900" textAnchor="middle">{labelB}: {outerItems}</text>
          <text x="140" y="96" fill="#fef08a" fontSize="11.5" fontWeight="900" textAnchor="middle">{labelA}</text>
          <text x="140" y="114" fill="#ffffff" fontSize="12" fontWeight="800" textAnchor="middle">{innerItems}</text>

          <text x="140" y="175" fill="#facc15" fontSize="10.8" fontWeight="900" textAnchor="middle">
            SUBSET: A ⊂ B ⇒ A ∩ B = A
          </text>
        </svg>
      </div>
    );
  }

  // 5. Neutral Set Lists Card (Supports 2 or 3 Sets)
  if (mode === 'set_lists') {
    const { labelA = 'Set A', setA = '', labelB = 'Set B', setB = '', labelC = null, setC = null } = diagramData;
    if (labelC && setC) {
      return (
        <div className="flex flex-col items-center justify-center my-0.5">
          <svg width={size * 1.25} height={size * 0.88} viewBox="0 0 280 198" style={{ maxWidth: '100%', height: 'auto' }}>
            <rect x="14" y="12" width="252" height="44" rx="12" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="2.2" />
            <text x="26" y="30" fill="#38bdf8" fontSize="11" fontWeight="900">{labelA}</text>
            <text x="26" y="47" fill="#ffffff" fontSize="12" fontWeight="800">{setA}</text>

            <rect x="14" y="66" width="252" height="44" rx="12" fill="rgba(192,132,252,0.14)" stroke="#c084fc" strokeWidth="2.2" />
            <text x="26" y="84" fill="#c084fc" fontSize="11" fontWeight="900">{labelB}</text>
            <text x="26" y="101" fill="#ffffff" fontSize="12" fontWeight="800">{setB}</text>

            <rect x="14" y="120" width="252" height="44" rx="12" fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth="2.2" />
            <text x="26" y="138" fill="#34d399" fontSize="11" fontWeight="900">{labelC}</text>
            <text x="26" y="155" fill="#ffffff" fontSize="12" fontWeight="800">{setC}</text>

            <text x="140" y="186" fill="#facc15" fontSize="11" fontWeight="900" textAnchor="middle">
              FIND ELEMENTS IN ALL 3 SETS (A ∩ B ∩ C)
            </text>
          </svg>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.25} height={size * 0.82} viewBox="0 0 280 184" style={{ maxWidth: '100%', height: 'auto' }}>
          <rect x="14" y="20" width="252" height="54" rx="14" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="2.4" />
          <text x="28" y="43" fill="#38bdf8" fontSize="11.5" fontWeight="900">{labelA}</text>
          <text x="28" y="62" fill="#ffffff" fontSize="12.5" fontWeight="800">{setA}</text>

          <rect x="14" y="88" width="252" height="54" rx="14" fill="rgba(192,132,252,0.14)" stroke="#c084fc" strokeWidth="2.4" />
          <text x="28" y="111" fill="#c084fc" fontSize="11.5" fontWeight="900">{labelB}</text>
          <text x="28" y="130" fill="#ffffff" fontSize="12.5" fontWeight="800">{setB}</text>

          <text x="140" y="170" fill="#facc15" fontSize="11" fontWeight="900" textAnchor="middle">
            FIND COMMON ELEMENTS (A ∩ B)
          </text>
        </svg>
      </div>
    );
  }

  // 6. Word Problem Card
  if (mode === 'word_card') {
    const { total = 30, countA = 18, labelA = 'Music', countB = 15, labelB = 'Dance', neither = 3, centerLabel = '?', footer = 'FIND BOTH: n(A ∩ B)' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.25} height={size * 0.82} viewBox="0 0 280 184" style={{ maxWidth: '100%', height: 'auto' }}>
          <rect x="12" y="14" width="256" height="142" rx="14" fill="rgba(14,11,44,0.75)" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
          <text x="140" y="36" fill="#facc15" fontSize="11.5" fontWeight="900" textAnchor="middle">
            Total: {total}  ·  Neither: {neither}
          </text>

          <circle cx="105" cy="96" r="46" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="175" cy="96" r="46" fill="rgba(192,132,252,0.18)" stroke="#c084fc" strokeWidth="2.5" />

          <text x="78" y="92" fill="#38bdf8" fontSize="10.8" fontWeight="900" textAnchor="middle">{labelA}</text>
          <text x="78" y="109" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">{countA}</text>

          <text x="140" y="101" fill="#facc15" fontSize="15" fontWeight="900" textAnchor="middle">{centerLabel}</text>

          <text x="202" y="92" fill="#c084fc" fontSize="10.8" fontWeight="900" textAnchor="middle">{labelB}</text>
          <text x="202" y="109" fill="#ffffff" fontSize="13" fontWeight="900" textAnchor="middle">{countB}</text>

          <text x="140" y="175" fill="#cbd5e1" fontSize="10.8" fontWeight="900" textAnchor="middle">
            {footer}
          </text>
        </svg>
      </div>
    );
  }

  return null;
}
