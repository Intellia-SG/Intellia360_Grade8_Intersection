import React, { useState, useEffect } from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { wonderNarration, simulateSuccessNarration } from '../utils/narration.js';

const STUDENTS = [
  { name: 'Riya', club: 'onlyA', note: 'Riya joined only Dance Club (Set A).' },
  { name: 'Rahul', club: 'onlyA', note: 'Rahul joined only Dance Club (Set A).' },
  { name: 'Aman', club: 'both', note: 'Aman is in BOTH Dance (A) and Music (B) → Aman ∈ A ∩ B!' },
  { name: 'Priya', club: 'both', note: 'Priya is in BOTH Dance (A) and Music (B) → Priya ∈ A ∩ B!' },
  { name: 'Sneha', club: 'onlyB', note: 'Sneha joined only Music Club (Set B) between these two.' },
  { name: 'Karan', club: 'onlyB', note: 'Karan joined only Music Club (Set B).' }
];

export function WonderPhase({ muted, wonderVote, onVote, onNext }) {
  const [highlightOverlap, setHighlightOverlap] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    narrate(wonderNarration(), !muted);
    return () => stopNarration();
  }, [muted]);

  const handleToggleOverlap = () => {
    const next = !highlightOverlap;
    setHighlightOverlap(next);
    if (next && !muted) {
      narrate(simulateSuccessNarration('target'), true);
    }
  };

  const predictions = [
    { id: 'only_a', label: '{Riya, Rahul}' },
    { id: 'both', label: '{Aman, Priya}' },
    { id: 'only_b', label: '{Sneha, Karan}' }
  ];

  return (
    <div className="phase-container wonder-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 1 — WONDER</span>
            <h2>The Great School Fest Mystery</h2>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.92rem', fontWeight: 700 }}>
            Find the Common Team! 🎪
          </span>
        </div>

        <div className="wonder-content-grid">
          {/* Left Interactive Venn Visual */}
          <div className="wonder-visual-panel">
            <div className="interactive-svg-stage" style={{ width: '100%', maxWidth: 330, padding: 14 }}>
              <svg width="300" height="215" viewBox="0 0 300 215" style={{ maxWidth: '100%', height: 'auto' }}>
                <text x="86" y="24" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">
                  💃 Dance (A)
                </text>
                <text x="214" y="24" fill="#c084fc" fontSize="13" fontWeight="900" textAnchor="middle">
                  🎵 Music (B)
                </text>

                <circle
                  cx="112"
                  cy="108"
                  r="68"
                  fill="rgba(56, 189, 248, 0.16)"
                  stroke="#38bdf8"
                  strokeWidth="2.8"
                />
                <circle
                  cx="188"
                  cy="108"
                  r="68"
                  fill="rgba(192, 132, 252, 0.16)"
                  stroke="#c084fc"
                  strokeWidth="2.8"
                />

                {/* Clickable Overlapping Region A ∩ B */}
                <g onClick={handleToggleOverlap} style={{ cursor: 'pointer' }}>
                  <path
                    d="M 150 51.8 A 68 68 0 0 1 150 164.2 A 68 68 0 0 1 150 51.8 Z"
                    fill={highlightOverlap ? 'rgba(250, 204, 21, 0.48)' : 'rgba(250, 204, 21, 0.22)'}
                    stroke="#facc15"
                    strokeWidth={highlightOverlap ? 3.5 : 2.5}
                  />
                  <text x="150" y="96" fill="#fef08a" fontSize="13.5" fontWeight="900" textAnchor="middle">Aman</text>
                  <text x="150" y="118" fill="#fef08a" fontSize="13.5" fontWeight="900" textAnchor="middle">Priya</text>
                  <text x="150" y="142" fill="#facc15" fontSize="10.5" fontWeight="900" textAnchor="middle">A ∩ B</text>
                </g>

                <text x="74" y="98" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Riya</text>
                <text x="74" y="120" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Rahul</text>

                <text x="226" y="98" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Sneha</text>
                <text x="226" y="120" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Karan</text>

                <text x="150" y="202" fill="#cbd5e1" fontSize="11" fontWeight="800" textAnchor="middle">
                  Click the center overlap to spotlight A ∩ B!
                </text>
              </svg>
            </div>

            <button className="btn btn-secondary" onClick={handleToggleOverlap}>
              <span>✨</span>
              <span>{highlightOverlap ? 'Common Team Highlighted (A ∩ B)' : 'Highlight Common Team (A ∩ B)'}</span>
            </button>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              {STUDENTS.map(s => (
                <button
                  key={s.name}
                  className={`chip-btn ${selectedStudent?.name === s.name ? 'active' : ''}`}
                  style={{ padding: '4px 11px', fontSize: '0.82rem' }}
                  onClick={() => {
                    setSelectedStudent(s);
                    if (s.club === 'both') setHighlightOverlap(true);
                  }}
                >
                  {s.name}
                </button>
              ))}
            </div>
            {selectedStudent && (
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: selectedStudent.club === 'both' ? '#86efac' : '#cbd5e1', textAlign: 'center' }}>
                {selectedStudent.note}
              </div>
            )}
          </div>

          {/* Right Short Concept & Prediction Panel */}
          <div className="wonder-text-panel">
            <div className="wonder-speech-bubble">
              <p style={{ margin: '0 0 10px' }}>
                <strong>The intersection of two sets contains all the elements that are common to both sets.</strong>
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.96rem', background: 'rgba(0,0,0,0.28)', padding: '10px 14px', borderRadius: 12 }}>
                <div><strong style={{ color: '#38bdf8' }}>Dance (A)</strong> = &#123;Riya, Aman, Priya, Rahul&#125;</div>
                <div><strong style={{ color: '#c084fc' }}>Music (B)</strong> = &#123;Aman, Priya, Sneha, Karan&#125;</div>
                <div style={{ color: '#facc15', fontWeight: 900 }}>
                  A ∩ B = &#123;Aman, Priya&#125;
                </div>
              </div>
              <p style={{ margin: '10px 0 0', fontSize: '0.94rem', color: 'var(--text-secondary)' }}>
                Aman and Priya are in <strong>both</strong> Dance and Music, so they form <strong>A ∩ B</strong>!
              </p>
            </div>

            <div className="glass-card" style={{ padding: 14 }}>
              <span style={{ fontSize: '0.92rem', color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>
                Quick Check: Which students belong to <strong>A ∩ B</strong>?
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
                    ? '✓ Correct! Aman and Priya appear in both Dance (A) and Music (B).'
                    : 'Look at the overlap! Only Aman and Priya belong to BOTH clubs.'}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <RoboMascot mood={wonderVote === 'both' ? 'celebrating' : 'curious'} size="small" />
                <span style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  "Ready to join the Great School Fest detective mission?"
                </span>
              </div>

              <button className="btn btn-primary" onClick={onNext}>
                <span>Start Festival Story</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
