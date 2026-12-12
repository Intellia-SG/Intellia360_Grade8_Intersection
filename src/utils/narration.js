/* =========================================================================
   NARRATION SCRIPTS — 1:1 Parity with On-Screen Paragraphs & Questions
   (Policy: Paragraph text and questions ONLY; never titles or headings)
   ========================================================================= */
import { AUDIO_MAP } from './audioMap.js';
import { say, ask, cheer, emphasize, think, celebrate, instruct } from './audio.js';

export function wonderNarration() {
  return [
    AUDIO_MAP.wonder_1 ||
      ask(
        "At City Flight Control, Drone A flies along y equals x plus 2 and Drone B flies along y equals negative 0.5 x plus 8. A junior pilot claims: Since their equations are different, they will never collide! Wait — two straight paths have different slopes. Will they avoid each other, or intersect at one exact spot?"
      )
  ];
}

export function getStoryNarration(slideIndex) {
  const key = `story_${slideIndex + 1}`;
  if (AUDIO_MAP[key]) return [AUDIO_MAP[key]];
  return [];
}

export function simulateActivityNarration(station, actIdx) {
  const key = `sim_${station}_${actIdx + 1}`;
  if (AUDIO_MAP[key]) return [AUDIO_MAP[key]];
  const fallbackKey = `sim_${station}`;
  return AUDIO_MAP[fallbackKey] ? [AUDIO_MAP[fallbackKey]] : [];
}

export function simulateSuccessNarration(type = 'sim') {
  if (type === 'target') return [AUDIO_MAP.cheer_target || celebrate("Target locked! Both lines intersect cleanly!")];
  return [AUDIO_MAP.cheer_sim || cheer("Awesome! Intersection verified!")];
}

export function practiceQuestionNarration(promptText) {
  return [ask(promptText)];
}

export function practiceFeedbackNarration(isCorrect) {
  return isCorrect
    ? [AUDIO_MAP.cheer_quiz || cheer("Correct! Great intersection math!")]
    : [AUDIO_MAP.instruct_retry || instruct("Not quite!")];
}

export function reflectNarration() {
  return [AUDIO_MAP.reflect_1 || think("Great work completing the module! In your own words, explain what an intersection is and how angles, slopes, or equations help us find where two paths meet.")];
}

export function reflectCompleteNarration() {
  return [AUDIO_MAP.cheer_reflect || celebrate("Outstanding reflection! Lesson complete!")];
}
