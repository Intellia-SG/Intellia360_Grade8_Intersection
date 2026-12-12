import React from 'react';

export function IntersectionDiagram({ diagramData, size = 185 }) {
  if (!diagramData) return null;

  const { mode = 'angles' } = diagramData;

  // 1. Intersecting Lines & Angles (Vertically Opposite / Linear Pair)
  if (mode === 'angles') {
    const { givenAngle = 60, askType = 'opposite', exprLabel } = diagramData;
    const rad = (givenAngle * Math.PI) / 180;
    const cx = 100;
    const cy = 90;
    const len = 74;
    const dx = len * Math.cos(rad);
    const dy = len * Math.sin(rad);

    // Polar bisectors so labels sit cleanly inside each sector for any angle 20..160
    const givenBisector = rad / 2;
    const givenLx = cx + 48 * Math.cos(givenBisector);
    const givenLy = cy - 48 * Math.sin(givenBisector) + 4;

    const oppBisector = Math.PI + rad / 2;
    const oppLx = cx + 48 * Math.cos(oppBisector);
    const oppLy = cy - 48 * Math.sin(oppBisector) + 4;

    const adjBisector = (rad + Math.PI) / 2;
    const adjLx = cx + 48 * Math.cos(adjBisector);
    const adjLy = cy - 48 * Math.sin(adjBisector) + 4;

    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size} height={size * 0.82} viewBox="0 0 200 165" className="drop-shadow-[0_0_16px_rgba(56,189,248,0.4)]">
          {/* Horizontal Line A */}
          <line x1="18" y1={cy} x2="182" y2={cy} stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          {/* Tilted Line B */}
          <line x1={cx - dx} y1={cy + dy} x2={cx + dx} y2={cy - dy} stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />

          {/* Given Angle Arc (0 to givenAngle) */}
          <path
            d={`M ${cx + 26} ${cy} A 26 26 0 0 0 ${cx + 26 * Math.cos(rad)} ${cy - 26 * Math.sin(rad)}`}
            fill="rgba(56,189,248,0.25)"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <text x={givenLx} y={givenLy} fill="#38bdf8" fontSize="12.5" fontWeight="900" textAnchor="middle">
            {givenAngle}°
          </text>

          {/* Unknown Angle Arc */}
          {askType === 'opposite' ? (
            <>
              <path
                d={`M ${cx - 26} ${cy} A 26 26 0 0 0 ${cx - 26 * Math.cos(rad)} ${cy + 26 * Math.sin(rad)}`}
                fill="rgba(244,63,94,0.28)"
                stroke="#fb7185"
                strokeWidth="2.5"
                strokeDasharray="4 2"
              />
              <text x={oppLx} y={oppLy} fill="#fb7185" fontSize="13" fontWeight="900" textAnchor="middle">
                {exprLabel || 'x°'}
              </text>
            </>
          ) : (
            <>
              <path
                d={`M ${cx + 22 * Math.cos(rad)} ${cy - 22 * Math.sin(rad)} A 22 22 0 0 0 ${cx - 22} ${cy}`}
                fill="rgba(250,204,21,0.25)"
                stroke="#facc15"
                strokeWidth="2.5"
                strokeDasharray="4 2"
              />
              <text x={adjLx} y={adjLy} fill="#facc15" fontSize="13" fontWeight="900" textAnchor="middle">
                {exprLabel || 'x°'}
              </text>
            </>
          )}

          {/* Intersection Vertex */}
          <circle cx={cx} cy={cy} r="4.5" fill="#ffffff" stroke="#c084fc" strokeWidth="2" />
          <text x="100" y="156" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">
            INTERSECTING LINES
          </text>
        </svg>
      </div>
    );
  }

  // 2. Perpendicular Lines (90°)
  if (mode === 'perpendicular') {
    const { m1 = '2', m2 = '?', angleLabel = '90°' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size} height={size * 0.82} viewBox="0 0 200 165" className="drop-shadow-[0_0_16px_rgba(192,132,252,0.45)]">
          <line x1="25" y1="82" x2="175" y2="82" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <line x1="100" y1="15" x2="100" y2="145" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

          {/* Perpendicular lines at true 90 deg (-37deg and +53deg) */}
          <line x1="35" y1="131" x2="165" y2="33" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <line x1="51" y1="17" x2="149" y2="147" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />

          <g transform="translate(100, 82) rotate(-37)">
            <rect x="0" y="-14" width="14" height="14" fill="rgba(74,222,128,0.28)" stroke="#4ade80" strokeWidth="2.5" />
          </g>

          <circle cx="100" cy="82" r="5" fill="#ffffff" />
          <text x="150" y="26" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">m₁ = {m1}</text>
          <text x="48" y="28" fill="#facc15" fontSize="12" fontWeight="900" textAnchor="middle">m₂ = {m2}</text>
          <text x="100" y="158" fill="#4ade80" fontSize="11.5" fontWeight="900" textAnchor="middle">
            ⊥ PERPENDICULAR ({angleLabel})
          </text>
        </svg>
      </div>
    );
  }

  // 3. Venn / Set Intersection (A ∩ B)
  if (mode === 'venn') {
    const { labelA = 'A', labelB = 'B', onlyA = '', both = '?', onlyB = '' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.15} height={size * 0.78} viewBox="0 0 240 155" className="drop-shadow-[0_0_16px_rgba(250,204,21,0.35)]">
          <circle cx="88" cy="78" r="54" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="3" />
          <circle cx="152" cy="78" r="54" fill="rgba(192,132,252,0.18)" stroke="#c084fc" strokeWidth="3" />
          <path
            d="M 120 34.5 A 54 54 0 0 1 120 121.5 A 54 54 0 0 1 120 34.5 Z"
            fill="rgba(250,204,21,0.28)"
            stroke="#facc15"
            strokeWidth="2.5"
          />
          <text x="58" y="24" fill="#38bdf8" fontSize="12.5" fontWeight="900" textAnchor="middle">{labelA}</text>
          <text x="182" y="24" fill="#c084fc" fontSize="12.5" fontWeight="900" textAnchor="middle">{labelB}</text>

          <text x="64" y="82" fill="#e2e8f0" fontSize="13" fontWeight="800" textAnchor="middle">{onlyA}</text>
          <text x="120" y="83" fill="#facc15" fontSize="14.5" fontWeight="900" textAnchor="middle">{both}</text>
          <text x="176" y="82" fill="#e2e8f0" fontSize="13" fontWeight="800" textAnchor="middle">{onlyB}</text>

          <text x="120" y="148" fill="#facc15" fontSize="11" fontWeight="900" textAnchor="middle">
            SET INTERSECTION: A ∩ B
          </text>
        </svg>
      </div>
    );
  }

  // 4. Neutral Equation Comparison Card (does not spoil parallel vs intersecting)
  if (mode === 'compare_eqs') {
    const { eq1 = 'y = 2x + 3', eq2 = 'y = 2x - 2' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size * 1.15} height={size * 0.78} viewBox="0 0 240 155" className="drop-shadow-[0_0_16px_rgba(56,189,248,0.35)]">
          <rect x="14" y="18" width="212" height="44" rx="12" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="32" y="45" fill="#38bdf8" fontSize="12" fontWeight="900">Line 1:</text>
          <text x="140" y="45" fill="#ffffff" fontSize="14" fontWeight="900" textAnchor="middle">{eq1}</text>

          <rect x="14" y="76" width="212" height="44" rx="12" fill="rgba(250,204,21,0.14)" stroke="#facc15" strokeWidth="2.5" />
          <text x="32" y="103" fill="#facc15" fontSize="12" fontWeight="900">Line 2:</text>
          <text x="140" y="103" fill="#ffffff" fontSize="14" fontWeight="900" textAnchor="middle">{eq2}</text>

          <text x="120" y="144" fill="#cbd5e1" fontSize="11" fontWeight="800" textAnchor="middle">
            COMPARE SLOPES (m) & INTERCEPTS (c)
          </text>
        </svg>
      </div>
    );
  }

  // 5. Parallel Lines Hint Diagram (for parallel_slope where lines are known parallel)
  if (mode === 'parallel') {
    const { eq1 = 'y = 2x + 3', eq2 = 'y = mx - 2' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size} height={size * 0.82} viewBox="0 0 200 165" className="drop-shadow-[0_0_16px_rgba(56,189,248,0.35)]">
          <line x1="20" y1="82" x2="180" y2="82" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          <line x1="100" y1="15" x2="100" y2="140" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />

          <line x1="35" y1="120" x2="155" y2="20" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="55" y1="140" x2="175" y2="40" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />

          <text x="64" y="48" fill="#38bdf8" fontSize="11" fontWeight="900">{eq1}</text>
          <text x="136" y="122" fill="#facc15" fontSize="11" fontWeight="900" textAnchor="middle">{eq2}</text>
          <text x="100" y="156" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">
            PARALLEL: ZERO INTERSECTIONS
          </text>
        </svg>
      </div>
    );
  }

  // 6. Break-Even Quadrant I Chart
  if (mode === 'breakeven') {
    const { eq1 = 'C = 2x + 20', eq2 = 'R = 4x' } = diagramData;
    return (
      <div className="flex flex-col items-center justify-center my-0.5">
        <svg width={size} height={size * 0.82} viewBox="0 0 200 165" className="drop-shadow-[0_0_16px_rgba(250,204,21,0.35)]">
          {/* Quadrant I axes */}
          <line x1="28" y1="136" x2="182" y2="136" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
          <line x1="28" y1="16" x2="28" y2="136" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
          {/* Cost line starting at y-intercept > 0 */}
          <line x1="28" y1="92" x2="174" y2="46" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" />
          {/* Revenue line starting at (0,0) */}
          <line x1="28" y1="136" x2="174" y2="26" stroke="#4ade80" strokeWidth="3.5" strokeLinecap="round" />
          {/* Intersection at ~(105, 68) */}
          <circle cx="105" cy="68" r="9" fill="rgba(250,204,21,0.3)" />
          <circle cx="105" cy="68" r="4.5" fill="#ffffff" stroke="#facc15" strokeWidth="2.5" />
          <rect x="74" y="34" width="64" height="19" rx="9" fill="#09090b" stroke="#facc15" strokeWidth="1.5" />
          <text x="106" y="47" fill="#facc15" fontSize="10.5" fontWeight="900" textAnchor="middle">Break-Even</text>
          <text x="100" y="156" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">
            {eq1}  ∩  {eq2}
          </text>
        </svg>
      </div>
    );
  }

  // 7. Coordinate Plane (true slopes, axis intercepts, and auto-scaled bounds)
  const {
    px = 2,
    py = 3,
    m1 = 1,
    m2 = -1,
    eq1 = 'y = x + 1',
    eq2 = 'y = -x + 5',
    showUnknown = true,
    pointLabel = null,
    axisHighlight = null // 'x' or 'y'
  } = diagramData;

  const span = Math.max(5, Math.abs(px) + 2, Math.abs(py) + 2);
  const toX = (x) => 100 + (x / span) * 68;
  const toY = (y) => 78 - (y / span) * 56;
  const ix = toX(px);
  const iy = toY(py);

  // Visual slope segments centered through (ix, iy) using actual sign & steepness
  const drawLineThrough = (m, color) => {
    const dxMath = span * 0.75;
    const xA = px - dxMath;
    const yA = py - m * dxMath;
    const xB = px + dxMath;
    const yB = py + m * dxMath;
    return <line x1={toX(xA)} y1={toY(yA)} x2={toX(xB)} y2={toY(yB)} stroke={color} strokeWidth="3.5" strokeLinecap="round" />;
  };

  const badgeText = pointLabel || (showUnknown ? 'P(?, ?)' : `(${px}, ${py})`);
  const badgeW = Math.max(66, badgeText.length * 7.2 + 16);
  const badgeX = Math.min(194 - badgeW, Math.max(6, ix - badgeW / 2));
  const badgeY = iy > 45 ? iy - 28 : iy + 12;

  return (
    <div className="flex flex-col items-center justify-center my-0.5">
      <svg width={size} height={size * 0.82} viewBox="0 0 200 165" className="drop-shadow-[0_0_16px_rgba(250,204,21,0.35)]">
        <defs>
          <clipPath id="diagClip">
            <rect x="22" y="10" width="156" height="132" rx="6" />
          </clipPath>
        </defs>

        {/* Subtle Grid */}
        {[-0.6, -0.3, 0.3, 0.6].map((f, idx) => (
          <React.Fragment key={idx}>
            <line x1={100 + f * 68} y1="12" x2={100 + f * 68} y2="140" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
            <line x1="24" y1={78 - f * 56} x2="176" y2={78 - f * 56} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          </React.Fragment>
        ))}

        {/* Axes */}
        <line
          x1="24"
          y1="78"
          x2="176"
          y2="78"
          stroke={axisHighlight === 'x' ? '#facc15' : 'rgba(255,255,255,0.38)'}
          strokeWidth={axisHighlight === 'x' ? '3' : '1.5'}
        />
        <line
          x1="100"
          y1="12"
          x2="100"
          y2="140"
          stroke={axisHighlight === 'y' ? '#facc15' : 'rgba(255,255,255,0.38)'}
          strokeWidth={axisHighlight === 'y' ? '3' : '1.5'}
        />
        <text x="180" y="81" fill="#94a3b8" fontSize="10" fontWeight="800">x</text>
        <text x="104" y="16" fill="#94a3b8" fontSize="10" fontWeight="800">y</text>

        {/* Clipped Lines */}
        <g clipPath="url(#diagClip)">
          {drawLineThrough(m1, '#38bdf8')}
          {!axisHighlight && drawLineThrough(m2, '#facc15')}
        </g>

        {/* Intersection Glow Dot */}
        <circle cx={ix} cy={iy} r="9" fill="rgba(244,63,94,0.32)" />
        <circle cx={ix} cy={iy} r="4.5" fill="#ffffff" stroke="#fb7185" strokeWidth="2.5" />

        {/* Label Badge */}
        <rect x={badgeX} y={badgeY} width={badgeW} height="18" rx="9" fill="#09090b" stroke="#fb7185" strokeWidth="1.5" />
        <text x={badgeX + badgeW / 2} y={badgeY + 12.5} fill="#fb7185" fontSize="10.5" fontWeight="900" textAnchor="middle">
          {badgeText}
        </text>

        <text x="100" y="157" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">
          {axisHighlight ? eq1 : `${eq1}  ∩  ${eq2}`}
        </text>
      </svg>
    </div>
  );
}
