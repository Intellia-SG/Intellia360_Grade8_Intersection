import React, { useState, useEffect, useRef } from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { wonderNarration, simulateSuccessNarration } from '../utils/narration.js';

export function WonderPhase({ muted, wonderVote, onVote, onNext }) {
  const [flightProgress, setFlightProgress] = useState(0);
  const [flying, setFlying] = useState(false);
  const [crossedPoint, setCrossedPoint] = useState(null);
  const rafRef = useRef(null);

  useEffect(() => {
    narrate(wonderNarration(), !muted);
    return () => {
      stopNarration();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [muted]);

  const launchTestFlight = () => {
    if (flying) return;
    setFlying(true);
    setCrossedPoint(null);
    setFlightProgress(0);

    const start = performance.now();
    const duration = 2100;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setFlightProgress(t);
      if (t >= 0.67) {
        setCrossedPoint('(4, 6)');
      }
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setFlying(false);
        setCrossedPoint('(4, 6)');
        if (!muted) {
          narrate(simulateSuccessNarration('target'), true);
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  // Map 0..8 coordinate space to SVG 250x240
  const gx = (x) => 30 + (x / 8) * 198;
  const gy = (y) => 210 - (y / 8) * 182;

  const currX = flightProgress * 6;
  const droneAY = currX + 2;
  const droneBY = -0.5 * currX + 8;
  const hitIntersection = flightProgress >= 0.667;

  const predictions = [
    { id: 'never', label: '✅ Never Cross (Parallel)' },
    { id: 'intersect', label: '❌ They WILL Intersect!' },
    { id: 'unsure', label: '🤔 Not Sure Yet' }
  ];

  return (
    <div className="phase-container wonder-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 1 — WONDER</span>
            <h2>The Drone Crossroads Mystery</h2>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.92rem', fontWeight: 700 }}>
            City Flight Control Grid 🛸
          </span>
        </div>

        <div className="wonder-content-grid">
          {/* Left Visual Interactive Panel */}
          <div className="wonder-visual-panel">
            <div
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                background: 'rgba(255, 193, 7, 0.18)',
                border: '1px solid #ffd54f',
                color: '#ffd54f',
                fontWeight: 900,
                fontSize: '0.9rem',
                letterSpacing: '0.04em'
              }}
            >
              🛸 PILOT CLAIM: "PATHS WILL NEVER CROSS!"
            </div>

            <div className="interactive-svg-stage" style={{ width: 276, height: 266, padding: 12 }}>
              <svg width="250" height="240" viewBox="0 0 250 240">
                {[0, 2, 4, 6, 8].map(val => (
                  <React.Fragment key={val}>
                    <line x1={gx(val)} y1={gy(0)} x2={gx(val)} y2={gy(8)} stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                    <line x1={gx(0)} y1={gy(val)} x2={gx(8)} y2={gy(val)} stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                    <text x={gx(val)} y={gy(0) + 15} fill="rgba(255,255,255,0.65)" fontSize="10" fontWeight="800" textAnchor="middle">{val}</text>
                    <text x={gx(0) - 9} y={gy(val) + 3} fill="rgba(255,255,255,0.65)" fontSize="10" fontWeight="800" textAnchor="end">{val}</text>
                  </React.Fragment>
                ))}

                <line x1={gx(0)} y1={gy(0)} x2={gx(8)} y2={gy(0)} stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" />
                <line x1={gx(0)} y1={gy(0)} x2={gx(0)} y2={gy(8)} stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" />

                <line x1={gx(0)} y1={gy(2)} x2={gx(6)} y2={gy(8)} stroke="rgba(0,229,255,0.22)" strokeWidth="2" strokeDasharray="4 4" />
                <line x1={gx(0)} y1={gy(8)} x2={gx(6)} y2={gy(5)} stroke="rgba(255,213,79,0.22)" strokeWidth="2" strokeDasharray="4 4" />

                {flightProgress > 0 && (
                  <>
                    <line x1={gx(0)} y1={gy(2)} x2={gx(currX)} y2={gy(droneAY)} stroke="#00e5ff" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1={gx(0)} y1={gy(8)} x2={gx(currX)} y2={gy(droneBY)} stroke="#ffd54f" strokeWidth="3.5" strokeLinecap="round" />
                  </>
                )}

                {hitIntersection && (
                  <g>
                    <circle cx={gx(4)} cy={gy(6)} r="13" fill="rgba(255,64,129,0.35)" />
                    <circle cx={gx(4)} cy={gy(6)} r="6" fill="#ffffff" stroke="#ff4081" strokeWidth="2.5" />
                    <rect x={gx(4) - 28} y={gy(6) - 27} width="56" height="18" rx="9" fill="#0a0a2e" stroke="#ff4081" strokeWidth="1.5" />
                    <text x={gx(4)} y={gy(6) - 14.5} fill="#ff4081" fontSize="10.5" fontWeight="900" textAnchor="middle">P(4, 6)</text>
                  </g>
                )}

                <circle cx={gx(currX)} cy={gy(droneAY)} r="6" fill="#00e5ff" stroke="#ffffff" strokeWidth="2" />
                <circle cx={gx(currX)} cy={gy(droneBY)} r="6" fill="#ffd54f" stroke="#ffffff" strokeWidth="2" />

                <text x={gx(0) + 6} y={gy(7.4)} fill="#ffd54f" fontSize="10" fontWeight="900">B: y = -0.5x + 8</text>
                <text x={gx(0) + 6} y={gy(1.2)} fill="#00e5ff" fontSize="10" fontWeight="900">A: y = x + 2</text>
              </svg>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={launchTestFlight} disabled={flying}>
                <span>⚡</span>
                <span>{flying ? 'Flying...' : crossedPoint ? 'Replay Flight' : 'Launch Test Flight'}</span>
              </button>

              {crossedPoint && (
                <span style={{ fontWeight: 800, color: '#00e5ff' }}>
                  Crossed at: {crossedPoint}!
                </span>
              )}
            </div>
          </div>

          {/* Right Narrative & Prediction Panel */}
          <div className="wonder-text-panel">
            <div className="wonder-speech-bubble">
              <p>
                At City Flight Control, Drone A flies along <strong style={{ color: '#00e5ff' }}>y = x + 2</strong> and Drone B flies along <strong style={{ color: '#ffd54f' }}>y = -0.5x + 8</strong>. A junior pilot claims: <em>"Since their equations are different, they'll never collide!"</em>
              </p>
              <p style={{ color: '#ffd54f', fontSize: '1.1rem', fontWeight: 800, marginTop: 10 }}>
                🤔 Wait — two straight paths have different slopes. Will they avoid each other, or intersect at one exact spot?
              </p>
            </div>

            <div className="glass-card" style={{ padding: 16 }}>
              <span style={{ fontSize: '0.94rem', color: 'var(--text-muted)', display: 'block', marginBottom: 10 }}>
                Cast your Detective Prediction before investigating:
              </span>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                {predictions.map(p => (
                  <button
                    key={p.id}
                    className={`btn ${wonderVote === p.id ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '9px 15px', fontSize: '0.9rem' }}
                    onClick={() => onVote && onVote(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {wonderVote && (
                <p style={{ margin: '10px 0 0', fontSize: '0.88rem', color: '#81c784', textAlign: 'center', fontWeight: 700 }}>
                  Prediction locked in! We'll check your evidence at the end of the Story.
                </p>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <RoboMascot mood={wonderVote ? 'curious' : 'thinking'} size="medium" />
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>
                "Hmm… different slopes never run parallel! Let's investigate with INTERSECTION!"
              </p>
            </div>

            <button className="btn btn-primary" onClick={onNext} style={{ alignSelf: 'flex-start', marginTop: 4 }}>
              <span>Enter The Story</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
