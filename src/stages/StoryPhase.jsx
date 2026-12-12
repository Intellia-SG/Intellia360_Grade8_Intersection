import React, { useState, useEffect } from 'react';
import { RoboMascot } from '../components/Mascot.jsx';
import { IntersectionDiagram } from '../components/IntersectionDiagram.jsx';
import { StorySceneVisual } from '../components/StorySceneVisual.jsx';
import { narrate, stopNarration, preloadNarration } from '../utils/audio.js';
import { getStoryNarration } from '../utils/narration.js';

const STORY_SLIDES = [
  {
    id: 1,
    location: "Activity 1 · School Sports Day",
    title: "Cricket & Football Clubs",
    scene: "sports",
    setA: "A = {Rahul, Priya, Aman, Sneha}",
    setB: "B = {Priya, Aman, Riya, Karan}",
    body: "On School Sports Day, students sign up for Cricket (A) and Football (B). Priya and Aman play both sports, so they form the intersection A ∩ B = {Priya, Aman}!",
    keyIdea: "Only elements present in BOTH sets go into A ∩ B. Rahul & Sneha play only Cricket; Riya & Karan play only Football.",
    modelData: {
      mode: 'venn',
      labelA: 'Cricket (A)',
      labelB: 'Football (B)',
      onlyA: 'Rahul, Sneha',
      both: 'Priya, Aman',
      onlyB: 'Riya, Karan',
      highlight: 'both',
      caption: 'CRICKET ∩ FOOTBALL = {Priya, Aman}'
    }
  },
  {
    id: 2,
    location: "Activity 2 · School Canteen",
    title: "Favourite Food: Pizza & Burgers",
    scene: "food",
    setA: "Pizza (A) = {Aarav, Kabir, Meera, Tanya}",
    setB: "Burgers (B) = {Kabir, Tanya, Dev, Nisha}",
    body: "At lunchtime, some students love Pizza (A) and some love Burgers (B). Kabir and Tanya love both! So Pizza ∩ Burgers = {Kabir, Tanya}.",
    keyIdea: "Looking for an intersection is just checking which items appear on BOTH lists.",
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
    id: 3,
    location: "Activity 3 · School Library",
    title: "Storybooks & Comics Shelves",
    scene: "library",
    setA: "Storybooks (A) = {Sana, Rohan, Vivaan, Diya}",
    setB: "Comics (B) = {Vivaan, Diya, Arjun, Ira}",
    body: "In the library, Sana and Rohan pick Storybooks while Arjun and Ira pick Comics. Vivaan and Diya borrow from both shelves, forming the intersection {Vivaan, Diya}!",
    keyIdea: "Here 2 students belong to the overlap, so we write n(A ∩ B) = 2.",
    modelData: {
      mode: 'venn',
      labelA: 'Storybooks (A)',
      labelB: 'Comics (B)',
      onlyA: 'Sana, Rohan',
      both: 'Vivaan, Diya',
      onlyB: 'Arjun, Ira',
      highlight: 'both',
      caption: 'STORYBOOKS ∩ COMICS = {Vivaan, Diya}'
    }
  },
  {
    id: 4,
    location: "Activity 4 · Auditorium Stage",
    title: "Music & Dance Club",
    scene: "music",
    setA: "Music (A) = {Neha, Aditya, Pooja, Sam}",
    setB: "Dance (B) = {Pooja, Sam, Kunal, Tara}",
    body: "During club auditions, Neha and Aditya perform Music while Kunal and Tara perform Dance. Pooja and Sam shine in both clubs — they are Music ∩ Dance = {Pooja, Sam}!",
    keyIdea: "Every club overlap follows one rule: A ∩ B holds the shared members belonging to BOTH groups!",
    modelData: {
      mode: 'venn',
      labelA: 'Music (A)',
      labelB: 'Dance (B)',
      onlyA: 'Neha, Aditya',
      both: 'Pooja, Sam',
      onlyB: 'Kunal, Tara',
      highlight: 'both',
      caption: 'MUSIC ∩ DANCE = {Pooja, Sam}'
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
            <span className="phase-tag">PHASE 2 — REAL-LIFE STORIES</span>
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

        <div className="story-content-wrapper">
          {/* Left Visual Card: Bespoke Scene Visual / Interactive Venn Diagram */}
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
                  <span>Venn Diagram</span>
                </button>
              </div>

              <div className="panel-counter-badge">
                Activity {slideIdx + 1} of {STORY_SLIDES.length}
              </div>
            </div>

            <div className="visual-graphic-container" style={{ padding: 12 }}>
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
            <h3 className="story-title">{slide.title}</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.88rem', background: 'rgba(0,0,0,0.28)', padding: '9px 13px', borderRadius: 12 }}>
              <div style={{ color: '#38bdf8', fontWeight: 700 }}>{slide.setA}</div>
              <div style={{ color: '#c084fc', fontWeight: 700 }}>{slide.setB}</div>
            </div>

            <div className="story-dialog-box">
              <p className="story-body-text">{slide.body}</p>
            </div>

            <div
              style={{
                background: 'rgba(255, 193, 7, 0.12)',
                border: '1px solid rgba(255, 193, 7, 0.4)',
                borderRadius: 14,
                padding: '11px 15px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ffd54f', fontWeight: 800, fontSize: '0.82rem', marginBottom: 4 }}>
                <span>✨</span>
                <span>KEY IDEA</span>
              </div>
              <p style={{ margin: 0, color: '#ffffff', fontSize: '0.92rem', fontWeight: 600 }}>
                {slide.keyIdea}
              </p>
            </div>

            {slideIdx === STORY_SLIDES.length - 1 && wonderVote && (
              <div
                style={{
                  background: 'rgba(0, 230, 118, 0.12)',
                  border: '1px solid rgba(0, 230, 118, 0.45)',
                  borderRadius: 14,
                  padding: '10px 14px'
                }}
              >
                <div style={{ color: '#00e676', fontWeight: 800, fontSize: '0.84rem', marginBottom: 2 }}>
                  🔍 WONDER CHECK RECAP
                </div>
                <p style={{ margin: 0, color: '#ffffff', fontSize: '0.88rem' }}>
                  You spotted how common members always sit inside the overlap <strong>A ∩ B</strong>! Now build and test Venn diagrams yourself in the Lab.
                </p>
              </div>
            )}

            <div className="story-mascot-companion">
              <RoboMascot mood={slideIdx === STORY_SLIDES.length - 1 ? 'celebrating' : 'curious'} size="small" />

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
                  <span>{slideIdx < STORY_SLIDES.length - 1 ? 'Next Story' : 'Enter Interactive Venn Lab'}</span>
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
