import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RoboMascot } from '../components/Mascot.jsx';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { MuseumSceneArt, TreasureIcon } from '../components/MuseumVisuals.jsx';
import { FeedbackBanner, HintPanel } from '../components/ui/CommonUI.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { getStoryNarration, simulateSuccessNarration } from '../utils/narration.js';

const CHAPTERS = [
  {
    id: 1,
    tag: "Chapter 1 · Entrance",
    title: "The Mysterious Museum",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"Welcome, Leo! Something strange has happened in our museum. Our magical sorting machine has stopped working!\"" },
      { speaker: "Leo", text: "\"Don't worry! I will help you solve the mystery.\"" },
      { speaker: "Prof. Mira", text: "\"To repair the machine, you must discover which objects belong to two different groups at the same time.\"" }
    ],
    roboLine: "You are our Treasure Detective! Click Start Adventure to power up the first scanner.",
    cta: "🚀 Start Adventure!"
  },
  {
    id: 2,
    tag: "Chapter 2 · Set A",
    title: "The Red Scanner — Discover Set A",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"First, let's switch on the Red Scanner! A set is a well-defined collection of distinct objects.\"" }
    ],
    roboLine: "Click all 4 RED objects to collect Set A = {apple, ball, car, flower}!",
    cta: "Next: Shape Scanner →"
  },
  {
    id: 3,
    tag: "Chapter 3 · Set B",
    title: "The Shape Scanner — Discover Set B",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"Awesome! Now I'm activating the Shape Scanner to group every ROUND treasure into Set B.\"" }
    ],
    roboLine: "Select all 4 ROUND objects to form Set B = {ball, orange, clock, apple}!",
    cta: "Next: Secret Overlap →"
  },
  {
    id: 4,
    tag: "Chapter 4 · A ∩ B",
    title: "The Secret Overlap — Intersection!",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"Leo, can you find objects that are BOTH red and round?\"" },
      { speaker: "Leo", text: "\"Let's compare the two groups! The intersection of two sets is the set of elements common to both sets.\"" }
    ],
    roboLine: "Click 'Activate Intersection (A ∩ B)' to watch Apple & Ball glide into the overlap!",
    cta: "Next: Union vs Intersection →"
  },
  {
    id: 5,
    tag: "Chapter 5 · Compare",
    title: "Union (∪) vs Intersection (∩)",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"Careful, Detective! Intersection (A ∩ B) takes ONLY objects in BOTH sets. Union (A ∪ B) takes objects in EITHER set or both!\"" }
    ],
    roboLine: "Toggle between Intersection (A ∩ B) and Union (A ∪ B) to see the difference clearly!",
    cta: "Next: Three Scanners →"
  },
  {
    id: 6,
    tag: "Chapter 6 · A ∩ B ∩ C",
    title: "The Three-Circle Mystery",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"Three scanners at once! Red (A), Round (B), and Small (C). Which treasure satisfies ALL three scanners?\"" }
    ],
    roboLine: "A ∩ B ∩ C holds elements common to all three sets — spot the center gem!",
    cta: "Next: Empty Set →"
  },
  {
    id: 7,
    tag: "Chapter 7 · Disjoint ∅",
    title: "The Empty Intersection Mystery",
    dialogue: [
      { speaker: "Leo", text: "\"Look at Odd Gems A = {1, 3, 5} and Even Gems B = {2, 4, 6}. Can any number be in BOTH sets?\"" }
    ],
    roboLine: "Zero overlap means Disjoint Sets: A ∩ B = ∅ (the empty set)!",
    cta: "Enter Challenge Room →"
  },
  {
    id: 8,
    tag: "Chapter 8 · Challenge Room",
    title: "Intersection Challenge Room",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"Solve all 5 treasure puzzles inside the Chamber to power up the sorting machine again!\"" }
    ],
    roboLine: "Ask me for a Hint anytime if you get stuck in the Challenge Room!",
    cta: "Open Final Treasure →"
  },
  {
    id: 9,
    tag: "Chapter 9 · Finale",
    title: "The Final Treasure Restored!",
    dialogue: [
      { speaker: "Prof. Mira", text: "\"You did it, Leo! The sorting machine is humming again — intersection means finding common elements between sets!\"" }
    ],
    roboLine: "Congratulations! You earned the Museum Treasure Detective badge!",
    cta: "Enter Interactive Venn Lab →"
  }
];

const CH2_OBJECTS = [
  { id: 'apple', label: 'Apple', isRed: true },
  { id: 'ball', label: 'Ball', isRed: true },
  { id: 'car', label: 'Car', isRed: true },
  { id: 'flower', label: 'Flower', isRed: true },
  { id: 'star', label: 'Blue Star', isRed: false },
  { id: 'toy', label: 'Yellow Toy', isRed: false },
  { id: 'leaf', label: 'Green Leaf', isRed: false }
];

const CH3_OBJECTS = [
  { id: 'ball', label: 'Ball', isRound: true },
  { id: 'orange', label: 'Orange', isRound: true },
  { id: 'clock', label: 'Clock', isRound: true },
  { id: 'apple', label: 'Apple', isRound: true },
  { id: 'box', label: 'Square Box', isRound: false },
  { id: 'triangle', label: 'Triangle', isRound: false },
  { id: 'rectangle', label: 'Rectangle', isRound: false }
];

const CH8_DRAG_ITEMS = [
  { id: 'car', label: 'Car', expected: 'onlyA' },
  { id: 'apple', label: 'Apple', expected: 'both' },
  { id: 'ball', label: 'Ball', expected: 'both' },
  { id: 'clock', label: 'Clock', expected: 'onlyB' }
];

export function StoryPhase({ muted, wonderVote, onDone }) {
  const [chIdx, setChIdx] = useState(0);

  // Ch 2 Red Scanner
  const [redScanOn, setRedScanOn] = useState(false);
  const [pickedRed, setPickedRed] = useState([]);
  const [ch2Msg, setCh2Msg] = useState(null);

  // Ch 3 Shape Scanner
  const [shapeScanOn, setShapeScanOn] = useState(false);
  const [pickedRound, setPickedRound] = useState([]);
  const [ch3Msg, setCh3Msg] = useState(null);

  // Ch 4 Secret Overlap
  const [interActive, setInterActive] = useState(false);
  const [ch4Dropped, setCh4Dropped] = useState([]);
  const [ch4ActiveCard, setCh4ActiveCard] = useState(null);

  // Ch 5 Union vs Intersection
  const [ch5Mode, setCh5Mode] = useState('inter'); // 'inter' | 'union'

  // Ch 6 3-Circle Mystery
  const [ch6Filter, setCh6Filter] = useState('all'); // 'all' | 'one' | 'two' | 'three'
  const [ch6Pick, setCh6Pick] = useState(null);

  // Ch 7 Empty Intersection
  const [ch7Scanned, setCh7Scanned] = useState(false);

  // Ch 8 Challenge Room (5 puzzles)
  const [puzIdx, setPuzIdx] = useState(0);
  const [puzStatus, setPuzStatus] = useState({ 0: null, 1: null, 2: null, 3: null, 4: null });
  const [puzHint, setPuzHint] = useState(false);
  const [puz1Choice, setPuz1Choice] = useState(null);
  const [puz2Placements, setPuz2Placements] = useState({});
  const [puz2Card, setPuz2Card] = useState(null);
  const [puz3Choice, setPuz3Choice] = useState(null);
  const [puz4Choice, setPuz4Choice] = useState(null);
  const [puz5Choice, setPuz5Choice] = useState(null);

  const chapter = CHAPTERS[chIdx];
  const puzzleScore = Object.values(puzStatus).filter(v => v?.ok).length;

  useEffect(() => {
    setPuzHint(false);
    const segs = getStoryNarration(chIdx);
    if (segs.length) narrate(segs, true);
    if (chIdx === 8) {
      try { confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } }); } catch {}
    }
    return () => stopNarration();
  }, [chIdx]);

  const replayAudio = () => {
    if (muted) return;
    const segs = getStoryNarration(chIdx);
    if (segs.length) narrate(segs, true);
  };

  // Ch 2 Click Object
  const handleCh2Pick = (obj) => {
    setRedScanOn(true);
    if (obj.isRed) {
      const next = pickedRed.includes(obj.id) ? pickedRed : [...pickedRed, obj.id];
      setPickedRed(next);
      if (next.length === 4) {
        narrate(simulateSuccessNarration('sim'), !muted);
        setCh2Msg({ success: true, text: "Great! You found Set A = {apple, ball, car, flower} — all distinct red objects!" });
      } else {
        setCh2Msg({ success: true, text: `✓ ${obj.label} is RED! (${next.length}/4 found)` });
      }
    } else {
      setCh2Msg({ success: false, text: `✕ ${obj.label} is NOT red, so it stays outside Set A.` });
    }
  };

  // Ch 3 Click Object
  const handleCh3Pick = (obj) => {
    setShapeScanOn(true);
    if (obj.isRound) {
      const next = pickedRound.includes(obj.id) ? pickedRound : [...pickedRound, obj.id];
      setPickedRound(next);
      if (next.length === 4) {
        narrate(simulateSuccessNarration('sim'), !muted);
        setCh3Msg({ success: true, text: "Awesome! Set B = {ball, orange, clock, apple} — all round objects!" });
      } else {
        setCh3Msg({ success: true, text: `✓ ${obj.label} is ROUND! (${next.length}/4 found)` });
      }
    } else {
      setCh3Msg({ success: false, text: `✕ ${obj.label} has corners — not round, so not in Set B.` });
    }
  };

  // Ch 4 Drop to Overlap
  const handleCh4Drop = (id) => {
    if (!id) return;
    if (id === 'apple' || id === 'ball') {
      if (!ch4Dropped.includes(id)) {
        const next = [...ch4Dropped, id];
        setCh4Dropped(next);
        if (next.length === 2) {
          setInterActive(true);
          narrate(simulateSuccessNarration('target'), !muted);
        }
      }
    }
    setCh4ActiveCard(null);
  };

  // Ch 8 Puzzle Helpers
  const placePuz2 = (id, zone) => {
    if (!id) return;
    setPuz2Placements(prev => ({ ...prev, [id]: zone }));
    setPuz2Card(null);
    setPuzStatus(prev => ({ ...prev, 1: null }));
  };

  const checkPuz2 = () => {
    if (Object.keys(puz2Placements).length < CH8_DRAG_ITEMS.length) {
      setPuzStatus(prev => ({ ...prev, 1: { ok: false, msg: "Drag or tap all 4 treasures into the Venn regions first!" } }));
      return;
    }
    const ok = CH8_DRAG_ITEMS.every(it => puz2Placements[it.id] === it.expected);
    if (ok) {
      narrate(simulateSuccessNarration('target'), !muted);
      setPuzStatus(prev => ({ ...prev, 1: { ok: true, msg: "Excellent! Apple & Ball are Red AND Round (A ∩ B), Car is Red only, Clock is Round only!" } }));
    } else {
      setPuzStatus(prev => ({ ...prev, 1: { ok: false, msg: "Not quite — check which items are BOTH red AND round!" } }));
    }
  };

  const PuzHints = [
    "Check which numbers appear in BOTH A = {3, 6, 9} and B = {6, 9, 12}.",
    "Apple and Ball are BOTH red and round! Car is red only; Clock is round only.",
    "The symbol ∩ (upside-down U) stands for Intersection — shared elements in both sets.",
    "Odd numbers {1, 3} and Even numbers {2, 4} have ZERO elements in common!",
    "Look at the very center of the 3 circles where Red (A), Round (B), and Small (C) all meet."
  ];

  const goNext = () => {
    if (chIdx < CHAPTERS.length - 1) setChIdx(i => i + 1);
    else onDone();
  };

  const goPrev = () => {
    if (chIdx > 0) setChIdx(i => i - 1);
  };

  return (
    <div className="phase-container story-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 2 — INTERACTIVE ADVENTURE</span>
            <h2>The Mystery of the Magical Treasure Museum</h2>
          </div>

          <div className="panel-dots">
            {CHAPTERS.map((c, idx) => (
              <button
                key={c.id}
                className={`panel-dot ${idx === chIdx ? 'active' : ''}`}
                onClick={() => setChIdx(idx)}
                title={c.title}
              />
            ))}
          </div>
        </div>

        {/* Top Chapter Progress Strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${((chIdx + 1) / CHAPTERS.length) * 100}%` }} />
          </div>
          <span style={{ fontWeight: 900, fontSize: '0.88rem', color: '#ffd54f' }}>
            Chapter {chIdx + 1} / {CHAPTERS.length}
          </span>
          <button
            className="chip-btn"
            onClick={replayAudio}
            disabled={muted}
            style={{ fontSize: '0.8rem', padding: '5px 12px' }}
          >
            🔊 Story Audio
          </button>
        </div>

        <div className="story-content-wrapper">
          {/* ==================== LEFT VISUAL & INTERACTIVE STAGE ==================== */}
          <div className="story-visual-card">
            <div className="story-card-top-bar">
              <div className="story-location-badge">
                <span>🏛️</span>
                <span>{chapter.tag}</span>
              </div>
              {chIdx === 7 && (
                <span style={{ fontSize: '0.82rem', fontWeight: 900, color: '#00e676' }}>
                  Solved: {puzzleScore} / 5
                </span>
              )}
            </div>

            {/* CHAPTER 1: Entrance */}
            {chIdx === 0 && (
              <div className="visual-graphic-container" style={{ padding: 6 }}>
                <MuseumSceneArt scene="entrance" />
              </div>
            )}

            {/* CHAPTER 2: Red Scanner (Set A) */}
            {chIdx === 1 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="300" height="196" viewBox="0 0 300 196" style={{ maxWidth: '100%', height: 'auto' }}>
                    <rect width="300" height="196" rx="12" fill="#130f36" />
                    {/* Red Scanner Beam Overlay */}
                    {redScanOn && (
                      <rect x="8" y="8" width="284" height="180" rx="10" fill="rgba(239, 68, 68, 0.1)" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="8 4" />
                    )}
                    <text x="150" y="24" fill="#fca5a5" fontSize="10.5" fontWeight="900" textAnchor="middle">
                      {redScanOn ? '🔴 RED SCANNER ACTIVE: Tap Red Objects!' : 'Click Red Scanner or tap objects below:'}
                    </text>

                    {CH2_OBJECTS.map((obj, idx) => {
                      const col = idx % 4;
                      const row = Math.floor(idx / 4);
                      const ox = 45 + col * 70 + (row === 1 ? 35 : 0);
                      const oy = 68 + row * 72;
                      const picked = pickedRed.includes(obj.id);
                      const highlighted = redScanOn && obj.isRed;
                      return (
                        <g key={obj.id} onClick={() => handleCh2Pick(obj)} style={{ cursor: 'pointer' }}>
                          <rect
                            x={ox - 27}
                            y={oy - 22}
                            width="54"
                            height="54"
                            rx="12"
                            fill={picked ? 'rgba(0,230,118,0.22)' : highlighted ? 'rgba(239,68,68,0.22)' : 'rgba(255,255,255,0.06)'}
                            stroke={picked ? '#00e676' : highlighted ? '#ef4444' : 'rgba(255,255,255,0.2)'}
                            strokeWidth={picked || highlighted ? 2.4 : 1.4}
                          />
                          <TreasureIcon id={obj.id} x={ox} y={oy} size={26} />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button className={`chip-btn ${redScanOn ? 'active' : ''}`} onClick={() => setRedScanOn(s => !s)}>
                    🔴 {redScanOn ? 'Red Scanner ON' : 'Activate Red Scanner'}
                  </button>
                  <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fca5a5' }}>
                    A = &#123;{pickedRed.length ? pickedRed.join(', ') : '...'}&#125;
                  </span>
                </div>
                <FeedbackBanner feedback={ch2Msg} />
              </div>
            )}

            {/* CHAPTER 3: Shape Scanner (Set B) */}
            {chIdx === 2 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="300" height="196" viewBox="0 0 300 196" style={{ maxWidth: '100%', height: 'auto' }}>
                    <rect width="300" height="196" rx="12" fill="#130f36" />
                    {shapeScanOn && (
                      <circle cx="150" cy="98" r="88" fill="rgba(56,189,248,0.08)" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="6 4" className="lab-pulse-ring" />
                    )}
                    <text x="150" y="24" fill="#7dd3fc" fontSize="10.5" fontWeight="900" textAnchor="middle">
                      {shapeScanOn ? '🔵 SHAPE SCANNER ACTIVE: Tap Round Objects!' : 'Click Shape Scanner or tap round objects:'}
                    </text>

                    {CH3_OBJECTS.map((obj, idx) => {
                      const col = idx % 4;
                      const row = Math.floor(idx / 4);
                      const ox = 45 + col * 70 + (row === 1 ? 35 : 0);
                      const oy = 68 + row * 72;
                      const picked = pickedRound.includes(obj.id);
                      const highlighted = shapeScanOn && obj.isRound;
                      return (
                        <g key={obj.id} onClick={() => handleCh3Pick(obj)} style={{ cursor: 'pointer' }}>
                          <rect
                            x={ox - 27}
                            y={oy - 22}
                            width="54"
                            height="54"
                            rx={obj.isRound && shapeScanOn ? 27 : 12}
                            fill={picked ? 'rgba(0,230,118,0.22)' : highlighted ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.06)'}
                            stroke={picked ? '#00e676' : highlighted ? '#38bdf8' : 'rgba(255,255,255,0.2)'}
                            strokeWidth={picked || highlighted ? 2.4 : 1.4}
                          />
                          <TreasureIcon id={obj.id} x={ox} y={oy} size={26} />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button className={`chip-btn ${shapeScanOn ? 'active' : ''}`} onClick={() => setShapeScanOn(s => !s)}>
                    🔵 {shapeScanOn ? 'Shape Scanner ON' : 'Activate Shape Scanner'}
                  </button>
                  <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#7dd3fc' }}>
                    B = &#123;{pickedRound.length ? pickedRound.join(', ') : '...'}&#125;
                  </span>
                </div>
                <FeedbackBanner feedback={ch3Msg} />
              </div>
            )}

            {/* CHAPTER 4: Secret Overlap (Animated Apple & Ball + Drag to Overlap) */}
            {chIdx === 3 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="300" height="202" viewBox="0 0 300 202" style={{ maxWidth: '100%', height: 'auto' }}>
                    <text x="84" y="20" fill="#f87171" fontSize="11.5" fontWeight="900" textAnchor="middle">🔴 Red (Set A)</text>
                    <text x="216" y="20" fill="#38bdf8" fontSize="11.5" fontWeight="900" textAnchor="middle">🔵 Round (Set B)</text>

                    <circle
                      cx="112"
                      cy="102"
                      r="66"
                      fill="rgba(239,68,68,0.16)"
                      stroke="#ef4444"
                      strokeWidth="2.6"
                      style={{ opacity: interActive ? 0.45 : 1, transition: 'opacity 0.4s ease' }}
                    />
                    <circle
                      cx="188"
                      cy="102"
                      r="66"
                      fill="rgba(56,189,248,0.16)"
                      stroke="#38bdf8"
                      strokeWidth="2.6"
                      style={{ opacity: interActive ? 0.45 : 1, transition: 'opacity 0.4s ease' }}
                    />

                    {/* Central Overlap Lens */}
                    <path
                      d="M 150 47.6 A 66 66 0 0 1 150 156.4 A 66 66 0 0 1 150 47.6 Z"
                      fill={interActive ? 'rgba(250,204,21,0.48)' : 'rgba(250,204,21,0.16)'}
                      stroke="#facc15"
                      strokeWidth={interActive ? 3.5 : 2}
                    />
                    {interActive && (
                      <circle cx="150" cy="102" r="28" fill="rgba(250,204,21,0.22)" className="lab-pulse-ring" />
                    )}

                    {/* Outer Objects (Dimmed when Intersection active) */}
                    <g style={{ opacity: interActive ? 0.3 : 1, transition: 'opacity 0.4s ease' }}>
                      <TreasureIcon id="car" x={76} y={78} size={24} />
                      <TreasureIcon id="flower" x={76} y={128} size={24} />
                      <TreasureIcon id="orange" x={224} y={78} size={24} />
                      <TreasureIcon id="clock" x={224} y={128} size={24} />
                    </g>

                    {/* Common Objects Animate Into Center Overlap! */}
                    <g style={{ transform: interActive ? 'translate(0px, 0px)' : 'translate(-22px, -6px)', transition: 'transform 0.6s ease' }}>
                      <TreasureIcon id="apple" x={150} y={80} size={26} />
                    </g>
                    <g style={{ transform: interActive ? 'translate(0px, 0px)' : 'translate(22px, 6px)', transition: 'transform 0.6s ease' }}>
                      <TreasureIcon id="ball" x={150} y={128} size={26} />
                    </g>

                    <text x="150" y="190" fill="#facc15" fontSize="11" fontWeight="900" textAnchor="middle">
                      A ∩ B = &#123;apple, ball&#125;
                    </text>
                  </svg>
                </div>

                {/* Controls + Mini Drag-to-Overlap */}
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    className={`chip-btn ${interActive ? 'active' : ''}`}
                    onClick={() => {
                      const next = !interActive;
                      setInterActive(next);
                      if (next) narrate(simulateSuccessNarration('target'), !muted);
                    }}
                  >
                    ✨ {interActive ? 'Intersection Highlighted (A ∩ B)' : 'Activate Intersection (A ∩ B)'}
                  </button>
                </div>

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); handleCh4Drop(e.dataTransfer.getData('text/plain') || ch4ActiveCard); }}
                  onClick={() => ch4ActiveCard && handleCh4Drop(ch4ActiveCard)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: 'rgba(250,204,21,0.12)',
                    border: '1.8px dashed #facc15',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap'
                  }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fde047' }}>
                    {ch4Dropped.length === 2 ? '✓ Dragged {apple, ball} into A ∩ B!' : 'Drag or tap Red+Round treasures here:'}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['apple', 'ball', 'car'].filter(id => !ch4Dropped.includes(id)).map(id => (
                      <button
                        key={id}
                        draggable
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', id); setCh4ActiveCard(id); }}
                        onClick={(e) => { e.stopPropagation(); setCh4ActiveCard(id); }}
                        className={`chip-btn ${ch4ActiveCard === id ? 'active' : ''}`}
                        style={{ padding: '3px 9px', fontSize: '0.76rem', cursor: 'grab' }}
                      >
                        {id === 'apple' ? '🍎 Apple' : id === 'ball' ? '🔴 Ball' : '🚗 Car'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CHAPTER 5: Union vs Intersection */}
            {chIdx === 4 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="300" height="196" viewBox="0 0 300 196" style={{ maxWidth: '100%', height: 'auto' }}>
                    <circle
                      cx="112"
                      cy="96"
                      r="64"
                      fill={ch5Mode === 'union' ? 'rgba(0,229,255,0.38)' : 'rgba(239,68,68,0.1)'}
                      stroke={ch5Mode === 'union' ? '#00e5ff' : '#ef4444'}
                      strokeWidth={ch5Mode === 'union' ? 3.5 : 2}
                    />
                    <circle
                      cx="188"
                      cy="96"
                      r="64"
                      fill={ch5Mode === 'union' ? 'rgba(0,229,255,0.38)' : 'rgba(56,189,248,0.1)'}
                      stroke={ch5Mode === 'union' ? '#00e5ff' : '#38bdf8'}
                      strokeWidth={ch5Mode === 'union' ? 3.5 : 2}
                    />
                    <path
                      d="M 150 43.2 A 64 64 0 0 1 150 148.8 A 64 64 0 0 1 150 43.2 Z"
                      fill={ch5Mode === 'inter' ? 'rgba(250,204,21,0.52)' : 'rgba(0,229,255,0.45)'}
                      stroke={ch5Mode === 'inter' ? '#facc15' : '#00e5ff'}
                      strokeWidth="3.2"
                    />
                    <g opacity={ch5Mode === 'union' ? 1 : 0.35}>
                      <TreasureIcon id="car" x={76} y={76} size={22} />
                      <TreasureIcon id="flower" x={76} y={120} size={22} />
                      <TreasureIcon id="orange" x={224} y={76} size={22} />
                      <TreasureIcon id="clock" x={224} y={120} size={22} />
                    </g>
                    <TreasureIcon id="apple" x={150} y={76} size={24} />
                    <TreasureIcon id="ball" x={150} y={120} size={24} />

                    <text x="150" y="184" fill={ch5Mode === 'inter' ? '#facc15' : '#00e5ff'} fontSize="10.5" fontWeight="900" textAnchor="middle">
                      {ch5Mode === 'inter'
                        ? 'INTERSECTION (A ∩ B) = {apple, ball} · BOTH only!'
                        : 'UNION (A ∪ B) = ALL 6 objects · EITHER or BOTH!'}
                    </text>
                  </svg>
                </div>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                  <button className={`chip-btn ${ch5Mode === 'inter' ? 'active' : ''}`} onClick={() => setCh5Mode('inter')}>
                    ✨ Highlight Intersection (A ∩ B)
                  </button>
                  <button className={`chip-btn ${ch5Mode === 'union' ? 'active' : ''}`} onClick={() => setCh5Mode('union')}>
                    🌐 Highlight Union (A ∪ B)
                  </button>
                </div>
              </div>
            )}

            {/* CHAPTER 6: Three-Circle Mystery */}
            {chIdx === 5 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="300" height="212" viewBox="0 0 300 212" style={{ maxWidth: '100%', height: 'auto' }}>
                    <circle cx="118" cy="82" r="56" fill="rgba(239,68,68,0.14)" stroke="#ef4444" strokeWidth="2.4" />
                    <circle cx="182" cy="82" r="56" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="2.4" />
                    <circle cx="150" cy="132" r="56" fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth="2.4" />

                    <circle
                      cx="150"
                      cy="100"
                      r="20"
                      fill={ch6Filter === 'three' ? 'rgba(250,204,21,0.52)' : 'rgba(250,204,21,0.22)'}
                      stroke="#facc15"
                      strokeWidth={ch6Filter === 'three' ? 3.5 : 2}
                    />

                    <text x="64" y="26" fill="#f87171" fontSize="10.5" fontWeight="900" textAnchor="middle">🔴 Red (A)</text>
                    <text x="236" y="26" fill="#38bdf8" fontSize="10.5" fontWeight="900" textAnchor="middle">🔵 Round (B)</text>
                    <text x="150" y="202" fill="#34d399" fontSize="10.5" fontWeight="900" textAnchor="middle">📏 Small (C)</text>

                    {/* Only 1 Set */}
                    <g opacity={ch6Filter === 'all' || ch6Filter === 'one' ? 1 : 0.25}>
                      <TreasureIcon id="car" x={92} y={70} size={20} />
                      <TreasureIcon id="clock" x={208} y={70} size={20} />
                      <TreasureIcon id="key" x={150} y={160} size={20} />
                    </g>

                    {/* 2 Sets */}
                    <g opacity={ch6Filter === 'all' || ch6Filter === 'two' ? 1 : 0.25}>
                      <TreasureIcon id="giant_ball" x={150} y={56} size={20} showLabel={false} />
                      <TreasureIcon id="gem" x={115} y={114} size={18} showLabel={false} />
                      <TreasureIcon id="coin" x={185} y={114} size={18} showLabel={false} />
                    </g>

                    {/* All 3 Sets: Small Red Marble! */}
                    <g onClick={() => setCh6Pick('marble')} style={{ cursor: 'pointer' }}>
                      <TreasureIcon id="marble" x={150} y={98} size={20} showLabel={false} />
                    </g>
                  </svg>
                </div>

                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: 'All Regions' },
                    { id: 'one', label: 'Only 1 Set' },
                    { id: 'two', label: '2 Sets' },
                    { id: 'three', label: '★ A ∩ B ∩ C (Marble)' }
                  ].map(f => (
                    <button
                      key={f.id}
                      className={`chip-btn ${ch6Filter === f.id ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                      onClick={() => { setCh6Filter(f.id); if (f.id === 'three') setCh6Pick('marble'); }}
                    >{f.label}</button>
                  ))}
                </div>
                {ch6Pick === 'marble' && (
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#86efac', textAlign: 'center' }}>
                    ✓ Red Marble is Red (A) + Round (B) + Small (C) → A ∩ B ∩ C = &#123;Red Marble&#125;!
                  </div>
                )}
              </div>
            )}

            {/* CHAPTER 7: Empty Intersection (Disjoint Sets) */}
            {chIdx === 6 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
                <IntersectionDiagram
                  diagramData={{
                    mode: 'venn_disjoint',
                    labelA: 'Odd Gems {1, 3, 5}',
                    labelB: 'Even Gems {2, 4, 6}',
                    itemsA: '1, 3, 5',
                    itemsB: '2, 4, 6'
                  }}
                  size={215}
                />
                <button
                  className={`chip-btn ${ch7Scanned ? 'active' : ''}`}
                  onClick={() => {
                    setCh7Scanned(true);
                    narrate(simulateSuccessNarration('sim'), !muted);
                  }}
                >
                  🔍 {ch7Scanned ? 'A ∩ B = ∅ (Zero Overlap Verified!)' : 'Scan Both Sets for Overlap'}
                </button>
              </div>
            )}

            {/* CHAPTER 8: Intersection Challenge Room (5 Interactive Puzzles) */}
            {chIdx === 7 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {[0, 1, 2, 3, 4].map(idx => (
                    <button
                      key={idx}
                      className={`chip-btn ${puzIdx === idx ? 'active' : ''}`}
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.76rem',
                        borderColor: puzStatus[idx]?.ok ? '#00e676' : undefined
                      }}
                      onClick={() => { setPuzIdx(idx); setPuzHint(false); }}
                    >
                      {puzStatus[idx]?.ok ? '✓ ' : ''}Puzzle {idx + 1}
                    </button>
                  ))}
                </div>

                {/* Puzzle 1: Common elements from 2 sets */}
                {puzIdx === 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                    <IntersectionDiagram
                      diagramData={{ mode: 'set_lists', labelA: 'Set A', setA: '{ 3, 6, 9 }', labelB: 'Set B', setB: '{ 6, 9, 12 }' }}
                      size={180}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                      {['{6, 9}', '{3, 12}', '{3, 6, 9, 12}', '∅'].map((opt, idx) => (
                        <button
                          key={opt}
                          className={`chip-btn ${puz1Choice === idx ? 'active' : ''}`}
                          onClick={() => {
                            setPuz1Choice(idx);
                            setPuzStatus(prev => ({
                              ...prev,
                              0: idx === 0
                                ? { ok: true, msg: "Correct! 6 and 9 appear in both Set A and Set B." }
                                : { ok: false, msg: "Look closely for elements present in BOTH lists." }
                            }));
                          }}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Puzzle 2: Drag & Drop Objects into Venn */}
                {puzIdx === 1 && (() => {
                  const unplaced = CH8_DRAG_ITEMS.filter(it => !puz2Placements[it.id]);
                  const dropProps = (zone) => ({
                    onDragOver: (e) => e.preventDefault(),
                    onDrop: (e) => { e.preventDefault(); placePuz2(e.dataTransfer.getData('text/plain') || puz2Card, zone); },
                    onClick: () => puz2Card && placePuz2(puz2Card, zone)
                  });
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#cbd5e1', textAlign: 'center' }}>
                        Drag or tap each treasure into Red Only (A), Both (A ∩ B), or Round Only (B):
                      </div>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {unplaced.map(it => (
                          <button
                            key={it.id}
                            draggable
                            onDragStart={(e) => { e.dataTransfer.setData('text/plain', it.id); setPuz2Card(it.id); }}
                            onClick={() => setPuz2Card(it.id)}
                            className={`chip-btn ${puz2Card === it.id ? 'active' : ''}`}
                            style={{ padding: '4px 10px', fontSize: '0.78rem', cursor: 'grab' }}
                          >{it.label}</button>
                        ))}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                        {[
                          { key: 'onlyA', title: 'Red Only', color: '#ef4444' },
                          { key: 'both', title: 'A ∩ B', color: '#facc15' },
                          { key: 'onlyB', title: 'Round Only', color: '#38bdf8' }
                        ].map(z => (
                          <div
                            key={z.key}
                            {...dropProps(z.key)}
                            style={{
                              minHeight: 72,
                              padding: 6,
                              borderRadius: 10,
                              background: 'rgba(255,255,255,0.05)',
                              border: `1.8px dashed ${puz2Card ? z.color : 'rgba(255,255,255,0.22)'}`,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 4
                            }}
                          >
                            <span style={{ fontSize: '0.72rem', fontWeight: 900, color: z.color }}>{z.title}</span>
                            {CH8_DRAG_ITEMS.filter(it => puz2Placements[it.id] === z.key).map(it => (
                              <span
                                key={it.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPuz2Placements(prev => { const c = { ...prev }; delete c[it.id]; return c; });
                                }}
                                style={{ fontSize: '0.76rem', fontWeight: 800, background: 'rgba(0,0,0,0.45)', padding: '2px 8px', borderRadius: 99, cursor: 'pointer' }}
                              >{it.label} ✕</span>
                            ))}
                          </div>
                        ))}
                      </div>
                      <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.84rem' }} onClick={checkPuz2}>
                        ✓ Check Venn Sort
                      </button>
                    </div>
                  );
                })()}

                {/* Puzzle 3: Notation Match */}
                {puzIdx === 2 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                    <IntersectionDiagram
                      diagramData={{ mode: 'venn', labelA: 'Red (A)', labelB: 'Round (B)', onlyA: 'car', both: 'apple', onlyB: 'clock', highlight: 'both', caption: 'WHICH NOTATION MATCHES THE GOLD REGION?' }}
                      size={180}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                      {['A ∪ B', 'A ∩ B', 'A \\ B', 'A ∩ ∅'].map((opt, idx) => (
                        <button
                          key={opt}
                          className={`chip-btn ${puz3Choice === idx ? 'active' : ''}`}
                          onClick={() => {
                            setPuz3Choice(idx);
                            setPuzStatus(prev => ({
                              ...prev,
                              2: idx === 1
                                ? { ok: true, msg: "Spot on! The shaded overlap represents A ∩ B." }
                                : { ok: false, msg: "Remember: ∩ is the symbol for Intersection!" }
                            }));
                          }}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Puzzle 4: Empty Intersection */}
                {puzIdx === 3 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                    <IntersectionDiagram
                      diagramData={{ mode: 'venn_disjoint', labelA: 'A {1, 3}', labelB: 'B {2, 4}', itemsA: '1, 3', itemsB: '2, 4' }}
                      size={180}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                      {['{1, 2, 3, 4}', '∅ (Empty set)', '{0}', '{1, 4}'].map((opt, idx) => (
                        <button
                          key={opt}
                          className={`chip-btn ${puz4Choice === idx ? 'active' : ''}`}
                          onClick={() => {
                            setPuz4Choice(idx);
                            setPuzStatus(prev => ({
                              ...prev,
                              3: idx === 1
                                ? { ok: true, msg: "Correct! Disjoint sets share nothing, so A ∩ B = ∅." }
                                : { ok: false, msg: "Look at the separated circles — no elements overlap!" }
                            }));
                          }}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Puzzle 5: Three-Set Challenge */}
                {puzIdx === 4 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                    <IntersectionDiagram
                      diagramData={{ mode: 'venn3', labelA: 'Red (A)', labelB: 'Round (B)', labelC: 'Small (C)', onlyA: 'Car', onlyB: 'Clock', onlyC: 'Key', ab: 'Big Ball', ac: 'Gem', bc: 'Coin', abc: 'Marble', caption: 'FIND A ∩ B ∩ C' }}
                      size={180}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                      {['{Key}', '{Red Gem}', '{Red Marble}', '{Big Ball}'].map((opt, idx) => (
                        <button
                          key={opt}
                          className={`chip-btn ${puz5Choice === idx ? 'active' : ''}`}
                          onClick={() => {
                            setPuz5Choice(idx);
                            setPuzStatus(prev => ({
                              ...prev,
                              4: idx === 2
                                ? { ok: true, msg: "Bravo! Red Marble is Red, Round, AND Small → A ∩ B ∩ C!" }
                                : { ok: false, msg: "Pick the item sitting right inside all three circles." }
                            }));
                          }}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button className="btn btn-secondary" style={{ padding: '5px 12px', fontSize: '0.8rem' }} onClick={() => setPuzHint(h => !h)}>
                    💡 Robo Hint
                  </button>
                </div>
                <HintPanel hint={PuzHints[puzIdx]} visible={puzHint} />
                {puzStatus[puzIdx] && (
                  <FeedbackBanner feedback={{ success: puzStatus[puzIdx].ok, text: puzStatus[puzIdx].msg }} />
                )}
              </div>
            )}

            {/* CHAPTER 9: Final Treasure Celebration */}
            {chIdx === 8 && (
              <div className="visual-graphic-container" style={{ padding: 6 }}>
                <MuseumSceneArt scene="final" />
              </div>
            )}
          </div>

          {/* ==================== RIGHT DIALOGUE & SUMMARY CARD ==================== */}
          <div className="story-text-card">
            <h3 className="story-title" style={{ color: '#ffd54f' }}>{chapter.title}</h3>

            <div className="story-dialog-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {chapter.dialogue.map((line, i) => (
                <p key={i} className="story-body-text" style={{ margin: 0 }}>
                  <strong style={{ color: line.speaker === 'Leo' ? '#38bdf8' : '#ffd54f' }}>{line.speaker}:</strong>{' '}
                  {line.text}
                </p>
              ))}
            </div>

            {chIdx === 8 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ background: 'rgba(0,230,118,0.12)', border: '1px solid rgba(0,230,118,0.4)', borderRadius: 12, padding: '8px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#00e676' }}>{puzzleScore} / 5</div>
                    <div style={{ fontSize: '0.76rem', color: '#cbd5e1', fontWeight: 700 }}>Challenge Puzzles Solved</div>
                  </div>
                  <div style={{ background: 'rgba(250,204,21,0.12)', border: '1px solid rgba(250,204,21,0.4)', borderRadius: 12, padding: '8px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#ffd54f' }}>🏆 Treasure Master</div>
                    <div style={{ fontSize: '0.76rem', color: '#cbd5e1', fontWeight: 700 }}>Completion Badge</div>
                  </div>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.28)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 12, padding: '10px 14px', fontSize: '0.84rem', color: '#e2e8f0', lineHeight: 1.5 }}>
                  <strong style={{ color: '#00e5ff' }}>Complete Museum Summary:</strong>
                  <div>• <strong>Set:</strong> Well-defined collection of distinct objects (e.g., Red objects A)</div>
                  <div>• <strong>Intersection (∩):</strong> Elements common to BOTH sets (A ∩ B = &#123;apple, ball&#125;)</div>
                  <div>• <strong>Empty Intersection (∅):</strong> Zero common elements (Disjoint sets)</div>
                  <div>• <strong>Three Sets (A ∩ B ∩ C):</strong> Elements common to ALL three sets</div>
                </div>
              </div>
            ) : null}

            {/* Robo Companion Feedback Pill */}
            <div
              style={{
                background: '#ffffff',
                color: '#0f172a',
                borderRadius: 16,
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.25)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <RoboMascot mood={chIdx === 8 ? 'celebrating' : 'curious'} size="small" />
                <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>{chapter.roboLine}</span>
              </div>

              <button
                type="button"
                onClick={replayAudio}
                disabled={muted}
                title="Listen to Narration"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: 'none',
                  background: '#2e1a6b',
                  color: '#ffd54f',
                  cursor: muted ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                🔊
              </button>
            </div>

            {chIdx === 8 && wonderVote && (
              <div style={{ fontSize: '0.82rem', color: '#86efac', fontWeight: 700, textAlign: 'center' }}>
                ✓ Your Wonder prediction + Museum Detective adventure are complete!
              </div>
            )}

            <div className="story-nav-buttons" style={{ marginTop: 4 }}>
              <button
                className="btn btn-secondary"
                onClick={goPrev}
                disabled={chIdx === 0}
                style={{ opacity: chIdx === 0 ? 0.5 : 1 }}
              >
                <span>←</span>
                <span>Prev</span>
              </button>
              <button className="btn btn-primary" onClick={goNext}>
                <span>{chapter.cta}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
