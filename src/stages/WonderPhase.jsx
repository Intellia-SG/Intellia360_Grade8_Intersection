import React, { useState, useEffect } from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { narrate, stopNarration } from '../utils/audio.js';
import { wonderNarration, simulateSuccessNarration } from '../utils/narration.js';

const STUDENTS = [
  { name: 'Rahul', club: 'onlyA', note: 'Rahul likes only Cricket (Set A), not Football (Set B).' },
  { name: 'Sneha', club: 'onlyA', note: 'Sneha likes only Cricket (Set A), not Football (Set B).' },
  { name: 'Priya', club: 'both', note: 'Priya is in BOTH Cricket (A) and Football (B) → Priya ∈ A ∩ B!' },
  { name: 'Aman', club: 'both', note: 'Aman is in BOTH Cricket (A) and Football (B) → Aman ∈ A ∩ B!' },
  { name: 'Riya', club: 'onlyB', note: 'Riya likes only Football (Set B), not Cricket (Set A).' },
  { name: 'Karan', club: 'onlyB', note: 'Karan likes only Football (Set B), not Cricket (Set A).' }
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
    { id: 'only_a', label: '{Rahul, Sneha}' },
    { id: 'both', label: '{Priya, Aman}' },
    { id: 'only_b', label: '{Riya, Karan}' }
  ];

  return (
    <div className="phase-container wonder-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 1 — WONDER</span>
            <h2>Understand Set Intersection (A ∩ B)</h2>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.92rem', fontWeight: 700 }}>
            The School Activity Club Challenge 🏫
          </span>
        </div>

        <div className="wonder-content-grid">
          {/* Left Interactive Venn Visual */}
          <div className="wonder-visual-panel">
            <div className="interactive-svg-stage" style={{ width: '100%', maxWidth: 330, padding: 14 }}>
              <svg width="300" height="215" viewBox="0 0 300 215" style={{ maxWidth: '100%', height: 'auto' }}>
                <text x="86" y="24" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">
                  🏏 Cricket (A)
                </text>
                <text x="214" y="24" fill="#c084fc" fontSize="13" fontWeight="900" textAnchor="middle">
                  ⚽ Football (B)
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
                  <text x="150" y="96" fill="#fef08a" fontSize="13.5" fontWeight="900" textAnchor="middle">Priya</text>
                  <text x="150" y="118" fill="#fef08a" fontSize="13.5" fontWeight="900" textAnchor="middle">Aman</text>
                  <text x="150" y="142" fill="#facc15" fontSize="10.5" fontWeight="900" textAnchor="middle">A ∩ B</text>
                </g>

                <text x="74" y="98" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Rahul</text>
                <text x="74" y="120" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Sneha</text>

                <text x="226" y="98" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Riya</text>
                <text x="226" y="120" fill="#e2e8f0" fontSize="12.5" fontWeight="800" textAnchor="middle">Karan</text>

                <text x="150" y="202" fill="#cbd5e1" fontSize="11" fontWeight="800" textAnchor="middle">
                  Click the center overlap to highlight A ∩ B!
                </text>
              </svg>
            </div>

            <button className="btn btn-secondary" onClick={handleToggleOverlap}>
              <span>✨</span>
              <span>{highlightOverlap ? 'Common Region Highlighted (A ∩ B)' : 'Highlight Common Region (A ∩ B)'}</span>
            </button>

            {/* Clickable student tags for instant discovery */}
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

          {/* Right Short Concept & Notation Panel */}
          <div className="wonder-text-panel">
            <div className="wonder-speech-bubble">
              <p style={{ margin: '0 0 10px' }}>
                <strong>The intersection of two sets is the set of elements common to both sets.</strong>
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.96rem', background: 'rgba(0,0,0,0.28)', padding: '10px 14px', borderRadius: 12 }}>
                <div><strong style={{ color: '#38bdf8' }}>A</strong> = &#123;Rahul, Priya, Aman, Sneha&#125;</div>
                <div><strong style={{ color: '#c084fc' }}>B</strong> = &#123;Priya, Aman, Riya, Karan&#125;</div>
                <div style={{ color: '#facc15', fontWeight: 900 }}>
                  A ∩ B = &#123;Priya, Aman&#125;
                </div>
              </div>
              <p style={{ margin: '10px 0 0', fontSize: '0.94rem', color: 'var(--text-secondary)' }}>
                Priya and Aman are in <strong>both</strong> clubs, so they belong to <strong>A ∩ B</strong>. Rahul, Sneha, Riya, and Karan appear in only one club.
              </p>
            </div>

            <div className="glass-card" style={{ padding: 14 }}>
              <span style={{ fontSize: '0.92rem', color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>
                Quick Check: Which set shows <strong>A ∩ B</strong>?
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
                    ? '✓ Correct! Priya and Aman belong to both Cricket (A) and Football (B).'
                    : 'Look at the overlap! Only Priya and Aman appear in BOTH sets.'}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <RoboMascot mood={wonderVote === 'both' ? 'celebrating' : 'curious'} size="small" />
                <span style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  "In math, <strong>∩</strong> always means <strong>shared by both</strong>!"
                </span>
              </div>

              <button className="btn btn-primary" onClick={onNext}>
                <span>Explore Club Stories</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
