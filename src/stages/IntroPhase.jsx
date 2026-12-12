import React from 'react';

const PHASE_CARDS = [
  { id: 'wonder', emoji: '🤔', title: 'Wonder', subtitle: 'The Drone Crossroads!' },
  { id: 'story', emoji: '📖', title: 'Story', subtitle: 'Intersection Detectives' },
  { id: 'simulate', emoji: '🧪', title: 'Simulate', subtitle: '3-Station Crossing Lab' },
  { id: 'practice', emoji: '🎮', title: 'Practice', subtitle: '100 Random Challenges' },
  { id: 'reflect', emoji: '📓', title: 'Reflect', subtitle: 'Badges & Journal' }
];

export function IntroModal({ onBegin, onSelectPhase, simulateComplete = false }) {
  return (
    <div className="intro-screen-layout">
      <div className="grade-badge-pill">
        <span>✨ Grade 8 Math • Intersection Problem Solving</span>
      </div>

      <h1 className="hero-main-title">
        IntersectionQuest — The Drone Crossroads Mystery
      </h1>

      <h2 className="hero-subtitle">
        Predict, Simulate & Prove with Intersections!
      </h2>

      <div className="hero-description-box">
        <p>
          Every crossing tells a story — let's solve it! Join Zara and AxisBot to test flight paths with live simulations, explore angle pairs and perpendicular slopes, map Venn intersections, and conquer ten themed challenges. 🧭✨
        </p>
      </div>

      <div className="phase-cards-row">
        {PHASE_CARDS.map(card => {
          const isLocked = card.id === 'practice' && !simulateComplete;
          return (
            <div
              key={card.id}
              className="home-phase-card"
              style={{
                opacity: isLocked ? 0.65 : 1,
                cursor: isLocked ? 'not-allowed' : 'pointer'
              }}
              title={isLocked ? 'Complete all 3 Simulation stations first!' : `Open ${card.title}`}
              onClick={() => {
                if (isLocked) return;
                if (onSelectPhase) onSelectPhase(card.id);
                else onBegin();
              }}
            >
              <div className="phase-card-emoji">{isLocked ? '🔒' : card.emoji}</div>
              <h3 className="phase-card-title">{card.title}</h3>
              <span className="phase-card-subtitle">{card.subtitle}</span>
            </div>
          );
        })}
      </div>

      <button className="btn-begin-journey" onClick={onBegin}>
        <span>🚀</span>
        <span>Begin Your Investigation!</span>
      </button>

      <div className="bottom-feature-tags">
        <div className="feature-tag-pill">
          <span>🎯 100 Random Questions</span>
        </div>
        <div className="feature-tag-pill">
          <span>🧪 Live 3-Station Lab</span>
        </div>
        <div className="feature-tag-pill">
          <span>🏆 8 Badges & XP Streak</span>
        </div>
      </div>
    </div>
  );
}
