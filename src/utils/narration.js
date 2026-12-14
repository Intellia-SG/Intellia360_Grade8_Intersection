/* =========================================================================
   NARRATION SCRIPTS — The Great School Fest (Intersection of Sets A ∩ B)
   Strict 1:1 Parity with On-Screen Story Paragraphs (ElevenLabs Alice Voice)
   ========================================================================= */
import { AUDIO_MAP } from './audioMap.js';
import { say, ask, cheer, think, celebrate, instruct } from './audio.js';

export function introNarration() {
  const txt =
    "Hey Detective! Help Coordinator Meera find common club members in Dance, Music, and Art!";
  return [AUDIO_MAP.intro_fest || say(txt)];
}

export function wonderNarration() {
  const txt =
    "Help Coordinator Meera organize our Annual School Fest! Dance Club A has Riya, Aman, Priya, and Rahul. Music Club B has Aman, Priya, Sneha, and Karan. Can you spot who belongs to both clubs?";
  return [AUDIO_MAP.wonder_fest || ask(txt)];
}

const STORY_PARAGRAPHS = [
  "Welcome, Festival Detective! Our Annual School Fest has three popular clubs: Dance, Music, and Art. Coordinator Meera needs your help: some students signed up for more than one club, and we must avoid scheduling clashes!",
  "Here are the three festival clubs: Dance Club A, Music Club B, and Art Club C. Tap any club card on the left to inspect its members. Notice any familiar names appearing in more than one list?",
  "The intersection of two sets contains all the elements that are common to both sets. For Dance A equals Riya, Aman, Priya, Rahul and Music B equals Aman, Priya, Sneha, Karan, only Aman and Priya appear in both lists — so A intersect B equals Aman and Priya!",
  "Now add Art Club C equals Priya, Sneha, Kabir, Diya! With three overlapping circles, some students join only one club, some share two clubs, and Priya joins all three: A intersect B intersect C equals Priya!",
  "Solve 4 quick festival detective tasks: drag students into Venn regions, pick common elements, read a Venn diagram, and solve a three-club challenge!",
  "Hooray! Thanks to your detective skills, Coordinator Meera scheduled Dance, Music, and Art without a single student clash. Every common team member has been found accurately!"
];

export function getStoryNarration(slideIndex) {
  const key = `story_fest_${slideIndex + 1}`;
  if (AUDIO_MAP[key]) return [AUDIO_MAP[key]];
  const txt = STORY_PARAGRAPHS[slideIndex];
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
