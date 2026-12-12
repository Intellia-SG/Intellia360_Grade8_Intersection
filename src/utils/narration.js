/* =========================================================================
   NARRATION SCRIPTS — 1:1 Parity with On-Screen Museum & Phase Paragraphs
   (ElevenLabs Alice Voice: Xb7hH8MSUJpSbSDYk0k2)
   ========================================================================= */
import { AUDIO_MAP } from './audioMap.js';
import { say, ask, cheer, emphasize, think, celebrate, instruct } from './audio.js';

export function wonderNarration() {
  const txt =
    "The intersection of two sets contains all elements common to both sets. Red Scanner A equals apple, ball, car, flower. Shape Scanner B equals ball, orange, clock, apple. Apple and ball are detected by both scanners, so they belong to A intersect B!";
  return [AUDIO_MAP.wonder_museum || emphasize(txt)];
}

const MUSEUM_STORY_LINES = [
  "Welcome, Leo! Something strange has happened in our museum. Our magical sorting machine has stopped working! Don't worry! I will help you solve the mystery. To repair the machine, you must discover which objects belong to two different groups at the same time.",
  "First, let's switch on the Red Scanner! A set is a well-defined collection of distinct objects. Click all 4 red objects to collect Set A: apple, ball, car, flower!",
  "Awesome! Now I'm activating the Shape Scanner to group every round treasure into Set B. Select all 4 round objects to form Set B: ball, orange, clock, apple!",
  "Leo, can you find objects that are both red and round? Let's compare the two groups! The intersection of two sets is the set of elements common to both sets.",
  "Careful, Detective! Intersection A intersect B takes only objects in both sets. Union A union B takes objects in either set or both!",
  "Three scanners at once! Red A, Round B, and Small C. Which treasure satisfies all three scanners? A intersect B intersect C holds elements common to all three sets — spot the center gem!",
  "Look at Odd Gems A equals 1, 3, 5 and Even Gems B equals 2, 4, 6. Can any number be in both sets? Zero overlap means disjoint sets: A intersect B equals the empty set!",
  "Solve all 5 treasure puzzles inside the Chamber to power up the sorting machine again!",
  "You did it, Leo! The sorting machine is humming again — intersection means finding common elements between sets!"
];

export function getStoryNarration(chIdx) {
  const key = `story_museum_${chIdx + 1}`;
  if (AUDIO_MAP[key]) return [AUDIO_MAP[key]];
  const txt = MUSEUM_STORY_LINES[chIdx];
  return txt ? [say(txt)] : [];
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
