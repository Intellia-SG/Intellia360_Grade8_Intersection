import React from 'react';

const PHASE_CARDS = [
  { id: 'wonder', emoji: '🔍', title: 'Wonder', subtitle: 'What is A ∩ B?' },
  { id: 'story', emoji: '📖', title: 'Story', subtitle: '4 Club Stories' },
  { id: 'simulate', emoji: '🧪', title: 'Simulate', subtitle: 'Venn & Challenges' },
  { id: 'practice', emoji: '🎮', title: 'Practice', subtitle: '100 Random Challenges' },
  { id: 'reflect', emoji: '📓', title: 'Reflect', subtitle: 'Badges & Journal' }
];

export function IntroModal({ onBegin, onSelectPhase, simulateComplete = false }) {
  return (
    <div className="intro-screen-layout">
      <div className="grade-badge-pill">
        <span>✨ Grade 8 Mathematics • Intersection of Sets (A ∩ B)</span>
      </div>

      <h1 className="hero-main-title">
        Discover the World of Intersection!
      </h1>

      <h2 className="hero-subtitle">
        The School Activity Club Challenge
      </h2>

      <div className="hero-description-box" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ margin: 0 }}>
          Our school is organizing activity clubs! Some students join <strong>Cricket</strong>, some join <strong>Football</strong>, and a few enjoy <strong>BOTH</strong>.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          <div style={{ background: 'rgba(56, 189, 248, 0.12)', border: '1.5px solid rgba(56, 189, 248, 0.45)', borderRadius: 14, padding: '10px 14px' }}>
            <div style={{ fontWeight: 900, color: '#38bdf8', fontSize: '0.92rem', marginBottom: 4 }}>
              🏏 Set A · Cricket Lovers
            </div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.9rem' }}>
              Rahul, Priya, Aman, Sneha
            </div>
          </div>

          <div style={{ background: 'rgba(192, 132, 252, 0.12)', border: '1.5px solid rgba(192, 132, 252, 0.45)', borderRadius: 14, padding: '10px 14px' }}>
            <div style={{ fontWeight: 900, color: '#c084fc', fontSize: '0.92rem', marginBottom: 4 }}>
              ⚽ Set B · Football Lovers
            </div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.9rem' }}>
              Priya, Aman, Riya, Karan
            </div>
          </div>
        </div>

        <p style={{ margin: 0, color: '#ffd54f', fontWeight: 800, fontSize: '1.05rem' }}>
          Can you find the students who enjoy BOTH activities?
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
        <span>Start Learning!</span>
      </button>

      <div className="bottom-feature-tags">
        <div className="feature-tag-pill">
          <span>🔮 Interactive Venn Diagrams</span>
        </div>
        <div className="feature-tag-pill">
          <span>🏫 4 School Club Stories</span>
        </div>
        <div className="feature-tag-pill">
          <span>🏆 10 Game Worlds · 30 Stars</span>
        </div>
      </div>
    </div>
  );
}
