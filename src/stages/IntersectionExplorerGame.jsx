import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { TreasureIcon } from '../components/MuseumVisuals.jsx';
import { RoboMascot } from '../components/Mascot.jsx';
import { narrate } from '../utils/audio.js';
import { simulateSuccessNarration, practiceFeedbackNarration } from '../utils/narration.js';

const GAME_OBJECTS = [
  { id: 'apple', label: 'Apple', expected: 'both', reason: 'Apple is in BOTH Set A and Set B!' },
  { id: 'ball', label: 'Ball', expected: 'both', reason: 'Ball is in BOTH Set A and Set B!' },
  { id: 'car', label: 'Car', expected: 'onlyA', reason: 'Car is in Set A only (not in Set B).' },
  { id: 'flower', label: 'Flower', expected: 'onlyA', reason: 'Flower is in Set A only (not in Set B).' },
  { id: 'orange', label: 'Orange', expected: 'onlyB', reason: 'Orange is in Set B only (not in Set A).' },
  { id: 'clock', label: 'Clock', expected: 'onlyB', reason: 'Clock is in Set B only (not in Set A).' }
];

export function IntersectionExplorerGame({ muted = false, onBackHome }) {
  const [placements, setPlacements] = useState({}); // { id: 'onlyA' | 'both' | 'onlyB' }
  const [selectedId, setSelectedId] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const unplaced = GAME_OBJECTS.filter(obj => !placements[obj.id]);
  const inOnlyA = GAME_OBJECTS.filter(obj => placements[obj.id] === 'onlyA');
  const inBoth = GAME_OBJECTS.filter(obj => placements[obj.id] === 'both');
  const inOnlyB = GAME_OBJECTS.filter(obj => placements[obj.id] === 'onlyB');

  const placeItem = (id, zone) => {
    if (!id || submitted) return;
    setPlacements(prev => ({ ...prev, [id]: zone }));
    setSelectedId(null);
  };

  const removeItem = (id) => {
    if (submitted) return;
    setPlacements(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleSubmit = () => {
    if (Object.keys(placements).length < GAME_OBJECTS.length) return;
    setSubmitted(true);
    const score = GAME_OBJECTS.filter(o => placements[o.id] === o.expected).length;
    if (score === GAME_OBJECTS.length) {
      if (!muted) narrate(simulateSuccessNarration('target'), true);
      try { confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } }); } catch {}
    } else {
      if (!muted) narrate(practiceFeedbackNarration(score >= 4), true);
    }
  };

  const handlePlayAgain = () => {
    setPlacements({});
    setSelectedId(null);
    setSubmitted(false);
  };

  const score = GAME_OBJECTS.filter(o => placements[o.id] === o.expected).length;
  const allPlaced = Object.keys(placements).length === GAME_OBJECTS.length;

  const zoneDropProps = (zone) => ({
    onDragOver: (e) => e.preventDefault(),
    onDrop: (e) => {
      e.preventDefault();
      const dragged = e.dataTransfer.getData('text/plain') || selectedId;
      placeItem(dragged, zone);
    },
    onClick: () => selectedId && placeItem(selectedId, zone)
  });

  // Render placed icons inside the interactive SVG Venn diagram dynamically
  const renderPlacedSvg = (items, slots) =>
    items.map((item, idx) => {
      const pos = slots[idx] || slots[slots.length - 1];
      return (
        <g
          key={item.id}
          onClick={(e) => {
            e.stopPropagation();
            removeItem(item.id);
          }}
          style={{ cursor: submitted ? 'default' : 'pointer' }}
        >
          <TreasureIcon id={item.id} x={pos.x} y={pos.y} size={23} />
        </g>
      );
    });

  return (
    <div className="phase-container" style={{ maxWidth: 960, width: '100%' }}>
      <div className="glass-card phase-card" style={{ padding: 24 }}>
        {/* Header Bar */}
        <div className="phase-header" style={{ marginBottom: 14 }}>
          <div>
            <span className="phase-tag">🔍 INTERACTIVE MATH GAME</span>
            <h2>Intersection Explorer — Find the Common Elements!</h2>
          </div>
          <button className="btn btn-secondary" onClick={onBackHome} style={{ padding: '8px 16px' }}>
            <span>🏠</span>
            <span>Back to Home</span>
          </button>
        </div>

        {/* Set A & Set B Prompt Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 16 }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1.5px solid rgba(239, 68, 68, 0.45)', borderRadius: 14, padding: '10px 14px' }}>
            <div style={{ fontWeight: 900, color: '#f87171', fontSize: '0.94rem' }}>Set A (Red Objects)</div>
            <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '0.92rem' }}>&#123;Apple, Ball, Car, Flower&#125;</div>
          </div>
          <div style={{ background: 'rgba(56, 189, 248, 0.12)', border: '1.5px solid rgba(56, 189, 248, 0.45)', borderRadius: 14, padding: '10px 14px' }}>
            <div style={{ fontWeight: 900, color: '#38bdf8', fontSize: '0.94rem' }}>Set B (Round Objects)</div>
            <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '0.92rem' }}>&#123;Ball, Orange, Clock, Apple&#125;</div>
          </div>
        </div>

        {/* Draggable / Clickable Objects Tray */}
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.28)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: 16,
            padding: '12px 16px',
            marginBottom: 16,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10
          }}
        >
          <span style={{ fontWeight: 800, fontSize: '0.92rem', color: '#ffd54f' }}>
            {unplaced.length > 0
              ? '🔍 Drag any object (or tap it, then tap a Venn region below) to sort all 6 items:'
              : submitted
              ? 'Game checked! See your Venn Diagram breakdown below.'
              : 'All 6 objects placed! Click "Submit Answer" to check your Venn Diagram.'}
          </span>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            {unplaced.map(obj => {
              const isSelected = selectedId === obj.id;
              return (
                <button
                  key={obj.id}
                  type="button"
                  draggable={!submitted}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', obj.id);
                    setSelectedId(obj.id);
                  }}
                  onClick={() => !submitted && setSelectedId(prev => (prev === obj.id ? null : obj.id))}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    padding: '8px 12px',
                    borderRadius: 14,
                    background: isSelected ? 'rgba(250, 204, 21, 0.24)' : 'rgba(255, 255, 255, 0.08)',
                    border: `2px solid ${isSelected ? '#ffd54f' : 'rgba(255, 255, 255, 0.2)'}`,
                    cursor: 'grab',
                    transition: 'var(--transition)',
                    transform: isSelected ? 'translateY(-3px)' : 'none'
                  }}
                >
                  <svg width="46" height="44" viewBox="-23 -20 46 44">
                    <TreasureIcon id={obj.id} x={0} y={-2} size={28} />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Two-Circle SVG Venn Diagram + Direct Drop Zones */}
        <div className="lab-two-col" style={{ alignItems: 'center', marginBottom: 16 }}>
          {/* Visual SVG Venn Diagram reflecting placed objects live */}
          <div className="interactive-svg-stage" style={{ padding: 12 }}>
            <svg width="320" height="220" viewBox="0 0 320 220" style={{ maxWidth: '100%', height: 'auto' }}>
              <text x="90" y="22" fill="#f87171" fontSize="13" fontWeight="900" textAnchor="middle">Set A</text>
              <text x="230" y="22" fill="#38bdf8" fontSize="13" fontWeight="900" textAnchor="middle">Set B</text>

              {/* Left Region A \ B */}
              <g {...zoneDropProps('onlyA')} style={{ cursor: selectedId ? 'pointer' : 'default' }}>
                <circle
                  cx="116"
                  cy="112"
                  r="72"
                  fill={selectedId ? 'rgba(239,68,68,0.22)' : 'rgba(239,68,68,0.13)'}
                  stroke="#ef4444"
                  strokeWidth="2.8"
                />
                {renderPlacedSvg(inOnlyA, [{ x: 76, y: 84 }, { x: 76, y: 136 }, { x: 56, y: 110 }])}
              </g>

              {/* Right Region B \ A */}
              <g {...zoneDropProps('onlyB')} style={{ cursor: selectedId ? 'pointer' : 'default' }}>
                <circle
                  cx="204"
                  cy="112"
                  r="72"
                  fill={selectedId ? 'rgba(56,189,248,0.22)' : 'rgba(56,189,248,0.13)'}
                  stroke="#38bdf8"
                  strokeWidth="2.8"
                />
                {renderPlacedSvg(inOnlyB, [{ x: 244, y: 84 }, { x: 244, y: 136 }, { x: 264, y: 110 }])}
              </g>

              {/* Center Overlapping Region A ∩ B */}
              <g {...zoneDropProps('both')} style={{ cursor: selectedId ? 'pointer' : 'default' }}>
                <path
                  d="M 160 54.6 A 72 72 0 0 1 160 169.4 A 72 72 0 0 1 160 54.6 Z"
                  fill={submitted || selectedId ? 'rgba(250,204,21,0.44)' : 'rgba(250,204,21,0.22)'}
                  stroke="#facc15"
                  strokeWidth={submitted ? 3.5 : 2.5}
                />
                {submitted && (
                  <circle cx="160" cy="112" r="28" fill="rgba(250,204,21,0.2)" className="lab-pulse-ring" />
                )}
                {renderPlacedSvg(inBoth, [{ x: 160, y: 84 }, { x: 160, y: 136 }, { x: 160, y: 110 }])}
              </g>

              <text x="160" y="206" fill="#facc15" fontSize="11.5" fontWeight="900" textAnchor="middle">
                A ∩ B = &#123;{inBoth.length ? inBoth.map(o => o.label).join(', ') : '?'}&#125;
              </text>
            </svg>
          </div>

          {/* 3 Explicit Drop Zone Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { key: 'onlyA', title: 'Only Set A (A \\ B)', color: '#f87171', items: inOnlyA },
              { key: 'both', title: 'BOTH Sets (A ∩ B)', color: '#facc15', items: inBoth },
              { key: 'onlyB', title: 'Only Set B (B \\ A)', color: '#38bdf8', items: inOnlyB }
            ].map(zone => (
              <div
                key={zone.key}
                {...zoneDropProps(zone.key)}
                style={{
                  minHeight: 68,
                  padding: '10px 14px',
                  borderRadius: 14,
                  background: zone.key === 'both' ? 'rgba(250, 204, 21, 0.12)' : 'rgba(255, 255, 255, 0.05)',
                  border: `2px dashed ${selectedId ? zone.color : 'rgba(255, 255, 255, 0.22)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  cursor: selectedId ? 'pointer' : 'default'
                }}
              >
                <span style={{ fontWeight: 900, fontSize: '0.88rem', color: zone.color }}>{zone.title}</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {zone.items.length === 0 ? (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Drop / tap here</span>
                  ) : (
                    zone.items.map(it => {
                      const okItem = submitted && it.expected === zone.key;
                      const wrongItem = submitted && it.expected !== zone.key;
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeItem(it.id);
                          }}
                          className="chip-btn"
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.8rem',
                            borderColor: okItem ? '#00e676' : wrongItem ? '#ef5350' : undefined
                          }}
                          title={submitted ? it.reason : 'Click to remove'}
                        >
                          {okItem ? '✓ ' : wrongItem ? '✕ ' : ''}{it.label} {!submitted && '✕'}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit or Post-Submission Summary */}
        {!submitted ? (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <button
              className="btn btn-primary"
              disabled={!allPlaced}
              onClick={handleSubmit}
            >
              <span>✓ Submit Answer</span>
            </button>
            <button className="btn btn-secondary" onClick={handlePlayAgain}>
              <span>↻ Reset</span>
            </button>
          </div>
        ) : (
          <div
            style={{
              background: score === 6 ? 'rgba(0, 230, 118, 0.12)' : 'rgba(250, 204, 21, 0.12)',
              border: `1.5px solid ${score === 6 ? '#00e676' : '#facc15'}`,
              borderRadius: 16,
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <RoboMascot mood={score === 6 ? 'celebrating' : 'encouraging'} size="small" />
                <div>
                  <div style={{ fontWeight: 900, fontSize: '1.08rem', color: score === 6 ? '#86efac' : '#ffd54f' }}>
                    {score === 6 ? '🎉 Perfect Detective Score!' : 'Good Attempt — Review the Overlap!'}
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#ffffff' }}>
                    Score: {score} / {GAME_OBJECTS.length} · Correct Intersection: A ∩ B = &#123;Apple, Ball&#125;
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handlePlayAgain}>
                  <span>↻ Play Again</span>
                </button>
                <button className="btn btn-secondary" onClick={onBackHome}>
                  <span>🏠 Home</span>
                </button>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.9rem', color: '#e2e8f0', lineHeight: 1.5 }}>
              <strong>Mathematical Explanation:</strong> Apple and Ball appear in <strong>both</strong> Set A and Set B, so they belong inside the central overlapping region <strong>A ∩ B = &#123;Apple, Ball&#125;</strong>. Car &amp; Flower belong only to A, while Orange &amp; Clock belong only to B.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
