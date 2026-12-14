import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RoboMascot } from '../components/Mascot.jsx';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { StorySceneVisual } from '../components/StorySceneVisual.jsx';
import { FeedbackBanner } from '../components/ui/CommonUI.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { getStoryNarration, simulateSuccessNarration } from '../utils/narration.js';

const SCENES = [
  {
    id: 1,
    tag: "Scene 1 · Festival Entrance",
    title: "Welcome to the School Festival!",
    body: "Welcome, Festival Detective! Our Annual School Fest has three popular clubs — Dance, Music, and Art. Coordinator Meera needs your help: some students signed up for more than one club, and we must avoid scheduling clashes!",
    quote: "✨ \"Can you help us find students who belong to more than one club?\" ✨",
    mascotLine: "Hi Detective! Ready to uncover the common team with Set Intersection?",
    cta: "🚀 Start Mission!"
  },
  {
    id: 2,
    tag: "Scene 2 · Activity Stalls",
    title: "Meet the Three Activity Clubs",
    body: "Here are the three festival clubs: Dance Club (Set A), Music Club (Set B), and Art Club (Set C). Tap any club card on the left to inspect its members — notice any familiar names appearing in more than one list?",
    quote: "✨ \"Priya, Aman, and Sneha appear on multiple club rosters!\" ✨",
    mascotLine: "Tap a club stall on the left to spotlight its students!",
    cta: "Discover Intersection →"
  },
  {
    id: 3,
    tag: "Scene 3 · Discover A ∩ B",
    title: "Two Circles Meet at A ∩ B",
    body: "The intersection of two sets contains all the elements that are common to both sets. For Dance A = {Riya, Aman, Priya, Rahul} and Music B = {Aman, Priya, Sneha, Karan}, only Aman and Priya appear in BOTH lists — so A ∩ B = {Aman, Priya}!",
    quote: "✨ \"A ∩ B = {Aman, Priya} — elements shared by BOTH Set A and Set B!\" ✨",
    mascotLine: "Click 'Show Intersection (A ∩ B)' to animate the overlapping region!",
    cta: "Next: Three-Club Mystery →"
  },
  {
    id: 4,
    tag: "Scene 4 · Three-Club Mystery",
    title: "Three Overlapping Clubs (A ∩ B ∩ C)",
    body: "Now add Art Club C = {Priya, Sneha, Kabir, Diya}! With three overlapping circles, some students join only one club, some share two clubs (Aman in A ∩ B, Sneha in B ∩ C), and Priya joins ALL THREE: A ∩ B ∩ C = {Priya}!",
    quote: "✨ \"Center intersection A ∩ B ∩ C = {Priya} belongs to Dance, Music, AND Art!\" ✨",
    mascotLine: "Use the filter buttons to spotlight 1-club, 2-club, or all-3-club regions!",
    cta: "Start Detective Mission →"
  },
  {
    id: 5,
    tag: "Scene 5 · Detective Mission",
    title: "Interactive Detective Mission",
    body: "Solve 4 quick festival detective tasks: drag students into Venn regions, pick common elements, read a Venn diagram, and solve a three-club challenge!",
    quote: "✨ \"Test your skills across all 4 Detective Tasks!\" ✨",
    mascotLine: "Complete all 4 tasks to earn your Festival Detective badge!",
    cta: "Finish Festival →"
  },
  {
    id: 6,
    tag: "Scene 6 · Festival Completed",
    title: "Festival Completed — Great Work!",
    body: "Hooray! Thanks to your detective skills, Coordinator Meera scheduled Dance, Music, and Art without a single student clash. Every common team member has been found accurately!",
    quote: "✨ \"You mastered A ∩ B and A ∩ B ∩ C across the Great School Fest!\" ✨",
    mascotLine: "Ready to explore more challenges in the Interactive Venn Lab?",
    cta: "Enter Interactive Venn Lab →"
  }
];

const SCENE3_STUDENTS = [
  { name: 'Riya', inA: true, inB: false, x: 74, y: 84 },
  { name: 'Rahul', inA: true, inB: false, x: 74, y: 120 },
  { name: 'Aman', inA: true, inB: true, x: 140, y: 86 },
  { name: 'Priya', inA: true, inB: true, x: 140, y: 118 },
  { name: 'Sneha', inA: false, inB: true, x: 206, y: 84 },
  { name: 'Karan', inA: false, inB: true, x: 206, y: 120 }
];

const MISSION_DRAG_STUDENTS = [
  { name: 'Riya', expected: 'onlyA' },
  { name: 'Aman', expected: 'both' },
  { name: 'Priya', expected: 'both' },
  { name: 'Karan', expected: 'onlyB' }
];

export function StoryPhase({ muted, wonderVote, onDone }) {
  const [sceneIdx, setSceneIdx] = useState(0);

  // Scene 2 state
  const [activeClub, setActiveClub] = useState('all');

  // Scene 3 state
  const [venn2Filter, setVenn2Filter] = useState('none'); // 'none' | 'A' | 'B' | 'both'
  const [clickedStudent2, setClickedStudent2] = useState(null);

  // Scene 4 state
  const [venn3Focus, setVenn3Focus] = useState('all'); // 'all' | 'one' | 'two' | 'three'

  // Scene 5 state (4 Detective Tasks)
  const [taskIdx, setTaskIdx] = useState(0);
  const [dragPlacements, setDragPlacements] = useState({});
  const [selectedDragCard, setSelectedDragCard] = useState(null);
  const [task2Picked, setTask2Picked] = useState([]);
  const [task3Selected, setTask3Selected] = useState(null);
  const [task4Selected, setTask4Selected] = useState(null);
  const [taskStatus, setTaskStatus] = useState({ 0: null, 1: null, 2: null, 3: null }); // { ok, msg }

  const scene = SCENES[sceneIdx];

  useEffect(() => {
    const segs = getStoryNarration(sceneIdx);
    if (segs.length) narrate(segs, !muted);
    if (sceneIdx === 5) {
      try { confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } }); } catch {}
    }
    return () => stopNarration();
  }, [sceneIdx, muted]);

  const replayVoice = () => {
    if (muted) return;
    const segs = getStoryNarration(sceneIdx);
    if (segs.length) narrate(segs, true);
  };

  // Scene 5 scoring
  const missionSolvedCount = Object.values(taskStatus).filter(s => s?.ok).length;

  const placeMissionStudent = (name, zone) => {
    if (!name) return;
    setDragPlacements(prev => ({ ...prev, [name]: zone }));
    setSelectedDragCard(null);
    setTaskStatus(prev => ({ ...prev, 0: null }));
  };

  const checkMissionTask1 = () => {
    if (Object.keys(dragPlacements).length < MISSION_DRAG_STUDENTS.length) {
      setTaskStatus(prev => ({ ...prev, 0: { ok: false, msg: "Place all 4 students into a Venn region first!" } }));
      return;
    }
    const ok = MISSION_DRAG_STUDENTS.every(s => dragPlacements[s.name] === s.expected);
    if (ok) {
      narrate(simulateSuccessNarration('target'), !muted);
      setTaskStatus(prev => ({ ...prev, 0: { ok: true, msg: "Excellent! Aman and Priya belong in Both (A ∩ B), Riya in Dance Only, Karan in Music Only!" } }));
    } else {
      setTaskStatus(prev => ({ ...prev, 0: { ok: false, msg: "Not quite! Look for students listed in BOTH Dance (A) and Music (B)." } }));
    }
  };

  const checkMissionTask2 = () => {
    const ok = task2Picked.length === 2 && task2Picked.includes('Priya') && task2Picked.includes('Rahul');
    if (ok) {
      narrate(simulateSuccessNarration('target'), !muted);
      setTaskStatus(prev => ({ ...prev, 1: { ok: true, msg: "Spot on! Priya and Rahul appear in both Dance (A) and Art (C): {Priya, Rahul}." } }));
    } else {
      setTaskStatus(prev => ({ ...prev, 1: { ok: false, msg: "Not quite! Compare Dance {Riya, Aman, Priya, Rahul} and Art {Priya, Kabir, Rahul, Diya} carefully." } }));
    }
  };

  const checkMissionTask3 = (optIdx) => {
    setTask3Selected(optIdx);
    if (optIdx === 0) {
      narrate(simulateSuccessNarration('sim'), !muted);
      setTaskStatus(prev => ({ ...prev, 2: { ok: true, msg: "Correct! Sneha and Tara sit inside the overlapping Music ∩ Art region." } }));
    } else {
      setTaskStatus(prev => ({ ...prev, 2: { ok: false, msg: "Look at the gold overlapping lens in the middle of Music (B) and Art (C)." } }));
    }
  };

  const checkMissionTask4 = (optIdx) => {
    setTask4Selected(optIdx);
    if (optIdx === 1) {
      narrate(simulateSuccessNarration('sim'), !muted);
      setTaskStatus(prev => ({ ...prev, 3: { ok: true, msg: "Bravo! Only Priya participates in Dance (A), Music (B), AND Art (C): A ∩ B ∩ C = {Priya}!" } }));
    } else {
      setTaskStatus(prev => ({ ...prev, 3: { ok: false, msg: "Check which single student sits in the glowing center where ALL 3 circles overlap!" } }));
    }
  };

  const goNext = () => {
    if (sceneIdx < SCENES.length - 1) setSceneIdx(i => i + 1);
    else onDone();
  };

  const goPrev = () => {
    if (sceneIdx > 0) setSceneIdx(i => i - 1);
  };

  return (
    <div className="phase-container story-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 2 — INTERACTIVE STORY</span>
            <h2>The Great School Fest — Find the Common Team!</h2>
          </div>

          <div className="panel-dots">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                className={`panel-dot ${idx === sceneIdx ? 'active' : ''}`}
                onClick={() => setSceneIdx(idx)}
                title={s.title}
              />
            ))}
          </div>
        </div>

        {/* Top Progress Strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${((sceneIdx + 1) / SCENES.length) * 100}%` }} />
          </div>
          <span style={{ fontWeight: 900, fontSize: '0.88rem', color: '#ffd54f' }}>
            Scene {sceneIdx + 1} / {SCENES.length}
          </span>
          <button
            className="chip-btn"
            onClick={replayVoice}
            disabled={muted}
            style={{ fontSize: '0.8rem', padding: '5px 12px' }}
          >
            🔊 Story Audio
          </button>
        </div>

        <div className="story-content-wrapper">
          {/* ==================== LEFT INTERACTIVE VISUAL STAGE ==================== */}
          <div className="story-visual-card">
            <div className="story-card-top-bar">
              <div className="story-location-badge">
                <span>📍</span>
                <span>{scene.tag}</span>
              </div>
              {sceneIdx === 4 && (
                <span style={{ fontSize: '0.82rem', fontWeight: 900, color: '#00e676' }}>
                  Score: {missionSolvedCount} / 4
                </span>
              )}
            </div>

            {/* Scene 1 Visual */}
            {sceneIdx === 0 && (
              <div className="visual-graphic-container" style={{ padding: 6 }}>
                <StorySceneVisual scene="fest_entrance" />
              </div>
            )}

            {/* Scene 2 Visual (Interactive 3 Club Cards) */}
            {sceneIdx === 1 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="visual-graphic-container" style={{ padding: 6 }}>
                  <StorySceneVisual scene="meet_clubs" activeClub={activeClub} onSelectClub={(id) => setActiveClub(prev => (prev === id ? 'all' : id))} />
                </div>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: 'All 3 Clubs' },
                    { id: 'A', label: '💃 Dance (A)' },
                    { id: 'B', label: '🎵 Music (B)' },
                    { id: 'C', label: '🎨 Art (C)' }
                  ].map(btn => (
                    <button
                      key={btn.id}
                      className={`chip-btn ${activeClub === btn.id ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      onClick={() => setActiveClub(btn.id)}
                    >{btn.label}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Scene 3 Visual (Interactive 2-Circle Venn Diagram with Animated Overlap) */}
            {sceneIdx === 2 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="280" height="206" viewBox="0 0 280 206" style={{ maxWidth: '100%', height: 'auto' }}>
                    <text x="80" y="22" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">💃 Dance (A)</text>
                    <text x="200" y="22" fill="#c084fc" fontSize="12" fontWeight="900" textAnchor="middle">🎵 Music (B)</text>

                    <circle
                      cx="104"
                      cy="104"
                      r="64"
                      fill={venn2Filter === 'A' ? 'rgba(56,189,248,0.34)' : 'rgba(56,189,248,0.12)'}
                      stroke="#38bdf8"
                      strokeWidth={venn2Filter === 'A' ? 3.8 : 2.3}
                    />
                    <circle
                      cx="176"
                      cy="104"
                      r="64"
                      fill={venn2Filter === 'B' ? 'rgba(192,132,252,0.34)' : 'rgba(192,132,252,0.12)'}
                      stroke="#c084fc"
                      strokeWidth={venn2Filter === 'B' ? 3.8 : 2.3}
                    />

                    {/* Animated Overlap */}
                    <path
                      d="M 140 51.2 A 64 64 0 0 1 140 156.8 A 64 64 0 0 1 140 51.2 Z"
                      fill={venn2Filter === 'both' ? 'rgba(250,204,21,0.52)' : 'rgba(250,204,21,0.18)'}
                      stroke="#facc15"
                      strokeWidth={venn2Filter === 'both' ? 3.8 : 2}
                    />
                    {venn2Filter === 'both' && (
                      <circle cx="140" cy="104" r="28" fill="rgba(250,204,21,0.22)" className="lab-pulse-ring" />
                    )}

                    {SCENE3_STUDENTS.map(stu => {
                      const isBoth = stu.inA && stu.inB;
                      const dimmed =
                        (venn2Filter === 'A' && !stu.inA) ||
                        (venn2Filter === 'B' && !stu.inB) ||
                        (venn2Filter === 'both' && !isBoth);

                      return (
                        <g
                          key={stu.name}
                          onClick={() => setClickedStudent2(stu)}
                          style={{ cursor: 'pointer', opacity: dimmed ? 0.35 : 1, transition: 'opacity 0.25s ease' }}
                        >
                          <rect
                            x={stu.x - 24}
                            y={stu.y - 11}
                            width="48"
                            height="21"
                            rx="10"
                            fill={clickedStudent2?.name === stu.name ? '#facc15' : isBoth ? 'rgba(250,204,21,0.28)' : 'rgba(15,23,42,0.78)'}
                            stroke={isBoth ? '#facc15' : 'rgba(255,255,255,0.26)'}
                            strokeWidth="1.5"
                          />
                          <text
                            x={stu.x}
                            y={stu.y + 3.5}
                            fill={clickedStudent2?.name === stu.name ? '#0a0a2e' : isBoth ? '#fef08a' : '#f1f5f9'}
                            fontSize="11"
                            fontWeight="900"
                            textAnchor="middle"
                          >{stu.name}</text>
                        </g>
                      );
                    })}

                    <text x="140" y="192" fill="#cbd5e1" fontSize="10.5" fontWeight="800" textAnchor="middle">
                      Click any button below or tap a student name!
                    </text>
                  </svg>
                </div>

                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className={`chip-btn ${venn2Filter === 'A' ? 'active' : ''}`} style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => setVenn2Filter('A')}>Set A</button>
                  <button className={`chip-btn ${venn2Filter === 'B' ? 'active' : ''}`} style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => setVenn2Filter('B')}>Set B</button>
                  <button className={`chip-btn ${venn2Filter === 'both' ? 'active' : ''}`} style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => setVenn2Filter('both')}>✨ Intersection A ∩ B</button>
                  <button className="chip-btn" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => { setVenn2Filter('none'); setClickedStudent2(null); }}>Reset</button>
                </div>

                {clickedStudent2 && (
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, textAlign: 'center', color: clickedStudent2.inA && clickedStudent2.inB ? '#86efac' : '#cbd5e1' }}>
                    {clickedStudent2.inA && clickedStudent2.inB
                      ? `✓ ${clickedStudent2.name} is in BOTH Dance (A) and Music (B) → ${clickedStudent2.name} ∈ A ∩ B`
                      : `✕ ${clickedStudent2.name} is only in ${clickedStudent2.inA ? 'Dance (A)' : 'Music (B)'}, not both.`}
                  </div>
                )}
              </div>
            )}

            {/* Scene 4 Visual (Interactive 3-Circle Venn Mystery) */}
            {sceneIdx === 3 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="interactive-svg-stage" style={{ padding: 10 }}>
                  <svg width="280" height="215" viewBox="0 0 280 215" style={{ maxWidth: '100%', height: 'auto' }}>
                    <circle cx="110" cy="82" r="56" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="2.5" />
                    <circle cx="170" cy="82" r="56" fill="rgba(192,132,252,0.16)" stroke="#c084fc" strokeWidth="2.5" />
                    <circle cx="140" cy="130" r="56" fill="rgba(52,211,153,0.16)" stroke="#34d399" strokeWidth="2.5" />

                    {/* Highlighted Center A ∩ B ∩ C */}
                    <circle
                      cx="140"
                      cy="98"
                      r="19"
                      fill={venn3Focus === 'three' ? 'rgba(250,204,21,0.55)' : 'rgba(250,204,21,0.28)'}
                      stroke="#facc15"
                      strokeWidth={venn3Focus === 'three' ? 3.5 : 2}
                    />
                    {venn3Focus === 'three' && (
                      <circle cx="140" cy="98" r="23" fill="none" stroke="#facc15" strokeWidth="2" className="lab-pulse-ring" />
                    )}

                    <text x="58" y="28" fill="#38bdf8" fontSize="11" fontWeight="900" textAnchor="middle">💃 Dance (A)</text>
                    <text x="222" y="28" fill="#c084fc" fontSize="11" fontWeight="900" textAnchor="middle">🎵 Music (B)</text>
                    <text x="140" y="200" fill="#34d399" fontSize="11" fontWeight="900" textAnchor="middle">🎨 Art (C)</text>

                    {/* Only 1 Club */}
                    <g opacity={venn3Focus === 'all' || venn3Focus === 'one' ? 1 : 0.28}>
                      <text x="84" y="70" fill="#e2e8f0" fontSize="10.5" fontWeight="800" textAnchor="middle">Riya, Rahul</text>
                      <text x="196" y="70" fill="#e2e8f0" fontSize="10.5" fontWeight="800" textAnchor="middle">Karan</text>
                      <text x="140" y="160" fill="#e2e8f0" fontSize="10.5" fontWeight="800" textAnchor="middle">Kabir, Diya</text>
                    </g>

                    {/* Pairwise 2 Clubs */}
                    <g opacity={venn3Focus === 'all' || venn3Focus === 'two' ? 1 : 0.28}>
                      <text x="140" y="58" fill="#fde047" fontSize="11" fontWeight="900" textAnchor="middle">Aman</text>
                      <text x="176" y="116" fill="#fde047" fontSize="11" fontWeight="900" textAnchor="middle">Sneha</text>
                      <text x="104" y="116" fill="#94a3b8" fontSize="10" fontWeight="800" textAnchor="middle">∅</text>
                    </g>

                    {/* Center All 3 Clubs */}
                    <text x="140" y="102" fill="#ffffff" fontSize="11.5" fontWeight="900" textAnchor="middle">Priya</text>
                  </svg>
                </div>

                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: 'All Regions' },
                    { id: 'one', label: 'Only 1 Club' },
                    { id: 'two', label: '2 Clubs (A∩B, B∩C)' },
                    { id: 'three', label: '★ All 3 (A∩B∩C)' }
                  ].map(f => (
                    <button
                      key={f.id}
                      className={`chip-btn ${venn3Focus === f.id ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      onClick={() => setVenn3Focus(f.id)}
                    >{f.label}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Scene 5 Visual (Interactive 4-Task Detective Mission!) */}
            {sceneIdx === 4 && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {[0, 1, 2, 3].map(idx => (
                    <button
                      key={idx}
                      className={`chip-btn ${taskIdx === idx ? 'active' : ''}`}
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.78rem',
                        borderColor: taskStatus[idx]?.ok ? '#00e676' : undefined
                      }}
                      onClick={() => setTaskIdx(idx)}
                    >
                      {taskStatus[idx]?.ok ? '✓ ' : ''}Task {idx + 1}
                    </button>
                  ))}
                </div>

                {/* Task 1: Drag & Drop */}
                {taskIdx === 0 && (() => {
                  const unplaced = MISSION_DRAG_STUDENTS.filter(s => !dragPlacements[s.name]);
                  const dropProps = (zone) => ({
                    onDragOver: (e) => e.preventDefault(),
                    onDrop: (e) => {
                      e.preventDefault();
                      placeMissionStudent(e.dataTransfer.getData('text/plain') || selectedDragCard, zone);
                    },
                    onClick: () => selectedDragCard && placeMissionStudent(selectedDragCard, zone)
                  });
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#cbd5e1', textAlign: 'center' }}>
                        Drag or tap students into Dance Only (A), Both (A ∩ B), or Music Only (B):
                      </div>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {unplaced.map(s => (
                          <button
                            key={s.name}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', s.name);
                              setSelectedDragCard(s.name);
                            }}
                            onClick={() => setSelectedDragCard(prev => (prev === s.name ? null : s.name))}
                            className={`chip-btn ${selectedDragCard === s.name ? 'active' : ''}`}
                            style={{ padding: '4px 10px', fontSize: '0.8rem', cursor: 'grab' }}
                          >🧑 {s.name}</button>
                        ))}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                        {[
                          { key: 'onlyA', label: '💃 Dance Only', color: '#38bdf8' },
                          { key: 'both', label: '✨ A ∩ B', color: '#facc15' },
                          { key: 'onlyB', label: '🎵 Music Only', color: '#c084fc' }
                        ].map(z => (
                          <div
                            key={z.key}
                            {...dropProps(z.key)}
                            style={{
                              minHeight: 74,
                              padding: 6,
                              borderRadius: 12,
                              background: 'rgba(255,255,255,0.06)',
                              border: `1.8px dashed ${selectedDragCard ? z.color : 'rgba(255,255,255,0.22)'}`,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 4
                            }}
                          >
                            <span style={{ fontSize: '0.72rem', fontWeight: 900, color: z.color }}>{z.label}</span>
                            {MISSION_DRAG_STUDENTS.filter(s => dragPlacements[s.name] === z.key).map(s => (
                              <span
                                key={s.name}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDragPlacements(prev => { const c = { ...prev }; delete c[s.name]; return c; });
                                }}
                                style={{ fontSize: '0.76rem', fontWeight: 800, background: 'rgba(0,0,0,0.45)', padding: '2px 8px', borderRadius: 99, cursor: 'pointer' }}
                              >{s.name} ✕</span>
                            ))}
                          </div>
                        ))}
                      </div>
                      <button className="btn btn-primary" style={{ padding: '7px 14px', fontSize: '0.86rem' }} onClick={checkMissionTask1}>
                        ✓ Check Task 1
                      </button>
                    </div>
                  );
                })()}

                {/* Task 2: Select common elements from Dance & Art */}
                {taskIdx === 1 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', alignItems: 'center' }}>
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'set_lists',
                        labelA: '💃 Dance (A)',
                        setA: '{ Riya, Aman, Priya, Rahul }',
                        labelB: '🎨 Art (C)',
                        setB: '{ Priya, Kabir, Rahul, Diya }'
                      }}
                      size={180}
                    />
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#cbd5e1' }}>
                      Tap the students in Dance ∩ Art (A ∩ C):
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                      {['Riya', 'Priya', 'Kabir', 'Rahul', 'Aman', 'Diya'].map(nm => (
                        <button
                          key={nm}
                          className={`chip-btn ${task2Picked.includes(nm) ? 'active' : ''}`}
                          style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                          onClick={() => setTask2Picked(p => p.includes(nm) ? p.filter(x => x !== nm) : [...p, nm])}
                        >{nm}</button>
                      ))}
                    </div>
                    <button className="btn btn-primary" style={{ padding: '7px 14px', fontSize: '0.86rem' }} onClick={checkMissionTask2}>
                      ✓ Check Task 2
                    </button>
                  </div>
                )}

                {/* Task 3: Identify Intersection from Displayed Venn Diagram */}
                {taskIdx === 2 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', alignItems: 'center' }}>
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'venn',
                        labelA: '🎵 Music (B)',
                        labelB: '🎨 Art (C)',
                        onlyA: 'Karan',
                        both: 'Sneha, Tara',
                        onlyB: 'Kabir, Diya',
                        highlight: 'both',
                        caption: 'IDENTIFY B ∩ C'
                      }}
                      size={180}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                      {['{Sneha, Tara}', '{Karan}', '{Kabir, Diya}', '{Karan, Sneha}'].map((opt, idx) => (
                        <button
                          key={opt}
                          className={`chip-btn ${task3Selected === idx ? 'active' : ''}`}
                          style={{ padding: '7px 10px', fontSize: '0.82rem' }}
                          onClick={() => checkMissionTask3(idx)}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Task 4: Three-Set Intersection Challenge */}
                {taskIdx === 3 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', alignItems: 'center' }}>
                    <IntersectionDiagram
                      diagramData={{
                        mode: 'venn3',
                        labelA: 'Dance (A)',
                        labelB: 'Music (B)',
                        labelC: 'Art (C)',
                        onlyA: 'Riya',
                        onlyB: 'Karan',
                        onlyC: 'Kabir',
                        ab: 'Aman',
                        ac: '∅',
                        bc: 'Sneha',
                        abc: 'Priya',
                        caption: 'WHICH STUDENT IS IN A ∩ B ∩ C?'
                      }}
                      size={185}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                      {['{Aman}', '{Priya}', '{Sneha}', '{Riya, Karan}'].map((opt, idx) => (
                        <button
                          key={opt}
                          className={`chip-btn ${task4Selected === idx ? 'active' : ''}`}
                          style={{ padding: '7px 10px', fontSize: '0.82rem' }}
                          onClick={() => checkMissionTask4(idx)}
                        >{opt}</button>
                      ))}
                    </div>
                  </div>
                )}

                {taskStatus[taskIdx] && (
                  <FeedbackBanner feedback={{ success: taskStatus[taskIdx].ok, text: taskStatus[taskIdx].msg }} />
                )}
              </div>
            )}

            {/* Scene 6 Visual (Celebration) */}
            {sceneIdx === 5 && (
              <div className="visual-graphic-container" style={{ padding: 6 }}>
                <StorySceneVisual scene="fest_complete" />
              </div>
            )}
          </div>

          {/* ==================== RIGHT STORY NARRATIVE & REVISION CARD ==================== */}
          <div className="story-text-card">
            <h3 className="story-title" style={{ color: '#ffd54f' }}>{scene.title}</h3>

            <div className="story-dialog-box">
              <p className="story-body-text">{scene.body}</p>
            </div>

            {sceneIdx === 5 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ background: 'rgba(0,230,118,0.12)', border: '1px solid rgba(0,230,118,0.4)', borderRadius: 12, padding: '10px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#00e676' }}>{missionSolvedCount} / 4</div>
                    <div style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: 700 }}>Mission Correct Answers</div>
                  </div>
                  <div style={{ background: 'rgba(250,204,21,0.12)', border: '1px solid rgba(250,204,21,0.4)', borderRadius: 12, padding: '10px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#ffd54f' }}>{Math.round((missionSolvedCount / 4) * 100)}%</div>
                    <div style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: 700 }}>Festival Score</div>
                  </div>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.28)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 12, padding: '10px 14px', fontSize: '0.86rem', color: '#e2e8f0', lineHeight: 1.55 }}>
                  <strong style={{ color: '#00e5ff' }}>What You Learned &amp; Notation Revision:</strong>
                  <div>• <strong>A ∩ B</strong>: elements common to BOTH A and B</div>
                  <div>• <strong>A ∩ B ∩ C</strong>: elements common to ALL THREE sets</div>
                  <div>• <strong>n(A ∩ B)</strong>: number of elements in the intersection</div>
                  <div>• <strong>∅</strong>: empty intersection when sets share nothing</div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  background: 'rgba(255, 193, 7, 0.1)',
                  border: '1.5px solid rgba(255, 193, 7, 0.5)',
                  borderRadius: 14,
                  padding: '11px 16px',
                  textAlign: 'center',
                  color: '#ffd54f',
                  fontWeight: 800,
                  fontSize: '0.94rem'
                }}
              >
                {scene.quote}
              </div>
            )}

            {/* White Companion Speech Bubble with Voice Button */}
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
                <RoboMascot mood={sceneIdx === 5 ? 'celebrating' : 'curious'} size="small" />
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{scene.mascotLine}</span>
              </div>

              <button
                type="button"
                onClick={replayVoice}
                disabled={muted}
                title="Listen to Scene Narration"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: 'none',
                  background: '#2e1a6b',
                  color: '#ffd54f',
                  cursor: muted ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '1rem'
                }}
              >
                🔊
              </button>
            </div>

            {sceneIdx === 5 && wonderVote && (
              <div style={{ fontSize: '0.84rem', color: '#86efac', fontWeight: 700, textAlign: 'center' }}>
                ✓ Great detective instinct from Wonder! Step into the Interactive Lab next.
              </div>
            )}

            <div className="story-nav-buttons" style={{ marginTop: 4 }}>
              <button
                className="btn btn-secondary"
                onClick={goPrev}
                disabled={sceneIdx === 0}
                style={{ opacity: sceneIdx === 0 ? 0.5 : 1 }}
              >
                <span>←</span>
                <span>Prev</span>
              </button>
              <button className="btn btn-primary" onClick={goNext}>
                <span>{scene.cta}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
