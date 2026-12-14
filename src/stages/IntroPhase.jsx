import React from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { narrate } from '../utils/audio.js';
import { introNarration } from '../utils/narration.js';

const JOURNEY_ITEMS = [
  { id: 'wonder', emoji: '🔍', title: 'Wonder', subtitle: 'Fest Mystery', color: '#a855f7' },
  { id: 'story', emoji: '📖', title: 'Story', subtitle: 'Great School Fest', color: '#f59e0b' },
  { id: 'simulate', emoji: '🧪', title: 'Simulate', subtitle: 'Interactive Venn', color: '#00e5ff' },
  { id: 'practice', emoji: '🎮', title: 'Practice', subtitle: '10 Game Worlds', color: '#22c55e' },
  { id: 'reflect', emoji: '📓', title: 'Reflect', subtitle: 'Quiz & Awards', color: '#818cf8' }
];

export function IntroModal({
  onBegin,
  onSelectPhase,
  onReset,
  muted = false,
  xp = 0,
  phaseComplete = {},
  simulateComplete = false
}) {
  const trackedKeys = ['wonder', 'story', 'simulate', 'practice', 'reflect'];
  const completedCount = trackedKeys.filter(k => !!phaseComplete[k]).length;
  const hasProgress = completedCount > 0 || xp > 0;
  const nextPhase = trackedKeys.find(k => !phaseComplete[k]) || 'wonder';
  const resumeTarget = nextPhase === 'practice' && !simulateComplete ? 'simulate' : nextPhase;

  const renderNode = (card) => {
    const isLocked = card.id === 'practice' && !simulateComplete;
    const isDone = !!phaseComplete[card.id];
    return (
      <div
        key={card.id}
        className={`home-journey-node ${isDone ? 'is-done' : ''} ${isLocked ? 'is-locked' : ''}`}
        style={{ '--node-color': card.color }}
        title={isLocked ? 'Complete all 3 Simulation stations first!' : `Open ${card.title}`}
        onClick={() => {
          if (isLocked) return;
          if (onSelectPhase) onSelectPhase(card.id);
          else onBegin();
        }}
      >
        <div className="home-journey-circle">
          {isLocked ? '🔒' : isDone ? '✅' : card.emoji}
        </div>
        <span className="home-journey-title">{card.title}</span>
        <span className="home-journey-sub">{card.subtitle}</span>
      </div>
    );
  };

  return (
    <div className="intro-screen-layout">
      <div className="home-hero-badge">
        <span>✨ Grade 8 Math • Intersection of Sets (A ∩ B)</span>
      </div>

      <h1 className="home-title-split">
        The Great School Fest{' '}
        <span className="home-title-accent">Intersection Lab</span>
      </h1>

      <RoboMascot mood="curious" size="medium" />

      <div className="home-speech-pill">
        <span>
          "Hey Detective! Help Coordinator Meera find common club members in Dance (A), Music (B), and Art (C)!"
        </span>
        <button
          type="button"
          className="home-speech-audio-btn"
          disabled={muted}
          onClick={() => !muted && narrate(introNarration(), true)}
          title="Listen to Intro"
          aria-label="Listen to Intro"
        >
          🔊
        </button>
      </div>

      <p className="home-subtitle-lead">
        Explore overlapping club sets (<strong style={{ color: '#00e5ff' }}>A ∩ B</strong>), solve the three-club festival mystery (<strong style={{ color: '#34d399' }}>A ∩ B ∩ C</strong>), and master 10 interactive challenges!
      </p>

      {/* YOUR LEARNING JOURNEY */}
      <div className="home-journey-card">
        <div className="home-journey-heading">YOUR LEARNING JOURNEY</div>

        <div className="home-journey-row" style={{ marginBottom: 14 }}>
          {renderNode(JOURNEY_ITEMS[0])}
          <span className="home-journey-arrow">→</span>
          {renderNode(JOURNEY_ITEMS[1])}
          <span className="home-journey-arrow">→</span>
          {renderNode(JOURNEY_ITEMS[2])}
        </div>

        <div className="home-journey-row">
          {renderNode(JOURNEY_ITEMS[3])}
          <span className="home-journey-arrow">→</span>
          {renderNode(JOURNEY_ITEMS[4])}
        </div>
      </div>

      <button
        className="btn-gold-cta"
        onClick={() => (hasProgress && onSelectPhase ? onSelectPhase(resumeTarget) : onBegin())}
      >
        <span>🚀</span>
        <span>{hasProgress ? 'Continue Learning!' : 'Begin Your Journey!'}</span>
      </button>

      {/* 3 Topic Feature Cards */}
      <div className="home-feature-grid">
        <div className="home-feature-card">
          <span style={{ fontSize: '1.35rem' }}>🔮</span>
          <strong style={{ fontSize: '0.88rem', color: '#ffffff' }}>A ∩ B Overlap</strong>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Find common club teams</span>
        </div>
        <div className="home-feature-card">
          <span style={{ fontSize: '1.35rem' }}>🎯</span>
          <strong style={{ fontSize: '0.88rem', color: '#ffffff' }}>2 &amp; 3-Set Venns</strong>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Drag, sort &amp; discover</span>
        </div>
        <div className="home-feature-card">
          <span style={{ fontSize: '1.35rem' }}>🏆</span>
          <strong style={{ fontSize: '0.88rem', color: '#ffffff' }}>10 Game Worlds</strong>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>XP, stars &amp; badges</span>
        </div>
      </div>

      {/* Bottom Progress & Reset Strip */}
      <div className="home-progress-strip">
        <span className="home-mini-pill">☑ Progress: {completedCount} / 5 Phases</span>
        <span className="home-mini-pill" style={{ color: '#ffd54f' }}>⚡ {xp} XP Earned</span>
        {onReset && (
          <button
            type="button"
            className="home-mini-pill"
            onClick={onReset}
            style={{ cursor: 'pointer', color: '#e2e8f0' }}
            title="Reset all lesson progress"
          >
            ↻ Start Fresh
          </button>
        )}
      </div>
    </div>
  );
}
