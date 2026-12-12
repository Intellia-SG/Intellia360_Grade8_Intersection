/* =========================================================================
   AUDIO ENGINE (ElevenLabs-Only Narration Pipeline — No Browser Fallback)
   Voice: Alice (Clear, Engaging Educator) — Voice ID: Xb7hH8MSUJpSbSDYk0k2
   Model: eleven_multilingual_v2
   ========================================================================= */
import { audioMap, AUDIO_MAP } from './audioMap.js';

export const VOICE_ID = import.meta.env.VITE_ELEVENLABS_VOICE_ID || "Xb7hH8MSUJpSbSDYk0k2";
const ELEVENLABS_MODEL = "eleven_multilingual_v2";
const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY || "";

export const STYLE_SETTINGS = {
  celebration: {
    stability: 0.12,
    similarity_boost: 0.45,
    style: 0.75,
    use_speaker_boost: true
  },
  encouragement: {
    stability: 0.16,
    similarity_boost: 0.50,
    style: 0.65,
    use_speaker_boost: true
  },
  instruction: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.50,
    use_speaker_boost: true
  },
  question: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.55,
    use_speaker_boost: true
  },
  emphasis: {
    stability: 0.16,
    similarity_boost: 0.50,
    style: 0.60,
    use_speaker_boost: true
  },
  thinking: {
    stability: 0.24,
    similarity_boost: 0.60,
    style: 0.35,
    use_speaker_boost: true
  },
  statement: {
    stability: 0.20,
    similarity_boost: 0.55,
    style: 0.50,
    use_speaker_boost: true
  }
};

export let audioMuted = false;
let currentAudioElement = null;
let pendingUnlockSegments = null;
let deferredStartSegments = null;
const elevenLabsCache = new Map();

export function setMuted(m) {
  audioMuted = m;
  if (m) {
    if (currentAudioElement) {
      currentAudioElement.muted = true;
      if (!currentAudioElement.paused) {
        try { currentAudioElement.pause(); } catch {}
      }
    }
  } else {
    if (currentAudioElement && !currentAudioElement.ended) {
      currentAudioElement.muted = false;
      const p = currentAudioElement.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } else if (deferredStartSegments) {
      const segs = deferredStartSegments;
      deferredStartSegments = null;
      narrate(segs, true);
    } else if (pendingUnlockSegments) {
      const segs = pendingUnlockSegments;
      pendingUnlockSegments = null;
      narrate(segs, true);
    }
  }
}

const AUDIO_CACHE_BUST = 'v=20261215';

function withCacheBust(url) {
  if (!url || url.startsWith('blob:') || url.startsWith('data:')) return url;
  return url.includes('?') ? `${url}&${AUDIO_CACHE_BUST}` : `${url}?${AUDIO_CACHE_BUST}`;
}

function getSyncAudioUrl(seg) {
  if (!seg) return null;
  if (seg.file) return withCacheBust(seg.file);
  if (seg.key && AUDIO_MAP[seg.key]?.file) return withCacheBust(AUDIO_MAP[seg.key].file);
  if (seg.text && audioMap[seg.text]) return withCacheBust(audioMap[seg.text]);
  const cacheKey = `${seg.style || 'statement'}::${seg.text}`;
  if (elevenLabsCache.has(cacheKey)) return elevenLabsCache.get(cacheKey);
  return null;
}

export async function getAudioUrl(text, style = 'statement', explicitFile = null) {
  if (explicitFile) return withCacheBust(explicitFile);
  if (text && audioMap[text]) return withCacheBust(audioMap[text]);

  const cacheKey = `${style}::${text}`;
  if (elevenLabsCache.has(cacheKey)) return elevenLabsCache.get(cacheKey);

  // Strictly skip silently if no API key is configured (no robotic Web Speech fallback)
  if (!ELEVENLABS_API_KEY || typeof fetch === 'undefined' || !text) return null;

  try {
    const cfg = STYLE_SETTINGS[style] || STYLE_SETTINGS.statement;
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY
        },
        body: JSON.stringify({
          text,
          model_id: ELEVENLABS_MODEL,
          voice_settings: {
            stability: cfg.stability,
            similarity_boost: cfg.similarity_boost,
            style: cfg.style,
            use_speaker_boost: cfg.use_speaker_boost
          }
        })
      }
    );

    if (!response.ok) return null;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    elevenLabsCache.set(cacheKey, url);
    return url;
  } catch {
    return null;
  }
}

function attachUnlockListener() {
  if (typeof window === 'undefined') return;
  const unlock = () => {
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    if (pendingUnlockSegments && !audioMuted) {
      const segs = pendingUnlockSegments;
      pendingUnlockSegments = null;
      narrate(segs, true);
    }
  };
  window.addEventListener('pointerdown', unlock, { once: true, capture: true });
  window.addEventListener('keydown', unlock, { once: true, capture: true });
}

function playUrl(audioUrl, myQueue, allSegments) {
  return new Promise((resolve) => {
    if (audioMuted || myQueue !== currentQueue || !audioUrl) return resolve();

    try {
      if (currentAudioElement) {
        currentAudioElement.__stopped = true;
        currentAudioElement.pause();
        currentAudioElement = null;
      }

      const audio = new Audio(audioUrl);
      audio.preload = 'auto';
      audio.muted = false;
      audio.volume = 1;
      audio.__stopped = false;
      currentAudioElement = audio;

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (currentAudioElement === audio) currentAudioElement = null;
        resolve();
      };

      audio.onended = done;
      audio.onerror = () => {
        console.warn('[Audio] Failed to load/play:', audioUrl, audio.error);
        done();
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (audio.__stopped || myQueue !== currentQueue || audioMuted) return done();
          if (err && err.name === 'NotAllowedError') {
            pendingUnlockSegments = allSegments;
            attachUnlockListener();
          } else if (err && err.name !== 'AbortError') {
            console.warn('[Audio] Playback error:', audioUrl, err);
          }
          done();
        });
      }
    } catch {
      resolve();
    }
  });
}

export function speak(seg, myQueue = currentQueue, allSegments = [seg]) {
  if (audioMuted || !seg || !seg.text || myQueue !== currentQueue) {
    return Promise.resolve();
  }

  const syncUrl = getSyncAudioUrl(seg);
  if (syncUrl) {
    return playUrl(syncUrl, myQueue, allSegments);
  }

  return getAudioUrl(seg.text, seg.style || 'statement', seg.file).then((audioUrl) => {
    if (audioMuted || myQueue !== currentQueue || !audioUrl) return;
    return playUrl(audioUrl, myQueue, allSegments);
  });
}

export function preloadNarration(segments) {
  const segList = Array.isArray(segments) ? segments : [segments];
  for (const seg of segList) {
    if (seg && seg.text && !getSyncAudioUrl(seg)) {
      getAudioUrl(seg.text, seg.style || 'statement', seg.file);
    }
  }
}

let currentQueue = 0;

export async function narrate(segments, autoplay = true) {
  if (!autoplay) return;
  const segList = Array.isArray(segments) ? segments : [segments];
  if (audioMuted) {
    deferredStartSegments = segList;
    return;
  }
  stopNarration();
  const myQueue = ++currentQueue;
  pendingUnlockSegments = null;
  deferredStartSegments = null;

  for (let i = 0; i < segList.length; i++) {
    if (myQueue !== currentQueue) return;
    const seg = segList[i];
    if (i + 1 < segList.length) {
      const nextSeg = segList[i + 1];
      if (nextSeg && nextSeg.text && !getSyncAudioUrl(nextSeg)) {
        getAudioUrl(nextSeg.text, nextSeg.style || 'statement', nextSeg.file);
      }
    }
    await speak(seg, myQueue, segList);
  }
}

export function stopNarration() {
  currentQueue++;
  pendingUnlockSegments = null;
  deferredStartSegments = null;
  if (currentAudioElement) {
    currentAudioElement.__stopped = true;
    currentAudioElement.pause();
    currentAudioElement = null;
  }
}

export const say = text => ({ text, style: 'statement' });
export const ask = text => ({ text, style: 'question' });
export const cheer = text => ({ text, style: 'celebration' });
export const emphasize = text => ({ text, style: 'emphasis' });
export const think = text => ({ text, style: 'thinking' });
export const celebrate = text => ({ text, style: 'celebration' });
export const instruct = text => ({ text, style: 'encouragement' });
