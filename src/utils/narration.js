/* =========================================================================
   NARRATION SCRIPTS — Grade 8 Intersection of Sets (A ∩ B)
   ElevenLabs Alice Voice — Clear, Student-Friendly School Club Narration
   ========================================================================= */
import { AUDIO_MAP } from './audioMap.js';
import { say, ask, cheer, think, celebrate, instruct } from './audio.js';

export function wonderNarration() {
  return [
    AUDIO_MAP.wonder_1 ||
      ask(
        "Welcome to the School Activity Club Challenge! Rahul, Priya, Aman, and Sneha love Cricket. Priya, Aman, Riya, and Karan love Football. Can you spot the students who belong to BOTH clubs?"
      )
  ];
}

export function getStoryNarration(slideIndex) {
  const chapterKeyMap = ['story_1', 'story_5', 'story_2', 'story_3', 'story_6', 'story_4'];
  const key = chapterKeyMap[slideIndex];
  if (key && AUDIO_MAP[key]) return [AUDIO_MAP[key]];
  return [];
}

export function simulateActivityNarration(station, actIdx) {
  const key = `sim_${station}_${actIdx + 1}`;
  if (AUDIO_MAP[key]) return [AUDIO_MAP[key]];
  const fallbackKey = `sim_${station}`;
  return AUDIO_MAP[fallbackKey] ? [AUDIO_MAP[fallbackKey]] : [];
}

export function simulateSuccessNarration(type = 'sim') {
  if (type === 'target') return [AUDIO_MAP.cheer_target || celebrate("Spot on! You locked in the intersection!")];
  return [AUDIO_MAP.cheer_sim || cheer("Awesome! Intersection verified!")];
}

export function practiceQuestionNarration(promptText, qId = null) {
  if (qId && AUDIO_MAP[`quiz_${qId}`]) return [AUDIO_MAP[`quiz_${qId}`]];
  return [ask(promptText)];
}

export function practiceFeedbackNarration(isCorrect) {
  return isCorrect
    ? [AUDIO_MAP.cheer_quiz || cheer("Excellent! You found the common elements!")]
    : [AUDIO_MAP.instruct_retry || instruct("Not quite! Look for the elements present in BOTH sets.")];
}

export function reflectNarration() {
  return [
    AUDIO_MAP.reflect_1 ||
      think(
        "Great work finishing the School Club Challenge! In your own words, explain what set intersection A intersect B means using a real-life example."
      )
  ];
}

export function reflectCompleteNarration() {
  return [AUDIO_MAP.cheer_reflect || celebrate("Outstanding reflection! Lesson complete!")];
}
