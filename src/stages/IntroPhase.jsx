import React from 'react';

const PHASE_CARDS = [
  { id: 'wonder', emoji: '🔍', title: 'Wonder', subtitle: 'Fest Mystery' },
  { id: 'story', emoji: '📖', title: 'Story', subtitle: 'Great School Fest' },
  { id: 'simulate', emoji: '🧪', title: 'Simulate', subtitle: 'Venn & Challenges' },
  { id: 'practice', emoji: '🎮', title: 'Practice', subtitle: '100 Random Challenges' },
  { id: 'reflect', emoji: '📓', title: 'Reflect', subtitle: 'Badges & Journal' }
];

export function IntroModal({ onBegin, onSelectPhase, onPlayExplorerGame, simulateComplete = false }) {
  return (
    <div className="intro-screen-layout">
      <div className="grade-badge-pill">
        <span>✨ Grade 8 Mathematics • Intersection of Sets (A ∩ B)</span>
      </div>

      <h1 className="hero-main-title">
        The Great School Fest — Find the Common Team!
      </h1>

      <h2 className="hero-subtitle">
        Become a Festival Detective &amp; Master Set Intersection
      </h2>

      <div className="hero-description-box" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ margin: 0 }}>
          Help Coordinator Meera organize our Annual School Fest! Students joined three exciting clubs — and some joined <strong>more than one</strong>:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
          <div style={{ background: 'rgba(56, 189, 248, 0.12)', border: '1.5px solid rgba(56, 189, 248, 0.45)', borderRadius: 14, padding: '10px 12px' }}>
            <div style={{ fontWeight: 900, color: '#38bdf8', fontSize: '0.9rem', marginBottom: 4 }}>
              💃 Dance Club (Set A)
            </div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.86rem' }}>
              Riya, Aman, Priya, Rahul
            </div>
          </div>

          <div style={{ background: 'rgba(192, 132, 252, 0.12)', border: '1.5px solid rgba(192, 132, 252, 0.45)', borderRadius: 14, padding: '10px 12px' }}>
            <div style={{ fontWeight: 900, color: '#c084fc', fontSize: '0.9rem', marginBottom: 4 }}>
              🎵 Music Club (Set B)
            </div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.86rem' }}>
              Aman, Priya, Sneha, Karan
            </div>
          </div>

          <div style={{ background: 'rgba(52, 211, 153, 0.12)', border: '1.5px solid rgba(52, 211, 153, 0.45)', borderRadius: 14, padding: '10px 12px' }}>
            <div style={{ fontWeight: 900, color: '#34d399', fontSize: '0.9rem', marginBottom: 4 }}>
              🎨 Art Club (Set C)
            </div>
            <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.86rem' }}>
              Priya, Sneha, Kabir, Diya
            </div>
          </div>
        </div>

        <p style={{ margin: 0, color: '#ffd54f', fontWeight: 800, fontSize: '1.05rem' }}>
          Can you find the students who belong to more than one club?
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

      {/* Top-right Maths Lab Corner Button + Centered Start Learning CTA */}
      <button
        type="button"
        className="maths-lab-corner-btn"
        onClick={onPlayExplorerGame}
        title="Open Maths Lab — Intersection Explorer Game"
      >
        <span>🔮</span>
        <span>Maths Lab</span>
      </button>

      <button className="btn-begin-journey" onClick={onBegin}>
        <span>🚀</span>
        <span>Start Learning!</span>
      </button>

      <div className="bottom-feature-tags">
        <div className="feature-tag-pill">
          <span>🔮 Interactive Venn Diagrams</span>
        </div>
        <div className="feature-tag-pill">
          <span>🏛️ Museum Story Adventure</span>
        </div>
        <div className="feature-tag-pill">
          <span>🏆 10 Game Worlds · 30 Stars</span>
        </div>
      </div>
    </div>
  );
}
