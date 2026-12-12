import React, { useReducer, useEffect, useCallback } from 'react';
import { setMuted, stopNarration } from './utils/audio.js';
import { BgSymbols, TopNav } from './components/TopNav.jsx';
import { IntroModal } from './stages/IntroPhase.jsx';
import { WonderPhase } from './stages/WonderPhase.jsx';
import { StoryPhase } from './stages/StoryPhase.jsx';
import { SimulatePhase } from './stages/SimulatePhase.jsx';
import { PracticePhase } from './stages/PracticePhase.jsx';
import { ReflectPhase, INTERSECTION_BADGES } from './stages/ReflectPhase.jsx';
import { IntersectionExplorerGame } from './stages/IntersectionExplorerGame.jsx';

const SESSION_KEY = 'intellia_intersection_sets_v3';

const INITIAL_STATE = {
  phase: 'intro',
  wonderVote: null,
  simStationsComplete: [false, false, false],
  currentWorld: 0,
  worldScores: Array(10).fill(null),
  xp: 0,
  streak: 0,
  maxStreak: 0,
  badges: [],
  unlockedBadgeToast: null,
  phaseComplete: {
    intro: true,
    wonder: false,
    story: false,
    simulate: false,
    practice: false,
    reflect: false
  },
  muted: false
};

function evaluateBadges(state) {
  const newlyUnlocked = INTERSECTION_BADGES
    .filter(b => !state.badges.includes(b.id) && b.check(state))
    .map(b => b.id);
  if (!newlyUnlocked.length) return state;
  return {
    ...state,
    badges: [...state.badges, ...newlyUnlocked],
    unlockedBadgeToast: newlyUnlocked[0]
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'RESTORE_SESSION':
      return { ...state, ...action.payload, unlockedBadgeToast: null };

    case 'RESET_SESSION':
      return { ...INITIAL_STATE, muted: state.muted };

    case 'SET_PHASE': {
      const target = action.payload;
      if (target === 'practice' && !state.phaseComplete.simulate) return state;
      return evaluateBadges({ ...state, phase: target });
    }

    case 'COMPLETE_PHASE_AND_GO': {
      const { completed, next } = action.payload;
      const nextComplete = { ...state.phaseComplete, [completed]: true };
      const updated = { ...state, phaseComplete: nextComplete };
      if (next === 'practice' && !nextComplete.simulate) {
        return evaluateBadges(updated);
      }
      return evaluateBadges({ ...updated, phase: next });
    }

    case 'SET_WONDER_VOTE':
      return { ...state, wonderVote: action.payload };

    case 'UPDATE_SIM_STATIONS': {
      const nextSim = action.payload;
      const simDone = nextSim.every(Boolean);
      return evaluateBadges({
        ...state,
        simStationsComplete: nextSim,
        phaseComplete: simDone ? { ...state.phaseComplete, simulate: true } : state.phaseComplete
      });
    }

    case 'SET_WORLD':
      return { ...state, currentWorld: action.payload };

    case 'RETRY_WORLD': {
      const nextScores = [...state.worldScores];
      nextScores[action.payload] = null;
      return { ...state, currentWorld: action.payload, worldScores: nextScores };
    }

    case 'ANSWER_QUESTION': {
      const { isCorrect, attempt } = action.payload;
      if (!isCorrect) return { ...state, streak: 0 };
      const earned = attempt === 1 ? 10 : 5;
      const nextStreak = state.streak + 1;
      const nextScores = [...state.worldScores];
      nextScores[state.currentWorld] = Math.min(10, (nextScores[state.currentWorld] || 0) + 1);
      const passedAny = nextScores.some(s => s != null && s >= 4);

      return evaluateBadges({
        ...state,
        xp: state.xp + earned,
        streak: nextStreak,
        maxStreak: Math.max(state.maxStreak, nextStreak),
        worldScores: nextScores,
        phaseComplete: passedAny ? { ...state.phaseComplete, practice: true } : state.phaseComplete
      });
    }

    case 'COMPLETE_REFLECT':
      return evaluateBadges({
        ...state,
        phaseComplete: { ...state.phaseComplete, reflect: true }
      });

    case 'TOGGLE_MUTE': {
      const nextMuted = !state.muted;
      setMuted(nextMuted);
      return { ...state, muted: nextMuted };
    }

    case 'CLEAR_BADGE_TOAST':
      return { ...state, unlockedBadgeToast: null };

    default:
      return state;
  }
}

export function App() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.timestamp && Date.now() - parsed.timestamp < 86400000) {
          setMuted(!!parsed.muted);
          dispatch({ type: 'RESTORE_SESSION', payload: parsed });
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ ...state, unlockedBadgeToast: null, timestamp: Date.now() })
        );
      } catch {}
    }, 250);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    if (!state.unlockedBadgeToast) return;
    const t = setTimeout(() => dispatch({ type: 'CLEAR_BADGE_TOAST' }), 4000);
    return () => clearTimeout(t);
  }, [state.unlockedBadgeToast]);

  const handleHome = useCallback(() => {
    stopNarration();
    try { localStorage.removeItem(SESSION_KEY); } catch {}
    dispatch({ type: 'RESET_SESSION' });
  }, []);

  const toastBadge = state.unlockedBadgeToast
    ? INTERSECTION_BADGES.find(b => b.id === state.unlockedBadgeToast)
    : null;

  return (
    <div className="app-container">
      <BgSymbols />

      {state.phase === 'intro' && (
        <button
          className="audio-toggle-btn"
          onClick={() => dispatch({ type: 'TOGGLE_MUTE' })}
          title={state.muted ? 'Enable Voice Audio' : 'Mute Voice Audio'}
          aria-label={state.muted ? 'Enable Voice Audio' : 'Mute Voice Audio'}
        >
          <span style={{ fontSize: '1.25rem', color: state.muted ? '#ff6b6b' : '#ffd54f' }}>
            {state.muted ? '🔇' : '🔊'}
          </span>
        </button>
      )}

      {state.phase !== 'explorer_game' && (
        <TopNav
          phase={state.phase}
          completed={state.phaseComplete}
          muted={state.muted}
          onToggleMute={() => dispatch({ type: 'TOGGLE_MUTE' })}
          onHome={handleHome}
          onGoPhase={(target) => {
            stopNarration();
            dispatch({ type: 'SET_PHASE', payload: target });
          }}
        />
      )}

      <main className={`main-stage ${(state.phase === 'intro' || state.phase === 'explorer_game') ? 'intro-stage' : ''}`}>
        {state.phase === 'intro' && (
          <IntroModal
            simulateComplete={state.phaseComplete.simulate}
            onBegin={() => dispatch({ type: 'SET_PHASE', payload: 'wonder' })}
            onPlayExplorerGame={() => {
              stopNarration();
              dispatch({ type: 'SET_PHASE', payload: 'explorer_game' });
            }}
            onSelectPhase={(target) => {
              stopNarration();
              dispatch({ type: 'SET_PHASE', payload: target });
            }}
          />
        )}

        {state.phase === 'explorer_game' && (
          <IntersectionExplorerGame
            muted={state.muted}
            onBackHome={() => {
              stopNarration();
              dispatch({ type: 'SET_PHASE', payload: 'intro' });
            }}
          />
        )}

        {state.phase === 'wonder' && (
          <WonderPhase
            muted={state.muted}
            onToggleMute={() => dispatch({ type: 'TOGGLE_MUTE' })}
            wonderVote={state.wonderVote}
            onVote={(vote) => dispatch({ type: 'SET_WONDER_VOTE', payload: vote })}
            onNext={() => {
              stopNarration();
              dispatch({ type: 'COMPLETE_PHASE_AND_GO', payload: { completed: 'wonder', next: 'story' } });
            }}
          />
        )}

        {state.phase === 'story' && (
          <StoryPhase
            muted={state.muted}
            wonderVote={state.wonderVote}
            onDone={() => {
              stopNarration();
              dispatch({ type: 'COMPLETE_PHASE_AND_GO', payload: { completed: 'story', next: 'simulate' } });
            }}
          />
        )}

        {state.phase === 'simulate' && (
          <SimulatePhase
            muted={state.muted}
            completedStations={state.simStationsComplete}
            setCompletedStations={(nextArr) => dispatch({ type: 'UPDATE_SIM_STATIONS', payload: nextArr })}
            onSimulationsComplete={() => dispatch({ type: 'UPDATE_SIM_STATIONS', payload: [true, true, true] })}
            onNext={() => {
              stopNarration();
              dispatch({ type: 'COMPLETE_PHASE_AND_GO', payload: { completed: 'simulate', next: 'practice' } });
            }}
          />
        )}

        {state.phase === 'practice' && (
          <PracticePhase
            muted={state.muted}
            xp={state.xp}
            streak={state.streak}
            worldScores={state.worldScores}
            currentWorld={state.currentWorld}
            onSelectWorld={(idx) => dispatch({ type: 'SET_WORLD', payload: idx })}
            onRetryWorld={(idx) => dispatch({ type: 'RETRY_WORLD', payload: idx })}
            onAnswerQuestion={(payload) => dispatch({ type: 'ANSWER_QUESTION', payload })}
            onGoReflect={() => {
              stopNarration();
              dispatch({ type: 'COMPLETE_PHASE_AND_GO', payload: { completed: 'practice', next: 'reflect' } });
            }}
          />
        )}

        {state.phase === 'reflect' && (
          <ReflectPhase
            muted={state.muted}
            xp={state.xp}
            worldScores={state.worldScores}
            unlockedBadges={state.badges}
            onCompleteReflect={() => dispatch({ type: 'COMPLETE_REFLECT' })}
            onRestart={handleHome}
          />
        )}
      </main>

      {toastBadge && (
        <div className="badge-toast">
          <div className="badge-toast-icon">{toastBadge.icon}</div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#ffd54f', fontWeight: 800, letterSpacing: '0.06em' }}>
              BADGE UNLOCKED!
            </div>
            <div style={{ fontWeight: 800, color: '#ffffff' }}>{toastBadge.name}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{toastBadge.description}</div>
          </div>
        </div>
      )}
    </div>
  );
}
