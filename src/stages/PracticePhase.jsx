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
  const [qData, setQData] = useState(() => makeQuestion(currentWorld, 0));
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [pickedChips, setPickedChips] = useState([]);
  const [numericAnswer, setNumericAnswer] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(null);

  const world = PRACTICE_WORLDS[currentWorld] || PRACTICE_WORLDS[0];
  const totalStars = totalStarsEarned(worldScores);
  const hasAnyCompleted = worldScores.some(s => s != null && s >= 4);

  useEffect(() => {
    setQData(makeQuestion(currentWorld, qIndex));
    setSelectedIdx(null);
    setPickedChips([]);
    setNumericAnswer('');
    setAttemptCount(0);
    setShowHint(false);
    setFeedbackModal(null);
    return () => stopNarration();
  }, [qIndex, currentWorld]);

  const recordAttemptResult = (isCorrect) => {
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

  const handleSelectMcq = (idx) => {
    if (feedbackModal) return;
    setSelectedIdx(idx);
    recordAttemptResult(idx === qData.correctIndex);
  };

  const handleSubmitChips = () => {
    if (feedbackModal || !pickedChips.length) return;
    const expected = qData.correctItems || [];
    const ok = pickedChips.length === expected.length && expected.every(item => pickedChips.includes(item));
    recordAttemptResult(ok);
  };

  const handleSubmitNumeric = () => {
    if (feedbackModal) return;
    const val = parseFloat(String(numericAnswer).trim());
    if (!Number.isFinite(val)) return;
    recordAttemptResult(val === qData.correctNum);
  };

  const handleContinue = () => {
    setFeedbackModal(null);
    setSelectedIdx(null);
    setPickedChips([]);
    setNumericAnswer('');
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

  const currentWorldScore = worldScores[currentWorld] || 0;
  const passedWorld = currentWorldScore >= 4;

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
          <div className="stat-pill" style={{ color: '#00e5ff' }}>
            <span>Format: {qData.formatLabel}</span>
          </div>
          <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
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
            <h3>Intersection World Tour (10 Worlds · 100 Progressive Questions · Need 4/10 to Unlock Next)</h3>
          </div>

          <div className="world-scroll-container">
            {PRACTICE_WORLDS.map((w, idx) => {
              const score = worldScores[idx];
              const stars = calcStars(score);
              const unlocked = idx === 0 || (worldScores[idx - 1] != null && worldScores[idx - 1] >= 4);
              const isActive = idx === currentWorld;

              return (
                <div
                  key={w.id}
                  className={`world-card-chip ${isActive ? 'active-world' : ''} ${unlocked ? 'unlocked' : 'locked'}`}
                  onClick={() => {
                    if (!unlocked) return;
                    onSelectWorld(idx);
                    setQIndex(0);
                  }}
                  title={unlocked ? `${w.name} (${w.tag}): ${w.focus}` : `Score 4/10 in ${PRACTICE_WORLDS[idx - 1].name} to unlock`}
                >
                  <div className="world-num-badge" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>W{idx + 1} · {w.range}</span>
                    <span>{unlocked ? w.icon : '🔒'}</span>
                  </div>
                  <div className="world-landmark-title">{w.name}</div>
                  <div className="world-country-name">{w.tag} · {w.focus}</div>
                  <div className="world-stars-row">
                    {[1, 2, 3].map(s => (
                      <span key={s} style={{ fontSize: '0.9rem', color: s <= stars ? '#ffd54f' : 'rgba(255,255,255,0.22)' }}>
                        ★
                      </span>
                    ))}
                    {score != null && (
                      <span style={{ marginLeft: 'auto', fontSize: '0.74rem', fontWeight: 800, color: score >= 4 ? '#86efac' : '#ff8a65' }}>
                        {score}/10
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Question Progress Bar */}
        <div className="question-progress-wrap">
          <div className="question-progress-info">
            <span>World {currentWorld + 1}: {world.name} ({world.tag}) — Question {qIndex + 1}/10</span>
            <span>{Math.round(((qIndex + 1) / 10) * 100)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${((qIndex + 1) / 10) * 100}%` }} />
          </div>
        </div>

        {/* Active Question Renderer */}
        <div className="question-renderer-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="question-type-badge">{qData.ruleLabel}</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {attemptCount === 1 && !feedbackModal && (
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#ff8a65' }}>
                  1 try left! Check carefully.
                </span>
              )}
              <button
                className="chip-btn"
                onClick={() => !muted && narrate(practiceQuestionNarration(qData.prompt), true)}
                disabled={muted}
                style={{ fontSize: '0.82rem', padding: '5px 12px' }}
              >
                🔊 Listen
              </button>
            </div>
          </div>

          <div className="question-visual-scaffold">
            <IntersectionDiagram diagramData={qData.diagramData} size={200} />
          </div>

          <h3 className="question-text-title">{qData.prompt}</h3>

          {/* Format 1: Multiple Choice */}
          {qData.type === 'mcq' && (
            <div className="mcq-options-grid">
              {qData.options.map((opt, idx) => {
                const isChosen = selectedIdx === idx;
                const isCorrectChoice = idx === qData.correctIndex;
                let statusClass = '';
                if (feedbackModal) {
                  if (isCorrectChoice) statusClass = 'opt-correct';
                  else if (isChosen) statusClass = 'opt-wrong';
                }

                return (
                  <button
                    key={idx}
                    disabled={!!feedbackModal}
                    onClick={() => handleSelectMcq(idx)}
                    className={`mcq-option-btn ${statusClass}`}
                  >
                    <span className="option-letter">{LETTERS[idx]}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Format 2: Interactive Set Picker */}
          {qData.type === 'chip_builder' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                {qData.candidates.map(item => {
                  const selected = pickedChips.includes(item);
                  return (
                    <button
                      key={item}
                      disabled={!!feedbackModal}
                      className={`chip-btn ${selected ? 'active' : ''}`}
                      style={{ padding: '9px 16px', fontSize: '0.96rem' }}
                      onClick={() =>
                        setPickedChips(prev =>
                          prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]
                        )
                      }
                    >
                      {selected ? '✓ ' : ''}{item}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffd54f' }}>
                Your Selected Set: &#123;{pickedChips.length ? pickedChips.join(', ') : 'tap elements above'}&#125;
              </div>

              <button
                className="btn btn-primary"
                disabled={!!feedbackModal || !pickedChips.length}
                onClick={handleSubmitChips}
              >
                ✓ Submit Set Intersection
              </button>
            </div>
          )}

          {/* Format 3: Direct Numeric Cardinality Input */}
          {qData.type === 'numeric_input' && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 800, color: '#cbd5e1', fontSize: '1rem' }}>Answer:</span>
              <input
                type="number"
                className="interactive-text-input"
                placeholder="?"
                disabled={!!feedbackModal}
                value={numericAnswer}
                onChange={e => setNumericAnswer(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmitNumeric()}
                style={{ width: 110, textAlign: 'center', fontSize: '1.15rem', padding: '10px 14px' }}
              />
              {qData.unitLabel && (
                <span style={{ fontWeight: 700, color: 'var(--text-muted)' }}>{qData.unitLabel}</span>
              )}
              <button
                className="btn btn-primary"
                disabled={!!feedbackModal || numericAnswer === ''}
                onClick={handleSubmitNumeric}
              >
                ✓ Check Answer
              </button>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
            <button className="btn btn-secondary" onClick={() => setShowHint(h => !h)} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              <span>💡</span>
              <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
            </button>
          </div>

          <HintPanel hint={qData.hint} visible={showHint} />
        </div>

        {/* Instant Feedback Modal */}
        {feedbackModal && (
          <div className="feedback-overlay-backdrop">
            <div className={`feedback-modal-card ${feedbackModal.isCorrect ? 'correct' : 'incorrect'}`}>
              <div style={{ fontSize: '2.8rem' }}>
                {feedbackModal.isCorrect ? '🎉' : '🔍'}
              </div>
              <h2 className="feedback-title">
                {feedbackModal.isCorrect ? 'Excellent! Common Elements Found!' : 'Not quite!'}
              </h2>
              {feedbackModal.isCorrect && (
                <div className="feedback-xp-burst">+{feedbackModal.xpEarned} XP</div>
              )}
              <p className="feedback-explanation">{feedbackModal.explanation}</p>
              <button className="btn btn-primary" onClick={handleContinue}>
                <span>
                  {qIndex < 9
                    ? 'Next Question'
                    : !passedWorld
                    ? `Retry ${world.name} (${currentWorldScore}/10 — Need 4/10)`
                    : currentWorld < 9
                    ? `Unlock ${PRACTICE_WORLDS[currentWorld + 1].name}`
                    : 'View Final Certificate'}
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
