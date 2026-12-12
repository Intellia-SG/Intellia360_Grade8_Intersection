import React, { useState, useEffect } from 'react';
import { PRACTICE_WORLDS, makeQuestion } from '../mathData.js';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { HintPanel } from '../components/ui/CommonUI.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { practiceQuestionNarration, practiceFeedbackNarration } from '../utils/narration.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export function calcStars(score) {
  if (score == null) return 0;
  if (score >= 8) return 3;
  if (score >= 6) return 2;
  if (score >= 4) return 1;
  return 0;
}

export function totalStarsEarned(worldScores = []) {
  return worldScores.reduce((acc, s) => acc + calcStars(s), 0);
}

export function PracticePhase({
  muted,
  xp,
  streak,
  worldScores = Array(10).fill(null),
  currentWorld = 0,
  onSelectWorld,
  onRetryWorld,
  onAnswerQuestion,
  onGoReflect
}) {
  const [qIndex, setQIndex] = useState(0);
  const [qData, setQData] = useState(() => makeQuestion(currentWorld));
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(null);

  const world = PRACTICE_WORLDS[currentWorld] || PRACTICE_WORLDS[0];
  const totalStars = totalStarsEarned(worldScores);
  const hasAnyCompleted = worldScores.some(s => s != null && s >= 4);

  useEffect(() => {
    setQData(makeQuestion(currentWorld));
    setSelectedIdx(null);
    setAttemptCount(0);
    setShowHint(false);
    setFeedbackModal(null);
    return () => stopNarration();
  }, [qIndex, currentWorld]);

  const handleSelectOption = (idx) => {
    if (feedbackModal) return;
    setSelectedIdx(idx);
    const isCorrect = idx === qData.correctIndex;

    if (isCorrect) {
      const earned = attemptCount === 0 ? 10 : 5;
      onAnswerQuestion({
        question: qData,
        isCorrect: true,
        attempt: attemptCount + 1,
        usedHint: showHint
      });
      narrate(practiceFeedbackNarration(true), !muted);
      setFeedbackModal({
        isCorrect: true,
        xpEarned: earned,
        explanation: qData.explanation
      });
    } else {
      const nextAttempt = attemptCount + 1;
      setAttemptCount(nextAttempt);
      onAnswerQuestion({
        question: qData,
        isCorrect: false,
        attempt: nextAttempt,
        usedHint: showHint
      });
      narrate(practiceFeedbackNarration(false), !muted);
      if (nextAttempt >= 2) {
        setFeedbackModal({
          isCorrect: false,
          xpEarned: 0,
          explanation: qData.explanation
        });
      }
    }
  };

  const handleContinue = () => {
    setFeedbackModal(null);
    setSelectedIdx(null);
    setAttemptCount(0);
    setShowHint(false);
    if (qIndex < 9) {
      setQIndex(i => i + 1);
      return;
    }
    const worldScore = worldScores[currentWorld] || 0;
    if (worldScore < 4) {
      onRetryWorld(currentWorld);
      setQIndex(0);
    } else if (currentWorld < 9) {
      onSelectWorld(currentWorld + 1);
      setQIndex(0);
    } else {
      onGoReflect();
    }
  };

  return (
    <div className="phase-container practice-phase">
      <div className="glass-card phase-card">
        {/* Top Stats Bar */}
        <div className="play-stats-bar">
          <div className="stat-pill xp-pill">
            <span>⚡</span>
            <span>{xp} XP</span>
          </div>
          <div className="stat-pill streak-pill">
            <span>🔥</span>
            <span>{streak} Streak</span>
          </div>
          <div className="stat-pill" style={{ color: '#ffd54f' }}>
            <span>⭐</span>
            <span>{totalStars} / 30 Stars</span>
          </div>
          <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
            Q{qIndex + 1} of 10 ({world.name})
          </div>
          {hasAnyCompleted && (
            <button className="btn btn-primary" style={{ padding: '7px 16px', fontSize: '0.86rem' }} onClick={onGoReflect}>
              Go to Reflect 📓 →
            </button>
          )}
        </div>

        {/* Horizontal 10-World Tour Map */}
        <div className="world-map-wrapper">
          <div className="world-map-header">
            <span>🧭</span>
            <h3>Intersection World Tour (10 Worlds · 100 Random Questions)</h3>
          </div>

          <div className="world-scroll-container">
            {PRACTICE_WORLDS.map((w, idx) => {
              const score = worldScores[idx];
              const stars = calcStars(score);
              const unlocked = idx === 0 || (worldScores[idx - 1] != null && worldScores[idx - 1] >= 4);
              const isActive = idx === currentWorld;
              const hasBonus = stars === 3;

              return (
                <div
                  key={w.id}
                  className={`world-card-chip ${isActive ? 'active-world' : ''} ${unlocked ? 'unlocked' : 'locked'}`}
                  onClick={() => {
                    if (!unlocked) return;
                    onSelectWorld(idx);
                    setQIndex(0);
                  }}
                  title={unlocked ? `World ${idx + 1}: ${w.name}` : 'Score ≥4/10 in previous world to unlock'}
                >
                  <div className="world-num-badge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{w.icon} World {idx + 1}</span>
                    {score != null && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRetryWorld(idx);
                          setQIndex(0);
                        }}
                        title="Retry with brand-new random questions"
                        style={{ background: 'transparent', border: 'none', color: '#00e5ff', cursor: 'pointer', padding: 2, fontWeight: 900 }}
                      >
                        ↻
                      </button>
                    )}
                  </div>
                  <div className="world-landmark-title">{w.name}</div>
                  <div className="world-country-name">{w.range}</div>
                  {unlocked ? (
                    <div className="world-stars-row">
                      {[0, 1, 2].map(s => (
                        <span key={s} style={{ color: s < stars ? '#ffd54f' : 'rgba(255,255,255,0.22)', fontSize: '0.95rem' }}>
                          ★
                        </span>
                      ))}
                      {score != null && (
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, marginLeft: 5, color: '#ffd54f' }}>
                          {Math.min(10, score)}/10
                        </span>
                      )}
                      {hasBonus && (
                        <span style={{ fontSize: '0.7rem', marginLeft: 5, color: '#00e676', fontWeight: 800 }}>
                          ★Mastered
                        </span>
                      )}
                    </div>
                  ) : (
                    <div style={{ marginTop: 4, fontSize: '0.82rem', color: 'rgba(255,255,255,0.45)' }}>🔒 Need 4/10</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Question Card */}
        <div className="question-renderer-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span className="question-type-badge">{qData.ruleLabel}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="chip-btn"
                onClick={() => !muted && narrate(practiceQuestionNarration(qData.prompt), true)}
                disabled={muted}
              >
                🔊 Read Question
              </button>
              <button className="chip-btn" onClick={() => setShowHint(h => !h)}>
                💡 Hint
              </button>
            </div>
          </div>

          <div className="question-visual-scaffold">
            <IntersectionDiagram diagramData={qData.diagramData} size={195} />
          </div>

          <p className="question-text-title">{qData.prompt}</p>

          <HintPanel hint={qData.hint} visible={showHint} />

          {attemptCount === 1 && !feedbackModal && (
            <div style={{ color: '#ff8a65', fontWeight: 800, fontSize: '0.9rem', textAlign: 'center' }}>
              Not quite! Try once more — click 💡 Hint if you need a clue.
            </div>
          )}

          <div className="mcq-options-grid">
            {qData.options.map((opt, idx) => {
              const isChosenWrong = selectedIdx === idx && idx !== qData.correctIndex;
              return (
                <button
                  key={idx}
                  disabled={!!feedbackModal}
                  onClick={() => handleSelectOption(idx)}
                  className={`mcq-option-btn ${isChosenWrong ? 'animate-shake' : ''}`}
                  style={
                    isChosenWrong
                      ? { borderColor: '#ef5350', background: 'rgba(239, 83, 80, 0.2)' }
                      : undefined
                  }
                >
                  <span className="option-letter">{LETTERS[idx]}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ChanceQuest Feedback Modal */}
        {feedbackModal && (
          <div className="feedback-overlay-backdrop" onClick={handleContinue}>
            <div
              className={`feedback-modal-card ${feedbackModal.isCorrect ? 'correct' : 'incorrect'}`}
              onClick={e => e.stopPropagation()}
            >
              <span style={{ fontSize: '3.2rem' }}>{feedbackModal.isCorrect ? '🎉' : '🥺'}</span>
              <h3 className="feedback-title">
                {feedbackModal.isCorrect ? 'Case Solved!' : 'Keep Investigating!'}
              </h3>
              {feedbackModal.xpEarned > 0 && (
                <div className="feedback-xp-burst">+{feedbackModal.xpEarned} XP</div>
              )}
              <p className="feedback-explanation">{feedbackModal.explanation}</p>
              <button className="btn btn-primary" onClick={handleContinue}>
                <span>
                  {qIndex < 9
                    ? 'Next Question'
                    : (worldScores[currentWorld] || 0) < 4
                    ? 'Retry World (Need 4/10)'
                    : currentWorld < 9
                    ? 'Unlock Next World'
                    : 'Go to Reflect'}
                </span>
                <span>→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
