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
    icon: '🔍',
    label: '🔍 Club Explorer',
    name: 'Club Explorer',
    description: 'Complete Wonder and Story phases',
    check: (s) => !!(s.phaseComplete?.wonder && s.phaseComplete?.story)
  },
  {
    id: 'lab_scientist',
    icon: '🧪',
    label: '🧪 Venn Scientist',
    name: 'Venn Scientist',
    description: 'Complete all 3 Simulation stations',
    check: (s) => Array.isArray(s.simStationsComplete) && s.simStationsComplete.every(Boolean)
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
    label: '💎 Perfect World',
    name: 'Perfect World',
    description: 'Score 10/10 in any Intersection world',
    check: (s) => Array.isArray(s.worldScores) && s.worldScores.some(v => v >= 10)
  },
  {
    id: 'streak_star',
    icon: '🔥',
    label: '🔥 Streak Star',
    name: 'Streak Star',
    description: 'Reach a streak of 4 correct answers in a row',
    check: (s) => (s.maxStreak || 0) >= 4
  },
  {
    id: 'global_navigator',
    icon: '🏆',
    label: '🏆 Master of Sets',
    name: 'Master of Sets',
    description: 'Complete all 5 phases of the Intersection module',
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
  if (xp >= 70) return 'Master of Set Intersection';
  if (xp >= 40) return 'Senior Club Analyst';
  if (xp >= 20) return 'Venn Diagram Explorer';
  return 'Junior Set Sleuth';
}

const EXIT_TICKET_QUESTIONS = [
  {
    prompt: "Set A = {Rahul, Priya, Aman} and Set B = {Priya, Aman, Karan}. What is A ∩ B?",
    options: ["{Priya, Aman}", "{Rahul, Karan}", "{Rahul, Priya, Aman, Karan}", "∅"],
    correctIndex: 0,
    diagramData: {
      mode: 'set_lists',
      labelA: 'Set A',
      setA: '{ Rahul, Priya, Aman }',
      labelB: 'Set B',
      setB: '{ Priya, Aman, Karan }'
    }
  },
  {
    prompt: "Which symbol stands for the intersection of Set A and Set B?",
    options: ["A ∪ B", "A ∩ B", "A \\ B", "A + B"],
    correctIndex: 1,
    diagramData: {
      mode: 'venn',
      labelA: 'Set A',
      labelB: 'Set B',
      onlyA: 'A only',
      both: '?',
      onlyB: 'B only',
      highlight: 'both',
      caption: 'WHICH SYMBOL REPRESENTS THE OVERLAP?'
    }
  },
  {
    prompt: "If two sets have ZERO elements in common, what is their intersection?",
    options: ["A", "B", "∅ (Empty set)", "1"],
    correctIndex: 2,
    diagramData: {
      mode: 'venn_disjoint',
      labelA: 'Set X',
      labelB: 'Set Y',
      itemsA: '1, 3',
      itemsB: '2, 4'
    }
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
    "Great work finishing the School Club Challenge! In your own words, explain what set intersection A ∩ B means using a real-life example.";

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
            <h2>Exit Ticket &amp; Case Closure</h2>
          </div>
          <span style={{ color: '#ffd54f', fontWeight: 800 }}>Intersection of Sets (A ∩ B)</span>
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
              <IntersectionDiagram diagramData={EXIT_TICKET_QUESTIONS[ticketIdx].diagramData} size={170} />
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
              <h1 className="cert-title">Set Intersection Master!</h1>
              <p className="cert-subtitle">Intersection of Sets (A ∩ B) — Grade 8 Mathematics</p>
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
              🏅 Achievement Badges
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
              📓 Set Intersection Reflection
            </h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              "{promptText}"
            </p>
            <textarea
              className="journal-textarea"
              rows="3"
              placeholder="In my own words, A ∩ B means..."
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
              <span>Restart Module</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
