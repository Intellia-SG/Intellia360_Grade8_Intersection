import React from 'react';

export function BgSymbols() {
  const symbols = [
    "A ∩ B",
    "{Aman, Priya}",
    "∅",
    "A ∩ B ∩ C",
    "n(A ∩ B)",
    "A ⊂ B",
    "💃 ∩ 🎵",
    "🎵 ∩ 🎨",
    "{Priya}",
    "Dance ∩ Art",
    "A ∩ ∅ = ∅",
    "Common Team"
  ];

  return (
    <div className="floating-numbers" aria-hidden="true">
      {symbols.map((s, idx) => {
        const top = (idx * 9 + 4) % 90;
        const left = (idx * 15 + 3) % 92;
        const duration = 20 + (idx % 6) * 5;
        const delay = (idx * 2.1) % 12;
        return (
          <span
            key={idx}
            className="floating-number"
            style={{
              top: `${top}%`,
              left: `${left}%`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`
            }}
          >
            {s}
          </span>
        );
      })}
    </div>
  );
}

const JOURNEY_PHASES = [
  { id: 'wonder', icon: '🔍', label: 'Wonder' },
  { id: 'story', icon: '📖', label: 'Story' },
  { id: 'simulate', icon: '🧪', label: 'Simulate' },
  { id: 'practice', icon: '🎮', label: 'Practice' },
  { id: 'reflect', icon: '📓', label: 'Reflect' }
];

export function TopNav({ phase, completed = {}, muted, onToggleMute, onHome, onGoPhase }) {
  if (phase === 'intro') return null;

  const getStepState = (id) => {
    if (phase === id) return 'active';
    if (completed[id]) return 'completed';
    return 'available';
  };

  return (
    <>
      <button
        className="home-btn"
        onClick={onHome}
        title="Return to Intro & Reset Progress"
      >
        <span>🏠</span>
        <span>Home</span>
      </button>

      <nav className="journey-bar" aria-label="Lesson Progress">
        {JOURNEY_PHASES.map((p, idx) => {
          const state = getStepState(p.id);
          const isLocked = p.id === 'practice' && !completed.simulate;
          const prevCompleted = idx > 0 && !!completed[JOURNEY_PHASES[idx - 1].id];

          return (
            <React.Fragment key={p.id}>
              {idx > 0 && <div className={`journey-connector ${prevCompleted ? 'filled' : ''}`} />}

              <div
                className={`journey-step ${state} ${isLocked ? 'locked' : ''}`}
                onClick={() => !isLocked && onGoPhase(p.id)}
                style={{
                  cursor: isLocked ? 'not-allowed' : 'pointer',
                  opacity: isLocked ? 0.55 : 1
                }}
                title={
                  isLocked
                    ? 'Complete all 3 Simulation stations to unlock the Final Assessment'
                    : `Switch to ${p.label}`
                }
                role="button"
                tabIndex={isLocked ? -1 : 0}
                aria-disabled={isLocked}
                onKeyDown={(e) => {
                  if (!isLocked && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onGoPhase(p.id);
                  }
                }}
              >
                <div className="journey-step-dot">
                  {isLocked ? '🔒' : state === 'completed' ? '✓' : p.icon}
                </div>
                <span className="journey-step-label">{p.label}</span>
              </div>
            </React.Fragment>
          );
        })}

        <button
          type="button"
          className="journey-audio-btn"
          onClick={onToggleMute}
          title={muted ? 'Enable Voice Audio' : 'Mute Voice Audio'}
          aria-label={muted ? 'Enable Voice Audio' : 'Mute Voice Audio'}
        >
          <span style={{ fontSize: '1rem', color: muted ? '#ff6b6b' : '#ffd54f' }}>
            {muted ? '🔇' : '🔊'}
          </span>
        </button>
      </nav>
    </>
  );
}
