import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RoboMascot } from '../components/Mascot.jsx';
import { HintPanel, FeedbackBanner } from '../components/ui/CommonUI.jsx';
import { narrate, stopNarration, preloadNarration } from '../utils/audio.js';
import { simulateActivityNarration, simulateSuccessNarration } from '../utils/narration.js';

const STATIONS = [
  {
    id: 1,
    icon: "⚡",
    tag: "Station 1 · Explore",
    name: "Explore Lab",
    desc: "Angles, drone slopes & Venn overlaps"
  },
  {
    id: 2,
    icon: "🎯",
    tag: "Station 2 · Construct",
    name: "Try It Yourself",
    desc: "Build crossings, 90° bridges & break-even"
  },
  {
    id: 3,
    icon: "🧩",
    tag: "Station 3 · Reverse",
    name: "Inverse Solver",
    desc: "Solve missing intercepts, angles & slopes"
  }
];

const STATION_ACTIVITIES = {
  1: [
    {
      id: 1,
      title: "Laser Angle Crossroads",
      desc: "Drag the slider or click an angle sector directly on the diagram to inspect vertically opposite angles and 180° linear pairs!",
      type: "laser_angles"
    },
    {
      id: 2,
      title: "Drone Flight Path Crossing",
      desc: "Adjust Drone B's slope (m) and intercept (c) to observe when two linear paths cross at P(x, y) — or run parallel with zero intersection!",
      type: "drone_grid"
    },
    {
      id: 3,
      title: "Club Overlap Venn (A ∩ B)",
      desc: "Toggle students or click any Venn region right on the diagram to select and inspect items in Coding (A), Robotics (B), or their intersection A ∩ B!",
      type: "venn_sets"
    }
  ],
  2: [
    {
      id: 1,
      title: "Target Coordinate Lock",
      desc: "Path A is y = x + 1. Adjust slope m and intercept c — or click directly on the grid — so your Path B intersects Path A at the target beacon P(2, 3)!",
      type: "build_crossing"
    },
    {
      id: 2,
      title: "Perpendicular Bridge Builder",
      desc: "Canal A has slope m₁ = 2. Select the exact bridge slope m₂ so your bridge intersects the canal at a crisp 90° perpendicular angle (m₁ × m₂ = -1)!",
      type: "build_perp"
    },
    {
      id: 3,
      title: "Break-Even Simulator",
      desc: "At the tech fair, Cost is C = 2x + 12 and Revenue is R = 5x. Step through x items sold to locate the exact break-even intersection!",
      type: "build_breakeven"
    }
  ],
  3: [
    {
      id: 1,
      title: "Mystery Y-Intercept (c)",
      desc: "Two paths intersect at P(3, 7). Path A is y = 2x + 1, and Path B is y = -x + c. Work backwards to find the missing y-intercept c!",
      targetAns: 10,
      ask: "y-intercept (c)",
      type: "inv_intercept",
      hint: "Substitute P(3, 7) into y = -x + c → 7 = -3 + c → c = 10!"
    },
    {
      id: 2,
      title: "Highway Crossing Algebra",
      desc: "Two highways intersect so that one angle is 105° and its vertically opposite angle measures (3x + 15)°. Solve backwards for x!",
      targetAns: 30,
      ask: "value of x",
      type: "inv_angle",
      hint: "Vertically opposite angles are equal: 3x + 15 = 105 → 3x = 90 → x = 30!"
    },
    {
      id: 3,
      title: "Parallel Track Guard",
      desc: "Track A follows y = 1.5x - 4 and Track B follows y = mx + 5. What slope m (e.g. 1.5 or 3/2) ensures Track B NEVER intersects Track A?",
      targetAns: 1.5,
      ask: "slope (m)",
      type: "inv_parallel",
      hint: "Parallel lines never intersect because their slopes are equal: m = 1.5 (or 3/2)!"
    }
  ]
};

const INITIAL_MEMBERS = [
  { name: "Maya", inA: true, inB: true },
  { name: "Leo", inA: true, inB: false },
  { name: "Alex", inA: false, inB: true },
  { name: "Sofia", inA: true, inB: true },
  { name: "Noah", inA: true, inB: false },
  { name: "Ava", inA: false, inB: true }
];

const PERP_CHOICES = [
  { label: "-2", val: -2 },
  { label: "-1/2", val: -0.5 },
  { label: "1/2", val: 0.5 },
  { label: "2", val: 2 }
];

function parseNumOrFraction(raw) {
  const s = String(raw || '').trim();
  if (!s) return NaN;
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return NaN;
    const num = parseFloat(parts[0]);
    const den = parseFloat(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return NaN;
    return num / den;
  }
  return parseFloat(s);
}

export function SimulatePhase({
  muted,
  completedStations = [false, false, false],
  setCompletedStations,
  onSimulationsComplete,
  onNext
}) {
  const [station, setStation] = useState(1);
  const [actIdx, setActIdx] = useState(0);

  // Station 1 State
  const [laserAngle, setLaserAngle] = useState(60);
  const [selectedSector, setSelectedSector] = useState('vertical');
  const [pulseAngles, setPulseAngles] = useState(false);

  const [droneM, setDroneM] = useState(-1);
  const [droneC, setDroneC] = useState(3);
  const [droneLaunched, setDroneLaunched] = useState(false);

  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [selectedVennRegion, setSelectedVennRegion] = useState('both');
  const [vennHighlight, setVennHighlight] = useState(false);

  // Station 2 State
  const [buildM, setBuildM] = useState(0);
  const [buildC, setBuildC] = useState(1);
  const [buildFeedback, setBuildFeedback] = useState(null);

  const [bridgeM, setBridgeM] = useState(0.5);
  const [bridgeFeedback, setBridgeFeedback] = useState(null);

  const [fairX, setFairX] = useState(2);
  const [fairFeedback, setFairFeedback] = useState(null);

  // Station 3 State
  const [reverseAnswer, setReverseAnswer] = useState('');
  const [reverseFeedback, setReverseFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const currentActivity = STATION_ACTIVITIES[station][actIdx];
  const allStationsDone = completedStations.every(Boolean);

  useEffect(() => {
    setPulseAngles(false);
    setDroneLaunched(false);
    setVennHighlight(false);
    setBuildFeedback(null);
    setBridgeFeedback(null);
    setFairFeedback(null);
    setReverseAnswer('');
    setReverseFeedback(null);
    setShowHint(false);

    const segs = simulateActivityNarration(station, actIdx);
    if (segs.length) narrate(segs, !muted);
    if (actIdx < 2) preloadNarration(simulateActivityNarration(station, actIdx + 1));
    return () => stopNarration();
  }, [station, actIdx, muted]);

  const markStationDone = (stNum) => {
    const idx = stNum - 1;
    if (completedStations[idx]) return;
    const next = [...completedStations];
    next[idx] = true;
    if (setCompletedStations) setCompletedStations(next);
    if (next.every(Boolean)) {
      try { confetti({ particleCount: 80, spread: 80, origin: { y: 0.5 } }); } catch {}
      if (onSimulationsComplete) onSimulationsComplete();
    }
  };

  const replayAudio = () => {
    if (muted) return;
    const segs = simulateActivityNarration(station, actIdx);
    if (segs.length) narrate(segs, true);
  };

  const getCrossing = (m, c) => {
    if (m === 1) return c === 1 ? { status: 'coincident' } : { status: 'parallel' };
    const ix = Number(((c - 1) / (1 - m)).toFixed(2));
    const iy = Number((ix + 1).toFixed(2));
    return { status: 'intersect', x: ix, y: iy };
  };

  const droneRes = getCrossing(droneM, droneC);
  const buildRes = getCrossing(buildM, buildC);

  const mapX = (x) => 110 + x * 12;
  const mapY = (y) => 85 - y * 12;

  const lineEndpoints = (m, c) => {
    const x1 = -7;
    const y1 = m * x1 + c;
    const x2 = 7;
    const y2 = m * x2 + c;
    return { x1: mapX(x1), y1: mapY(y1), x2: mapX(x2), y2: mapY(y2) };
  };

  const handleToggleMember = (idx, group) => {
    setVennHighlight(false);
    setMembers(prev => prev.map((m, i) => (i === idx ? { ...m, [group]: !m[group] } : m)));
  };

  const handleBuildGridClick = (gx, gy) => {
    setBuildC(Math.max(-8, Math.min(8, gy - buildM * gx)));
    setBuildFeedback(null);
  };

  const handleTestTargetLine = () => {
    if (buildM === 1 && buildC === 1) {
      setBuildFeedback({ success: false, text: "That's the exact same line as Path A! Pick a slope m ≠ 1 so they cross at a single point P(2, 3)." });
      return;
    }
    if (buildM === 1) {
      setBuildFeedback({ success: false, text: "Slope m = 1 makes your line parallel to Path A — they will never intersect!" });
      return;
    }
    const yAt2 = buildM * 2 + buildC;
    if (yAt2 === 3) {
      setBuildFeedback({ success: true, text: `🎉 Target locked! At x = 2, Path A gives 3 and your line gives ${buildM}(2) + (${buildC}) = 3!` });
      narrate(simulateSuccessNarration('target'), !muted);
      markStationDone(2);
    } else {
      setBuildFeedback({ success: false, text: `At x = 2, your line gives y = ${yAt2}, not 3. Adjust m or c (or click Target (2, 3)) so m(2) + c = 3!` });
    }
  };

  const handleTestBridge = () => {
    if (bridgeM === -0.5) {
      setBridgeFeedback({ success: true, text: "🎉 90° Perpendicular! m₁ × m₂ = 2 × (-1/2) = -1, forming an exact right-angle intersection!" });
      narrate(simulateSuccessNarration('target'), !muted);
      markStationDone(2);
    } else {
      const prod = Number((2 * bridgeM).toFixed(2));
      setBridgeFeedback({ success: false, text: `Not perpendicular yet! 2 × (${bridgeM}) = ${prod}, but we need m₁ × m₂ = -1.` });
    }
  };

  const handleTestBreakEven = () => {
    const cost = 2 * fairX + 12;
    const rev = 5 * fairX;
    if (cost === rev) {
      setFairFeedback({ success: true, text: `🎉 Break-Even Intersection Found! At x = ${fairX} items, Cost = $${cost} and Revenue = $${rev}!` });
      narrate(simulateSuccessNarration('target'), !muted);
      markStationDone(2);
    } else {
      setFairFeedback({ success: false, text: `At x = ${fairX}, Cost = $${cost} and Revenue = $${rev}. Find x where Cost equals Revenue!` });
    }
  };

  const handleReverseCheck = () => {
    const num = parseNumOrFraction(reverseAnswer);
    if (Number.isFinite(num) && Math.abs(num - currentActivity.targetAns) < 0.01) {
      setReverseFeedback({ success: true, text: `🎉 Amazing job! The ${currentActivity.ask} = ${currentActivity.targetAns}!` });
      narrate(simulateSuccessNarration('sim'), !muted);
      markStationDone(3);
    } else {
      setReverseFeedback({ success: false, text: `Not quite! Check the clue or click Hint to verify ${currentActivity.ask}.` });
    }
  };

  const angleBetween = (m1, m2) => {
    if (1 + m1 * m2 === 0) return 90;
    const rad = Math.atan(Math.abs((m1 - m2) / (1 + m1 * m2)));
    return Number(((rad * 180) / Math.PI).toFixed(1));
  };

  return (
    <div className="phase-container simulate-phase-curious">
      <div className="glass-card simulate-main-card">
        {/* Top Bar with 3 Station Hub Cards */}
        <div className="simulate-phase-top-bar">
          <div>
            <span className="phase-tag">PHASE 3 — SIMULATE</span>
            <h2 className="simulate-main-title">The Intersection Lab</h2>
            <p className="simulate-tagline">
              Complete all 3 Concrete → Pictorial → Abstract stations to unlock the 10-World Practice Tour!
            </p>
          </div>

          <div className="simulate-stations-hub">
            {STATIONS.map((st, idx) => {
              const isActive = station === st.id;
              const isDone = completedStations[idx];
              return (
                <div
                  key={st.id}
                  className={`station-hub-card ${isActive ? 'is-active-station' : ''} ${isDone ? 'is-station-done' : ''}`}
                  onClick={() => { setStation(st.id); setActIdx(0); }}
                >
                  <div className="station-card-icon-row">
                    <span className="station-icon-badge">{st.icon}</span>
                    <span className="station-tag-label">{st.tag}</span>
                    {isDone && <span className="done-check-icon">✓</span>}
                  </div>
                  <h4 className="station-hub-name">{st.name}</h4>
                  <p className="station-hub-desc">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Station Workspace */}
        <div className="station-workspace-card">
          <div className="station-beat-nav">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {STATION_ACTIVITIES[station].map((act, idx) => (
                <button
                  key={act.id}
                  className={`beat-tab-btn ${actIdx === idx ? 'active' : ''}`}
                  onClick={() => setActIdx(idx)}
                >
                  {idx + 1}. {act.title}
                </button>
              ))}
            </div>

            <button
              className="chip-btn"
              onClick={replayAudio}
              disabled={muted}
              title="Replay Activity Audio"
            >
              🔊 Listen
            </button>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem', fontWeight: 700, margin: 0 }}>
            {currentActivity.desc}
          </p>

          {/* STATION 1 ACTIVITY 1 */}
          {station === 1 && currentActivity.type === 'laser_angles' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center', background: 'rgba(0,0,0,0.28)', padding: '10px 16px', borderRadius: 14, width: '100%' }}>
                <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>Crossing Angle:</span>
                <input
                  type="range"
                  min="20"
                  max="160"
                  step="5"
                  value={laserAngle}
                  onChange={e => { setLaserAngle(Number(e.target.value)); setPulseAngles(false); }}
                  className="slider-input"
                  style={{ width: 180 }}
                />
                <span style={{ fontWeight: 900, color: '#ffd54f' }}>{laserAngle}°</span>
                {[45, 90, 120].map(preset => (
                  <button
                    key={preset}
                    onClick={() => { setLaserAngle(preset); setPulseAngles(false); }}
                    className={`chip-btn ${laserAngle === preset ? 'active' : ''}`}
                  >{preset}°</button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap', width: '100%' }}>
                {(() => {
                  const rad = (laserAngle * Math.PI) / 180;
                  const cx = 110;
                  const cy = 85;
                  const dx = 76 * Math.cos(rad);
                  const dy = 76 * Math.sin(rad);
                  const b1 = rad / 2;
                  const b2 = Math.PI + rad / 2;
                  const b3 = (rad + Math.PI) / 2;

                  return (
                    <div className="interactive-svg-stage" style={{ padding: 10 }}>
                      <svg width="220" height="170" viewBox="0 0 220 170">
                        <line x1="18" y1={cy} x2="202" y2={cy} stroke="#00e5ff" strokeWidth="4" strokeLinecap="round" />
                        <line x1={cx - dx} y1={cy + dy} x2={cx + dx} y2={cy - dy} stroke="#ffd54f" strokeWidth="4" strokeLinecap="round" />
                        <g onClick={() => setSelectedSector('vertical')} style={{ cursor: 'pointer' }}>
                          <path
                            d={`M ${cx + 30} ${cy} A 30 30 0 0 0 ${cx + 30 * Math.cos(rad)} ${cy - 30 * Math.sin(rad)} L ${cx} ${cy} Z`}
                            fill={selectedSector === 'vertical' ? 'rgba(0,230,118,0.38)' : 'rgba(0,230,118,0.16)'}
                            stroke="#00e676"
                            strokeWidth={selectedSector === 'vertical' ? 3 : 2}
                          />
                          <path
                            d={`M ${cx - 30} ${cy} A 30 30 0 0 0 ${cx - 30 * Math.cos(rad)} ${cy + 30 * Math.sin(rad)} L ${cx} ${cy} Z`}
                            fill={selectedSector === 'vertical' ? 'rgba(0,230,118,0.38)' : 'rgba(0,230,118,0.16)'}
                            stroke="#00e676"
                            strokeWidth={selectedSector === 'vertical' ? 3 : 2}
                          />
                          <text x={cx + 52 * Math.cos(b1)} y={cy - 52 * Math.sin(b1) + 4} fill="#00e676" fontSize="13" fontWeight="900" textAnchor="middle">{laserAngle}°</text>
                          <text x={cx + 52 * Math.cos(b2)} y={cy - 52 * Math.sin(b2) + 4} fill="#00e676" fontSize="13" fontWeight="900" textAnchor="middle">{laserAngle}°</text>
                        </g>
                        <g onClick={() => setSelectedSector('linear')} style={{ cursor: 'pointer' }}>
                          <path
                            d={`M ${cx + 24 * Math.cos(rad)} ${cy - 24 * Math.sin(rad)} A 24 24 0 0 0 ${cx - 24} ${cy} L ${cx} ${cy} Z`}
                            fill={selectedSector === 'linear' ? 'rgba(255,64,129,0.4)' : 'rgba(255,64,129,0.16)'}
                            stroke="#ff4081"
                            strokeWidth={selectedSector === 'linear' ? 3 : 2}
                          />
                          <text x={cx + 50 * Math.cos(b3)} y={cy - 50 * Math.sin(b3) + 4} fill="#ff4081" fontSize="13" fontWeight="900" textAnchor="middle">{180 - laserAngle}°</text>
                        </g>
                        {laserAngle === 90 && (
                          <rect x={cx} y={cy - 16} width="16" height="16" fill="rgba(0,230,118,0.35)" stroke="#00e676" strokeWidth="2.5" />
                        )}
                        <circle cx={cx} cy={cy} r="4.5" fill="#ffffff" />
                      </svg>
                    </div>
                  );
                })()}

                <div className="formula-panel-card" style={{ minWidth: 270 }}>
                  <div className={`formula-row ${selectedSector === 'vertical' ? 'highlight-row' : ''}`} onClick={() => setSelectedSector('vertical')} style={{ cursor: 'pointer' }}>
                    <span className="formula-label">Vertically Opposite</span>
                    <span className="formula-value" style={{ color: '#00e676' }}>{laserAngle}° = {laserAngle}°</span>
                  </div>
                  <div className={`formula-row ${selectedSector === 'linear' ? 'highlight-row' : ''}`} onClick={() => setSelectedSector('linear')} style={{ cursor: 'pointer' }}>
                    <span className="formula-label">Linear Pair Sum</span>
                    <span className="formula-value" style={{ color: '#ff8a65' }}>{laserAngle}° + {180 - laserAngle}° = 180°</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label">Crossing Type</span>
                    <span className="formula-symbolic">{laserAngle === 90 ? 'Perpendicular ⊥' : 'Oblique Crossing'}</span>
                  </div>
                </div>
              </div>

              {pulseAngles ? (
                <div style={{ padding: '10px 18px', borderRadius: 12, background: 'rgba(0,230,118,0.15)', border: '1px solid #00e676', color: '#81c784', fontWeight: 800 }}>
                  ✓ Verified! Station 1 ready — Opposite angles match ({laserAngle}°), and adjacent angles sum to 180°!
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setPulseAngles(true);
                    narrate(simulateSuccessNarration('sim'), !muted);
                    markStationDone(1);
                  }}
                >
                  ⚡ Pulse & Verify Angle Pairs
                </button>
              )}
            </div>
          )}

          {/* STATION 1 ACTIVITY 2 */}
          {station === 1 && currentActivity.type === 'drone_grid' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center', background: 'rgba(0,0,0,0.28)', padding: '10px 16px', borderRadius: 14, width: '100%' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>Slope m:</span>
                {[-2, -1, 0, 1, 2].map(val => (
                  <button
                    key={val}
                    onClick={() => { setDroneM(val); setDroneLaunched(false); }}
                    className={`chip-btn ${droneM === val ? 'active' : ''}`}
                  >{val}</button>
                ))}
                <span style={{ fontWeight: 800, fontSize: '0.9rem', marginLeft: 8 }}>Intercept c:</span>
                <input
                  type="range"
                  min="-3"
                  max="4"
                  value={droneC}
                  onChange={e => { setDroneC(Number(e.target.value)); setDroneLaunched(false); }}
                  className="slider-input"
                  style={{ width: 130 }}
                />
                <span style={{ fontWeight: 900, color: '#ffd54f' }}>{droneC}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap', width: '100%' }}>
                {(() => {
                  const pA = lineEndpoints(1, 1);
                  const pB = lineEndpoints(droneM, droneC);
                  return (
                    <div className="interactive-svg-stage" style={{ padding: 10 }}>
                      <svg width="220" height="170" viewBox="0 0 220 170">
                        <defs>
                          <clipPath id="cqDroneClip"><rect x="10" y="8" width="200" height="154" rx="8" /></clipPath>
                        </defs>
                        {[-4, -2, 2, 4].map(g => (
                          <React.Fragment key={g}>
                            <line x1={mapX(g)} y1="8" x2={mapX(g)} y2="162" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                            <line x1="10" y1={mapY(g)} x2="210" y2={mapY(g)} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                            <text x={mapX(g)} y="97" fill="rgba(255,255,255,0.5)" fontSize="9" textAnchor="middle">{g}</text>
                            <text x="104" y={mapY(g) + 3} fill="rgba(255,255,255,0.5)" fontSize="9" textAnchor="end">{g}</text>
                          </React.Fragment>
                        ))}
                        <line x1="10" y1="85" x2="210" y2="85" stroke="rgba(255,255,255,0.38)" strokeWidth="1.5" />
                        <line x1="110" y1="8" x2="110" y2="162" stroke="rgba(255,255,255,0.38)" strokeWidth="1.5" />
                        <g clipPath="url(#cqDroneClip)">
                          <line x1={pA.x1} y1={pA.y1} x2={pA.x2} y2={pA.y2} stroke="#00e5ff" strokeWidth="3.5" />
                          <line x1={pB.x1} y1={pB.y1} x2={pB.x2} y2={pB.y2} stroke="#ffd54f" strokeWidth="3.5" strokeDasharray={droneRes.status === 'coincident' ? '6 4' : undefined} />
                          {droneRes.status === 'intersect' && (
                            <>
                              <circle cx={mapX(droneRes.x)} cy={mapY(droneRes.y)} r="9" fill="rgba(255,64,129,0.35)" />
                              <circle cx={mapX(droneRes.x)} cy={mapY(droneRes.y)} r="4.5" fill="#ffffff" stroke="#ff4081" strokeWidth="2.5" />
                            </>
                          )}
                        </g>
                      </svg>
                    </div>
                  );
                })()}

                <div className="formula-panel-card" style={{ minWidth: 270 }}>
                  <div className="formula-row">
                    <span className="formula-label">Drone A</span>
                    <span className="formula-value">y = x + 1</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label">Drone B</span>
                    <span className="formula-symbolic">y = {droneM}x {droneC >= 0 ? `+ ${droneC}` : `- ${Math.abs(droneC)}`}</span>
                  </div>
                  <div className="formula-row highlight-row">
                    <span className="formula-label">Result</span>
                    <span className="formula-value" style={{ color: '#00e676' }}>
                      {droneRes.status === 'parallel' ? 'Parallel (0 Crossings)' : droneRes.status === 'coincident' ? 'Coincident (Same Line)' : `P(${droneRes.x}, ${droneRes.y})`}
                    </span>
                  </div>
                </div>
              </div>

              {droneLaunched ? (
                <div style={{ padding: '10px 18px', borderRadius: 12, background: 'rgba(0,230,118,0.15)', border: '1px solid #00e676', color: '#81c784', fontWeight: 800 }}>
                  {droneRes.status === 'parallel'
                    ? '🛸 Slopes are equal (m₁ = m₂ = 1) with different intercepts → Parallel paths never cross!'
                    : droneRes.status === 'coincident'
                    ? '🛸 Identical slope & intercept → Every point is shared!'
                    : `🛸 Flight paths locked! Both equations satisfy P(${droneRes.x}, ${droneRes.y})!`}
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setDroneLaunched(true);
                    narrate(simulateSuccessNarration('sim'), !muted);
                    markStationDone(1);
                  }}
                >
                  🛸 Launch Drones & Lock Crossing
                </button>
              )}
            </div>
          )}

          {/* STATION 1 ACTIVITY 3 */}
          {station === 1 && currentActivity.type === 'venn_sets' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                {members.map((m, i) => (
                  <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12, padding: '6px 10px', fontSize: '0.86rem', fontWeight: 800 }}>
                    <span>{m.name}:</span>
                    <button onClick={() => handleToggleMember(i, 'inA')} className={`chip-btn ${m.inA ? 'active' : ''}`} style={{ padding: '3px 9px', fontSize: '0.78rem' }}>A</button>
                    <button onClick={() => handleToggleMember(i, 'inB')} className={`chip-btn ${m.inB ? 'active' : ''}`} style={{ padding: '3px 9px', fontSize: '0.78rem' }}>B</button>
                  </div>
                ))}
              </div>

              {(() => {
                const onlyA = members.filter(m => m.inA && !m.inB).map(m => m.name);
                const both = members.filter(m => m.inA && m.inB).map(m => m.name);
                const onlyB = members.filter(m => !m.inA && m.inB).map(m => m.name);
                const regionLabels = {
                  onlyA: { title: "Coding Only (A \\ B)", list: onlyA },
                  both: { title: "Intersection (A ∩ B)", list: both },
                  onlyB: { title: "Robotics Only (B \\ A)", list: onlyB }
                };
                const activeRegion = regionLabels[selectedVennRegion];
                const renderStackedNames = (list, x, color) => {
                  if (!list.length) return <text x={x} y={84} fill={color} fontSize="12" fontWeight="900" textAnchor="middle">∅</text>;
                  const step = Math.min(14, 62 / list.length);
                  const y0 = 82 - ((list.length - 1) * step) / 2;
                  return list.map((nm, idx) => (
                    <text key={nm} x={x} y={y0 + idx * step} fill={color} fontSize="11" fontWeight="900" textAnchor="middle">{nm}</text>
                  ));
                };

                return (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap', width: '100%' }}>
                      <div className="interactive-svg-stage" style={{ padding: 10 }}>
                        <svg width="260" height="160" viewBox="0 0 260 160">
                          <text x="65" y="18" fill="#00e5ff" fontSize="11.5" fontWeight="900" textAnchor="middle">Coding (A)</text>
                          <text x="195" y="18" fill="#c084fc" fontSize="11.5" fontWeight="900" textAnchor="middle">Robotics (B)</text>
                          <g onClick={() => setSelectedVennRegion('onlyA')} style={{ cursor: 'pointer' }}>
                            <circle cx="94" cy="84" r="56" fill={selectedVennRegion === 'onlyA' ? 'rgba(0,229,255,0.28)' : 'rgba(0,229,255,0.14)'} stroke="#00e5ff" strokeWidth={selectedVennRegion === 'onlyA' ? 3.5 : 2.5} />
                            {renderStackedNames(onlyA, 62, '#e0f7fa')}
                          </g>
                          <g onClick={() => setSelectedVennRegion('onlyB')} style={{ cursor: 'pointer' }}>
                            <circle cx="166" cy="84" r="56" fill={selectedVennRegion === 'onlyB' ? 'rgba(192,132,252,0.28)' : 'rgba(192,132,252,0.14)'} stroke="#c084fc" strokeWidth={selectedVennRegion === 'onlyB' ? 3.5 : 2.5} />
                            {renderStackedNames(onlyB, 198, '#f3e8ff')}
                          </g>
                          <g onClick={() => setSelectedVennRegion('both')} style={{ cursor: 'pointer' }}>
                            <path d="M 130 41.2 A 56 56 0 0 1 130 126.8 A 56 56 0 0 1 130 41.2 Z" fill={vennHighlight || selectedVennRegion === 'both' ? 'rgba(255,213,79,0.42)' : 'rgba(255,213,79,0.2)'} stroke="#ffd54f" strokeWidth="2.8" />
                            {renderStackedNames(both, 130, '#fff9c4')}
                          </g>
                        </svg>
                      </div>

                      <div className="formula-panel-card" style={{ minWidth: 260 }}>
                        <div className="formula-row highlight-row">
                          <span className="formula-label">{activeRegion.title}</span>
                          <span className="formula-symbolic">{activeRegion.list.length ? activeRegion.list.join(', ') : '∅'}</span>
                        </div>
                        <div className="formula-row">
                          <span className="formula-label">Count n(A ∩ B)</span>
                          <span className="formula-value">{both.length}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Click any region directly on the Venn diagram to inspect!
                        </p>
                      </div>
                    </div>

                    {vennHighlight ? (
                      <div style={{ padding: '10px 18px', borderRadius: 12, background: 'rgba(0,230,118,0.15)', border: '1px solid #00e676', color: '#81c784', fontWeight: 800 }}>
                        🔍 A ∩ B = {both.length ? `{ ${both.join(', ')} }` : '∅ (Empty Set)'} — shared by BOTH clubs!
                      </div>
                    ) : (
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          setSelectedVennRegion('both');
                          setVennHighlight(true);
                          narrate(simulateSuccessNarration('sim'), !muted);
                          markStationDone(1);
                        }}
                      >
                        🔍 Highlight Shared Intersection (A ∩ B)
                      </button>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {/* STATION 2 ACTIVITY 1 */}
          {station === 2 && currentActivity.type === 'build_crossing' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center', background: 'rgba(0,0,0,0.28)', padding: '10px 16px', borderRadius: 14, width: '100%' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>Your Slope m:</span>
                {[-2, -1, 0, 1, 2].map(val => (
                  <button
                    key={val}
                    onClick={() => { setBuildM(val); setBuildFeedback(null); }}
                    className={`chip-btn ${buildM === val ? 'active' : ''}`}
                  >{val}</button>
                ))}
                <span style={{ fontWeight: 800, fontSize: '0.9rem', marginLeft: 8 }}>Intercept c:</span>
                <button className="chip-btn" onClick={() => { setBuildC(c => Math.max(-8, c - 1)); setBuildFeedback(null); }}>-</button>
                <span style={{ fontWeight: 900, color: '#ffd54f', minWidth: 24, textAlign: 'center' }}>{buildC}</span>
                <button className="chip-btn" onClick={() => { setBuildC(c => Math.min(8, c + 1)); setBuildFeedback(null); }}>+</button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap', width: '100%' }}>
                {(() => {
                  const pA = lineEndpoints(1, 1);
                  const pB = lineEndpoints(buildM, buildC);
                  return (
                    <div className="interactive-svg-stage" style={{ padding: 10 }}>
                      <svg width="220" height="170" viewBox="0 0 220 170">
                        <defs>
                          <clipPath id="cqBuildClip"><rect x="10" y="8" width="200" height="154" rx="8" /></clipPath>
                        </defs>
                        {[-4, -2, 2, 4].map(g => (
                          <React.Fragment key={g}>
                            <line x1={mapX(g)} y1="8" x2={mapX(g)} y2="162" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                            <line x1="10" y1={mapY(g)} x2="210" y2={mapY(g)} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                          </React.Fragment>
                        ))}
                        <line x1="10" y1="85" x2="210" y2="85" stroke="rgba(255,255,255,0.38)" strokeWidth="1.5" />
                        <line x1="110" y1="8" x2="110" y2="162" stroke="rgba(255,255,255,0.38)" strokeWidth="1.5" />
                        <g clipPath="url(#cqBuildClip)">
                          <line x1={pA.x1} y1={pA.y1} x2={pA.x2} y2={pA.y2} stroke="#00e5ff" strokeWidth="3.5" />
                          <line x1={pB.x1} y1={pB.y1} x2={pB.x2} y2={pB.y2} stroke="#ffd54f" strokeWidth="3.5" />
                          {buildRes.status === 'intersect' && (
                            <circle cx={mapX(buildRes.x)} cy={mapY(buildRes.y)} r="4.5" fill="#ffd54f" stroke="#ffffff" strokeWidth="1.5" />
                          )}
                        </g>
                        {/* Clickable grid lattice points */}
                        {[-4, -2, 0, 2, 4].map(gxVal =>
                          [-4, -2, 0, 2, 3, 4].map(gyVal => (
                            <circle
                              key={`${gxVal}_${gyVal}`}
                              cx={mapX(gxVal)}
                              cy={mapY(gyVal)}
                              r="5"
                              fill="transparent"
                              style={{ cursor: 'pointer' }}
                              onClick={() => handleBuildGridClick(gxVal, gyVal)}
                            >
                              <title>({gxVal}, {gyVal})</title>
                            </circle>
                          ))
                        )}
                        <g onClick={() => handleBuildGridClick(2, 3)} style={{ cursor: 'pointer' }}>
                          <circle cx={mapX(2)} cy={mapY(3)} r="10" fill="rgba(0,230,118,0.28)" stroke="#00e676" strokeWidth="2" />
                          <circle cx={mapX(2)} cy={mapY(3)} r="4" fill="#00e676" />
                          <text x={mapX(2) + 12} y={mapY(3) - 6} fill="#00e676" fontSize="10.5" fontWeight="900">Target (2,3)</text>
                        </g>
                      </svg>
                    </div>
                  );
                })()}

                <div className="formula-panel-card" style={{ minWidth: 270 }}>
                  <div className="formula-row">
                    <span className="formula-label">Path A</span>
                    <span className="formula-value">y = x + 1</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label">Your Path B</span>
                    <span className="formula-symbolic">y = {buildM}x {buildC >= 0 ? `+ ${buildC}` : `- ${Math.abs(buildC)}`}</span>
                  </div>
                  <div className="formula-row highlight-row">
                    <span className="formula-label">Your y at x = 2</span>
                    <span className="formula-value">{buildM * 2 + buildC} (Goal: 3)</span>
                  </div>
                </div>
              </div>

              <button className="btn btn-primary" onClick={handleTestTargetLine}>
                🎯 Lock & Test My Line!
              </button>
              <FeedbackBanner feedback={buildFeedback} />
            </div>
          )}

          {/* STATION 2 ACTIVITY 2 */}
          {station === 2 && currentActivity.type === 'build_perp' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center', background: 'rgba(0,0,0,0.28)', padding: '10px 16px', borderRadius: 14, width: '100%' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>Pick Bridge Slope m₂:</span>
                {PERP_CHOICES.map(ch => (
                  <button
                    key={ch.label}
                    onClick={() => { setBridgeM(ch.val); setBridgeFeedback(null); }}
                    className={`chip-btn ${bridgeM === ch.val ? 'active' : ''}`}
                  >{ch.label}</button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap', width: '100%' }}>
                {(() => {
                  const pA = lineEndpoints(2, 0);
                  const pB = lineEndpoints(bridgeM, 0);
                  const deg = angleBetween(2, bridgeM);
                  return (
                    <div className="interactive-svg-stage" style={{ padding: 10 }}>
                      <svg width="220" height="170" viewBox="0 0 220 170">
                        <defs><clipPath id="cqPerpClip"><rect x="10" y="8" width="200" height="154" rx="8" /></clipPath></defs>
                        <line x1="10" y1="85" x2="210" y2="85" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                        <line x1="110" y1="8" x2="110" y2="162" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                        <g clipPath="url(#cqPerpClip)">
                          <line x1={pA.x1} y1={pA.y1} x2={pA.x2} y2={pA.y2} stroke="#00e5ff" strokeWidth="4" />
                          <line x1={pB.x1} y1={pB.y1} x2={pB.x2} y2={pB.y2} stroke="#ffd54f" strokeWidth="4" />
                          {deg === 90 && (
                            <g transform="translate(110, 85) rotate(-63.43)">
                              <rect x="0" y="-13" width="13" height="13" fill="rgba(0,230,118,0.35)" stroke="#00e676" strokeWidth="2" />
                            </g>
                          )}
                        </g>
                        <circle cx="110" cy="85" r="4.5" fill="#ffffff" />
                        <text x="198" y="24" fill={deg === 90 ? '#00e676' : '#ff8a65'} fontSize="14" fontWeight="900" textAnchor="end">{deg}°</text>
                      </svg>
                    </div>
                  );
                })()}

                <div className="formula-panel-card" style={{ minWidth: 270 }}>
                  <div className="formula-row">
                    <span className="formula-label">Canal Slope m₁</span>
                    <span className="formula-value">2</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label">Bridge Slope m₂</span>
                    <span className="formula-symbolic">{bridgeM}</span>
                  </div>
                  <div className="formula-row highlight-row">
                    <span className="formula-label">Product m₁ × m₂</span>
                    <span className="formula-value">{Number((2 * bridgeM).toFixed(2))} (Goal: -1)</span>
                  </div>
                </div>
              </div>

              <button className="btn btn-primary" onClick={handleTestBridge}>
                📐 Test Bridge Angle!
              </button>
              <FeedbackBanner feedback={bridgeFeedback} />
            </div>
          )}

          {/* STATION 2 ACTIVITY 3 */}
          {station === 2 && currentActivity.type === 'build_breakeven' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center', background: 'rgba(0,0,0,0.28)', padding: '10px 16px', borderRadius: 14, width: '100%' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>Test Items Sold (x):</span>
                {[1, 2, 3, 4, 5, 6, 7].map(val => (
                  <button
                    key={val}
                    onClick={() => { setFairX(val); setFairFeedback(null); }}
                    className={`chip-btn ${fairX === val ? 'active' : ''}`}
                  >{val}</button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap', width: '100%' }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="220" height="170" viewBox="0 0 220 170">
                    <line x1="26" y1="146" x2="204" y2="146" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                    <line x1="26" y1="14" x2="26" y2="146" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                    {[2, 4, 6].map(tx => (
                      <text key={tx} x={26 + tx * 24} y="160" fill="rgba(255,255,255,0.6)" fontSize="9.5" textAnchor="middle">{tx}</text>
                    ))}
                    <text x="34" y="24" fill="#00e676" fontSize="10.5" fontWeight="900">R = 5x</text>
                    <text x="34" y="38" fill="#ff8a65" fontSize="10.5" fontWeight="900">C = 2x + 12</text>
                    <line x1="26" y1={146 - 12 * 3.5} x2="194" y2={146 - 26 * 3.5} stroke="#ff8a65" strokeWidth="3.5" />
                    <line x1="26" y1="146" x2="194" y2={146 - 35 * 3.5} stroke="#00e676" strokeWidth="3.5" />
                    <line x1={26 + fairX * 24} y1="14" x2={26 + fairX * 24} y2="146" stroke="#ffd54f" strokeWidth="2" strokeDasharray="4 3" />
                    <circle cx={26 + fairX * 24} cy={146 - (2 * fairX + 12) * 3.5} r="4.5" fill="#ff8a65" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx={26 + fairX * 24} cy={146 - (5 * fairX) * 3.5} r="4.5" fill="#00e676" stroke="#ffffff" strokeWidth="1.5" />
                    {fairX === 4 && (
                      <circle cx={26 + 4 * 24} cy={146 - 20 * 3.5} r="9" fill="none" stroke="#ffd54f" strokeWidth="2.5" />
                    )}
                  </svg>
                </div>

                <div className="formula-panel-card" style={{ minWidth: 270 }}>
                  <div className="formula-row">
                    <span className="formula-label">Cost (2x + 12)</span>
                    <span className="formula-value" style={{ color: '#ff8a65' }}>${2 * fairX + 12}</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label">Revenue (5x)</span>
                    <span className="formula-value" style={{ color: '#00e676' }}>${5 * fairX}</span>
                  </div>
                  <div className="formula-row highlight-row">
                    <span className="formula-label">Net Profit</span>
                    <span className="formula-symbolic">${5 * fairX - (2 * fairX + 12)}</span>
                  </div>
                </div>
              </div>

              <button className="btn btn-primary" onClick={handleTestBreakEven}>
                ⚖️ Check Break-Even Point!
              </button>
              <FeedbackBanner feedback={fairFeedback} />
            </div>
          )}

          {/* STATION 3 */}
          {station === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, flexWrap: 'wrap', width: '100%' }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  {currentActivity.type === 'inv_intercept' && (
                    <svg width="210" height="160" viewBox="0 0 210 160">
                      <line x1="20" y1="122" x2="192" y2="122" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
                      <line x1="68" y1="12" x2="68" y2="148" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
                      <line x1="28" y1="145" x2="162" y2="18" stroke="#00e5ff" strokeWidth="3.5" />
                      <line x1="42" y1="16" x2="178" y2="114" stroke="#ffd54f" strokeWidth="3.5" />
                      <circle cx="121" cy="57" r="5.5" fill="#ffffff" stroke="#ff4081" strokeWidth="2.5" />
                      <text x="134" y="52" fill="#ff4081" fontSize="12" fontWeight="900">P(3, 7)</text>
                      <text x="24" y="28" fill="#ffd54f" fontSize="11.5" fontWeight="900">y = -x + c</text>
                    </svg>
                  )}
                  {currentActivity.type === 'inv_angle' && (
                    <svg width="210" height="160" viewBox="0 0 210 160">
                      <line x1="20" y1="80" x2="190" y2="80" stroke="#00e5ff" strokeWidth="4" />
                      <line x1="56" y1="18" x2="154" y2="142" stroke="#ffd54f" strokeWidth="4" />
                      <circle cx="105" cy="80" r="5" fill="#ffffff" />
                      <text x="144" y="62" fill="#00e5ff" fontSize="13" fontWeight="900">105°</text>
                      <text x="66" y="112" fill="#ff4081" fontSize="12.5" fontWeight="900" textAnchor="end">(3x+15)°</text>
                    </svg>
                  )}
                  {currentActivity.type === 'inv_parallel' && (
                    <svg width="210" height="160" viewBox="0 0 210 160">
                      <line x1="20" y1="98" x2="190" y2="98" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                      <line x1="105" y1="12" x2="105" y2="148" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                      <line x1="34" y1="136" x2="168" y2="28" stroke="#00e5ff" strokeWidth="4" />
                      <line x1="46" y1="104" x2="180" y2="-4" stroke="#ffd54f" strokeWidth="4" strokeDasharray="6 3" />
                      <text x="72" y="144" fill="#00e5ff" fontSize="11.5" fontWeight="900">y = 1.5x - 4</text>
                      <text x="122" y="24" fill="#ffd54f" fontSize="11.5" fontWeight="900">y = mx + 5</text>
                    </svg>
                  )}
                </div>

                <div className="formula-panel-card" style={{ minWidth: 270 }}>
                  <div className="formula-row highlight-row">
                    <span className="formula-label">Solve For</span>
                    <span className="formula-symbolic">{currentActivity.ask}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 4 }}>
                    <input
                      type="text"
                      className="interactive-text-input"
                      placeholder={`Enter ${currentActivity.ask}`}
                      value={reverseAnswer}
                      onChange={e => setReverseAnswer(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleReverseCheck()}
                      style={{ padding: '10px 14px', width: 150, textAlign: 'center', fontWeight: 800, fontSize: '1rem' }}
                    />
                    <button className="btn btn-primary" onClick={handleReverseCheck}>
                      Check ✨
                    </button>
                    <button className="btn btn-secondary" onClick={() => setShowHint(h => !h)} style={{ padding: '10px 14px' }}>
                      💡 Hint
                    </button>
                  </div>
                </div>
              </div>

              <HintPanel hint={currentActivity.hint} visible={showHint} />
              <FeedbackBanner feedback={reverseFeedback} />
            </div>
          )}

          {/* Station Action Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 12, flexWrap: 'wrap', gap: 10 }}>
            <button
              className="btn btn-secondary"
              disabled={station === 1 && actIdx === 0}
              onClick={() => {
                if (actIdx > 0) setActIdx(i => i - 1);
                else if (station > 1) { setStation(s => s - 1); setActIdx(2); }
              }}
            >
              ← Previous Activity
            </button>

            <div style={{ display: 'flex', gap: 10 }}>
              {!completedStations[station - 1] && (
                <button
                  className="btn btn-secondary"
                  style={{ borderColor: '#4caf50', color: '#81c784' }}
                  onClick={() => markStationDone(station)}
                >
                  ✓ Mark Station {station} Complete
                </button>
              )}

              <button
                className="btn btn-primary"
                onClick={() => {
                  markStationDone(station);
                  if (actIdx < 2) setActIdx(i => i + 1);
                  else if (station < 3) { setStation(s => s + 1); setActIdx(0); }
                  else onNext();
                }}
              >
                <span>{station === 3 && actIdx === 2 ? 'Enter Practice Phase' : 'Next Activity'}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Station Completion Bar matching ChanceQuest */}
        <div
          className="glass-card"
          style={{ marginTop: 20, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <RoboMascot mood={allStationsDone ? 'celebrating' : 'encouraging'} size="small" />
            <div>
              <h4 style={{ color: '#ffd54f', margin: 0, fontWeight: 800 }}>
                {allStationsDone
                  ? 'All 3 Stations Completed! Practice Unlocked 🎓'
                  : `Station ${station} of 3: ${STATIONS[station - 1].name}`}
              </h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {allStationsDone
                  ? 'You earned the Lab Scientist badge! Enter Practice whenever you are ready.'
                  : `${completedStations.filter(Boolean).length}/3 Stations completed. Complete all 3 to unlock Practice.`}
              </p>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={onNext}
            disabled={!allStationsDone}
            style={{ minWidth: 210, opacity: allStationsDone ? 1 : 0.5, cursor: allStationsDone ? 'pointer' : 'not-allowed' }}
          >
            <span>{allStationsDone ? 'Enter Practice Phase →' : '🔒 Complete All 3 Stations'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
