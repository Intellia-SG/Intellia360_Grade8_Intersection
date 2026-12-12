import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RoboMascot } from '../components/Mascot.jsx';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { totalStarsEarned } from './PracticePhase.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { reflectNarration, reflectCompleteNarration } from '../utils/narration.js';

export const INTERSECTION_BADGES = [
  {
    id: 'intersection_detective',
    icon: '🕵️',
    label: '🕵️ Intersection Detective',
    name: 'Intersection Detective',
    description: 'Complete Wonder and Story phases',
    check: (s) => !!(s.phaseComplete?.wonder && s.phaseComplete?.story)
  },
  {
    id: 'lab_scientist',
    icon: '🧪',
    label: '🧪 Lab Scientist',
    name: 'Lab Scientist',
    description: 'Complete all 3 Simulation stations',
    check: (s) => Array.isArray(s.simStationsComplete) && s.simStationsComplete.every(Boolean)
  },
  {
    id: 'angle_ace',
    icon: '📐',
    label: '📐 Angle Ace',
    name: 'Angle Ace',
    description: 'Solve 3+ angle or perpendicular questions',
    check: (s) => (s.angleCorrect || 0) >= 3
  },
  {
    id: 'coordinate_navigator',
    icon: '🧭',
    label: '🧭 Coordinate Navigator',
    name: 'Coordinate Navigator',
    description: 'Solve 3+ coordinate crossing questions',
    check: (s) => (s.coordCorrect || 0) >= 3
  },
  {
    id: 'venn_master',
    icon: '🔮',
    label: '🔮 Venn Master',
    name: 'Venn Master',
    description: 'Unlock 3+ total practice stars',
    check: (s) => totalStarsEarned(s.worldScores) >= 3
  },
  {
    id: 'perfect_crossing',
    icon: '💎',
    label: '💎 Perfect Crossing',
    name: 'Perfect Crossing',
    description: 'Score 10/10 in any world',
    check: (s) => Array.isArray(s.worldScores) && s.worldScores.some(v => v >= 10)
  },
  {
    id: 'streak_star',
    icon: '🔥',
    label: '🔥 Streak Star',
    name: 'Streak Star',
    description: 'Reach a streak of 5 correct answers in a row',
    check: (s) => (s.maxStreak || 0) >= 5
  },
  {
    id: 'global_navigator',
    icon: '🌍',
    label: '🌍 Master Navigator',
    name: 'Master Navigator',
    description: 'Complete all 5 phases of IntersectionQuest',
    check: (s) =>
      !!(
        s.phaseComplete?.wonder &&
        s.phaseComplete?.story &&
        s.phaseComplete?.simulate &&
        s.phaseComplete?.practice &&
        s.phaseComplete?.reflect
      )
  }
];

function getRankTitle(xp) {
  if (xp >= 500) return 'Master Intersection Profiler';
  if (xp >= 300) return 'Senior Crossing Analyst';
  if (xp >= 150) return 'Lead Case Investigator';
  if (xp >= 50) return 'Junior Intersection Detective';
  return 'Rookie Sleuth';
}

const EXIT_TICKET_QUESTIONS = [
  {
    prompt: "Two intersecting straight lines form a linear pair where one angle is 65°. What is the adjacent angle?",
    options: ["65°", "115°", "25°", "180°"],
    correctIndex: 1,
    diagramData: { mode: 'angles', givenAngle: 65, askType: 'adjacent', exprLabel: 'x°' }
  },
  {
    prompt: "Where do the two lines y = x + 1 and y = -x + 5 intersect?",
    options: ["(2, 3)", "(3, 2)", "(1, 4)", "(0, 5)"],
    correctIndex: 0,
    diagramData: { mode: 'coord', px: 2, py: 3, m1: 1, m2: -1, eq1: 'y = x + 1', eq2: 'y = -x + 5', showUnknown: true }
  },
  {
    prompt: "Line A has slope m₁ = 3. What slope m₂ makes Line B perpendicular (90°) to Line A?",
    options: ["3", "-3", "1/3", "-1/3"],
    correctIndex: 3,
    diagramData: { mode: 'perpendicular', m1: '3', m2: '?', angleLabel: '90°' }
  }
];

export function ReflectPhase({
  muted,
  xp,
  worldScores = [],
  unlockedBadges = [],
  onCompleteReflect,
  onRestart
}) {
  const [ticketIdx, setTicketIdx] = useState(0);
  const [ticketScore, setTicketScore] = useState(0);
  const [ticketDone, setTicketDone] = useState(false);
  const [ticketFeedback, setTicketFeedback] = useState(null);
  const [journalText, setJournalText] = useState('');
  const [saved, setSaved] = useState(false);

  const totalStars = totalStarsEarned(worldScores);
  const rankTitle = getRankTitle(xp);
  const promptText =
    reflectNarration()[0]?.text ||
    "Great work completing the module! In your own words, explain what an intersection is and how angles, slopes, or equations help us find where two paths meet.";

  useEffect(() => {
    narrate(reflectNarration(), !muted);
    return () => stopNarration();
  }, [muted]);

  const handleTicketOption = (idx) => {
    const q = EXIT_TICKET_QUESTIONS[ticketIdx];
    const ok = idx === q.correctIndex;
    if (ok) {
      setTicketScore(s => s + 1);
      setTicketFeedback({ ok: true, msg: '✓ Correct!' });
    } else {
      setTicketFeedback({ ok: false, msg: `Not quite — answer is ${q.options[q.correctIndex]}.` });
    }
    setTimeout(() => {
      setTicketFeedback(null);
      if (ticketIdx < EXIT_TICKET_QUESTIONS.length - 1) {
        setTicketIdx(i => i + 1);
      } else {
        setTicketDone(true);
      }
    }, 900);
  };

  const handleSaveJournal = () => {
    if (!journalText.trim() || saved) return;
    setSaved(true);
    narrate(reflectCompleteNarration(), !muted);
    try { confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } }); } catch {}
    if (onCompleteReflect) onCompleteReflect();
  };

  return (
    <div className="phase-container reflect-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 5 — REFLECT</span>
            <h2>Exit Ticket & Case Closure</h2>
          </div>
          <span style={{ color: '#ffd54f', fontWeight: 800 }}>Intersection Detective 🕵️</span>
        </div>

        {/* Exit Ticket */}
        {ticketDone ? (
          <div
            style={{
              marginBottom: 20,
              padding: '12px 18px',
              borderRadius: 14,
              background: 'rgba(0, 230, 118, 0.14)',
              border: '1px solid #00e676',
              color: '#00e676',
              fontWeight: 800,
              textAlign: 'center'
            }}
          >
            ✅ Exit Ticket Complete! Score: {ticketScore} / {EXIT_TICKET_QUESTIONS.length}
          </div>
        ) : (
          <div className="question-renderer-card" style={{ marginBottom: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="question-type-badge">Exit Ticket ({ticketIdx + 1} of {EXIT_TICKET_QUESTIONS.length})</span>
              {ticketFeedback && (
                <span style={{ fontWeight: 800, color: ticketFeedback.ok ? '#00e676' : '#ff8a65' }}>
                  {ticketFeedback.msg}
                </span>
              )}
            </div>
            <div className="question-visual-scaffold">
              <IntersectionDiagram diagramData={EXIT_TICKET_QUESTIONS[ticketIdx].diagramData} size={160} />
            </div>
            <p className="question-text-title">{EXIT_TICKET_QUESTIONS[ticketIdx].prompt}</p>
            <div className="mcq-options-grid">
              {EXIT_TICKET_QUESTIONS[ticketIdx].options.map((opt, idx) => (
                <button
                  key={idx}
                  disabled={!!ticketFeedback}
                  onClick={() => handleTicketOption(idx)}
                  className="mcq-option-btn"
                >
                  <span className="option-letter">{['A', 'B', 'C', 'D'][idx]}.</span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Completion Certificate Card */}
        <div className="completion-certificate-card glass-card">
          <div className="cert-header">
            <RoboMascot mood="celebrating" size="large" />
            <div>
              <span className="phase-tag" style={{ background: 'rgba(255,193,7,0.2)', color: '#ffd54f', padding: '4px 12px', borderRadius: 999 }}>
                {rankTitle}
              </span>
              <h1 className="cert-title">Intersection Detective!</h1>
              <p className="cert-subtitle">Intersection of Lines, Angles & Graphs — Grade 8 Mathematics</p>
            </div>
          </div>

          <div className="cert-stats-row">
            <div className="cert-stat-box">
              <span className="stat-value">{xp}</span>
              <span className="stat-label">Total XP Earned</span>
            </div>
            <div className="cert-stat-box">
              <span className="stat-value">{totalStars}/30</span>
              <span className="stat-label">World Stars</span>
            </div>
            <div className="cert-stat-box">
              <span className="stat-value">{unlockedBadges.length}/{INTERSECTION_BADGES.length}</span>
              <span className="stat-label">Badges Unlocked</span>
            </div>
          </div>

          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', fontSize: '1.25rem' }}>
              🏅 Detective Badges
            </h3>
            <div className="badges-flex-row">
              {INTERSECTION_BADGES.map(b => {
                const isUnlocked = unlockedBadges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`badge-chip-card ${isUnlocked ? 'badge-unlocked' : 'badge-locked'}`}
                    title={b.description}
                  >
                    <span>{b.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="reflection-journal-box">
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', fontSize: '1.2rem' }}>
              📓 Detective's Intersection Journal
            </h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              "{promptText}"
            </p>
            <textarea
              className="journal-textarea"
              rows="3"
              placeholder="Dear AxisBot, an intersection is when..."
              value={journalText}
              onChange={e => setJournalText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button
                className="btn btn-primary"
                onClick={handleSaveJournal}
                disabled={journalText.trim().length < 10 || saved}
              >
                <span>{saved ? 'Journal Saved! ✓' : 'Save to Journal'}</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
            <button className="btn btn-secondary" onClick={onRestart}>
              <span>↻</span>
              <span>Start Fresh IntersectionQuest Session</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
