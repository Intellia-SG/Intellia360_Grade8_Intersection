import React, { useState, useEffect, useRef } from 'react';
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
    desc: "Laser angles, animated drones & Venn sets"
  },
  {
    id: 2,
    icon: "🎯",
    tag: "Station 2 · Construct",
    name: "Try It Yourself",
    desc: "Target locks, 90° bridges & break-even"
  },
  {
    id: 3,
    icon: "🧩",
    tag: "Station 3 · Reverse",
    name: "Inverse Solver",
    desc: "Live-reactive equations & collision shields"
  }
];

const STATION_ACTIVITIES = {
  1: [
    {
      id: 1,
      title: "Laser Angle Crossroads",
      desc: "Drag the slider, toggle Auto-Sweep, or click sectors to explore angles — then enter the opposite and linear-pair angles to pulse & verify!",
      type: "laser_angles"
    },
    {
      id: 2,
      title: "Drone Flight Path Crossing",
      desc: "Launch live animated drones along y = x + 1 and y = mx + c! Discover all 3 regimes: Single Crossing, Parallel (0 crossings), and Coincident (∞ crossings).",
      type: "drone_grid"
    },
    {
      id: 3,
      title: "Club Overlap Venn (A ∩ B)",
      desc: "Toggle students between Coding (A) and Robotics (B) or click regions on the Venn diagram, then verify n(A ∩ B) and n(A ∪ B)!",
      type: "venn_sets"
    }
  ],
  2: [
    {
      id: 1,
      title: "Target Coordinate Lock",
      desc: "Path A is y = x + 1. Aim your Path B using slope m, intercept c, or direct grid clicks to lock onto all 3 glowing target beacons!",
      type: "build_crossing"
    },
    {
      id: 2,
      title: "Perpendicular Bridge Builder",
      desc: "Canal A flows with slope m₁ = 2. Pick the exact bridge slope m₂ so your bridge meets the canal at 90° (m₁ × m₂ = -1), then run the stress test!",
      type: "build_perp"
    },
    {
      id: 3,
      title: "Break-Even Simulator",
      desc: "Cost is C = 2x + 12 and Revenue is R = 5x. Run the live sales sweep to watch Loss turn to Profit and lock the exact break-even intersection!",
      type: "build_breakeven"
    }
  ],
  3: [
    {
      id: 1,
      title: "Mystery Y-Intercept (c)",
      desc: "Two paths cross at P(3, 7). Path A is y = 2x + 1 and Path B is y = -x + c. Watch Path B shift live as you solve backwards for c!",
      targetAns: 10,
      ask: "y-intercept (c)",
      type: "inv_intercept",
      hint: "Substitute P(3, 7) into y = -x + c → 7 = -3 + c → c = 10!"
    },
    {
      id: 2,
      title: "Highway Crossing Algebra",
      desc: "Two highways intersect so one angle is 105° and its vertically opposite angle is (3x + 15)°. Watch the sector adjust live as you solve for x!",
      targetAns: 30,
      ask: "value of x",
      type: "inv_angle",
      hint: "Vertically opposite angles are equal: 3x + 15 = 105 → 3x = 90 → x = 30!"
    },
    {
      id: 3,
      title: "Parallel Track Guard",
      desc: "Track A follows y = 1.5x - 4 and Track B follows y = mx + 5. Enter slope m (e.g. 1.5 or 3/2) to eliminate the collision warning!",
      targetAns: 1.5,
      ask: "slope (m)",
      type: "inv_parallel",
      hint: "Parallel lines never intersect because their slopes match: m = 1.5 (or 3/2)!"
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

const TARGET_BEACONS = [
  { id: 1, x: 2, y: 3, label: "Beacon 1: P(2, 3)" },
  { id: 2, x: -1, y: 0, label: "Beacon 2: P(-1, 0)" },
  { id: 3, x: 3, y: 4, label: "Beacon 3: P(3, 4)" }
];

const PERP_CHOICES = [
  { label: "-2", val: -2 },
  { label: "-1", val: -1 },
  { label: "-1/2", val: -0.5 },
  { label: "0", val: 0 },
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

function formatLineEq(m, c) {
  const mStr = m === 1 ? 'x' : m === -1 ? '-x' : m === 0 ? '' : `${m}x`;
  if (m === 0) return `y = ${c}`;
  if (c === 0) return `y = ${mStr}`;
  return `y = ${mStr} ${c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`}`;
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
  const [completedActs, setCompletedActs] = useState({
    1: [false, false, false],
    2: [false, false, false],
    3: [false, false, false]
  });

  // Station 1.1: Laser Angle Crossroads
  const [laserAngle, setLaserAngle] = useState(60);
  const [selectedSector, setSelectedSector] = useState('vertical');
  const [autoSweep, setAutoSweep] = useState(false);
  const [angleModesHit, setAngleModesHit] = useState({ acute: true, right: false, obtuse: false });
  const [oppInput, setOppInput] = useState('');
  const [adjInput, setAdjInput] = useState('');
  const [laserFeedback, setLaserFeedback] = useState(null);

  // Station 1.2: Drone Flight Path Crossing
  const [droneM, setDroneM] = useState(-1);
  const [droneC, setDroneC] = useState(3);
  const [droneAnimating, setDroneAnimating] = useState(false);
  const [droneProgress, setDroneProgress] = useState(1);
  const [droneRegimes, setDroneRegimes] = useState({ intersect: false, parallel: false, coincident: false });
  const [flightLog, setFlightLog] = useState([]);
  const [droneFeedback, setDroneFeedback] = useState(null);

  // Station 1.3: Venn Set Lab
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [selectedVennRegion, setSelectedVennRegion] = useState('both');
  const [vennInterInput, setVennInterInput] = useState('');
  const [vennUnionInput, setVennUnionInput] = useState('');
  const [vennFeedback, setVennFeedback] = useState(null);

  // Station 2.1: Target Coordinate Lock (3 Beacons)
  const [beaconIdx, setBeaconIdx] = useState(0);
  const [lockedBeacons, setLockedBeacons] = useState([false, false, false]);
  const [buildM, setBuildM] = useState(0);
  const [buildC, setBuildC] = useState(1);
  const [beamPulse, setBeamPulse] = useState(false);
  const [buildFeedback, setBuildFeedback] = useState(null);

  // Station 2.2: Perpendicular Bridge Builder
  const [bridgeM, setBridgeM] = useState(0.5);
  const [bridgeTesting, setBridgeTesting] = useState(false);
  const [bridgeFeedback, setBridgeFeedback] = useState(null);

  // Station 2.3: Break-Even Simulator
  const [fairX, setFairX] = useState(2);
  const [sweepingSales, setSweepingSales] = useState(false);
  const [beXInput, setBeXInput] = useState('');
  const [beDollarInput, setBeDollarInput] = useState('');
  const [fairFeedback, setFairFeedback] = useState(null);

  // Station 3: Inverse Solver
  const [reverseAnswer, setReverseAnswer] = useState('');
  const [reverseFeedback, setReverseFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const rafRef = useRef(null);
  const sweepDirRef = useRef(1);
  const beaconTimerRef = useRef(null);

  const currentActivity = STATION_ACTIVITIES[station][actIdx];
  const allStationsDone = completedStations.every(Boolean);

  // Clean animations on tab/station change & trigger voice narration
  useEffect(() => {
    setAutoSweep(false);
    setDroneAnimating(false);
    setSweepingSales(false);
    setBeamPulse(false);
    setBridgeTesting(false);
    setReverseAnswer('');
    setReverseFeedback(null);
    setShowHint(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (beaconTimerRef.current) clearTimeout(beaconTimerRef.current);

    const segs = simulateActivityNarration(station, actIdx);
    if (segs.length) narrate(segs, !muted);
    if (actIdx < 2) preloadNarration(simulateActivityNarration(station, actIdx + 1));
    return () => {
      stopNarration();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (beaconTimerRef.current) clearTimeout(beaconTimerRef.current);
    };
  }, [station, actIdx, muted]);

  // Track acute / right / obtuse exploration automatically
  useEffect(() => {
    setAngleModesHit(prev => ({
      acute: prev.acute || laserAngle < 90,
      right: prev.right || laserAngle === 90,
      obtuse: prev.obtuse || laserAngle > 90
    }));
  }, [laserAngle]);

  // Auto-Sweep animation for Station 1.1
  useEffect(() => {
    if (!autoSweep || station !== 1 || actIdx !== 0) return;
    const timer = setInterval(() => {
      setLaserAngle(prev => {
        let next = prev + sweepDirRef.current * 5;
        if (next >= 155) { next = 155; sweepDirRef.current = -1; }
        if (next <= 25) { next = 25; sweepDirRef.current = 1; }
        return next;
      });
    }, 110);
    return () => clearInterval(timer);
  }, [autoSweep, station, actIdx]);

  // Auto-Sweep sales simulation for Station 2.3
  useEffect(() => {
    if (!sweepingSales || station !== 2 || actIdx !== 2) return;
    const timer = setInterval(() => {
      setFairX(prev => {
        if (prev >= 8) {
          setSweepingSales(false);
          return 8;
        }
        return prev + 1;
      });
    }, 450);
    return () => clearInterval(timer);
  }, [sweepingSales, station, actIdx]);

  const markActivityDone = (stNum, actIndex) => {
    setCompletedActs(prev => {
      const stArr = [...prev[stNum]];
      stArr[actIndex] = true;
      const updated = { ...prev, [stNum]: stArr };
      if (stArr.every(Boolean)) {
        markStationDone(stNum);
      }
      return updated;
    });
  };

  const markStationDone = (stNum) => {
    const idx = stNum - 1;
    if (completedStations[idx]) return;
    const next = [...completedStations];
    next[idx] = true;
    if (setCompletedStations) setCompletedStations(next);
    if (next.every(Boolean)) {
      try { confetti({ particleCount: 90, spread: 85, origin: { y: 0.5 } }); } catch {}
      if (onSimulationsComplete) onSimulationsComplete();
    }
  };

  const replayAudio = () => {
    if (muted) return;
    const segs = simulateActivityNarration(station, actIdx);
    if (segs.length) narrate(segs, true);
  };

  // Standard 1:1 coordinate map for 280x210 SVG (scale 16px/unit, -5..5 cleanly visible)
  const mapX = (x) => 140 + x * 16;
  const mapY = (y) => 105 - y * 16;

  const lineEndpoints = (m, c) => {
    const x1 = -8;
    const y1 = m * x1 + c;
    const x2 = 8;
    const y2 = m * x2 + c;
    return { x1: mapX(x1), y1: mapY(y1), x2: mapX(x2), y2: mapY(y2) };
  };

  const getCrossing = (m, c) => {
    if (m === 1) return c === 1 ? { status: 'coincident' } : { status: 'parallel' };
    const ix = Number(((c - 1) / (1 - m)).toFixed(2));
    const iy = Number((ix + 1).toFixed(2));
    return { status: 'intersect', x: ix, y: iy };
  };

  const droneRes = getCrossing(droneM, droneC);
  const buildRes = getCrossing(buildM, buildC);

  const angleBetween = (m1, m2) => {
    if (1 + m1 * m2 === 0) return 90;
    const rad = Math.atan(Math.abs((m1 - m2) / (1 + m1 * m2)));
    return Number(((rad * 180) / Math.PI).toFixed(1));
  };

  // Station 1.1 Check
  const handleLaserVerify = () => {
    setAutoSweep(false);
    const opp = parseFloat(oppInput);
    const adj = parseFloat(adjInput);
    const expectedAdj = 180 - laserAngle;
    if (opp === laserAngle && adj === expectedAdj) {
      setLaserFeedback({
        success: true,
        text: `⚡ Verified! Opposite angles match (${laserAngle}° = ${laserAngle}°) and linear pairs sum to 180° (${laserAngle}° + ${expectedAdj}° = 180°)!`
      });
      narrate(simulateSuccessNarration('sim'), !muted);
      markActivityDone(1, 0);
    } else {
      setLaserFeedback({
        success: false,
        text: `Check your angle at α = ${laserAngle}°! Opposite = α, and Linear Pair = 180° - α.`
      });
    }
  };

  // Station 1.2 Launch Drones
  const handleLaunchDrones = () => {
    if (droneAnimating) return;
    setDroneAnimating(true);
    setDroneProgress(0);
    setDroneFeedback(null);
    const start = performance.now();
    const duration = 850;
    const snapshotM = droneM;
    const snapshotC = droneC;
    const res = getCrossing(snapshotM, snapshotC);

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setDroneProgress(t);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDroneAnimating(false);
        const regimeLabel =
          res.status === 'parallel'
            ? 'Parallel (0 pts)'
            : res.status === 'coincident'
            ? 'Coincident (∞ pts)'
            : `Cross P(${res.x}, ${res.y})`;
        setFlightLog(prev => [
          { id: prev.length + 1, eq: formatLineEq(snapshotM, snapshotC), result: regimeLabel, status: res.status },
          ...prev
        ].slice(0, 5));

        const updatedRegimes = { ...droneRegimes, [res.status]: true };
        setDroneRegimes(updatedRegimes);
        const hitCount = Object.values(updatedRegimes).filter(Boolean).length;
        if (hitCount === 3) {
          setDroneFeedback({
            success: true,
            text: '🛸 All 3 intersection regimes discovered (Single Point, Parallel, Coincident)!'
          });
          narrate(simulateSuccessNarration('sim'), !muted);
          markActivityDone(1, 1);
        } else {
          const missing = [
            !updatedRegimes.intersect && 'Crossing (m ≠ 1)',
            !updatedRegimes.parallel && 'Parallel (m = 1, c ≠ 1)',
            !updatedRegimes.coincident && 'Coincident (m = 1, c = 1)'
          ].filter(Boolean);
          setDroneFeedback({
            success: true,
            text: `Flight logged: ${regimeLabel}! Still to discover: ${missing.join(' · ')}`
          });
        }
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  // Station 1.3 Venn Verify
  const handleToggleMember = (idx, group) => {
    setVennFeedback(null);
    setMembers(prev => prev.map((m, i) => (i === idx ? { ...m, [group]: !m[group] } : m)));
  };

  const handleVerifyVenn = () => {
    const bothCount = members.filter(m => m.inA && m.inB).length;
    const unionCount = members.filter(m => m.inA || m.inB).length;
    const iVal = parseInt(vennInterInput, 10);
    const uVal = parseInt(vennUnionInput, 10);
    if (iVal === bothCount && uVal === unionCount) {
      setVennFeedback({
        success: true,
        text: `🔍 Exact Set Telemetry! n(A ∩ B) = ${bothCount} and n(A ∪ B) = ${unionCount}!`
      });
      narrate(simulateSuccessNarration('sim'), !muted);
      markActivityDone(1, 2);
    } else {
      setVennFeedback({
        success: false,
        text: `Count carefully from your diagram! Intersection (gold center) = ${bothCount}, Union (A or B) = ${unionCount}.`
      });
    }
  };

  // Station 2.1 Target Coordinate Lock
  const activeBeacon = TARGET_BEACONS[beaconIdx];

  const handleBuildGridClick = (gx, gy) => {
    setBuildC(Math.max(-8, Math.min(8, gy - buildM * gx)));
    setBuildFeedback(null);
    setBeamPulse(false);
  };

  const handleTestTargetLine = () => {
    if (buildM === 1 && buildC === 1) {
      setBuildFeedback({ success: false, text: "Coincident line! Pick a slope m ≠ 1 so Path B crosses Path A at a single point." });
      return;
    }
    if (buildM === 1) {
      setBuildFeedback({ success: false, text: "Slope m = 1 runs parallel to Path A — they never intersect!" });
      return;
    }
    const yAtTarget = buildM * activeBeacon.x + buildC;
    if (yAtTarget === activeBeacon.y) {
      setBeamPulse(true);
      const nextLocked = [...lockedBeacons];
      nextLocked[beaconIdx] = true;
      setLockedBeacons(nextLocked);
      const lockedTotal = nextLocked.filter(Boolean).length;
      narrate(simulateSuccessNarration('target'), !muted);

      if (lockedTotal === TARGET_BEACONS.length) {
        setBuildFeedback({
          success: true,
          text: `🎉 All 3 Target Beacons Locked! Path A and Path B intersected right on ${activeBeacon.label}!`
        });
        markActivityDone(2, 0);
      } else {
        const nextIdx = nextLocked.findIndex(v => !v);
        setBuildFeedback({
          success: true,
          text: `🎯 ${activeBeacon.label} locked! Advancing radar to ${TARGET_BEACONS[nextIdx].label}!`
        });
        beaconTimerRef.current = setTimeout(() => {
          setBeaconIdx(nextIdx);
          setBeamPulse(false);
        }, 1100);
      }
    } else {
      setBuildFeedback({
        success: false,
        text: `At x = ${activeBeacon.x}, your line gives y = ${yAtTarget}, but we need ${activeBeacon.y}. Adjust m or c (or click (${activeBeacon.x}, ${activeBeacon.y}) on the grid)!`
      });
    }
  };

  // Station 2.2 Bridge Stress Test
  const handleTestBridge = () => {
    setBridgeTesting(true);
    setTimeout(() => setBridgeTesting(false), 700);
    if (bridgeM === -0.5) {
      setBridgeFeedback({
        success: true,
        text: "🎉 90° Perpendicular Bridge Locked! m₁ × m₂ = 2 × (-1/2) = -1 passes the stress test!"
      });
      narrate(simulateSuccessNarration('target'), !muted);
      markActivityDone(2, 1);
    } else {
      const prod = Number((2 * bridgeM).toFixed(2));
      setBridgeFeedback({
        success: false,
        text: `Bridge skewed at ${angleBetween(2, bridgeM)}°! 2 × (${bridgeM}) = ${prod}, but perpendicular crossings require m₁ × m₂ = -1.`
      });
    }
  };

  // Station 2.3 Break-Even Check
  const handleTestBreakEven = () => {
    const xGuess = parseFloat(beXInput);
    const dGuess = parseFloat(beDollarInput);
    if (xGuess === 4 && dGuess === 20) {
      setFairX(4);
      setFairFeedback({
        success: true,
        text: "🎉 Break-Even Intersection Locked! At x = 4 items, Cost = Revenue = $20 (Net Profit = $0)!"
      });
      narrate(simulateSuccessNarration('target'), !muted);
      markActivityDone(2, 2);
    } else {
      setFairFeedback({
        success: false,
        text: "Step x to where the Cost line (2x + 12) crosses Revenue (5x), then enter both x and the dollar value!"
      });
    }
  };

  // Station 3 Check
  const handleReverseCheck = () => {
    const num = parseNumOrFraction(reverseAnswer);
    if (Number.isFinite(num) && Math.abs(num - currentActivity.targetAns) < 0.01) {
      setReverseFeedback({
        success: true,
        text: `🎉 Solved! ${currentActivity.ask} = ${currentActivity.targetAns} snaps the intersection cleanly into place!`
      });
      narrate(simulateSuccessNarration('sim'), !muted);
      markActivityDone(3, actIdx);
    } else {
      setReverseFeedback({
        success: false,
        text: `Not quite — watch how your value shifts the diagram, or click Hint to check the algebra!`
      });
    }
  };

  const renderCoordGridLines = (clipId) => (
    <>
      <defs>
        <clipPath id={clipId}><rect x="16" y="10" width="248" height="190" rx="8" /></clipPath>
      </defs>
      {[-6, -4, -2, 2, 4, 6].map(g => (
        <React.Fragment key={g}>
          <line x1={mapX(g)} y1="10" x2={mapX(g)} y2="200" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          {Math.abs(g) <= 4 && (
            <>
              <line x1="16" y1={mapY(g)} x2="264" y2={mapY(g)} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              <text x={mapX(g)} y="118" fill="rgba(255,255,255,0.48)" fontSize="9.5" textAnchor="middle">{g}</text>
              <text x="134" y={mapY(g) + 3} fill="rgba(255,255,255,0.48)" fontSize="9.5" textAnchor="end">{g}</text>
            </>
          )}
        </React.Fragment>
      ))}
      <line x1="16" y1="105" x2="264" y2="105" stroke="rgba(255,255,255,0.38)" strokeWidth="1.5" />
      <line x1="140" y1="10" x2="140" y2="200" stroke="rgba(255,255,255,0.38)" strokeWidth="1.5" />
      <text x="256" y="100" fill="rgba(255,255,255,0.55)" fontSize="9.5" fontWeight="800">x</text>
      <text x="146" y="21" fill="rgba(255,255,255,0.55)" fontSize="9.5" fontWeight="800">y</text>
    </>
  );

  const stationDoneActsCount = completedActs[station].filter(Boolean).length;

  return (
    <div className="phase-container simulate-phase-curious">
      <div className="glass-card simulate-main-card">
        {/* Top Bar with 3 Station Hub Cards */}
        <div className="simulate-phase-top-bar">
          <div>
            <span className="phase-tag">PHASE 3 — SIMULATE</span>
            <h2 className="simulate-main-title">The Intersection Lab</h2>
            <p className="simulate-tagline">
              Run interactive experiments, animate live crossings, and solve all 3 stations to unlock the 10-World Practice Tour!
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
              {STATION_ACTIVITIES[station].map((act, idx) => {
                const actDone = completedActs[station][idx];
                return (
                  <button
                    key={act.id}
                    className={`beat-tab-btn ${actIdx === idx ? 'active' : ''} ${actDone ? 'is-act-done' : ''}`}
                    onClick={() => setActIdx(idx)}
                  >
                    {actDone ? '✓ ' : ''}{idx + 1}. {act.title}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`lab-hud-pill ${stationDoneActsCount === 3 ? 'is-complete' : ''}`}>
                Station {station}: {stationDoneActsCount} / 3 Labs
              </span>
              <button
                className="chip-btn"
                onClick={replayAudio}
                disabled={muted}
                title="Replay Activity Audio"
              >
                🔊 Listen
              </button>
            </div>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 700, margin: 0 }}>
            {currentActivity.desc}
          </p>

          {/* ==================== STATION 1 ACTIVITY 1: LASER ANGLES ==================== */}
          {station === 1 && currentActivity.type === 'laser_angles' && (
            <div className="lab-stage-frame">
              <div className="lab-hud-bar">
                <span className={`lab-hud-pill ${completedActs[1][0] ? 'is-complete' : ''}`}>
                  🎯 Modes Explored: {Object.values(angleModesHit).filter(Boolean).length} / 3
                </span>
                <span className="lab-hud-pill">
                  α = {laserAngle}° · Adjacent = {180 - laserAngle}°
                </span>
              </div>

              <div className="lab-controls-strip">
                <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>Laser Angle α:</span>
                <input
                  type="range"
                  min="20"
                  max="160"
                  step="5"
                  value={laserAngle}
                  onChange={e => { setAutoSweep(false); setLaserAngle(Number(e.target.value)); setLaserFeedback(null); }}
                  className="slider-input"
                  style={{ width: 170 }}
                />
                <span style={{ fontWeight: 900, color: '#ffd54f', minWidth: 38 }}>{laserAngle}°</span>
                {[35, 60, 90, 135].map(preset => (
                  <button
                    key={preset}
                    onClick={() => { setAutoSweep(false); setLaserAngle(preset); setLaserFeedback(null); }}
                    className={`chip-btn ${laserAngle === preset ? 'active' : ''}`}
                  >{preset}°</button>
                ))}
                <button
                  onClick={() => setAutoSweep(s => !s)}
                  className={`chip-btn ${autoSweep ? 'active' : ''}`}
                >
                  {autoSweep ? '⏸ Pause Sweep' : '▶ Auto-Sweep'}
                </button>
              </div>

              <div className="lab-two-col">
                {(() => {
                  const rad = (laserAngle * Math.PI) / 180;
                  const cx = 140;
                  const cy = 105;
                  const dx = 104 * Math.cos(rad);
                  const dy = 104 * Math.sin(rad);
                  const b1 = rad / 2;
                  const b2 = Math.PI + rad / 2;
                  const b3 = (rad + Math.PI) / 2;

                  return (
                    <div className="interactive-svg-stage" style={{ padding: 10 }}>
                      <svg width="280" height="210" viewBox="0 0 280 210" style={{ maxWidth: '100%', height: 'auto' }}>
                        <line x1="22" y1={cy} x2="258" y2={cy} stroke="#00e5ff" strokeWidth="4" strokeLinecap="round" />
                        <line x1={cx - dx} y1={cy + dy} x2={cx + dx} y2={cy - dy} stroke="#ffd54f" strokeWidth="4" strokeLinecap="round" />
                        <g onClick={() => setSelectedSector('vertical')} style={{ cursor: 'pointer' }}>
                          <path
                            d={`M ${cx + 38} ${cy} A 38 38 0 0 0 ${cx + 38 * Math.cos(rad)} ${cy - 38 * Math.sin(rad)} L ${cx} ${cy} Z`}
                            fill={selectedSector === 'vertical' ? 'rgba(0,230,118,0.4)' : 'rgba(0,230,118,0.16)'}
                            stroke="#00e676"
                            strokeWidth={selectedSector === 'vertical' ? 3 : 2}
                          />
                          <path
                            d={`M ${cx - 38} ${cy} A 38 38 0 0 0 ${cx - 38 * Math.cos(rad)} ${cy + 38 * Math.sin(rad)} L ${cx} ${cy} Z`}
                            fill={selectedSector === 'vertical' ? 'rgba(0,230,118,0.4)' : 'rgba(0,230,118,0.16)'}
                            stroke="#00e676"
                            strokeWidth={selectedSector === 'vertical' ? 3 : 2}
                          />
                          <text x={cx + 66 * Math.cos(b1)} y={cy - 66 * Math.sin(b1) + 4} fill="#00e676" fontSize="13.5" fontWeight="900" textAnchor="middle">{laserAngle}°</text>
                          <text x={cx + 66 * Math.cos(b2)} y={cy - 66 * Math.sin(b2) + 4} fill="#00e676" fontSize="13.5" fontWeight="900" textAnchor="middle">?</text>
                        </g>
                        <g onClick={() => setSelectedSector('linear')} style={{ cursor: 'pointer' }}>
                          <path
                            d={`M ${cx + 30 * Math.cos(rad)} ${cy - 30 * Math.sin(rad)} A 30 30 0 0 0 ${cx - 30} ${cy} L ${cx} ${cy} Z`}
                            fill={selectedSector === 'linear' ? 'rgba(255,64,129,0.42)' : 'rgba(255,64,129,0.18)'}
                            stroke="#ff4081"
                            strokeWidth={selectedSector === 'linear' ? 3 : 2}
                          />
                          <text x={cx + 62 * Math.cos(b3)} y={cy - 62 * Math.sin(b3) + 4} fill="#ff4081" fontSize="13.5" fontWeight="900" textAnchor="middle">?°</text>
                        </g>
                        {laserAngle === 90 && (
                          <rect x={cx} y={cy - 18} width="18" height="18" fill="rgba(0,230,118,0.35)" stroke="#00e676" strokeWidth="2.5" />
                        )}
                        <circle cx={cx} cy={cy} r="10" fill="rgba(255,255,255,0.18)" className="lab-pulse-ring" />
                        <circle cx={cx} cy={cy} r="5" fill="#ffffff" />
                      </svg>
                    </div>
                  );
                })()}

                <div className="formula-panel-card">
                  <div className="lab-milestone-row">
                    <div className={`lab-milestone-chip ${angleModesHit.acute ? 'hit' : ''}`}>✓ Acute (&lt;90°)</div>
                    <div className={`lab-milestone-chip ${angleModesHit.right ? 'hit' : ''}`}>{angleModesHit.right ? '✓' : '○'} 90° Right</div>
                    <div className={`lab-milestone-chip ${angleModesHit.obtuse ? 'hit' : ''}`}>{angleModesHit.obtuse ? '✓' : '○'} Obtuse (&gt;90°)</div>
                  </div>

                  <div className="formula-row">
                    <span className="formula-label">Vertically Opposite (°)</span>
                    <input
                      type="number"
                      className="interactive-text-input"
                      placeholder={`=${laserAngle}`}
                      value={oppInput}
                      onChange={e => setOppInput(e.target.value)}
                      style={{ width: 84, textAlign: 'center' }}
                    />
                  </div>
                  <div className="formula-row">
                    <span className="formula-label">Linear Pair Partner (°)</span>
                    <input
                      type="number"
                      className="interactive-text-input"
                      placeholder="180 - α"
                      value={adjInput}
                      onChange={e => setAdjInput(e.target.value)}
                      style={{ width: 84, textAlign: 'center' }}
                    />
                  </div>
                  <div className="formula-row highlight-row">
                    <span className="formula-label">Crossing Type</span>
                    <span className="formula-symbolic">{laserAngle === 90 ? 'Perpendicular ⊥ (90°)' : 'Oblique Crossing'}</span>
                  </div>
                  <button className="btn btn-primary" onClick={handleLaserVerify}>
                    ⚡ Check &amp; Pulse Lasers
                  </button>
                </div>
              </div>
              <FeedbackBanner feedback={laserFeedback} />
            </div>
          )}

          {/* ==================== STATION 1 ACTIVITY 2: DRONE FLIGHT CROSSING ==================== */}
          {station === 1 && currentActivity.type === 'drone_grid' && (
            <div className="lab-stage-frame">
              <div className="lab-hud-bar">
                <span className={`lab-hud-pill ${completedActs[1][1] ? 'is-complete' : ''}`}>
                  🛸 Regimes Found: {Object.values(droneRegimes).filter(Boolean).length} / 3
                </span>
                <span className="lab-hud-pill">
                  {droneRes.status === 'parallel'
                    ? 'Parallel · 0 Intersections'
                    : droneRes.status === 'coincident'
                    ? 'Coincident · ∞ Shared Points'
                    : `Crossing at P(${droneRes.x}, ${droneRes.y})`}
                </span>
              </div>

              <div className="lab-controls-strip">
                <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>Drone B Slope m:</span>
                {[-2, -1, 0, 1, 2].map(val => (
                  <button
                    key={val}
                    onClick={() => setDroneM(val)}
                    className={`chip-btn ${droneM === val ? 'active' : ''}`}
                  >{val}</button>
                ))}
                <span style={{ fontWeight: 800, fontSize: '0.88rem', marginLeft: 8 }}>Intercept c:</span>
                <input
                  type="range"
                  min="-3"
                  max="4"
                  value={droneC}
                  onChange={e => setDroneC(Number(e.target.value))}
                  className="slider-input"
                  style={{ width: 120 }}
                />
                <span style={{ fontWeight: 900, color: '#ffd54f', minWidth: 22 }}>{droneC}</span>
              </div>

              <div className="lab-two-col">
                {(() => {
                  const pA = lineEndpoints(1, 1);
                  const pB = lineEndpoints(droneM, droneC);
                  // Animated drone positions from x = -4 to x = 4
                  const ax = -4 + droneProgress * 8;
                  const ay = ax + 1;
                  const bx = -4 + droneProgress * 8;
                  const by = droneM * bx + droneC;
                  return (
                    <div className="interactive-svg-stage" style={{ padding: 10 }}>
                      <svg width="280" height="210" viewBox="0 0 280 210" style={{ maxWidth: '100%', height: 'auto' }}>
                        {renderCoordGridLines('cqDroneClip')}
                        <g clipPath="url(#cqDroneClip)">
                          <line x1={pA.x1} y1={pA.y1} x2={pA.x2} y2={pA.y2} stroke="#00e5ff" strokeWidth="3.2" />
                          <line
                            x1={pB.x1}
                            y1={pB.y1}
                            x2={pB.x2}
                            y2={pB.y2}
                            stroke="#ffd54f"
                            strokeWidth="3.2"
                            strokeDasharray={droneRes.status === 'coincident' ? '7 4' : undefined}
                          />
                          {droneRes.status === 'parallel' && [-2, 0, 2].map(px => (
                            <line
                              key={px}
                              x1={mapX(px)}
                              y1={mapY(px + 1)}
                              x2={mapX(px)}
                              y2={mapY(px + droneC)}
                              stroke="#ff8a65"
                              strokeWidth="1.5"
                              strokeDasharray="3 3"
                            />
                          ))}
                          {droneRes.status === 'intersect' && (
                            <>
                              <circle cx={mapX(droneRes.x)} cy={mapY(droneRes.y)} r="10" fill="rgba(255,64,129,0.3)" className="lab-pulse-ring" />
                              <circle cx={mapX(droneRes.x)} cy={mapY(droneRes.y)} r="4.5" fill="#ffffff" stroke="#ff4081" strokeWidth="2.5" />
                            </>
                          )}
                          {/* Flying Drone Markers */}
                          <circle cx={mapX(ax)} cy={mapY(ay)} r="6" fill="#00e5ff" stroke="#ffffff" strokeWidth="2" />
                          <circle cx={mapX(bx)} cy={mapY(by)} r="6" fill="#ffd54f" stroke="#0a0a2e" strokeWidth="2" />
                        </g>
                      </svg>
                    </div>
                  );
                })()}

                <div className="formula-panel-card">
                  <div className="lab-milestone-row">
                    <div className={`lab-milestone-chip ${droneRegimes.intersect ? 'hit' : ''}`}>
                      {droneRegimes.intersect ? '✓' : '○'} 1 Crossing
                    </div>
                    <div className={`lab-milestone-chip ${droneRegimes.parallel ? 'hit' : ''}`}>
                      {droneRegimes.parallel ? '✓' : '○'} Parallel (m=1)
                    </div>
                    <div className={`lab-milestone-chip ${droneRegimes.coincident ? 'hit' : ''}`}>
                      {droneRegimes.coincident ? '✓' : '○'} Same Line
                    </div>
                  </div>

                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#00e5ff' }}>Drone A</span>
                    <span className="formula-value">y = x + 1</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#ffd54f' }}>Drone B</span>
                    <span className="formula-symbolic">{formatLineEq(droneM, droneC)}</span>
                  </div>

                  {flightLog.length > 0 && (
                    <div className="lab-log-list">
                      {flightLog.map(item => (
                        <div key={item.id} className="lab-log-item">
                          <span>#{item.id} · {item.eq}</span>
                          <span style={{ color: item.status === 'parallel' ? '#ff8a65' : item.status === 'coincident' ? '#ffd54f' : '#00e676' }}>
                            {item.result}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button className="btn btn-primary" onClick={handleLaunchDrones} disabled={droneAnimating}>
                    {droneAnimating ? '🛸 Drones Flying...' : '▶ Launch Drones & Log Flight'}
                  </button>
                </div>
              </div>
              <FeedbackBanner feedback={droneFeedback} />
            </div>
          )}

          {/* ==================== STATION 1 ACTIVITY 3: VENN SET LAB ==================== */}
          {station === 1 && currentActivity.type === 'venn_sets' && (() => {
            const onlyA = members.filter(m => m.inA && !m.inB).map(m => m.name);
            const both = members.filter(m => m.inA && m.inB).map(m => m.name);
            const onlyB = members.filter(m => !m.inA && m.inB).map(m => m.name);
            const neither = members.filter(m => !m.inA && !m.inB).map(m => m.name);
            const countA = onlyA.length + both.length;
            const countB = onlyB.length + both.length;
            const countUnion = onlyA.length + both.length + onlyB.length;

            const regionLabels = {
              onlyA: { title: "Coding Only (A \\ B)", list: onlyA },
              both: { title: "Intersection (A ∩ B)", list: both },
              onlyB: { title: "Robotics Only (B \\ A)", list: onlyB }
            };
            const activeRegion = regionLabels[selectedVennRegion];
            const renderStackedNames = (list, x, color) => {
              if (!list.length) return <text x={x} y={108} fill={color} fontSize="13" fontWeight="900" textAnchor="middle">∅</text>;
              const step = Math.min(16, 72 / list.length);
              const y0 = 104 - ((list.length - 1) * step) / 2;
              return list.map((nm, idx) => (
                <text key={nm} x={x} y={y0 + idx * step} fill={color} fontSize="12" fontWeight="900" textAnchor="middle">{nm}</text>
              ));
            };

            return (
              <div className="lab-stage-frame">
                <div className="lab-hud-bar">
                  <span className={`lab-hud-pill ${completedActs[1][2] ? 'is-complete' : ''}`}>
                    🎯 Active Inspection: {activeRegion.title}
                  </span>
                  <span className="lab-hud-pill">
                    n(A) = {countA} · n(B) = {countB} · Neither = {neither.length}
                  </span>
                </div>

                <div className="lab-controls-strip">
                  {members.map((m, i) => (
                    <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 12, padding: '5px 9px', fontSize: '0.84rem', fontWeight: 800 }}>
                      <span>{m.name}:</span>
                      <button onClick={() => handleToggleMember(i, 'inA')} className={`chip-btn ${m.inA ? 'active' : ''}`} style={{ padding: '3px 9px', fontSize: '0.76rem' }}>A</button>
                      <button onClick={() => handleToggleMember(i, 'inB')} className={`chip-btn ${m.inB ? 'active' : ''}`} style={{ padding: '3px 9px', fontSize: '0.76rem' }}>B</button>
                    </div>
                  ))}
                </div>

                <div className="lab-two-col">
                  <div className="interactive-svg-stage" style={{ padding: 10 }}>
                    <svg width="280" height="200" viewBox="0 0 280 200" style={{ maxWidth: '100%', height: 'auto' }}>
                      <text x="72" y="22" fill="#00e5ff" fontSize="12.5" fontWeight="900" textAnchor="middle">Coding (A)</text>
                      <text x="208" y="22" fill="#c084fc" fontSize="12.5" fontWeight="900" textAnchor="middle">Robotics (B)</text>
                      <g onClick={() => setSelectedVennRegion('onlyA')} style={{ cursor: 'pointer' }}>
                        <circle cx="102" cy="105" r="64" fill={selectedVennRegion === 'onlyA' ? 'rgba(0,229,255,0.28)' : 'rgba(0,229,255,0.12)'} stroke="#00e5ff" strokeWidth={selectedVennRegion === 'onlyA' ? 3.5 : 2.5} />
                        {renderStackedNames(onlyA, 66, '#e0f7fa')}
                      </g>
                      <g onClick={() => setSelectedVennRegion('onlyB')} style={{ cursor: 'pointer' }}>
                        <circle cx="178" cy="105" r="64" fill={selectedVennRegion === 'onlyB' ? 'rgba(192,132,252,0.28)' : 'rgba(192,132,252,0.12)'} stroke="#c084fc" strokeWidth={selectedVennRegion === 'onlyB' ? 3.5 : 2.5} />
                        {renderStackedNames(onlyB, 214, '#f3e8ff')}
                      </g>
                      <g onClick={() => setSelectedVennRegion('both')} style={{ cursor: 'pointer' }}>
                        <path d="M 140 53.6 A 64 64 0 0 1 140 156.4 A 64 64 0 0 1 140 53.6 Z" fill={selectedVennRegion === 'both' ? 'rgba(255,213,79,0.44)' : 'rgba(255,213,79,0.2)'} stroke="#ffd54f" strokeWidth="3" />
                        {renderStackedNames(both, 140, '#fff9c4')}
                      </g>
                      <text x="140" y="188" fill="rgba(255,255,255,0.55)" fontSize="10.5" fontWeight="700" textAnchor="middle">
                        Outside Both: {neither.length ? neither.join(', ') : 'None'}
                      </text>
                    </svg>
                  </div>

                  <div className="formula-panel-card">
                    <div className="formula-row highlight-row">
                      <span className="formula-label">{activeRegion.title}</span>
                      <span className="formula-symbolic">{activeRegion.list.length ? activeRegion.list.join(', ') : '∅'}</span>
                    </div>
                    <div className="formula-row">
                      <span className="formula-label">Enter n(A ∩ B)</span>
                      <input
                        type="number"
                        className="interactive-text-input"
                        placeholder="both"
                        value={vennInterInput}
                        onChange={e => setVennInterInput(e.target.value)}
                        style={{ width: 84, textAlign: 'center' }}
                      />
                    </div>
                    <div className="formula-row">
                      <span className="formula-label">Enter Union n(A ∪ B)</span>
                      <input
                        type="number"
                        className="interactive-text-input"
                        placeholder="A + B - both"
                        value={vennUnionInput}
                        onChange={e => setVennUnionInput(e.target.value)}
                        style={{ width: 96, textAlign: 'center' }}
                      />
                    </div>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Formula: n(A ∪ B) = n(A) + n(B) − n(A ∩ B) ({countA} + {countB} − ?)
                    </p>
                    <button className="btn btn-primary" onClick={handleVerifyVenn}>
                      🔍 Verify Set Overlap
                    </button>
                  </div>
                </div>
                <FeedbackBanner feedback={vennFeedback} />
              </div>
            );
          })()}

          {/* ==================== STATION 2 ACTIVITY 1: TARGET BEACON LOCK ==================== */}
          {station === 2 && currentActivity.type === 'build_crossing' && (
            <div className="lab-stage-frame">
              <div className="lab-hud-bar">
                <span className={`lab-hud-pill ${completedActs[2][0] ? 'is-complete' : ''}`}>
                  🎯 Beacons Locked: {lockedBeacons.filter(Boolean).length} / 3
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {TARGET_BEACONS.map((b, i) => (
                    <button
                      key={b.id}
                      onClick={() => { setBeaconIdx(i); setBuildFeedback(null); setBeamPulse(false); }}
                      className={`chip-btn ${beaconIdx === i ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                    >
                      {lockedBeacons[i] ? '✓ ' : ''}{`P(${b.x},${b.y})`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lab-controls-strip">
                <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>Your Slope m:</span>
                {[-2, -1, 0, 1, 2].map(val => (
                  <button
                    key={val}
                    onClick={() => { setBuildM(val); setBuildFeedback(null); setBeamPulse(false); }}
                    className={`chip-btn ${buildM === val ? 'active' : ''}`}
                  >{val}</button>
                ))}
                <span style={{ fontWeight: 800, fontSize: '0.88rem', marginLeft: 8 }}>Intercept c:</span>
                <button className="chip-btn" onClick={() => { setBuildC(c => Math.max(-8, c - 1)); setBuildFeedback(null); }}>-</button>
                <span style={{ fontWeight: 900, color: '#ffd54f', minWidth: 24, textAlign: 'center' }}>{buildC}</span>
                <button className="chip-btn" onClick={() => { setBuildC(c => Math.min(8, c + 1)); setBuildFeedback(null); }}>+</button>
              </div>

              <div className="lab-two-col">
                {(() => {
                  const pA = lineEndpoints(1, 1);
                  const pB = lineEndpoints(buildM, buildC);
                  return (
                    <div className="interactive-svg-stage" style={{ padding: 10 }}>
                      <svg width="280" height="210" viewBox="0 0 280 210" style={{ maxWidth: '100%', height: 'auto' }}>
                        {renderCoordGridLines('cqBuildClip')}
                        <g clipPath="url(#cqBuildClip)">
                          <line x1={pA.x1} y1={pA.y1} x2={pA.x2} y2={pA.y2} stroke="#00e5ff" strokeWidth="3.2" />
                          <line x1={pB.x1} y1={pB.y1} x2={pB.x2} y2={pB.y2} stroke="#ffd54f" strokeWidth="3.2" />
                          {buildRes.status === 'intersect' && (
                            <circle cx={mapX(buildRes.x)} cy={mapY(buildRes.y)} r="5" fill="#ffd54f" stroke="#ffffff" strokeWidth="1.5" />
                          )}
                        </g>
                        {/* Clickable lattice grid */}
                        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(gxVal =>
                          [-4, -2, 0, 1, 2, 3, 4].map(gyVal => (
                            <circle
                              key={`${gxVal}_${gyVal}`}
                              cx={mapX(gxVal)}
                              cy={mapY(gyVal)}
                              r="6"
                              fill="transparent"
                              style={{ cursor: 'pointer' }}
                              onClick={() => handleBuildGridClick(gxVal, gyVal)}
                            >
                              <title>({gxVal}, {gyVal})</title>
                            </circle>
                          ))
                        )}
                        <g onClick={() => handleBuildGridClick(activeBeacon.x, activeBeacon.y)} style={{ cursor: 'pointer' }}>
                          <circle cx={mapX(activeBeacon.x)} cy={mapY(activeBeacon.y)} r={beamPulse ? 16 : 11} fill="rgba(0,230,118,0.28)" stroke="#00e676" strokeWidth="2.2" className="lab-pulse-ring" />
                          <circle cx={mapX(activeBeacon.x)} cy={mapY(activeBeacon.y)} r="4.5" fill="#00e676" />
                          <text x={mapX(activeBeacon.x) + 12} y={mapY(activeBeacon.y) - 8} fill="#00e676" fontSize="11" fontWeight="900">
                            {`(${activeBeacon.x}, ${activeBeacon.y})`}
                          </text>
                        </g>
                      </svg>
                    </div>
                  );
                })()}

                <div className="formula-panel-card">
                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#00e5ff' }}>Path A</span>
                    <span className="formula-value">y = x + 1</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#ffd54f' }}>Your Path B</span>
                    <span className="formula-symbolic">{formatLineEq(buildM, buildC)}</span>
                  </div>
                  <div className="formula-row highlight-row">
                    <span className="formula-label">At x = {activeBeacon.x}</span>
                    <span className="formula-value">
                      y = {buildM * activeBeacon.x + buildC} (Goal: {activeBeacon.y})
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Tip: Click directly on the glowing beacon on the grid or tune m and c!
                  </p>
                  <button className="btn btn-primary" onClick={handleTestTargetLine}>
                    🎯 Fire Lock Beam!
                  </button>
                </div>
              </div>
              <FeedbackBanner feedback={buildFeedback} />
            </div>
          )}

          {/* ==================== STATION 2 ACTIVITY 2: PERPENDICULAR BRIDGE ==================== */}
          {station === 2 && currentActivity.type === 'build_perp' && (() => {
            const pA = lineEndpoints(2, 0);
            const pB = lineEndpoints(bridgeM, 0);
            const deg = angleBetween(2, bridgeM);
            const prod = Number((2 * bridgeM).toFixed(2));
            const gaugePct = Math.max(4, Math.min(96, ((prod + 4) / 8) * 100));
            const targetPct = ((-1 + 4) / 8) * 100;

            return (
              <div className="lab-stage-frame">
                <div className="lab-hud-bar">
                  <span className={`lab-hud-pill ${completedActs[2][1] ? 'is-complete' : ''}`}>
                    📐 Crossing Angle: {deg}° {deg === 90 ? '(Perpendicular ⊥!)' : '(Needs 90°)'}
                  </span>
                  <span className="lab-hud-pill">
                    m₁ × m₂ = {prod}
                  </span>
                </div>

                <div className="lab-controls-strip">
                  <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>Pick Bridge Slope m₂:</span>
                  {PERP_CHOICES.map(ch => (
                    <button
                      key={ch.label}
                      onClick={() => { setBridgeM(ch.val); setBridgeFeedback(null); }}
                      className={`chip-btn ${bridgeM === ch.val ? 'active' : ''}`}
                    >{ch.label}</button>
                  ))}
                </div>

                <div className="lab-two-col">
                  <div className="interactive-svg-stage" style={{ padding: 10 }}>
                    <svg width="280" height="210" viewBox="0 0 280 210" style={{ maxWidth: '100%', height: 'auto' }}>
                      {renderCoordGridLines('cqPerpClip')}
                      <g clipPath="url(#cqPerpClip)">
                        <line x1={pA.x1} y1={pA.y1} x2={pA.x2} y2={pA.y2} stroke="rgba(0,229,255,0.28)" strokeWidth="14" />
                        <line x1={pA.x1} y1={pA.y1} x2={pA.x2} y2={pA.y2} stroke="#00e5ff" strokeWidth="3.5" />
                        <line
                          x1={pB.x1}
                          y1={pB.y1}
                          x2={pB.x2}
                          y2={pB.y2}
                          stroke={deg === 90 ? '#00e676' : '#ffd54f'}
                          strokeWidth={bridgeTesting ? '6' : '4'}
                        />
                        {deg === 90 && (
                          <g transform="translate(140, 105) rotate(-63.43)">
                            <rect x="0" y="-15" width="15" height="15" fill="rgba(0,230,118,0.35)" stroke="#00e676" strokeWidth="2.2" />
                          </g>
                        )}
                      </g>
                      <circle cx="140" cy="105" r="5" fill="#ffffff" />
                      <text x="258" y="28" fill={deg === 90 ? '#00e676' : '#ff8a65'} fontSize="15" fontWeight="900" textAnchor="end">{deg}°</text>
                    </svg>
                  </div>

                  <div className="formula-panel-card">
                    <div className="formula-row">
                      <span className="formula-label" style={{ color: '#00e5ff' }}>Canal Slope m₁</span>
                      <span className="formula-value">2</span>
                    </div>
                    <div className="formula-row">
                      <span className="formula-label" style={{ color: '#ffd54f' }}>Bridge Slope m₂</span>
                      <span className="formula-symbolic">{bridgeM}</span>
                    </div>
                    <div className="formula-row highlight-row">
                      <span className="formula-label">Product m₁ × m₂</span>
                      <span className="formula-value" style={{ color: prod === -1 ? '#00e676' : '#ff8a65' }}>
                        {prod} (Goal: -1)
                      </span>
                    </div>

                    {/* Visual Slope-Product Gauge */}
                    <div style={{ padding: '6px 2px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                        <span>-4</span>
                        <span style={{ color: '#00e676', fontWeight: 900 }}>Goal: -1</span>
                        <span>+4</span>
                      </div>
                      <div style={{ position: 'relative', height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.1)' }}>
                        <div style={{ position: 'absolute', left: `${targetPct - 3}%`, width: '6%', height: '100%', background: 'rgba(0,230,118,0.55)', borderRadius: 99 }} />
                        <div style={{ position: 'absolute', left: `calc(${gaugePct}% - 7px)`, top: -3, width: 16, height: 16, borderRadius: '50%', background: prod === -1 ? '#00e676' : '#ffd54f', border: '2px solid #fff', transition: 'left 0.25s ease' }} />
                      </div>
                    </div>

                    <button className="btn btn-primary" onClick={handleTestBridge}>
                      📐 Run Bridge Stress Test!
                    </button>
                  </div>
                </div>
                <FeedbackBanner feedback={bridgeFeedback} />
              </div>
            );
          })()}

          {/* ==================== STATION 2 ACTIVITY 3: BREAK-EVEN SIMULATOR ==================== */}
          {station === 2 && currentActivity.type === 'build_breakeven' && (() => {
            const cost = 2 * fairX + 12;
            const rev = 5 * fairX;
            const profit = rev - cost;
            // Quadrant mapping: x in [0..8], $ in [0..40]
            const sx = (x) => 36 + x * 27;
            const sy = (dollars) => 176 - dollars * 3.8;

            return (
              <div className="lab-stage-frame">
                <div className="lab-hud-bar">
                  <span className={`lab-hud-pill ${completedActs[2][2] ? 'is-complete' : ''}`}>
                    ⚖️ Items Sold: x = {fairX} · {profit === 0 ? 'BREAK-EVEN!' : profit > 0 ? `+$${profit} Profit` : `-$${Math.abs(profit)} Loss`}
                  </span>
                  <button
                    onClick={() => {
                      if (!sweepingSales) setFairX(0);
                      setSweepingSales(s => !s);
                    }}
                    className={`chip-btn ${sweepingSales ? 'active' : ''}`}
                  >
                    {sweepingSales ? '⏸ Pause Sales' : '▶ Auto-Simulate Sales (0→8)'}
                  </button>
                </div>

                <div className="lab-controls-strip">
                  <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>Items Sold (x):</span>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(val => (
                    <button
                      key={val}
                      onClick={() => { setSweepingSales(false); setFairX(val); setFairFeedback(null); }}
                      className={`chip-btn ${fairX === val ? 'active' : ''}`}
                      style={{ padding: '5px 11px' }}
                    >{val}</button>
                  ))}
                </div>

                <div className="lab-two-col">
                  <div className="interactive-svg-stage" style={{ padding: 10 }}>
                    <svg width="280" height="200" viewBox="0 0 280 200" style={{ maxWidth: '100%', height: 'auto' }}>
                      {/* Loss Zone & Profit Zone polygons */}
                      <polygon
                        points={`${sx(0)},${sy(12)} ${sx(4)},${sy(20)} ${sx(0)},${sy(0)}`}
                        fill="rgba(255, 138, 101, 0.16)"
                      />
                      <polygon
                        points={`${sx(4)},${sy(20)} ${sx(8)},${sy(40)} ${sx(8)},${sy(28)}`}
                        fill="rgba(0, 230, 118, 0.16)"
                      />
                      <line x1="36" y1="176" x2="260" y2="176" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                      <line x1="36" y1="16" x2="36" y2="176" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                      {[2, 4, 6, 8].map(tx => (
                        <text key={tx} x={sx(tx)} y="191" fill="rgba(255,255,255,0.6)" fontSize="9.5" textAnchor="middle">{tx}</text>
                      ))}
                      {[10, 20, 30, 40].map(ty => (
                        <text key={ty} x="30" y={sy(ty) + 3} fill="rgba(255,255,255,0.55)" fontSize="8.5" textAnchor="end">${ty}</text>
                      ))}
                      <text x="44" y="28" fill="#00e676" fontSize="11" fontWeight="900">Revenue: R = 5x</text>
                      <text x="44" y="42" fill="#ff8a65" fontSize="11" fontWeight="900">Cost: C = 2x + 12</text>

                      <line x1={sx(0)} y1={sy(12)} x2={sx(8)} y2={sy(28)} stroke="#ff8a65" strokeWidth="3.5" />
                      <line x1={sx(0)} y1={sy(0)} x2={sx(8)} y2={sy(40)} stroke="#00e676" strokeWidth="3.5" />
                      <line x1={sx(fairX)} y1="18" x2={sx(fairX)} y2="176" stroke="#ffd54f" strokeWidth="2" strokeDasharray="4 3" />
                      <circle cx={sx(fairX)} cy={sy(cost)} r="5" fill="#ff8a65" stroke="#ffffff" strokeWidth="1.5" />
                      <circle cx={sx(fairX)} cy={sy(rev)} r="5" fill="#00e676" stroke="#ffffff" strokeWidth="1.5" />
                      {fairX === 4 && (
                        <circle cx={sx(4)} cy={sy(20)} r="11" fill="rgba(255,213,79,0.28)" stroke="#ffd54f" strokeWidth="2.5" className="lab-pulse-ring" />
                      )}
                    </svg>
                  </div>

                  <div className="formula-panel-card">
                    <div className="formula-row">
                      <span className="formula-label" style={{ color: '#ff8a65' }}>Cost (2x + 12)</span>
                      <span className="formula-value">${cost}</span>
                    </div>
                    <div className="formula-row">
                      <span className="formula-label" style={{ color: '#00e676' }}>Revenue (5x)</span>
                      <span className="formula-value">${rev}</span>
                    </div>
                    <div className="formula-row highlight-row">
                      <span className="formula-label">Enter Break-Even (x, $)</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          type="number"
                          className="interactive-text-input"
                          placeholder="x"
                          value={beXInput}
                          onChange={e => setBeXInput(e.target.value)}
                          style={{ width: 56, textAlign: 'center' }}
                        />
                        <input
                          type="number"
                          className="interactive-text-input"
                          placeholder="$"
                          value={beDollarInput}
                          onChange={e => setBeDollarInput(e.target.value)}
                          style={{ width: 66, textAlign: 'center' }}
                        />
                      </div>
                    </div>
                    <button className="btn btn-primary" onClick={handleTestBreakEven}>
                      ⚖️ Lock Break-Even Point!
                    </button>
                  </div>
                </div>
                <FeedbackBanner feedback={fairFeedback} />
              </div>
            );
          })()}

          {/* ==================== STATION 3: LIVE-REACTIVE INVERSE SOLVER ==================== */}
          {station === 3 && (() => {
            const parsedGuess = parseNumOrFraction(reverseAnswer);
            const hasGuess = Number.isFinite(parsedGuess);

            return (
              <div className="lab-stage-frame">
                <div className="lab-hud-bar">
                  <span className={`lab-hud-pill ${completedActs[3][actIdx] ? 'is-complete' : ''}`}>
                    🧩 Challenge {actIdx + 1} of 3 · {completedActs[3][actIdx] ? 'Solved ✓' : 'Live Algebra Preview'}
                  </span>
                  <span className="lab-hud-pill">
                    Solve for {currentActivity.ask}
                  </span>
                </div>

                <div className="lab-two-col">
                  <div className="interactive-svg-stage" style={{ padding: 10 }}>
                    {currentActivity.type === 'inv_intercept' && (() => {
                      const gx = (x) => 92 + x * 14;
                      const gy = (y) => 172 - y * 14;
                      const cVal = hasGuess ? Math.max(-5, Math.min(14, parsedGuess)) : 6;
                      return (
                        <svg width="280" height="210" viewBox="0 0 280 210" style={{ maxWidth: '100%', height: 'auto' }}>
                          <defs><clipPath id="cqInv1Clip"><rect x="12" y="10" width="256" height="190" rx="8" /></clipPath></defs>
                          <line x1="12" y1={gy(0)} x2="268" y2={gy(0)} stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
                          <line x1={gx(0)} y1="10" x2={gx(0)} y2="200" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
                          <g clipPath="url(#cqInv1Clip)">
                            {/* Path A: y = 2x + 1 */}
                            <line x1={gx(-2)} y1={gy(-3)} x2={gx(6)} y2={gy(13)} stroke="#00e5ff" strokeWidth="3.5" />
                            {/* Reactive Path B: y = -x + c */}
                            <line x1={gx(-4)} y1={gy(4 + cVal)} x2={gx(10)} y2={gy(-10 + cVal)} stroke="#ffd54f" strokeWidth="3.5" />
                            <circle cx={gx(0)} cy={gy(cVal)} r="4.5" fill="#ffd54f" stroke="#0a0a2e" strokeWidth="1.5" />
                          </g>
                          <circle cx={gx(3)} cy={gy(7)} r="10" fill="rgba(255,64,129,0.28)" className="lab-pulse-ring" />
                          <circle cx={gx(3)} cy={gy(7)} r="5" fill="#ffffff" stroke="#ff4081" strokeWidth="2.5" />
                          <text x={gx(3) + 12} y={gy(7) - 5} fill="#ff4081" fontSize="11.5" fontWeight="900">Target P(3, 7)</text>
                          <text x="18" y="26" fill="#00e5ff" fontSize="10.5" fontWeight="900">Path A: y = 2x + 1</text>
                          <text x="18" y="42" fill="#ffd54f" fontSize="10.5" fontWeight="900">
                            Path B: y = -x + {hasGuess ? parsedGuess : '?'}
                          </text>
                        </svg>
                      );
                    })()}

                    {currentActivity.type === 'inv_angle' && (() => {
                      const liveDeg = hasGuess ? Number((3 * parsedGuess + 15).toFixed(1)) : '?';
                      const matched = hasGuess && Math.abs(3 * parsedGuess + 15 - 105) < 0.05;
                      return (
                        <svg width="280" height="210" viewBox="0 0 280 210" style={{ maxWidth: '100%', height: 'auto' }}>
                          <line x1="24" y1="105" x2="256" y2="105" stroke="rgba(0,229,255,0.28)" strokeWidth="22" />
                          <line x1="24" y1="105" x2="256" y2="105" stroke="#00e5ff" strokeWidth="3.5" />
                          <line x1="76" y1="20" x2="204" y2="190" stroke="rgba(255,213,79,0.24)" strokeWidth="22" />
                          <line x1="76" y1="20" x2="204" y2="190" stroke="#ffd54f" strokeWidth="3.5" />
                          <circle cx="140" cy="105" r="5.5" fill="#ffffff" />
                          <text x="176" y="84" fill="#00e5ff" fontSize="14" fontWeight="900">105°</text>
                          <text x="108" y="138" fill={matched ? '#00e676' : '#ff4081'} fontSize="13.5" fontWeight="900" textAnchor="end">
                            (3x+15)° = {liveDeg}°
                          </text>
                        </svg>
                      );
                    })()}

                    {currentActivity.type === 'inv_parallel' && (() => {
                      const gx = (x) => 140 + x * 14;
                      const gy = (y) => 122 - y * 11;
                      const mVal = hasGuess ? parsedGuess : -0.5;
                      const isSafe = Math.abs(mVal - 1.5) < 0.01;
                      const crossX = !isSafe ? 9 / (1.5 - mVal) : null;
                      const crossY = crossX !== null ? 1.5 * crossX - 4 : null;

                      return (
                        <svg width="280" height="210" viewBox="0 0 280 210" style={{ maxWidth: '100%', height: 'auto' }}>
                          <defs><clipPath id="cqInv3Clip"><rect x="12" y="10" width="256" height="190" rx="8" /></clipPath></defs>
                          <line x1="12" y1={gy(0)} x2="268" y2={gy(0)} stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                          <line x1={gx(0)} y1="10" x2={gx(0)} y2="200" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                          <g clipPath="url(#cqInv3Clip)">
                            <line x1={gx(-7)} y1={gy(1.5 * -7 - 4)} x2={gx(8)} y2={gy(1.5 * 8 - 4)} stroke="#00e5ff" strokeWidth="4" />
                            <line
                              x1={gx(-7)}
                              y1={gy(mVal * -7 + 5)}
                              x2={gx(8)}
                              y2={gy(mVal * 8 + 5)}
                              stroke={isSafe ? '#00e676' : '#ffd54f'}
                              strokeWidth="4"
                              strokeDasharray={isSafe ? undefined : '7 4'}
                            />
                            {!isSafe && crossX !== null && Math.abs(crossX) < 10 && (
                              <>
                                <circle cx={gx(crossX)} cy={gy(crossY)} r="10" fill="rgba(255,64,129,0.35)" className="lab-pulse-ring" />
                                <circle cx={gx(crossX)} cy={gy(crossY)} r="4.5" fill="#ff4081" stroke="#fff" strokeWidth="2" />
                              </>
                            )}
                          </g>
                          <text x="18" y="25" fill="#00e5ff" fontSize="10.5" fontWeight="900">Track A: y = 1.5x - 4</text>
                          <text x="18" y="41" fill={isSafe ? '#00e676' : '#ff8a65'} fontSize="10.5" fontWeight="900">
                            {isSafe ? '🛡 SAFE PARALLEL (m = 1.5)' : `⚠ COLLISION ALERT (m = ${hasGuess ? mVal : '?'})`}
                          </text>
                        </svg>
                      );
                    })()}
                  </div>

                  <div className="formula-panel-card">
                    <div className="formula-row highlight-row">
                      <span className="formula-label">Target Unknown</span>
                      <span className="formula-symbolic">{currentActivity.ask}</span>
                    </div>

                    {currentActivity.type === 'inv_intercept' && (
                      <div className="formula-row">
                        <span className="formula-label">Your Path B at x = 3</span>
                        <span className="formula-value">
                          {hasGuess ? `y = -3 + (${parsedGuess}) = ${Number((-3 + parsedGuess).toFixed(2))}` : 'Type c below'}
                        </span>
                      </div>
                    )}
                    {currentActivity.type === 'inv_angle' && (
                      <div className="formula-row">
                        <span className="formula-label">Opposite Equation</span>
                        <span className="formula-value">3x + 15 = 105°</span>
                      </div>
                    )}
                    {currentActivity.type === 'inv_parallel' && (
                      <div className="formula-row">
                        <span className="formula-label">Parallel Condition</span>
                        <span className="formula-value">m₂ must equal m₁ (1.5)</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        className="interactive-text-input"
                        placeholder={`Enter ${currentActivity.ask}`}
                        value={reverseAnswer}
                        onChange={e => setReverseAnswer(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleReverseCheck()}
                        style={{ padding: '10px 14px', flex: 1, minWidth: 130, textAlign: 'center', fontSize: '1rem' }}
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
            );
          })()}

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

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button
                className="btn btn-primary"
                disabled={station === 3 && actIdx === 2 && !allStationsDone}
                onClick={() => {
                  if (actIdx < 2) setActIdx(i => i + 1);
                  else if (station < 3) { setStation(s => s + 1); setActIdx(0); }
                  else if (allStationsDone) onNext();
                }}
              >
                <span>
                  {station === 3 && actIdx === 2
                    ? (allStationsDone ? 'Enter Practice Phase' : 'Complete All 3 Stations First')
                    : actIdx === 2
                    ? `Go to Station ${station + 1}`
                    : 'Next Activity'}
                </span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Station Completion Bar */}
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
                  : `${completedStations.filter(Boolean).length}/3 Stations completed. Complete all 3 labs inside each station to unlock Practice.`}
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
