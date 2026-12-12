import React, { useState, useEffect } from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { narrate, stopNarration, preloadNarration } from '../utils/audio.js';
import { getStoryNarration } from '../utils/narration.js';

const STORY_SLIDES = [
  {
    id: 1,
    location: "City Crossroads Hub",
    title: "Intersections All Around Us",
    image: "/assets/images/slide1.png",
    body: "Look around! City crossroads, railway switches, scissor blades, and intersecting bike trails all meet at a shared point. In mathematics, an intersection is the exact point or element shared by two or more lines, graphs, or sets!",
    keyIdea: "An intersection is the exact common point or shared solution where two paths meet.",
    modelData: { mode: 'coord', px: 2, py: 3, m1: 1, m2: -1, eq1: 'Path A', eq2: 'Path B', showUnknown: false }
  },
  {
    id: 2,
    location: "Observatory Deck",
    title: "Intersecting, Parallel, or Coincident?",
    image: "/assets/images/slide2.png",
    body: "Two straight lines in a flat plane can behave in three ways. Intersecting lines cross at exactly ONE point. Parallel lines have the same slope and NEVER meet. Coincident lines lie right on top of each other, sharing EVERY point!",
    keyIdea: "Different slopes = 1 crossing; Equal slopes + different intercepts = 0 crossings (Parallel).",
    modelData: { mode: 'compare_eqs', eq1: 'y = 2x + 1 (m=2)', eq2: 'y = 2x - 3 (m=2)' }
  },
  {
    id: 3,
    location: "Laser Optics Studio",
    title: "Angles at a Line Intersection",
    image: "/assets/images/slide3.png",
    body: "When two straight lines cross, they form four angles around the intersection point. Adjacent angles along a straight line form a linear pair that adds up to 180 degrees. Opposite angles across the crossing are vertically opposite and always equal!",
    keyIdea: "Vertically opposite angles are equal (a° = a°), and linear pairs add to 180° (a + b = 180°).",
    modelData: { mode: 'angles', givenAngle: 60, askType: 'opposite', exprLabel: '60°' }
  },
  {
    id: 4,
    location: "Architects' Drafting Room",
    title: "Perpendicular Intersections (90°)",
    image: "/assets/images/slide4.png",
    body: "A special intersection happens when two lines meet at a crisp 90-degree right angle! These are called perpendicular lines. On a coordinate grid, the product of their slopes is always negative one.",
    keyIdea: "Perpendicular lines meet at 90° and their slopes satisfy m₁ × m₂ = -1.",
    modelData: { mode: 'perpendicular', m1: '2', m2: '-1/2', angleLabel: '90°' }
  },
  {
    id: 5,
    location: "Coordinate Grid HQ",
    title: "Intersection on the Coordinate Plane",
    image: "/assets/images/slide5.png",
    body: "On a coordinate grid, every straight line follows the equation y equals m x plus c. The point of intersection P(x, y) is the ONLY ordered pair that satisfies BOTH equations at the exact same time!",
    keyIdea: "The intersection point P(3, 5) makes BOTH y = x + 2 and y = -x + 8 true simultaneously!",
    modelData: { mode: 'coord', px: 3, py: 5, m1: 1, m2: -1, eq1: 'y = x + 2', eq2: 'y = -x + 8', showUnknown: false }
  },
  {
    id: 6,
    location: "Algebra Bridge Lab",
    title: "Finding the Crossing Algebraically",
    image: "/assets/images/slide6.png",
    body: "To find where two lines meet without guessing, set their y expressions equal to each other! Solve for x first, then substitute x back into either equation to get y.",
    keyIdea: "Set y₁ = y₂ (e.g., 2x + 1 = -x + 7) → Solve for x = 2 → Substitute to get y = 5!",
    modelData: { mode: 'coord', px: 2, py: 5, m1: 2, m2: -1, eq1: 'y = 2x + 1', eq2: 'y = -x + 7', showUnknown: false }
  },
  {
    id: 7,
    location: "Tech Fair & Venn Hall",
    title: "Set Intersection & Break-Even Points",
    image: "/assets/images/slide7.png",
    body: "Intersection also works with data sets and business! In set theory, A intersect B holds items in BOTH sets. In economics, the intersection of a Cost line and a Revenue line reveals the exact break-even point where profit begins!",
    keyIdea: "Set intersection A ∩ B finds shared elements; Break-Even finds where Cost = Revenue.",
    modelData: { mode: 'venn', labelA: 'Coding', labelB: 'Robotics', onlyA: 'Leo, Noah', both: 'A ∩ B', onlyB: 'Alex, Ava' }
  },
  {
    id: 8,
    location: "City Flight Control HQ",
    title: "Case Solved: Step Into the Lab!",
    image: "/assets/images/slide8.png",
    body: "Awesome job! You've learned how intersecting lines, angles, slopes, algebraic crossings, and set intersections work. Now step into the lab to steer laser lines, build crossing equations, and solve inverse challenges!",
    keyIdea: "Setting x + 2 = -0.5x + 8 gives 1.5x = 6 → x = 4, y = 6. The two drones cross at P(4, 6)!",
    modelData: { mode: 'coord', px: 4, py: 6, m1: 1, m2: -0.5, eq1: 'y = x + 2', eq2: 'y = -0.5x + 8', showUnknown: false }
  }
];

export function StoryPhase({ muted, wonderVote, onDone }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [viewMode, setViewMode] = useState('image');
  const slide = STORY_SLIDES[slideIdx];

  useEffect(() => {
    const segs = getStoryNarration(slideIdx);
    if (segs.length) {
      narrate(segs, !muted);
    }
    if (slideIdx + 1 < STORY_SLIDES.length) {
      preloadNarration(getStoryNarration(slideIdx + 1));
    }
    return () => stopNarration();
  }, [slideIdx, muted]);

  const goNext = () => {
    if (slideIdx < STORY_SLIDES.length - 1) {
      setSlideIdx(i => i + 1);
    } else {
      onDone();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx(i => i - 1);
  };

  const voteText =
    wonderVote === 'never'
      ? 'Never Cross (Parallel)'
      : wonderVote === 'intersect'
      ? 'They WILL Intersect'
      : wonderVote === 'unsure'
      ? 'Not Sure Yet'
      : 'not cast yet';

  return (
    <div className="phase-container story-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 2 — STORY</span>
            <h2>The Intersection Detectives</h2>
          </div>

          <div className="panel-dots">
            {STORY_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                className={`panel-dot ${idx === slideIdx ? 'active' : ''}`}
                onClick={() => setSlideIdx(idx)}
                title={`Panel ${idx + 1}: ${s.title}`}
              />
            ))}
          </div>
        </div>

        <div className="story-content-wrapper">
          {/* Left Visual Card with Story Art / Interactive Model Toggle */}
          <div className="story-visual-card">
            <div className="story-card-top-bar">
              <div className="story-location-badge">
                <span>📍</span>
                <span>{slide.location}</span>
              </div>

              <div className="story-view-toggle">
                <button
                  className={`story-toggle-btn ${viewMode === 'image' ? 'active' : ''}`}
                  onClick={() => setViewMode('image')}
                >
                  <span>🖼️</span>
                  <span>Story Art</span>
                </button>
                <button
                  className={`story-toggle-btn ${viewMode === 'interactive' ? 'active' : ''}`}
                  onClick={() => setViewMode('interactive')}
                >
                  <span>📐</span>
                  <span>Math Model</span>
                </button>
              </div>

              <div className="panel-counter-badge">
                Panel {slideIdx + 1} of {STORY_SLIDES.length}
              </div>
            </div>

            <div className="visual-graphic-container" style={{ padding: viewMode === 'image' ? 0 : 16 }}>
              {viewMode === 'image' ? (
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="story-panel-img"
                  onError={() => setViewMode('interactive')}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IntersectionDiagram diagramData={slide.modelData} size={260} />
                </div>
              )}
            </div>
          </div>

          {/* Right Narrative Card */}
          <div className="story-text-card">
            <h3 className="story-title">{slide.title}</h3>

            <div className="story-dialog-box">
              <p className="story-body-text">{slide.body}</p>
            </div>

            <div
              style={{
                background: 'rgba(255, 193, 7, 0.12)',
                border: '1px solid rgba(255, 193, 7, 0.4)',
                borderRadius: 14,
                padding: '12px 16px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ffd54f', fontWeight: 800, fontSize: '0.84rem', marginBottom: 4 }}>
                <span>✨</span>
                <span>KEY INTERSECTION IDEA</span>
              </div>
              <p style={{ margin: 0, color: '#ffffff', fontSize: '0.94rem', fontWeight: 600 }}>
                {slide.keyIdea}
              </p>
            </div>

            {/* Wonder Vote Resolution on Final Slide */}
            {slideIdx === STORY_SLIDES.length - 1 && (
              <div
                style={{
                  background: 'rgba(0, 230, 118, 0.12)',
                  border: '1px solid rgba(0, 230, 118, 0.45)',
                  borderRadius: 14,
                  padding: '12px 16px'
                }}
              >
                <div style={{ color: '#00e676', fontWeight: 800, fontSize: '0.86rem', marginBottom: 4 }}>
                  🔍 WONDER VOTE RESOLVED
                </div>
                <p style={{ margin: 0, color: '#ffffff', fontSize: '0.92rem' }}>
                  You predicted <strong>{voteText}</strong>. Because slopes <code>1</code> and <code>-0.5</code> are different, the paths <strong>MUST intersect</strong> — and solving <code>x + 2 = -0.5x + 8</code> proves they meet at <strong>P(4, 6)</strong>!
                </p>
              </div>
            )}

            <div className="story-mascot-companion">
              <RoboMascot mood={slideIdx === STORY_SLIDES.length - 1 ? 'celebrating' : 'curious'} size="medium" />

              <div className="story-nav-buttons">
                <button
                  className="btn btn-secondary"
                  onClick={goPrev}
                  disabled={slideIdx === 0}
                  style={{ opacity: slideIdx === 0 ? 0.5 : 1 }}
                >
                  <span>←</span>
                  <span>Prev</span>
                </button>
                <button className="btn btn-primary" onClick={goNext}>
                  <span>{slideIdx < STORY_SLIDES.length - 1 ? 'Next Panel' : 'Enter Intersection Lab'}</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
