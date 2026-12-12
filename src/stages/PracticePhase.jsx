import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { FINAL_ASSESSMENT_QUESTIONS } from '../mathData.js';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { HintPanel } from '../components/ui/CommonUI.jsx';
import { RoboMascot } from '../components/Mascot.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { practiceQuestionNarration, practiceFeedbackNarration } from '../utils/narration.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export function calcStars(score) {
  if (score == null) return 0;
  if (score >= 6) return 3;
  if (score >= 4) return 2;
  if (score >= 2) return 1;
  return 0;
}

export function totalStarsEarned(worldScores = []) {
  return worldScores.reduce((acc, s) => acc + calcStars(s), 0);
}

export function PracticePhase({
  muted,
  xp,
  streak,
  onAnswerQuestion,
  onRestartQuiz,
  onGoReflect
}) {
  const totalQ = FINAL_ASSESSMENT_QUESTIONS.length;
  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [answersLog, setAnswersLog] = useState([]);
  const [quizDone, setQuizDone] = useState(false);

  const qData = FINAL_ASSESSMENT_QUESTIONS[qIndex] || FINAL_ASSESSMENT_QUESTIONS[0];

  useEffect(() => {
    setSelectedIdx(null);
    setShowHint(false);
    setFeedbackModal(null);
    return () => stopNarration();
  }, [qIndex]);

  const handleSelectOption = (idx) => {
    if (feedbackModal || quizDone) return;
    setSelectedIdx(idx);
    const isCorrect = idx === qData.correctIndex;

    if (onAnswerQuestion) {
      onAnswerQuestion({
        question: qData,
        isCorrect,
        attempt: 1,
        usedHint: showHint
      });
    }

    narrate(practiceFeedbackNarration(isCorrect), !muted);

    setAnswersLog(prev => [
      ...prev,
      {
        id: qData.id,
        prompt: qData.prompt,
        chosen: qData.options[idx],
        correct: qData.options[qData.correctIndex],
        isCorrect,
        explanation: qData.explanation
      }
    ]);

    setFeedbackModal({
      isCorrect,
      xpEarned: isCorrect ? 10 : 0,
      explanation: qData.explanation
    });
  };

  const handleContinue = () => {
    setFeedbackModal(null);
    if (qIndex < totalQ - 1) {
      setQIndex(i => i + 1);
    } else {
      setQuizDone(true);
      try { confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } }); } catch {}
    }
  };

  const handleRestart = () => {
    setQIndex(0);
    setSelectedIdx(null);
    setShowHint(false);
    setFeedbackModal(null);
    setAnswersLog([]);
    setQuizDone(false);
    if (onRestartQuiz) onRestartQuiz();
  };

  const correctCount = answersLog.filter(a => a.isCorrect).length;
  const incorrectCount = answersLog.length - correctCount;
  const percent = Math.round((correctCount / totalQ) * 100);

  if (quizDone) {
    const encourage =
      correctCount >= 6
        ? "Outstanding! You mastered Set Intersection (A ∩ B) like a pro!"
        : correctCount >= 4
        ? "Great effort! You understand common elements well — review any missed explanations below."
        : "Good try! Review the explanations below and click Restart Quiz to boost your score!";

    return (
      <div className="phase-container practice-phase">
        <div className="glass-card phase-card">
          <div className="phase-header">
            <div>
              <span className="phase-tag">FINAL ASSESSMENT RESULTS</span>
              <h2>Quiz Summary — Intersection of Sets</h2>
            </div>
            <RoboMascot mood={correctCount >= 4 ? 'celebrating' : 'encouraging'} size="small" />
          </div>

          <div className="cert-stats-row" style={{ marginBottom: 18 }}>
            <div className="cert-stat-box">
              <span className="stat-value" style={{ color: '#ffd54f' }}>{correctCount} / {totalQ}</span>
              <span className="stat-label">Total Score ({percent}%)</span>
            </div>
            <div className="cert-stat-box">
              <span className="stat-value" style={{ color: '#00e676' }}>{correctCount}</span>
              <span className="stat-label">Correct Answers</span>
            </div>
            <div className="cert-stat-box">
              <span className="stat-value" style={{ color: '#ff8a65' }}>{incorrectCount}</span>
              <span className="stat-label">Incorrect Answers</span>
            </div>
          </div>

          <div
            style={{
              padding: '12px 16px',
              borderRadius: 14,
              background: 'rgba(0, 229, 255, 0.1)',
              border: '1px solid rgba(0, 229, 255, 0.35)',
              color: '#ffffff',
              fontWeight: 800,
              textAlign: 'center',
              marginBottom: 18
            }}
          >
            🎉 {encourage}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {answersLog.map((item, i) => (
              <div
                key={item.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: item.isCorrect ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 138, 101, 0.1)',
                  border: `1px solid ${item.isCorrect ? 'rgba(0, 230, 118, 0.4)' : 'rgba(255, 138, 101, 0.4)'}`
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#ffffff', marginBottom: 4 }}>
                  {item.isCorrect ? '✓' : '✕'} Q{i + 1}: {item.prompt}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
                  Your answer: <strong>{item.chosen}</strong> · Correct: <strong style={{ color: '#86efac' }}>{item.correct}</strong>
                </div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {item.explanation}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={handleRestart}>
              <span>↻</span>
              <span>Restart Quiz</span>
            </button>
            <button className="btn btn-primary" onClick={onGoReflect}>
              <span>Continue to Reflect 📓</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            <span>📝</span>
            <span>Final Assessment · Q{qIndex + 1} of {totalQ}</span>
          </div>
          <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
            {qData.category}
          </div>
        </div>

        {/* Question Progress Bar */}
        <div className="question-progress-wrap">
          <div className="question-progress-info">
            <span>Question {qIndex + 1} of {totalQ}</span>
            <span>{Math.round(((qIndex + 1) / totalQ) * 100)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${((qIndex + 1) / totalQ) * 100}%` }} />
          </div>
        </div>

        {/* Active Question Card */}
        <div className="question-renderer-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="question-type-badge">{qData.ruleLabel}</span>
            <button
              className="chip-btn"
              onClick={() => !muted && narrate(practiceQuestionNarration(qData.prompt, qData.id), true)}
              disabled={muted}
              style={{ fontSize: '0.82rem', padding: '5px 12px' }}
            >
              🔊 Read Question
            </button>
          </div>

          <div className="question-visual-scaffold">
            <IntersectionDiagram diagramData={qData.diagramData} size={200} />
          </div>

          <h3 className="question-text-title">{qData.prompt}</h3>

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
                  onClick={() => handleSelectOption(idx)}
                  className={`mcq-option-btn ${statusClass}`}
                >
                  <span className="option-letter">{LETTERS[idx]}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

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
          <div className="feedback-modal-overlay">
            <div className={`feedback-modal-card ${feedbackModal.isCorrect ? 'is-correct' : 'is-wrong'}`}>
              <div className="feedback-emoji-big">
                {feedbackModal.isCorrect ? '🎉' : '🔍'}
              </div>
              <h2 className="feedback-title">
                {feedbackModal.isCorrect ? 'Excellent! You found the common elements!' : 'Not quite — check the intersection!'}
              </h2>
              {feedbackModal.isCorrect && (
                <div className="feedback-xp-badge">+{feedbackModal.xpEarned} XP</div>
              )}
              <p className="feedback-explanation">{feedbackModal.explanation}</p>
              <button className="btn btn-primary" onClick={handleContinue}>
                <span>{qIndex < totalQ - 1 ? 'Next Question' : 'View Final Results'}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
