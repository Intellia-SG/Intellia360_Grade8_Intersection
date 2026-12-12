import React, { useState, useEffect } from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { TreasureIcon } from '../components/MuseumVisuals.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { wonderNarration, simulateSuccessNarration } from '../utils/narration.js';

const OBJECTS = [
  { id: 'car', label: 'Car', zone: 'onlyA', note: 'The Car is RED (Set A), but has corners — not round.' },
  { id: 'flower', label: 'Flower', zone: 'onlyA', note: 'The Flower is RED (Set A), not round.' },
  { id: 'apple', label: 'Apple', zone: 'both', note: 'Apple is BOTH Red (A) AND Round (B) → apple ∈ A ∩ B!' },
  { id: 'ball', label: 'Ball', zone: 'both', note: 'Ball is BOTH Red (A) AND Round (B) → ball ∈ A ∩ B!' },
  { id: 'orange', label: 'Orange', zone: 'onlyB', note: 'The Orange is ROUND (Set B), but orange — not red.' },
  { id: 'clock', label: 'Clock', zone: 'onlyB', note: 'The Clock is ROUND (Set B), not red.' }
];

export function WonderPhase({ muted, onToggleMute, wonderVote, onVote, onNext }) {
  const [highlightOverlap, setHighlightOverlap] = useState(false);
  const [selectedObj, setSelectedObj] = useState(null);

  useEffect(() => {
    narrate(wonderNarration(), true);
    return () => stopNarration();
  }, []);

  const handleToggleOverlap = () => {
    const next = !highlightOverlap;
    setHighlightOverlap(next);
    if (next && !muted) {
      narrate(simulateSuccessNarration('target'), true);
    }
  };

  const predictions = [
    { id: 'only_a', label: '{car, flower}' },
    { id: 'both', label: '{apple, ball}' },
    { id: 'only_b', label: '{orange, clock}' }
  ];

  return (
    <div className="phase-container wonder-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 1 — WONDER</span>
            <h2>The Magical Museum Scanner Mystery</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.92rem', fontWeight: 700 }}>
              Red + Round Treasures 🏛️
            </span>

            {onToggleMute && (
              <button
                type="button"
                className={`wonder-mute-btn ${muted ? 'is-muted' : ''}`}
                onClick={onToggleMute}
                title={muted ? 'Unmute Voice' : 'Mute Voice'}
                aria-label={muted ? 'Unmute Voice' : 'Mute Voice'}
              >
                {muted ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
                <span>{muted ? 'Muted' : 'Voice On'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="wonder-content-grid">
          {/* Left Interactive Venn Visual with Illustrated Objects */}
          <div className="wonder-visual-panel">
            <div className="interactive-svg-stage" style={{ width: '100%', maxWidth: 330, padding: 14 }}>
              <svg width="300" height="215" viewBox="0 0 300 215" style={{ maxWidth: '100%', height: 'auto' }}>
                <text x="86" y="24" fill="#f87171" fontSize="13" fontWeight="900" textAnchor="middle">
                  🔴 Red (Set A)
                </text>
                <text x="214" y="24" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">
                  🔵 Round (Set B)
                </text>

                <circle
                  cx="112"
                  cy="108"
                  r="68"
                  fill="rgba(239, 68, 68, 0.15)"
                  stroke="#ef4444"
                  strokeWidth="2.8"
                />
                <circle
                  cx="188"
                  cy="108"
                  r="68"
                  fill="rgba(56, 189, 248, 0.15)"
                  stroke="#38bdf8"
                  strokeWidth="2.8"
                />

                {/* Clickable Overlapping Region A ∩ B */}
                <g onClick={handleToggleOverlap} style={{ cursor: 'pointer' }}>
                  <path
                    d="M 150 51.8 A 68 68 0 0 1 150 164.2 A 68 68 0 0 1 150 51.8 Z"
                    fill={highlightOverlap ? 'rgba(250, 204, 21, 0.48)' : 'rgba(250, 204, 21, 0.2)'}
                    stroke="#facc15"
                    strokeWidth={highlightOverlap ? 3.5 : 2.5}
                  />
                  <TreasureIcon id="apple" x={150} y={84} size={22} />
                  <TreasureIcon id="ball" x={150} y={130} size={22} />
                </g>

                <TreasureIcon id="car" x={74} y={84} size={22} />
                <TreasureIcon id="flower" x={74} y={130} size={22} />

                <TreasureIcon id="orange" x={226} y={84} size={22} />
                <TreasureIcon id="clock" x={226} y={130} size={22} />

                <text x="150" y="202" fill="#cbd5e1" fontSize="10.8" fontWeight="800" textAnchor="middle">
                  Click the center overlap to spotlight A ∩ B!
                </text>
              </svg>
            </div>

            <button className="btn btn-secondary" onClick={handleToggleOverlap}>
              <span>✨</span>
              <span>{highlightOverlap ? 'Both Scanners Locked: A ∩ B!' : 'Activate Both Scanners (A ∩ B)'}</span>
            </button>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              {OBJECTS.map(o => (
                <button
                  key={o.id}
                  className={`chip-btn ${selectedObj?.id === o.id ? 'active' : ''}`}
                  style={{ padding: '4px 11px', fontSize: '0.82rem' }}
                  onClick={() => {
                    setSelectedObj(o);
                    if (o.zone === 'both') setHighlightOverlap(true);
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {selectedObj && (
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: selectedObj.zone === 'both' ? '#86efac' : '#cbd5e1', textAlign: 'center' }}>
                {selectedObj.note}
              </div>
            )}
          </div>

          {/* Right Concept & Prediction Panel */}
          <div className="wonder-text-panel">
            <div className="wonder-speech-bubble">
              <p style={{ margin: '0 0 10px' }}>
                <strong>The intersection of two sets contains all elements common to both sets.</strong>
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.96rem', background: 'rgba(0,0,0,0.28)', padding: '10px 14px', borderRadius: 12 }}>
                <div><strong style={{ color: '#f87171' }}>Red Scanner (A)</strong> = &#123;apple, ball, car, flower&#125;</div>
                <div><strong style={{ color: '#38bdf8' }}>Shape Scanner (B)</strong> = &#123;ball, orange, clock, apple&#125;</div>
                <div style={{ color: '#facc15', fontWeight: 900 }}>
                  A ∩ B = &#123;apple, ball&#125;
                </div>
              </div>
              <p style={{ margin: '10px 0 0', fontSize: '0.94rem', color: 'var(--text-secondary)' }}>
                Apple and ball are detected by <strong>both</strong> scanners, so they belong to <strong>A ∩ B</strong>!
              </p>
            </div>

            <div className="glass-card" style={{ padding: 14 }}>
              <span style={{ fontSize: '0.92rem', color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>
                Quick Check: Which treasures belong to <strong>A ∩ B</strong>?
              </span>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                {predictions.map(p => (
                  <button
                    key={p.id}
                    className={`btn ${wonderVote === p.id ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '8px 14px', fontSize: '0.9rem' }}
                    onClick={() => onVote && onVote(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {wonderVote && (
                <p style={{ margin: '8px 0 0', fontSize: '0.86rem', color: wonderVote === 'both' ? '#86efac' : '#fca5a5', textAlign: 'center', fontWeight: 700 }}>
                  {wonderVote === 'both'
                    ? '✓ Correct! Apple and ball are both red (A) and round (B).'
                    : 'Look at the overlap! Only apple and ball satisfy BOTH scanners.'}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <RoboMascot mood={wonderVote === 'both' ? 'celebrating' : 'curious'} size="small" />
                <span style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  "Join Leo &amp; Prof. Mira inside the Magical Museum next!"
                </span>
              </div>

              <button className="btn btn-primary" onClick={onNext}>
                <span>Enter Museum Story</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
