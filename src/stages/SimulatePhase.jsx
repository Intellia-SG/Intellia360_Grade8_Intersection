import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RoboMascot } from '../components/Mascot.jsx';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { HintPanel, FeedbackBanner } from '../components/ui/CommonUI.jsx';
import { narrate, stopNarration, preloadNarration } from '../utils/audio.js';
import { simulateActivityNarration, simulateSuccessNarration } from '../utils/narration.js';

const STATIONS = [
  {
    id: 1,
    icon: "🔮",
    tag: "Station 1 · Interactive Venn",
    name: "Interactive Venn Lab",
    desc: "Explore Set A, Set B, A ∩ B & special cases"
  },
  {
    id: 2,
    icon: "🎯",
    tag: "Station 2 · Learn by Doing",
    name: "Learn by Doing",
    desc: "Drag & drop, complete sets & find A ∩ B"
  },
  {
    id: 3,
    icon: "🏆",
    tag: "Station 3 · Challenge Zone",
    name: "Challenge Zone",
    desc: "Easy, Medium & Hard intersection challenges"
  }
];

const STATION_ACTIVITIES = {
  1: [
    {
      id: 1,
      title: "Cricket & Football Explorer",
      desc: "Click Show Set A, Show Set B, or Show Intersection — and click any student name to see whether they belong to BOTH clubs!",
      type: "venn_cricket"
    },
    {
      id: 2,
      title: "Build Club Venn (Music ∩ Dance)",
      desc: "Toggle students between Music (A) and Dance (B) to see elements move into the exact Venn region, then verify n(A ∩ B) and n(A ∪ B)!",
      type: "venn_builder"
    },
    {
      id: 3,
      title: "Disjoint & Subset Cases",
      desc: "Compare Normal Overlap, Disjoint Sets (no common elements), and Subsets (A ⊂ B) — then answer the quick check!",
      type: "venn_cases"
    }
  ],
  2: [
    {
      id: 1,
      title: "Drag & Sort into Venn Regions",
      desc: "Pizza (A) = {Aarav, Kabir, Meera, Tanya} and Burgers (B) = {Kabir, Tanya, Dev, Nisha}. Drag or tap each student into the correct Venn region!",
      type: "drag_sort"
    },
    {
      id: 2,
      title: "Complete the Missing Set B",
      desc: "Given Set A = {2, 4, 6, 8}, build Set B by picking numbers so that the intersection is exact: A ∩ B = {4, 8}!",
      type: "complete_set"
    },
    {
      id: 3,
      title: "Find A ∩ B (School Library)",
      desc: "Storybooks (A) = {Sana, Rohan, Vivaan, Diya} and Comics (B) = {Vivaan, Diya, Arjun, Ira}. Select ONLY the students in A ∩ B!",
      type: "find_common"
    }
  ],
  3: [
    {
      id: 1,
      title: "Easy · Small Number Sets",
      desc: "Given Set A = {1, 3, 5, 7} and Set B = {2, 3, 5, 8}. Select the elements belonging to A ∩ B and submit!",
      type: "chal_easy",
      options: ["{3, 5}", "{1, 2, 3, 5}", "{1, 7}", "{2, 8}"],
      correctIdx: 0,
      explanation: "Look for numbers present in BOTH lists: 3 and 5 appear in Set A and Set B, so A ∩ B = {3, 5}."
    },
    {
      id: 2,
      title: "Medium · Multi-Element Venn",
      desc: "Inspect the multi-element Venn diagram for Set P and Set Q. Which set represents P ∩ Q?",
      type: "chal_medium",
      options: ["{10, 20}", "{4, 8, 12}", "{5, 15, 25}", "{4, 8, 10, 12, 20}"],
      correctIdx: 0,
      explanation: "Only the elements sitting inside the overlapping center region belong to both sets: P ∩ Q = {10, 20}."
    },
    {
      id: 3,
      title: "Hard · Real-Life Word Problem",
      desc: "In a Grade 8 class of 30 students, 18 like Cricket, 15 like Football, and 3 like neither. How many students like BOTH Cricket and Football?",
      type: "chal_hard",
      options: ["4 students", "6 students", "9 students", "12 students"],
      correctIdx: 1,
      explanation: "30 - 3 = 27 students like at least one sport. Since 18 + 15 = 33 counts the overlap twice, BOTH = 33 - 27 = 6 students!"
    }
  ]
};

const CRICKET_STUDENTS = [
  { name: 'Rahul', inA: true, inB: false, x: 74, y: 84 },
  { name: 'Sneha', inA: true, inB: false, x: 74, y: 120 },
  { name: 'Priya', inA: true, inB: true, x: 140, y: 86 },
  { name: 'Aman', inA: true, inB: true, x: 140, y: 118 },
  { name: 'Riya', inA: false, inB: true, x: 206, y: 84 },
  { name: 'Karan', inA: false, inB: true, x: 206, y: 120 }
];

const INITIAL_MUSIC_DANCE = [
  { name: "Neha", inA: true, inB: false },
  { name: "Pooja", inA: true, inB: true },
  { name: "Aditya", inA: true, inB: false },
  { name: "Sam", inA: true, inB: true },
  { name: "Kunal", inA: false, inB: true },
  { name: "Tara", inA: false, inB: true }
];

const FOOD_STUDENTS = [
  { name: 'Aarav', expected: 'onlyA' },
  { name: 'Kabir', expected: 'both' },
  { name: 'Meera', expected: 'onlyA' },
  { name: 'Tanya', expected: 'both' },
  { name: 'Dev', expected: 'onlyB' },
  { name: 'Nisha', expected: 'onlyB' }
];

const LIBRARY_CANDIDATES = ['Sana', 'Rohan', 'Vivaan', 'Diya', 'Arjun', 'Ira'];
const LIBRARY_COMMON = ['Vivaan', 'Diya'];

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

  // Station 1.1: Cricket & Football Venn
  const [vennFilter, setVennFilter] = useState('none'); // 'none' | 'A' | 'B' | 'both'
  const [clickedStudent, setClickedStudent] = useState(null);

  // Station 1.2: Club Venn Builder
  const [members, setMembers] = useState(INITIAL_MUSIC_DANCE);
  const [selectedVennRegion, setSelectedVennRegion] = useState('both');
  const [vennInterInput, setVennInterInput] = useState('');
  const [vennUnionInput, setVennUnionInput] = useState('');
  const [builderFeedback, setBuilderFeedback] = useState(null);

  // Station 1.3: Disjoint & Subset Cases
  const [specialCase, setSpecialCase] = useState('overlap'); // 'overlap' | 'disjoint' | 'subset'
  const [caseAnswer, setCaseAnswer] = useState(null);
  const [caseFeedback, setCaseFeedback] = useState(null);

  // Station 2.1: Drag & Sort into Venn Regions
  const [placements, setPlacements] = useState({}); // { name: 'onlyA' | 'both' | 'onlyB' }
  const [activeCard, setActiveCard] = useState(null);
  const [dragFeedback, setDragFeedback] = useState(null);

  // Station 2.2: Complete Missing Set B
  const [pickedB, setPickedB] = useState([]);
  const [completeFeedback, setCompleteFeedback] = useState(null);

  // Station 2.3: Find A ∩ B
  const [pickedLib, setPickedLib] = useState([]);
  const [libFeedback, setLibFeedback] = useState(null);

  // Station 3: Challenge Zone (Easy, Medium, Hard)
  const [chalSelected, setChalSelected] = useState({ 0: null, 1: null, 2: null });
  const [chalFeedback, setChalFeedback] = useState({ 0: null, 1: null, 2: null });
  const [showHint, setShowHint] = useState(false);

  const currentActivity = STATION_ACTIVITIES[station][actIdx];
  const allStationsDone = completedStations.every(Boolean);

  useEffect(() => {
    setShowHint(false);
    const segs = simulateActivityNarration(station, actIdx);
    if (segs.length) narrate(segs, !muted);
    if (actIdx < 2) preloadNarration(simulateActivityNarration(station, actIdx + 1));
    return () => stopNarration();
  }, [station, actIdx, muted]);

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

  // Handlers for Station 1.1
  const handleSelectCricketStudent = (stu) => {
    setClickedStudent(stu);
    if (stu.inA && stu.inB) {
      setVennFilter('both');
    }
  };

  // Handlers for Station 1.2
  const handleToggleMember = (idx, group) => {
    setBuilderFeedback(null);
    setMembers(prev => prev.map((m, i) => (i === idx ? { ...m, [group]: !m[group] } : m)));
  };

  const handleVerifyBuilder = () => {
    const bothCount = members.filter(m => m.inA && m.inB).length;
    const unionCount = members.filter(m => m.inA || m.inB).length;
    const iVal = parseInt(vennInterInput, 10);
    const uVal = parseInt(vennUnionInput, 10);
    if (iVal === bothCount && uVal === unionCount) {
      setBuilderFeedback({
        success: true,
        text: `Excellent! You found the common elements: n(A ∩ B) = ${bothCount} and total union n(A ∪ B) = ${unionCount}.`
      });
      narrate(simulateSuccessNarration('sim'), !muted);
      markActivityDone(1, 1);
    } else {
      setBuilderFeedback({
        success: false,
        text: "Not quite! Count how many students sit in the gold overlapping middle (A ∩ B) and how many are inside either circle."
      });
    }
  };

  // Handlers for Station 1.3
  const handleCheckCase = (idx) => {
    setCaseAnswer(idx);
    if (idx === 0) {
      setCaseFeedback({
        success: true,
        text: "Excellent! Disjoint sets share zero elements, so their intersection is the empty set ∅."
      });
      narrate(simulateSuccessNarration('sim'), !muted);
      markActivityDone(1, 2);
    } else {
      setCaseFeedback({
        success: false,
        text: "Not quite! Check the Disjoint diagram — the circles do not touch at all, so they have zero common elements."
      });
    }
  };

  // Handlers for Station 2.1 (Drag & Drop + Click-to-Place)
  const placeStudent = (name, zone) => {
    if (!name) return;
    setPlacements(prev => ({ ...prev, [name]: zone }));
    setActiveCard(null);
    setDragFeedback(null);
  };

  const handleCheckSort = () => {
    if (Object.keys(placements).length < FOOD_STUDENTS.length) {
      setDragFeedback({ success: false, text: "Place all 6 students into a Venn region first!" });
      return;
    }
    const allCorrect = FOOD_STUDENTS.every(s => placements[s.name] === s.expected);
    if (allCorrect) {
      setDragFeedback({ success: true, text: "Excellent! You found the common elements (Kabir and Tanya belong to Pizza ∩ Burgers)." });
      narrate(simulateSuccessNarration('target'), !muted);
      markActivityDone(2, 0);
    } else {
      setDragFeedback({ success: false, text: "Not quite! Look for the elements present in BOTH sets." });
    }
  };

  const handleResetSort = () => {
    setPlacements({});
    setActiveCard(null);
    setDragFeedback(null);
  };

  // Handlers for Station 2.2 (Complete Missing Set B)
  const toggleBNum = (n) => {
    setCompleteFeedback(null);
    setPickedB(prev => (prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n]));
  };

  const handleCheckSetB = () => {
    const setA = [2, 4, 6, 8];
    const common = pickedB.filter(n => setA.includes(n)).sort((a, b) => a - b);
    const hasExtraFromNonA = pickedB.some(n => !setA.includes(n));
    if (common.length === 2 && common[0] === 4 && common[1] === 8 && pickedB.length >= 2) {
      setCompleteFeedback({
        success: true,
        text: hasExtraFromNonA
          ? "Excellent! You found the common elements — A ∩ B = {4, 8}!"
          : "Excellent! You found the common elements — A ∩ B = {4, 8}!"
      });
      narrate(simulateSuccessNarration('target'), !muted);
      markActivityDone(2, 1);
    } else {
      setCompleteFeedback({
        success: false,
        text: "Not quite! Make sure Set B includes 4 and 8, and does NOT include 2 or 6 (otherwise A ∩ B changes!)."
      });
    }
  };

  // Handlers for Station 2.3 (Find A ∩ B)
  const toggleLib = (name) => {
    setLibFeedback(null);
    setPickedLib(prev => (prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]));
  };

  const handleCheckLib = () => {
    const ok = pickedLib.length === LIBRARY_COMMON.length && LIBRARY_COMMON.every(n => pickedLib.includes(n));
    if (ok) {
      setLibFeedback({ success: true, text: "Excellent! You found the common elements: Storybooks ∩ Comics = {Vivaan, Diya}." });
      narrate(simulateSuccessNarration('target'), !muted);
      markActivityDone(2, 2);
    } else {
      setLibFeedback({ success: false, text: "Not quite! Look for the elements present in BOTH sets." });
    }
  };

  // Handlers for Station 3 (Challenge Zone)
  const handleSubmitChallenge = () => {
    const chosen = chalSelected[actIdx];
    if (chosen === null) {
      setChalFeedback(prev => ({
        ...prev,
        [actIdx]: { success: false, text: "Select an answer option first, then click Submit Answer!" }
      }));
      return;
    }
    const isOk = chosen === currentActivity.correctIdx;
    if (isOk) {
      setChalFeedback(prev => ({
        ...prev,
        [actIdx]: { success: true, text: `🎉 Correct! ${currentActivity.explanation}` }
      }));
      narrate(simulateSuccessNarration('sim'), !muted);
      markActivityDone(3, actIdx);
    } else {
      setChalFeedback(prev => ({
        ...prev,
        [actIdx]: { success: false, text: `Not quite! Look closely at the sets and try again — or use the Hint below.` }
      }));
    }
  };

  const stationDoneActsCount = completedActs[station].filter(Boolean).length;

  return (
    <div className="phase-container simulate-phase-curious">
      <div className="glass-card simulate-main-card">
        {/* Top Bar with 3 Station Hub Cards */}
        <div className="simulate-phase-top-bar">
          <div>
            <span className="phase-tag">PHASE 3 — INTERACTIVE LAB &amp; CHALLENGES</span>
            <h2 className="simulate-main-title">The Intersection Lab</h2>
            <p className="simulate-tagline">
              Explore interactive Venn diagrams, practice by sorting sets, and conquer the Challenge Zone to unlock the Final Quiz!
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
                Station {station}: {stationDoneActsCount} / 3 Complete
              </span>
              <button
                className="chip-btn"
                onClick={replayAudio}
                disabled={muted}
                title="Replay Audio"
              >
                🔊 Listen
              </button>
            </div>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', fontWeight: 700, margin: 0 }}>
            {currentActivity.desc}
          </p>

          {/* ==================== STATION 1.1: CRICKET & FOOTBALL INTERACTIVE VENN ==================== */}
          {station === 1 && currentActivity.type === 'venn_cricket' && (
            <div className="lab-stage-frame">
              <div className="lab-hud-bar">
                <span className={`lab-hud-pill ${completedActs[1][0] ? 'is-complete' : ''}`}>
                  🏏 Viewing: {vennFilter === 'A' ? 'Set A (Cricket)' : vennFilter === 'B' ? 'Set B (Football)' : vennFilter === 'both' ? 'Intersection A ∩ B' : 'Full Venn Diagram'}
                </span>
                <span className="lab-hud-pill">
                  A ∩ B = &#123;Priya, Aman&#125;
                </span>
              </div>

              <div className="lab-controls-strip">
                <button
                  className={`chip-btn ${vennFilter === 'A' ? 'active' : ''}`}
                  onClick={() => setVennFilter('A')}
                >Show Set A (Cricket)</button>
                <button
                  className={`chip-btn ${vennFilter === 'B' ? 'active' : ''}`}
                  onClick={() => setVennFilter('B')}
                >Show Set B (Football)</button>
                <button
                  className={`chip-btn ${vennFilter === 'both' ? 'active' : ''}`}
                  onClick={() => {
                    setVennFilter('both');
                    narrate(simulateSuccessNarration('sim'), !muted);
                    markActivityDone(1, 0);
                  }}
                >✨ Show Intersection (A ∩ B)</button>
                <button
                  className="chip-btn"
                  onClick={() => { setVennFilter('none'); setClickedStudent(null); }}
                >↻ Reset</button>
              </div>

              <div className="lab-two-col">
                <div className="interactive-svg-stage" style={{ padding: 12 }}>
                  <svg width="280" height="205" viewBox="0 0 280 205" style={{ maxWidth: '100%', height: 'auto' }}>
                    <text x="80" y="22" fill="#38bdf8" fontSize="12.5" fontWeight="900" textAnchor="middle">Cricket (A)</text>
                    <text x="200" y="22" fill="#c084fc" fontSize="12.5" fontWeight="900" textAnchor="middle">Football (B)</text>

                    <circle
                      cx="104"
                      cy="104"
                      r="64"
                      fill={vennFilter === 'A' ? 'rgba(56,189,248,0.34)' : 'rgba(56,189,248,0.12)'}
                      stroke="#38bdf8"
                      strokeWidth={vennFilter === 'A' ? 3.8 : 2.2}
                    />
                    <circle
                      cx="176"
                      cy="104"
                      r="64"
                      fill={vennFilter === 'B' ? 'rgba(192,132,252,0.34)' : 'rgba(192,132,252,0.12)'}
                      stroke="#c084fc"
                      strokeWidth={vennFilter === 'B' ? 3.8 : 2.2}
                    />

                    {/* Animated Highlighted Overlap Lens */}
                    <path
                      d="M 140 51.2 A 64 64 0 0 1 140 156.8 A 64 64 0 0 1 140 51.2 Z"
                      fill={vennFilter === 'both' ? 'rgba(250,204,21,0.52)' : 'rgba(250,204,21,0.18)'}
                      stroke="#facc15"
                      strokeWidth={vennFilter === 'both' ? 3.8 : 2}
                    />
                    {vennFilter === 'both' && (
                      <circle cx="140" cy="104" r="28" fill="rgba(250,204,21,0.22)" className="lab-pulse-ring" />
                    )}

                    {/* Clickable Student Elements Inside Exact Regions */}
                    {CRICKET_STUDENTS.map(stu => {
                      const isBoth = stu.inA && stu.inB;
                      const isSelected = clickedStudent?.name === stu.name;
                      const dimmed =
                        (vennFilter === 'A' && !stu.inA) ||
                        (vennFilter === 'B' && !stu.inB) ||
                        (vennFilter === 'both' && !isBoth);

                      return (
                        <g
                          key={stu.name}
                          onClick={() => {
                            handleSelectCricketStudent(stu);
                            markActivityDone(1, 0);
                          }}
                          style={{ cursor: 'pointer', opacity: dimmed ? 0.35 : 1, transition: 'opacity 0.25s ease' }}
                        >
                          <rect
                            x={stu.x - 25}
                            y={stu.y - 11}
                            width="50"
                            height="21"
                            rx="10"
                            fill={isSelected ? '#facc15' : isBoth ? 'rgba(250,204,21,0.28)' : 'rgba(15,23,42,0.75)'}
                            stroke={isSelected ? '#ffffff' : isBoth ? '#facc15' : 'rgba(255,255,255,0.25)'}
                            strokeWidth="1.6"
                          />
                          <text
                            x={stu.x}
                            y={stu.y + 3.5}
                            fill={isSelected ? '#0a0a2e' : isBoth ? '#fef08a' : '#f1f5f9'}
                            fontSize="11"
                            fontWeight="900"
                            textAnchor="middle"
                          >{stu.name}</text>
                        </g>
                      );
                    })}

                    <text x="140" y="192" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">
                      Click any name inside the Venn diagram!
                    </text>
                  </svg>
                </div>

                <div className="formula-panel-card">
                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#38bdf8' }}>Set A (Cricket)</span>
                    <span className="formula-value">&#123;Rahul, Priya, Aman, Sneha&#125;</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#c084fc' }}>Set B (Football)</span>
                    <span className="formula-value">&#123;Priya, Aman, Riya, Karan&#125;</span>
                  </div>
                  <div className="formula-row highlight-row">
                    <span className="formula-label" style={{ color: '#facc15' }}>Intersection A ∩ B</span>
                    <span className="formula-symbolic">&#123;Priya, Aman&#125;</span>
                  </div>

                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: clickedStudent
                        ? clickedStudent.inA && clickedStudent.inB
                          ? 'rgba(0, 230, 118, 0.14)'
                          : 'rgba(255, 255, 255, 0.06)'
                        : 'rgba(0, 229, 255, 0.08)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      color: '#f1f5f9'
                    }}
                  >
                    {clickedStudent
                      ? clickedStudent.inA && clickedStudent.inB
                        ? `✓ ${clickedStudent.name} belongs to BOTH Cricket (A) and Football (B) → ${clickedStudent.name} ∈ A ∩ B!`
                        : `✕ ${clickedStudent.name} is only in ${clickedStudent.inA ? 'Cricket (A)' : 'Football (B)'}, NOT both → ${clickedStudent.name} ∉ A ∩ B.`
                      : 'Tip: Click "Show Intersection (A ∩ B)" or tap any student on the diagram for instant feedback!'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== STATION 1.2: LIVE VENN BUILDER ==================== */}
          {station === 1 && currentActivity.type === 'venn_builder' && (() => {
            const onlyA = members.filter(m => m.inA && !m.inB).map(m => m.name);
            const both = members.filter(m => m.inA && m.inB).map(m => m.name);
            const onlyB = members.filter(m => !m.inA && m.inB).map(m => m.name);
            const neither = members.filter(m => !m.inA && !m.inB).map(m => m.name);

            const regionLabels = {
              onlyA: { title: "Music Only (A \\ B)", list: onlyA },
              both: { title: "Intersection (A ∩ B)", list: both },
              onlyB: { title: "Dance Only (B \\ A)", list: onlyB }
            };
            const activeRegion = regionLabels[selectedVennRegion];

            const renderStacked = (list, x, color) => {
              if (!list.length) return <text x={x} y={108} fill={color} fontSize="13" fontWeight="900" textAnchor="middle">∅</text>;
              const step = Math.min(16, 72 / list.length);
              const y0 = 104 - ((list.length - 1) * step) / 2;
              return list.map((nm, i) => (
                <text key={nm} x={x} y={y0 + i * step} fill={color} fontSize="11.5" fontWeight="900" textAnchor="middle">{nm}</text>
              ));
            };

            return (
              <div className="lab-stage-frame">
                <div className="lab-hud-bar">
                  <span className={`lab-hud-pill ${completedActs[1][1] ? 'is-complete' : ''}`}>
                    🎵 Inspecting: {activeRegion.title}
                  </span>
                  <span className="lab-hud-pill">
                    Outside Both: {neither.length ? neither.join(', ') : 'None'}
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
                      <text x="74" y="22" fill="#38bdf8" fontSize="12.5" fontWeight="900" textAnchor="middle">Music (A)</text>
                      <text x="206" y="22" fill="#c084fc" fontSize="12.5" fontWeight="900" textAnchor="middle">Dance (B)</text>
                      <g onClick={() => setSelectedVennRegion('onlyA')} style={{ cursor: 'pointer' }}>
                        <circle cx="102" cy="105" r="64" fill={selectedVennRegion === 'onlyA' ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.12)'} stroke="#38bdf8" strokeWidth={selectedVennRegion === 'onlyA' ? 3.5 : 2.4} />
                        {renderStacked(onlyA, 66, '#e0f7fa')}
                      </g>
                      <g onClick={() => setSelectedVennRegion('onlyB')} style={{ cursor: 'pointer' }}>
                        <circle cx="178" cy="105" r="64" fill={selectedVennRegion === 'onlyB' ? 'rgba(192,132,252,0.28)' : 'rgba(192,132,252,0.12)'} stroke="#c084fc" strokeWidth={selectedVennRegion === 'onlyB' ? 3.5 : 2.4} />
                        {renderStacked(onlyB, 214, '#f3e8ff')}
                      </g>
                      <g onClick={() => setSelectedVennRegion('both')} style={{ cursor: 'pointer' }}>
                        <path d="M 140 53.6 A 64 64 0 0 1 140 156.4 A 64 64 0 0 1 140 53.6 Z" fill={selectedVennRegion === 'both' ? 'rgba(250,204,21,0.44)' : 'rgba(250,204,21,0.2)'} stroke="#facc15" strokeWidth="3" />
                        {renderStacked(both, 140, '#fef08a')}
                      </g>
                    </svg>
                  </div>

                  <div className="formula-panel-card">
                    <div className="formula-row highlight-row">
                      <span className="formula-label">{activeRegion.title}</span>
                      <span className="formula-symbolic">{activeRegion.list.length ? activeRegion.list.join(', ') : '∅'}</span>
                    </div>
                    <div className="formula-row">
                      <span className="formula-label">Count n(A ∩ B)</span>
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
                      <span className="formula-label">Total Union n(A ∪ B)</span>
                      <input
                        type="number"
                        className="interactive-text-input"
                        placeholder="in A or B"
                        value={vennUnionInput}
                        onChange={e => setVennUnionInput(e.target.value)}
                        style={{ width: 84, textAlign: 'center' }}
                      />
                    </div>
                    <button className="btn btn-primary" onClick={handleVerifyBuilder}>
                      🔍 Verify Venn Counts
                    </button>
                  </div>
                </div>
                <FeedbackBanner feedback={builderFeedback} />
              </div>
            );
          })()}

          {/* ==================== STATION 1.3: DISJOINT & SUBSET CASES ==================== */}
          {station === 1 && currentActivity.type === 'venn_cases' && (
            <div className="lab-stage-frame">
              <div className="lab-controls-strip">
                <button className={`chip-btn ${specialCase === 'overlap' ? 'active' : ''}`} onClick={() => setSpecialCase('overlap')}>
                  1. Standard Overlap
                </button>
                <button className={`chip-btn ${specialCase === 'disjoint' ? 'active' : ''}`} onClick={() => setSpecialCase('disjoint')}>
                  2. Disjoint Sets (∅)
                </button>
                <button className={`chip-btn ${specialCase === 'subset' ? 'active' : ''}`} onClick={() => setSpecialCase('subset')}>
                  3. Subset (A ⊂ B)
                </button>
              </div>

              <div className="lab-two-col">
                <div className="interactive-svg-stage" style={{ padding: 12 }}>
                  {specialCase === 'overlap' && (
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'venn',
                        labelA: 'Set A',
                        labelB: 'Set B',
                        onlyA: '1, 2',
                        both: '3, 4',
                        onlyB: '5, 6',
                        highlight: 'both',
                        caption: 'A ∩ B = {3, 4}'
                      }}
                      size={215}
                    />
                  )}
                  {specialCase === 'disjoint' && (
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'venn_disjoint',
                        labelA: 'Odd {1, 3, 5}',
                        labelB: 'Even {2, 4, 6}',
                        itemsA: '1, 3, 5',
                        itemsB: '2, 4, 6'
                      }}
                      size={215}
                    />
                  )}
                  {specialCase === 'subset' && (
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'venn_subset',
                        labelA: 'Set A {2, 4}',
                        labelB: 'Set B {2, 4, 6, 8}',
                        innerItems: '2, 4',
                        outerItems: '6, 8'
                      }}
                      size={215}
                    />
                  )}
                </div>

                <div className="formula-panel-card">
                  <div className="formula-row highlight-row">
                    <span className="formula-label">Rule</span>
                    <span className="formula-symbolic">
                      {specialCase === 'overlap'
                        ? 'Common items only → {3, 4}'
                        : specialCase === 'disjoint'
                        ? 'No shared items → A ∩ B = ∅'
                        : 'All of A is in B → A ∩ B = A'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontWeight: 800, fontSize: '0.9rem', color: '#e2e8f0' }}>
                    Quick Check: If X = &#123;1, 3, 5&#125; and Y = &#123;2, 4, 6&#125;, what is X ∩ Y?
                  </p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {['∅ (Empty set)', '{1, 2, 3, 4, 5, 6}', '{0}'].map((opt, idx) => (
                      <button
                        key={opt}
                        className={`chip-btn ${caseAnswer === idx ? 'active' : ''}`}
                        onClick={() => handleCheckCase(idx)}
                      >{opt}</button>
                    ))}
                  </div>
                </div>
              </div>
              <FeedbackBanner feedback={caseFeedback} />
            </div>
          )}

          {/* ==================== STATION 2.1: DRAG & DROP VENN SORTER ==================== */}
          {station === 2 && currentActivity.type === 'drag_sort' && (() => {
            const unplaced = FOOD_STUDENTS.filter(s => !placements[s.name]);
            const inOnlyA = FOOD_STUDENTS.filter(s => placements[s.name] === 'onlyA');
            const inBoth = FOOD_STUDENTS.filter(s => placements[s.name] === 'both');
            const inOnlyB = FOOD_STUDENTS.filter(s => placements[s.name] === 'onlyB');

            const dropZoneProps = (zone) => ({
              onDragOver: (e) => e.preventDefault(),
              onDrop: (e) => {
                e.preventDefault();
                const draggedName = e.dataTransfer.getData('text/plain') || activeCard;
                placeStudent(draggedName, zone);
              },
              onClick: () => activeCard && placeStudent(activeCard, zone)
            });

            return (
              <div className="lab-stage-frame">
                <div className="lab-hud-bar">
                  <span className={`lab-hud-pill ${completedActs[2][0] ? 'is-complete' : ''}`}>
                    🍕 Placed: {Object.keys(placements).length} / 6 Students
                  </span>
                  <span className="lab-hud-pill">
                    Pizza (A): Aarav, Kabir, Meera, Tanya · Burgers (B): Kabir, Tanya, Dev, Nisha
                  </span>
                </div>

                {/* Unplaced Student Cards (Draggable + Clickable) */}
                <div className="lab-controls-strip">
                  <span style={{ fontWeight: 800, fontSize: '0.86rem', color: '#cbd5e1' }}>
                    {unplaced.length ? 'Drag or tap a student, then drop/tap a region:' : 'All students placed! Click Check Placement:'}
                  </span>
                  {unplaced.map(stu => (
                    <button
                      key={stu.name}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', stu.name);
                        setActiveCard(stu.name);
                      }}
                      onClick={() => setActiveCard(prev => (prev === stu.name ? null : stu.name))}
                      className={`chip-btn ${activeCard === stu.name ? 'active' : ''}`}
                      style={{ cursor: 'grab' }}
                    >
                      🧑 {stu.name}
                    </button>
                  ))}
                </div>

                {/* 3 Venn Drop Regions */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
                  {[
                    { key: 'onlyA', title: '🍕 Pizza Only (A \\ B)', color: '#38bdf8', bg: 'rgba(56,189,248,0.12)', items: inOnlyA },
                    { key: 'both', title: '✨ Both (A ∩ B)', color: '#facc15', bg: 'rgba(250,204,21,0.16)', items: inBoth },
                    { key: 'onlyB', title: '🍔 Burgers Only (B \\ A)', color: '#c084fc', bg: 'rgba(192,132,252,0.12)', items: inOnlyB }
                  ].map(zone => (
                    <div
                      key={zone.key}
                      {...dropZoneProps(zone.key)}
                      style={{
                        minHeight: 118,
                        padding: 12,
                        borderRadius: 16,
                        background: zone.bg,
                        border: `2px dashed ${activeCard ? zone.color : 'rgba(255,255,255,0.28)'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 8,
                        cursor: activeCard ? 'pointer' : 'default',
                        transition: 'var(--transition)'
                      }}
                    >
                      <span style={{ fontWeight: 900, fontSize: '0.88rem', color: zone.color }}>{zone.title}</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                        {zone.items.map(s => (
                          <button
                            key={s.name}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPlacements(prev => {
                                const copy = { ...prev };
                                delete copy[s.name];
                                return copy;
                              });
                            }}
                            className="chip-btn"
                            style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                            title="Click to return student"
                          >
                            {s.name} ✕
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={handleCheckSort}>
                    ✓ Check Placement
                  </button>
                  <button className="btn btn-secondary" onClick={handleResetSort}>
                    ↻ Try Again
                  </button>
                </div>
                <FeedbackBanner feedback={dragFeedback} />
              </div>
            );
          })()}

          {/* ==================== STATION 2.2: COMPLETE MISSING SET B ==================== */}
          {station === 2 && currentActivity.type === 'complete_set' && (() => {
            const setA = [2, 4, 6, 8];
            const onlyA = setA.filter(n => !pickedB.includes(n));
            const both = setA.filter(n => pickedB.includes(n));
            const onlyB = pickedB.filter(n => !setA.includes(n));

            return (
              <div className="lab-stage-frame">
                <div className="lab-hud-bar">
                  <span className={`lab-hud-pill ${completedActs[2][1] ? 'is-complete' : ''}`}>
                    🎯 Target: A ∩ B = &#123;4, 8&#125;
                  </span>
                  <span className="lab-hud-pill">
                    Your Set B = &#123;{pickedB.length ? [...pickedB].sort((a, b) => a - b).join(', ') : '∅'}&#125;
                  </span>
                </div>

                <div className="lab-controls-strip">
                  <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>Pick elements for Set B:</span>
                  {[1, 2, 4, 5, 6, 8, 9].map(num => (
                    <button
                      key={num}
                      className={`chip-btn ${pickedB.includes(num) ? 'active' : ''}`}
                      onClick={() => toggleBNum(num)}
                    >{num}</button>
                  ))}
                </div>

                <div className="lab-two-col">
                  <div className="interactive-svg-stage" style={{ padding: 10 }}>
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'venn',
                        labelA: 'Set A {2,4,6,8}',
                        labelB: 'Your Set B',
                        onlyA: onlyA.join(', '),
                        both: both.join(', '),
                        onlyB: onlyB.join(', '),
                        highlight: 'both',
                        caption: `CURRENT A ∩ B = {${both.length ? both.join(', ') : '∅'}}`
                      }}
                      size={215}
                    />
                  </div>

                  <div className="formula-panel-card">
                    <div className="formula-row">
                      <span className="formula-label" style={{ color: '#38bdf8' }}>Given Set A</span>
                      <span className="formula-value">&#123;2, 4, 6, 8&#125;</span>
                    </div>
                    <div className="formula-row highlight-row">
                      <span className="formula-label" style={{ color: '#facc15' }}>Target Intersection</span>
                      <span className="formula-symbolic">A ∩ B = &#123;4, 8&#125;</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleCheckSetB}>
                        ✓ Check Set B
                      </button>
                      <button className="btn btn-secondary" onClick={() => { setPickedB([]); setCompleteFeedback(null); }}>
                        Try Again
                      </button>
                    </div>
                  </div>
                </div>
                <FeedbackBanner feedback={completeFeedback} />
              </div>
            );
          })()}

          {/* ==================== STATION 2.3: FIND A ∩ B (LIBRARY) ==================== */}
          {station === 2 && currentActivity.type === 'find_common' && (
            <div className="lab-stage-frame">
              <div className="lab-two-col">
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <IntersectionDiagram
                    diagramData={{
                      mode: 'venn',
                      labelA: 'Storybooks (A)',
                      labelB: 'Comics (B)',
                      onlyA: 'Sana, Rohan',
                      both: pickedLib.length ? pickedLib.join(', ') : '?',
                      onlyB: 'Arjun, Ira',
                      highlight: 'both',
                      caption: 'SELECTED COMMON MEMBERS'
                    }}
                    size={215}
                  />
                </div>

                <div className="formula-panel-card">
                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#38bdf8' }}>Storybooks (A)</span>
                    <span className="formula-value">&#123;Sana, Rohan, Vivaan, Diya&#125;</span>
                  </div>
                  <div className="formula-row">
                    <span className="formula-label" style={{ color: '#c084fc' }}>Comics (B)</span>
                    <span className="formula-value">&#123;Vivaan, Diya, Arjun, Ira&#125;</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', padding: '6px 0' }}>
                    {LIBRARY_CANDIDATES.map(name => (
                      <button
                        key={name}
                        className={`chip-btn ${pickedLib.includes(name) ? 'active' : ''}`}
                        onClick={() => toggleLib(name)}
                      >{name}</button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleCheckLib}>
                      ✓ Check A ∩ B
                    </button>
                    <button className="btn btn-secondary" onClick={() => { setPickedLib([]); setLibFeedback(null); }}>
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
              <FeedbackBanner feedback={libFeedback} />
            </div>
          )}

          {/* ==================== STATION 3: CHALLENGE ZONE (EASY / MEDIUM / HARD) ==================== */}
          {station === 3 && (
            <div className="lab-stage-frame">
              <div className="lab-hud-bar">
                <span className={`lab-hud-pill ${completedActs[3][actIdx] ? 'is-complete' : ''}`}>
                  🏆 Difficulty: {actIdx === 0 ? 'Easy' : actIdx === 1 ? 'Medium' : 'Hard'}
                </span>
                <span className="lab-hud-pill">
                  {completedActs[3][actIdx] ? 'Challenge Cleared ✓' : 'Select Answer & Submit'}
                </span>
              </div>

              <div className="lab-two-col">
                <div className="interactive-svg-stage" style={{ padding: 12 }}>
                  {currentActivity.type === 'chal_easy' && (
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'set_lists',
                        labelA: 'Set A',
                        setA: '{ 1, 3, 5, 7 }',
                        labelB: 'Set B',
                        setB: '{ 2, 3, 5, 8 }'
                      }}
                      size={215}
                    />
                  )}
                  {currentActivity.type === 'chal_medium' && (
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'venn',
                        labelA: 'Set P',
                        labelB: 'Set Q',
                        onlyA: '4, 8, 12',
                        both: '10, 20',
                        onlyB: '5, 15, 25',
                        highlight: 'both',
                        caption: 'MULTI-ELEMENT VENN DIAGRAM'
                      }}
                      size={215}
                    />
                  )}
                  {currentActivity.type === 'chal_hard' && (
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'word_card',
                        total: 30,
                        countA: 18,
                        labelA: 'Cricket',
                        countB: 15,
                        labelB: 'Football',
                        neither: 3
                      }}
                      size={215}
                    />
                  )}
                </div>

                <div className="formula-panel-card">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {currentActivity.options.map((opt, idx) => (
                      <button
                        key={opt}
                        className={`chip-btn ${chalSelected[actIdx] === idx ? 'active' : ''}`}
                        style={{ padding: '10px 12px', textAlign: 'center', borderRadius: 12 }}
                        onClick={() => setChalSelected(prev => ({ ...prev, [actIdx]: idx }))}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSubmitChallenge}>
                      Submit Answer ✨
                    </button>
                    <button className="btn btn-secondary" onClick={() => setShowHint(h => !h)}>
                      💡 Hint
                    </button>
                  </div>
                </div>
              </div>

              <HintPanel
                hint={
                  actIdx === 0
                    ? "Check which numbers appear in BOTH Set A and Set B."
                    : actIdx === 1
                    ? "Read only the numbers inside the gold overlapping center region."
                    : "First find club members: 30 - 3 = 27. Then subtract 27 from (18 + 15)!"
                }
                visible={showHint}
              />
              <FeedbackBanner feedback={chalFeedback[actIdx]} />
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
                  ? (allStationsDone ? 'Start Final Assessment' : 'Complete All 3 Stations First')
                  : actIdx === 2
                  ? `Go to Station ${station + 1}`
                  : 'Next Activity'}
              </span>
              <span>→</span>
            </button>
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
                  ? 'All 3 Stations Completed! Final Quiz Unlocked 🎓'
                  : `Station ${station} of 3: ${STATIONS[station - 1].name}`}
              </h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {allStationsDone
                  ? 'Awesome work! Head into the 7-Question Final Assessment whenever you are ready.'
                  : `${completedStations.filter(Boolean).length}/3 Stations completed. Complete all 3 activities inside each station to unlock Practice.`}
              </p>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={onNext}
            disabled={!allStationsDone}
            style={{ minWidth: 210, opacity: allStationsDone ? 1 : 0.5, cursor: allStationsDone ? 'pointer' : 'not-allowed' }}
          >
            <span>{allStationsDone ? 'Start Final Quiz →' : '🔒 Complete All 3 Stations'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
