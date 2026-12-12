import React, { useState, useEffect } from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { StorySceneVisual } from '../components/StorySceneVisual.jsx';
import { narrate, stopNarration, preloadNarration } from '../utils/audio.js';
import { getStoryNarration } from '../utils/narration.js';

const STORY_SLIDES = [
  {
    id: 1,
    location: "Chapter 1 · School Activity Fair",
    title: "The School Club Challenge!",
    scene: "clubs_intro",
    body: "At school today, students picked their favourite clubs! Set A has Cricket lovers {Rahul, Priya, Aman, Sneha}, and Set B has Football lovers {Priya, Aman, Riya, Karan}.",
    keyQuote: "✨ \"Can two different clubs share some of the same students?\" ✨",
    mascotLine: "Hi friend! Spot Priya and Aman — they signed up for BOTH clubs!",
    modelData: {
      mode: 'set_lists',
      labelA: 'Cricket (A)',
      setA: '{ Rahul, Priya, Aman, Sneha }',
      labelB: 'Football (B)',
      setB: '{ Priya, Aman, Riya, Karan }'
    }
  },
  {
    id: 2,
    location: "Chapter 2 · What Does ∩ Mean?",
    title: "Circles Meet at A ∩ B!",
    scene: "venn_concept",
    body: "When we draw Set A and Set B as overlapping circles, Priya and Aman walk right into the middle overlap! The others stay on one side because they joined only one sport.",
    keyQuote: "✨ \"Intersection (A ∩ B) means elements common to BOTH sets!\" ✨",
    mascotLine: "Remember: ∩ always means shared by BOTH A and B!",
    modelData: {
      mode: 'venn',
      labelA: 'Cricket (A)',
      labelB: 'Football (B)',
      onlyA: 'Rahul, Sneha',
      both: 'Priya, Aman',
      onlyB: 'Riya, Karan',
      highlight: 'both',
      caption: 'A ∩ B = {Priya, Aman}'
    }
  },
  {
    id: 3,
    location: "Chapter 3 · School Canteen",
    title: "Pizza ∩ Burgers at Lunch!",
    scene: "food",
    body: "Next at lunch, Aarav, Kabir, Meera, and Tanya queued for Pizza (A), while Kabir, Tanya, Dev, and Nisha queued for Burgers (B). Kabir and Tanya grabbed both!",
    keyQuote: "✨ \"Compare both lists — anyone on BOTH lists belongs to A ∩ B!\" ✨",
    mascotLine: "Pizza ∩ Burgers = {Kabir, Tanya}!",
    modelData: {
      mode: 'venn',
      labelA: 'Pizza (A)',
      labelB: 'Burgers (B)',
      onlyA: 'Aarav, Meera',
      both: 'Kabir, Tanya',
      onlyB: 'Dev, Nisha',
      highlight: 'both',
      caption: 'PIZZA ∩ BURGERS = {Kabir, Tanya}'
    }
  },
  {
    id: 4,
    location: "Chapter 4 · School Library",
    title: "Storybooks ∩ Comics Shelves!",
    scene: "library",
    body: "Inside the library, Sana and Rohan picked Storybooks while Arjun and Ira picked Comics. Vivaan and Diya borrowed from both shelves — giving n(A ∩ B) = 2!",
    keyQuote: "✨ \"n(A ∩ B) tells us HOW MANY items sit inside the overlap!\" ✨",
    mascotLine: "Here Vivaan and Diya make the count n(A ∩ B) = 2!",
    modelData: {
      mode: 'venn',
      labelA: 'Storybooks (A)',
      labelB: 'Comics (B)',
      onlyA: 'Sana, Rohan',
      both: 'Vivaan, Diya',
      onlyB: 'Arjun, Ira',
      highlight: 'both',
      caption: 'n(Storybooks ∩ Comics) = 2'
    }
  },
  {
    id: 5,
    location: "Chapter 5 · Special Cases",
    title: "What If Zero or All Overlap?",
    scene: "special_cases",
    body: "If Odd {1,3,5} and Even {2,4,6} share ZERO numbers, they are Disjoint and A ∩ B = ∅ (empty set). If every item of A is inside B (A ⊂ B), then A ∩ B = A!",
    keyQuote: "✨ \"No overlap → ∅ (Empty) · Inside another set → A ∩ B = A!\" ✨",
    mascotLine: "Disjoint circles never touch, while subsets sit cozy inside!",
    modelData: {
      mode: 'venn_disjoint',
      labelA: 'Odd {1, 3, 5}',
      labelB: 'Even {2, 4, 6}',
      itemsA: '1, 3, 5',
      itemsB: '2, 4, 6'
    }
  },
  {
    id: 6,
    location: "Chapter 6 · Music & Dance Counting",
    title: "The Club Survey Formula!",
    scene: "music",
    body: "Out of 30 students, 3 joined neither club (so 27 joined at least one). If 18 joined Music and 15 joined Dance, adding 18 + 15 = 33 counts the overlap twice — so 33 − 27 = 6 joined BOTH!",
    keyQuote: "✨ \"n(A ∩ B) = n(A) + n(B) − n(A ∪ B)!\" ✨",
    mascotLine: "Ready to explore interactive Venn diagrams in the Lab next?",
    modelData: {
      mode: 'word_card',
      total: 30,
      countA: 18,
      labelA: 'Music (A)',
      countB: 15,
      labelB: 'Dance (B)',
      neither: 3,
      centerLabel: '6',
      footer: '18 + 15 − 27 = 6 STUDENTS IN BOTH'
    }
  }
];

export function StoryPhase({ muted, wonderVote, onDone }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [viewMode, setViewMode] = useState('image');
  const slide = STORY_SLIDES[slideIdx];

  useEffect(() => {
    const segs = getStoryNarration(slideIdx);
    if (segs.length) narrate(segs, !muted);
    if (slideIdx + 1 < STORY_SLIDES.length) {
      preloadNarration(getStoryNarration(slideIdx + 1));
    }
    return () => stopNarration();
  }, [slideIdx, muted]);

  const replaySlideVoice = () => {
    if (muted) return;
    const segs = getStoryNarration(slideIdx);
    if (segs.length) narrate(segs, true);
  };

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

  return (
    <div className="phase-container story-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 2 — VISUAL STORY</span>
            <h2>The School Activity Club Challenge</h2>
          </div>

          <div className="panel-dots">
            {STORY_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                className={`panel-dot ${idx === slideIdx ? 'active' : ''}`}
                onClick={() => setSlideIdx(idx)}
                title={s.title}
              />
            ))}
          </div>
        </div>

        {/* Top Story Progress Strip matching visual storyboard */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${((slideIdx + 1) / STORY_SLIDES.length) * 100}%` }} />
          </div>
          <span style={{ fontWeight: 900, fontSize: '0.88rem', color: '#ffd54f' }}>
            {slideIdx + 1} / {STORY_SLIDES.length}
          </span>
          <button
            className="chip-btn"
            onClick={replaySlideVoice}
            disabled={muted}
            style={{ fontSize: '0.8rem', padding: '5px 12px' }}
          >
            🔊 Story Voice
          </button>
        </div>

        <div className="story-content-wrapper">
          {/* Left Visual Storyboard Card */}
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
                  <span>🎨</span>
                  <span>Story Scene</span>
                </button>
                <button
                  className={`story-toggle-btn ${viewMode === 'interactive' ? 'active' : ''}`}
                  onClick={() => setViewMode('interactive')}
                >
                  <span>🔮</span>
                  <span>Venn View</span>
                </button>
              </div>
            </div>

            <div className="visual-graphic-container" style={{ padding: viewMode === 'image' ? 6 : 12 }}>
              {viewMode === 'image' ? (
                <StorySceneVisual scene={slide.scene} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IntersectionDiagram diagramData={slide.modelData} size={245} />
                </div>
              )}
            </div>
          </div>

          {/* Right Narrative Card */}
          <div className="story-text-card">
            <h3 className="story-title" style={{ color: '#ffd54f' }}>{slide.title}</h3>

            <div className="story-dialog-box">
              <p className="story-body-text">{slide.body}</p>
            </div>

            {/* Highlighted Key Quote Pill */}
            <div
              style={{
                background: 'rgba(255, 193, 7, 0.1)',
                border: '1.5px solid rgba(255, 193, 7, 0.5)',
                borderRadius: 14,
                padding: '11px 16px',
                textAlign: 'center',
                color: '#ffd54f',
                fontWeight: 800,
                fontSize: '0.96rem'
              }}
            >
              {slide.keyQuote}
            </div>

            {/* Companion White Speech Bubble Card with Audio Button */}
            <div
              style={{
                background: '#ffffff',
                color: '#0f172a',
                borderRadius: 16,
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.25)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <RoboMascot mood={slideIdx === STORY_SLIDES.length - 1 ? 'celebrating' : 'curious'} size="small" />
                <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>{slide.mascotLine}</span>
              </div>

              <button
                type="button"
                onClick={replaySlideVoice}
                disabled={muted}
                title="Listen to Story"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: 'none',
                  background: '#2e1a6b',
                  color: '#ffd54f',
                  cursor: muted ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '1rem'
                }}
              >
                🔊
              </button>
            </div>

            {slideIdx === STORY_SLIDES.length - 1 && wonderVote && (
              <div style={{ fontSize: '0.84rem', color: '#86efac', fontWeight: 700, textAlign: 'center' }}>
                ✓ Great start from Wonder! Now step into the Interactive Venn Lab.
              </div>
            )}

            <div className="story-nav-buttons" style={{ marginTop: 4 }}>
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
                <span>{slideIdx < STORY_SLIDES.length - 1 ? 'Next Chapter' : 'Enter Interactive Venn Lab'}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
