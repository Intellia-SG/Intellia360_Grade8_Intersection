/* =========================================================================
   GRADE 8 INTERSECTION OF SETS — 10 PROGRESSIVE GAME WORLDS (100+ QUESTIONS)
   Mixes Multiple-Choice, Interactive Set Builder (Chips), and Numeric Input
   Difficulty ramps smoothly from Level 1 (Club Sets) to Level 5 (3-Set & Survey)
   ========================================================================= */

export const PRACTICE_WORLDS = [
  { id: 0, name: "Club Courtyard", icon: "🏫", range: "Q1–10", level: 1, tag: "Level 1 · Easy", focus: "School club overlaps" },
  { id: 1, name: "Symbol Square", icon: "🔮", range: "Q11–20", level: 1, tag: "Level 1 · Easy", focus: "Number set intersections" },
  { id: 2, name: "Venn Valley", icon: "🎯", range: "Q21–30", level: 2, tag: "Level 2 · Moderate", focus: "Reading Venn diagrams" },
  { id: 3, name: "Disjoint Desert", icon: "🏜️", range: "Q31–40", level: 2, tag: "Level 2 · Moderate", focus: "Empty & subset cases" },
  { id: 4, name: "Set Builder Bay", icon: "🧩", range: "Q41–50", level: 3, tag: "Level 3 · Medium", focus: "Completing missing sets" },
  { id: 5, name: "Counting Canyon", icon: "📊", range: "Q51–60", level: 3, tag: "Level 3 · Medium", focus: "Union & overlap formula" },
  { id: 6, name: "Number Harbor", icon: "⚓", range: "Q61–70", level: 4, tag: "Level 4 · Hard", focus: "Factors, primes & multiples" },
  { id: 7, name: "Survey Summit", icon: "📋", range: "Q71–80", level: 4, tag: "Level 4 · Hard", focus: "Club survey word problems" },
  { id: 8, name: "Triple Citadel", icon: "🎡", range: "Q81–90", level: 5, tag: "Level 5 · Expert", focus: "3-Set A ∩ B ∩ C" },
  { id: 9, name: "Champion Arena", icon: "🏆", range: "Q91–100", level: 5, tag: "Level 5 · Master", focus: "Grand intersection mix" }
];

const CLUB_PAIRS = [
  { labelA: "Cricket", labelB: "Football" },
  { labelA: "Pizza", labelB: "Burgers" },
  { labelA: "Storybooks", labelB: "Comics" },
  { labelA: "Music", labelB: "Dance" },
  { labelA: "Robotics", labelB: "Coding" },
  { labelA: "Art", labelB: "Drama" }
];

const STUDENT_NAMES = [
  "Rahul", "Priya", "Aman", "Sneha", "Riya", "Karan", "Kabir", "Tanya",
  "Aarav", "Meera", "Dev", "Nisha", "Vivaan", "Diya", "Pooja", "Sam",
  "Neha", "Aditya", "Kunal", "Tara", "Sana", "Rohan", "Arjun", "Ira"
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sampleN(arr, n) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatSet(items) {
  return `{${items.join(', ')}}`;
}

function buildSetMcq(correctItems, distractorLists) {
  const correctStr = formatSet(correctItems);
  const unique = [];
  for (const lst of distractorLists) {
    const str = typeof lst === 'string' ? lst : formatSet(lst);
    if (str !== correctStr && !unique.includes(str)) unique.push(str);
  }
  while (unique.length < 3) {
    unique.push(`{${randInt(20, 40)}, ${randInt(41, 60)}}`);
  }
  const all = shuffleArr([correctStr, unique[0], unique[1], unique[2]]);
  return { options: all, correctIndex: all.indexOf(correctStr) };
}

function buildNumberMcq(ans, candidates = []) {
  const correctStr = String(ans);
  const unique = [];
  for (const c of candidates) {
    const s = String(c);
    if (s !== correctStr && Number(c) >= 0 && !unique.includes(s)) unique.push(s);
  }
  let step = 1;
  while (unique.length < 3) {
    const val = Math.max(0, ans + step);
    if (String(val) !== correctStr && !unique.includes(String(val))) unique.push(String(val));
    step = step > 0 ? -step : -step + 1;
  }
  const all = shuffleArr([correctStr, unique[0], unique[1], unique[2]]);
  return { options: all, correctIndex: all.indexOf(correctStr) };
}

export function makeQuestion(worldIndex = 0, qIndex = 0) {
  const world = PRACTICE_WORLDS[worldIndex] || PRACTICE_WORLDS[0];

  // World 0: Club Courtyard (Level 1 — School Club Overlaps)
  if (worldIndex === 0) {
    const club = pick(CLUB_PAIRS);
    const chosen = sampleN(STUDENT_NAMES, 6);
    const onlyA = chosen.slice(0, 2);
    const both = chosen.slice(2, 4);
    const onlyB = chosen.slice(4, 6);
    const setA = [...onlyA, ...both];
    const setB = [...both, ...onlyB];
    const useBuilder = qIndex % 2 === 1;

    if (useBuilder) {
      return {
        world,
        type: 'chip_builder',
        formatLabel: 'Set Picker',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · BUILD A ∩ B`,
        prompt: `${club.labelA} (A) = ${formatSet(setA)} and ${club.labelB} (B) = ${formatSet(setB)}. Tap ONLY the students who belong to A ∩ B!`,
        candidates: shuffleArr(chosen),
        correctItems: both,
        diagramData: {
          mode: 'set_lists',
          labelA: `${club.labelA} (A)`,
          setA: formatSet(setA),
          labelB: `${club.labelB} (B)`,
          setB: formatSet(setB)
        },
        hint: "Select only the names that appear in BOTH lists!",
        explanation: `${both.join(' and ')} are in both ${club.labelA} (A) and ${club.labelB} (B), so A ∩ B = ${formatSet(both)}.`
      };
    }

    const { options, correctIndex } = buildSetMcq(both, [onlyA, onlyB, chosen]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · CLUB OVERLAP`,
      prompt: `At the school club fair, ${club.labelA} A = ${formatSet(setA)} and ${club.labelB} B = ${formatSet(setB)}. Find A ∩ B.`,
      options,
      correctIndex,
      diagramData: {
        mode: 'set_lists',
        labelA: `${club.labelA} (A)`,
        setA: formatSet(setA),
        labelB: `${club.labelB} (B)`,
        setB: formatSet(setB)
      },
      hint: "Compare Set A and Set B to find the students common to both clubs.",
      explanation: `Only ${both.join(' and ')} belong to both ${club.labelA} and ${club.labelB}, so A ∩ B = ${formatSet(both)}.`
    };
  }

  // World 1: Symbol Square (Level 1 — Small Number Sets)
  if (worldIndex === 1) {
    const nums = sampleN([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 7);
    const onlyA = nums.slice(0, 2).sort((a, b) => a - b);
    const both = nums.slice(2, 4).sort((a, b) => a - b);
    const onlyB = nums.slice(4, 6).sort((a, b) => a - b);
    const extra = nums[6];
    const setA = [...onlyA, ...both].sort((a, b) => a - b);
    const setB = [...both, ...onlyB].sort((a, b) => a - b);
    const useBuilder = qIndex % 2 === 0;

    if (useBuilder) {
      return {
        world,
        type: 'chip_builder',
        formatLabel: 'Set Picker',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · NUMBER INTERSECTION`,
        prompt: `Given P = ${formatSet(setA)} and Q = ${formatSet(setB)}, select every number in P ∩ Q!`,
        candidates: shuffleArr([...setA, ...onlyB, extra]).map(String),
        correctItems: both.map(String),
        diagramData: {
          mode: 'set_lists',
          labelA: 'Set P',
          setA: formatSet(setA),
          labelB: 'Set Q',
          setB: formatSet(setB)
        },
        hint: "Pick only the numbers present in BOTH Set P and Set Q.",
        explanation: `The common numbers appearing in both P and Q are ${both.join(' and ')}, so P ∩ Q = ${formatSet(both)}.`
      };
    }

    const { options, correctIndex } = buildSetMcq(both, [onlyA, onlyB, [both[0], onlyB[0]]]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · COMMON ELEMENTS`,
      prompt: `What is P ∩ Q for P = ${formatSet(setA)} and Q = ${formatSet(setB)}?`,
      options,
      correctIndex,
      diagramData: {
        mode: 'set_lists',
        labelA: 'Set P',
        setA: formatSet(setA),
        labelB: 'Set Q',
        setB: formatSet(setB)
      },
      hint: "Look for elements shared by both P and Q.",
      explanation: `Only ${both.join(' and ')} are in both sets, so P ∩ Q = ${formatSet(both)}.`
    };
  }

  // World 2: Venn Valley (Level 2 — Reading Multi-Element Venn Diagrams)
  if (worldIndex === 2) {
    const club = pick(CLUB_PAIRS);
    const bothCount = randInt(2, 4);
    const nums = sampleN([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22], 7 + bothCount);
    const onlyA = nums.slice(0, 3).sort((a, b) => a - b);
    const both = nums.slice(3, 3 + bothCount).sort((a, b) => a - b);
    const onlyB = nums.slice(3 + bothCount, 6 + bothCount).sort((a, b) => a - b);
    const modeChoice = qIndex % 3;

    if (modeChoice === 0) {
      return {
        world,
        type: 'numeric_input',
        formatLabel: 'Number Input',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · CARDINALITY n(A ∩ B)`,
        prompt: `Look at the Venn diagram for ${club.labelA} (A) and ${club.labelB} (B). How many elements are in the intersection n(A ∩ B)?`,
        correctNum: both.length,
        unitLabel: 'elements',
        diagramData: {
          mode: 'venn',
          labelA: club.labelA,
          labelB: club.labelB,
          onlyA: onlyA.join(', '),
          both: both.join(', '),
          onlyB: onlyB.join(', '),
          highlight: 'both',
          caption: 'COUNT ELEMENTS INSIDE A ∩ B'
        },
        hint: "Count ONLY the numbers inside the glowing gold overlapping region.",
        explanation: `There are ${both.length} elements (${both.join(', ')}) inside the overlap A ∩ B, so n(A ∩ B) = ${both.length}.`
      };
    }

    if (modeChoice === 1) {
      return {
        world,
        type: 'chip_builder',
        formatLabel: 'Set Picker',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · VENN READING`,
        prompt: `From the Venn diagram below, tap ONLY the elements belonging to A ∩ B!`,
        candidates: shuffleArr([...onlyA, ...both, ...onlyB]).map(String),
        correctItems: both.map(String),
        diagramData: {
          mode: 'venn',
          labelA: 'Set A',
          labelB: 'Set B',
          onlyA: onlyA.join(', '),
          both: both.join(', '),
          onlyB: onlyB.join(', '),
          highlight: 'both',
          caption: 'IDENTIFY THE OVERLAP REGION'
        },
        hint: "Tap the numbers sitting inside BOTH circles (the gold center).",
        explanation: `The middle overlap contains ${formatSet(both)}, which is A ∩ B.`
      };
    }

    const { options, correctIndex } = buildSetMcq(both, [onlyA, onlyB, [...onlyA.slice(0, 2), both[0]]]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · VENN DIAGRAM`,
      prompt: `According to the Venn diagram, which set equals A ∩ B?`,
      options,
      correctIndex,
      diagramData: {
        mode: 'venn',
        labelA: club.labelA,
        labelB: club.labelB,
        onlyA: onlyA.join(', '),
        both: both.join(', '),
        onlyB: onlyB.join(', '),
        highlight: 'both',
        caption: 'READ A ∩ B FROM THE DIAGRAM'
      },
      hint: "The gold overlapping lens displays A ∩ B.",
      explanation: `Reading the middle overlap directly gives A ∩ B = ${formatSet(both)}.`
    };
  }

  // World 3: Disjoint Desert (Level 2 — Disjoint Sets & Subsets)
  if (worldIndex === 3) {
    const isSubset = qIndex % 2 === 1;
    if (isSubset) {
      const base = sampleN([2, 4, 6, 8, 10, 12, 14], 5).sort((a, b) => a - b);
      const subA = base.slice(0, 2);
      const outer = base.slice(2, 5);
      const { options, correctIndex } = buildSetMcq(subA, [outer, base, '∅']);
      return {
        world,
        type: 'mcq',
        formatLabel: 'Multiple Choice',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · SUBSET INTERSECTION`,
        prompt: `Every element of Set A = ${formatSet(subA)} is inside Set B = ${formatSet(base)} (A ⊂ B). What is A ∩ B?`,
        options,
        correctIndex,
        diagramData: {
          mode: 'venn_subset',
          labelA: 'Set A',
          labelB: 'Set B',
          innerItems: subA.join(', '),
          outerItems: outer.join(', ')
        },
        hint: "When all of Set A sits inside Set B, every element of A is also in B!",
        explanation: `Because A ⊂ B, all elements of A are shared with B, so A ∩ B = A = ${formatSet(subA)}.`
      };
    }

    const odds = sampleN([1, 3, 5, 7, 9, 11], 3).sort((a, b) => a - b);
    const evens = sampleN([2, 4, 6, 8, 10, 12], 3).sort((a, b) => a - b);
    const { options, correctIndex } = buildSetMcq(['∅ (Empty set)'], [odds, evens, ['0']]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · DISJOINT SETS`,
      prompt: `Set X = ${formatSet(odds)} (odd numbers) and Set Y = ${formatSet(evens)} (even numbers). What is X ∩ Y?`,
      options: options.map(o => (o === '{∅ (Empty set)}' ? '∅ (Empty set)' : o)),
      correctIndex,
      diagramData: {
        mode: 'venn_disjoint',
        labelA: 'Set X (Odd)',
        labelB: 'Set Y (Even)',
        itemsA: odds.join(', '),
        itemsB: evens.join(', ')
      },
      hint: "Can any integer be both odd and even at the same time?",
      explanation: "X and Y share zero elements in common. They are disjoint sets, so X ∩ Y = ∅."
    };
  }

  // World 4: Set Builder Bay (Level 3 — Missing Element Reasoning)
  if (worldIndex === 4) {
    const base = sampleN([3, 5, 7, 9, 11, 13, 15], 5).sort((a, b) => a - b);
    const keep1 = base[0];
    const missingCommon = base[1];
    const avoid = base[2];
    const onlyB1 = base[3];
    const onlyB2 = base[4];
    const setA = [keep1, missingCommon, avoid].sort((a, b) => a - b);
    const targetInter = [keep1, missingCommon].sort((a, b) => a - b);

    if (qIndex % 2 === 0) {
      return {
        world,
        type: 'numeric_input',
        formatLabel: 'Number Input',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · MISSING ELEMENT`,
        prompt: `Set A = ${formatSet(setA)} and Set B = {${keep1}, ?, ${onlyB1}}. If A ∩ B = ${formatSet(targetInter)}, what is the missing number '?' in Set B?`,
        correctNum: missingCommon,
        unitLabel: '',
        diagramData: {
          mode: 'venn',
          labelA: 'Set A',
          labelB: 'Set B',
          onlyA: String(avoid),
          both: `${keep1}, ?`,
          onlyB: String(onlyB1),
          highlight: 'both',
          caption: `TARGET: A ∩ B = ${formatSet(targetInter)}`
        },
        hint: `Both ${keep1} and ${missingCommon} must be inside Set B.`,
        explanation: `To make A ∩ B = ${formatSet(targetInter)}, ${missingCommon} must be the missing element in Set B.`
      };
    }

    const validB = [keep1, missingCommon, onlyB1].sort((a, b) => a - b);
    const wrongB1 = [keep1, avoid, onlyB1].sort((a, b) => a - b);
    const wrongB2 = [keep1, missingCommon, avoid].sort((a, b) => a - b);
    const wrongB3 = [onlyB1, onlyB2, avoid].sort((a, b) => a - b);
    const { options, correctIndex } = buildSetMcq(validB, [wrongB1, wrongB2, wrongB3]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · REVERSE SET CHECK`,
      prompt: `Given A = ${formatSet(setA)}, which choice for Set B gives A ∩ B = ${formatSet(targetInter)}?`,
      options,
      correctIndex,
      diagramData: {
        mode: 'venn',
        labelA: 'Set A',
        labelB: 'Set B',
        onlyA: String(avoid),
        both: targetInter.join(', '),
        onlyB: '...',
        highlight: 'both',
        caption: `WHICH SET B GIVES A ∩ B = ${formatSet(targetInter)}?`
      },
      hint: `Set B must contain ${keep1} and ${missingCommon}, and must NOT contain ${avoid}.`,
      explanation: `${formatSet(validB)} contains ${keep1} and ${missingCommon} while excluding ${avoid}, so A ∩ B = ${formatSet(targetInter)}.`
    };
  }

  // World 5: Counting Canyon (Level 3 — Inclusion-Exclusion Formula)
  if (worldIndex === 5) {
    const nBoth = randInt(3, 9);
    const onlyA = randInt(5, 11);
    const onlyB = randInt(4, 10);
    const nA = onlyA + nBoth;
    const nB = onlyB + nBoth;
    const nUnion = onlyA + onlyB + nBoth;
    const club = pick(CLUB_PAIRS);

    if (qIndex % 2 === 0) {
      return {
        world,
        type: 'numeric_input',
        formatLabel: 'Number Input',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · OVERLAP FORMULA`,
        prompt: `In a survey, ${nA} students like ${club.labelA}, ${nB} like ${club.labelB}, and ${nUnion} like at least one of the two. How many students like BOTH, n(A ∩ B)?`,
        correctNum: nBoth,
        unitLabel: 'students',
        diagramData: {
          mode: 'word_card',
          total: nUnion,
          countA: nA,
          labelA: club.labelA,
          countB: nB,
          labelB: club.labelB,
          neither: 0,
          centerLabel: '?',
          footer: `n(A ∪ B) = ${nUnion} · FIND n(A ∩ B)`
        },
        hint: `Use n(A ∩ B) = n(A) + n(B) - n(A ∪ B) = ${nA} + ${nB} - ${nUnion}.`,
        explanation: `n(A ∩ B) = ${nA} + ${nB} - ${nUnion} = ${nBoth} students belong to BOTH sets.`
      };
    }

    const { options, correctIndex } = buildNumberMcq(nBoth, [nBoth + 2, Math.max(1, nBoth - 2), nA - nB]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · CARDINALITY`,
      prompt: `If n(A) = ${nA}, n(B) = ${nB}, and n(A ∪ B) = ${nUnion}, what is n(A ∩ B)?`,
      options,
      correctIndex,
      diagramData: {
        mode: 'word_card',
        total: nUnion,
        countA: nA,
        labelA: 'Set A',
        countB: nB,
        labelB: 'Set B',
        neither: 0,
        centerLabel: '?',
        footer: `n(A) + n(B) - n(A ∪ B) = n(A ∩ B)`
      },
      hint: `Add n(A) + n(B) and subtract n(A ∪ B).`,
      explanation: `${nA} + ${nB} = ${nA + nB}; subtracting ${nUnion} gives n(A ∩ B) = ${nBoth}.`
    };
  }

  // World 6: Number Harbor (Level 4 — Factors, Primes & Multiples)
  if (worldIndex === 6) {
    const subType = qIndex % 3;
    if (subType === 0) {
      // Multiples of a and b up to 24
      const pairs = [
        { a: 2, b: 3, setA: [2, 4, 6, 8, 10, 12], setB: [3, 6, 9, 12, 15], common: [6, 12] },
        { a: 3, b: 4, setA: [3, 6, 9, 12, 15, 18, 21, 24], setB: [4, 8, 12, 16, 20, 24], common: [12, 24] },
        { a: 2, b: 5, setA: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20], setB: [5, 10, 15, 20], common: [10, 20] }
      ];
      const p = pick(pairs);
      return {
        world,
        type: 'chip_builder',
        formatLabel: 'Set Picker',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · MULTIPLES INTERSECTION`,
        prompt: `A = {Multiples of ${p.a} up to ${p.setA[p.setA.length - 1]}} and B = {Multiples of ${p.b} up to ${p.setB[p.setB.length - 1]}}. Select all numbers in A ∩ B!`,
        candidates: shuffleArr([...new Set([...p.setA.slice(0, 4), ...p.setB.slice(0, 4), ...p.common])]).sort((x, y) => x - y).map(String),
        correctItems: p.common.map(String),
        diagramData: {
          mode: 'set_lists',
          labelA: `Multiples of ${p.a} (A)`,
          setA: formatSet(p.setA),
          labelB: `Multiples of ${p.b} (B)`,
          setB: formatSet(p.setB)
        },
        hint: `Numbers in BOTH sets are common multiples of ${p.a} and ${p.b}!`,
        explanation: `Numbers that appear in both lists are ${p.common.join(' and ')}, so A ∩ B = ${formatSet(p.common)}.`
      };
    }

    if (subType === 1) {
      // Factors intersection
      const factorPairs = [
        { x: 12, y: 18, fx: [1, 2, 3, 4, 6, 12], fy: [1, 2, 3, 6, 9, 18], common: [1, 2, 3, 6] },
        { x: 8, y: 12, fx: [1, 2, 4, 8], fy: [1, 2, 3, 4, 6, 12], common: [1, 2, 4] },
        { x: 10, y: 15, fx: [1, 2, 5, 10], fy: [1, 3, 5, 15], common: [1, 5] }
      ];
      const fp = pick(factorPairs);
      const { options, correctIndex } = buildSetMcq(fp.common, [fp.fx, fp.fy, fp.common.slice(1)]);
      return {
        world,
        type: 'mcq',
        formatLabel: 'Multiple Choice',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · COMMON FACTORS`,
        prompt: `A = Factors of ${fp.x} and B = Factors of ${fp.y}. What is A ∩ B?`,
        options,
        correctIndex,
        diagramData: {
          mode: 'set_lists',
          labelA: `Factors of ${fp.x} (A)`,
          setA: formatSet(fp.fx),
          labelB: `Factors of ${fp.y} (B)`,
          setB: formatSet(fp.fy)
        },
        hint: `Find every factor that divides BOTH ${fp.x} and ${fp.y}.`,
        explanation: `The common factors present in both sets are ${formatSet(fp.common)}.`
      };
    }

    // Primes ∩ Odd/Even
    const primeCases = [
      { label: 'Odd numbers < 12', setA: [2, 3, 5, 7, 11], setB: [1, 3, 5, 7, 9, 11], common: [3, 5, 7, 11] },
      { label: 'Even numbers < 12', setA: [2, 3, 5, 7, 11], setB: [2, 4, 6, 8, 10], common: [2] }
    ];
    const pc = pick(primeCases);
    return {
      world,
      type: 'numeric_input',
      formatLabel: 'Number Input',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · PRIME INTERSECTION`,
      prompt: `P = {Primes < 12} = ${formatSet(pc.setA)} and Q = {${pc.label}} = ${formatSet(pc.setB)}. What is n(P ∩ Q)?`,
      correctNum: pc.common.length,
      unitLabel: 'elements',
      diagramData: {
        mode: 'set_lists',
        labelA: 'Primes < 12 (P)',
        setA: formatSet(pc.setA),
        labelB: `${pc.label} (Q)`,
        setB: formatSet(pc.setB)
      },
      hint: "Find which prime numbers are inside Q, then count them.",
      explanation: `P ∩ Q = ${formatSet(pc.common)}, so there are ${pc.common.length} element(s) in P ∩ Q.`
    };
  }

  // World 7: Survey Summit (Level 4 — Real-Life Club Survey Word Problems)
  if (worldIndex === 7) {
    const club = pick(CLUB_PAIRS);
    const neither = randInt(2, 6);
    const nBoth = randInt(4, 10);
    const onlyA = randInt(7, 14);
    const onlyB = randInt(6, 13);
    const nA = onlyA + nBoth;
    const nB = onlyB + nBoth;
    const total = onlyA + onlyB + nBoth + neither;
    const askOnlyA = qIndex % 2 === 1;

    if (askOnlyA) {
      const { options, correctIndex } = buildNumberMcq(onlyA, [nBoth, nA, onlyB]);
      return {
        world,
        type: 'mcq',
        formatLabel: 'Multiple Choice',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · SURVEY ANALYSIS`,
        prompt: `In a group of ${total} students, ${nA} join ${club.labelA} (A), ${nB} join ${club.labelB} (B), and ${neither} join neither. After finding n(A ∩ B) = ${nBoth}, how many join ${club.labelA} ONLY?`,
        options,
        correctIndex,
        diagramData: {
          mode: 'word_card',
          total,
          countA: nA,
          labelA: club.labelA,
          countB: nB,
          labelB: club.labelB,
          neither,
          centerLabel: String(nBoth),
          footer: `ONLY ${club.labelA.toUpperCase()} = n(A) - n(A ∩ B)`
        },
        hint: `Subtract the overlap (${nBoth}) from the total in ${club.labelA} (${nA}).`,
        explanation: `${nA} students are in ${club.labelA}, and ${nBoth} of them are in BOTH, leaving ${nA} - ${nBoth} = ${onlyA} students in ${club.labelA} only.`
      };
    }

    return {
      world,
      type: 'numeric_input',
      formatLabel: 'Number Input',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · CLASS SURVEY PROBLEM`,
      prompt: `Out of ${total} Grade 8 students, ${nA} like ${club.labelA}, ${nB} like ${club.labelB}, and ${neither} like neither. How many students like BOTH?`,
      correctNum: nBoth,
      unitLabel: 'students',
      diagramData: {
        mode: 'word_card',
        total,
        countA: nA,
        labelA: club.labelA,
        countB: nB,
        labelB: club.labelB,
        neither,
        centerLabel: '?',
        footer: `STEP 1: ${total} - ${neither} = ${total - neither} IN CLUBS`
      },
      hint: `First find club members (${total} - ${neither} = ${total - neither}). Then n(A ∩ B) = ${nA} + ${nB} - ${total - neither}.`,
      explanation: `${total - neither} students like at least one activity. Since ${nA} + ${nB} = ${nA + nB}, the overlap is ${nA + nB} - ${total - neither} = ${nBoth} students.`
    };
  }

  // World 8: Triple Citadel (Level 5 — 3-Set Intersection A ∩ B ∩ C)
  if (worldIndex === 8) {
    const nums = sampleN([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 8);
    const onlyA = nums[0];
    const onlyB = nums[1];
    const onlyC = nums[2];
    const ab = nums[3];
    const ac = nums[4];
    const bc = nums[5];
    const abc = [nums[6], nums[7]].sort((a, b) => a - b);

    const setA = [onlyA, ab, ac, ...abc].sort((a, b) => a - b);
    const setB = [onlyB, ab, bc, ...abc].sort((a, b) => a - b);
    const setC = [onlyC, ac, bc, ...abc].sort((a, b) => a - b);

    if (qIndex % 2 === 0) {
      return {
        world,
        type: 'chip_builder',
        formatLabel: 'Set Picker',
        ruleLabel: `✦ ${world.tag.toUpperCase()} · 3-SET INTERSECTION`,
        prompt: `Look at sets A, B, and C below. Tap ONLY the elements that belong to ALL THREE sets (A ∩ B ∩ C)!`,
        candidates: shuffleArr(nums).map(String),
        correctItems: abc.map(String),
        diagramData: {
          mode: 'set_lists',
          labelA: 'Set A',
          setA: formatSet(setA),
          labelB: 'Set B',
          setB: formatSet(setB),
          labelC: 'Set C',
          setC: formatSet(setC)
        },
        hint: "An element belongs to A ∩ B ∩ C only if it appears in Set A, Set B, AND Set C!",
        explanation: `Only ${abc.join(' and ')} appear in all three sets A, B, and C, so A ∩ B ∩ C = ${formatSet(abc)}.`
      };
    }

    const { options, correctIndex } = buildSetMcq([abc[0]], [[ab], [ac], [bc]]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · 3-CIRCLE VENN`,
      prompt: `Read the 3-circle Venn diagram. Which element sits in the center triple intersection A ∩ B ∩ C?`,
      options,
      correctIndex,
      diagramData: {
        mode: 'venn3',
        labelA: 'Cricket (A)',
        labelB: 'Football (B)',
        labelC: 'Chess (C)',
        onlyA: String(onlyA),
        onlyB: String(onlyB),
        onlyC: String(onlyC),
        ab: String(ab),
        ac: String(ac),
        bc: String(bc),
        abc: String(abc[0]),
        caption: 'TRIPLE INTERSECTION: A ∩ B ∩ C'
      },
      hint: "Look inside the gold center region where all three circles overlap!",
      explanation: `Only ${abc[0]} lies inside the overlap of all three circles (A ∩ B ∩ C = {${abc[0]}}).`
    };
  }

  // World 9: Champion Arena (Level 5 Master — Grand Mix)
  const grandKind = qIndex % 3;
  if (grandKind === 0) {
    // Reverse find n(B) given n(A), n(A ∩ B), n(A ∪ B)
    const nBoth = randInt(4, 9);
    const onlyA = randInt(5, 11);
    const onlyB = randInt(6, 12);
    const nA = onlyA + nBoth;
    const nB = onlyB + nBoth;
    const nUnion = onlyA + onlyB + nBoth;
    return {
      world,
      type: 'numeric_input',
      formatLabel: 'Number Input',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · INVERSE SET ALGEBRA`,
      prompt: `A school survey shows n(A ∪ B) = ${nUnion}, n(A) = ${nA}, and the intersection n(A ∩ B) = ${nBoth}. Find n(B)!`,
      correctNum: nB,
      unitLabel: 'students',
      diagramData: {
        mode: 'word_card',
        total: nUnion,
        countA: nA,
        labelA: 'Set A',
        countB: '?',
        labelB: 'Set B',
        neither: 0,
        centerLabel: String(nBoth),
        footer: `n(A ∪ B) = n(A) + n(B) - n(A ∩ B)`
      },
      hint: `Rearrange n(A ∪ B) = n(A) + n(B) - n(A ∩ B) → n(B) = ${nUnion} + ${nBoth} - ${nA}.`,
      explanation: `Using n(B) = n(A ∪ B) + n(A ∩ B) - n(A) = ${nUnion} + ${nBoth} - ${nA} = ${nB}.`
    };
  }

  if (grandKind === 1) {
    // Triple-set intersection with club names
    const chosen = sampleN(STUDENT_NAMES, 7);
    const bothAll = chosen[0];
    const setA = [chosen[1], chosen[3], bothAll];
    const setB = [chosen[2], chosen[3], chosen[4], bothAll];
    const setC = [chosen[5], chosen[6], chosen[4], bothAll];
    const { options, correctIndex } = buildSetMcq([bothAll], [[chosen[3]], [chosen[4]], [chosen[3], bothAll]]);
    return {
      world,
      type: 'mcq',
      formatLabel: 'Multiple Choice',
      ruleLabel: `✦ ${world.tag.toUpperCase()} · GRAND TRIPLE CLUB`,
      prompt: `Cricket (A) = ${formatSet(setA)}, Football (B) = ${formatSet(setB)}, Basketball (C) = ${formatSet(setC)}. Find A ∩ B ∩ C.`,
      options,
      correctIndex,
      diagramData: {
        mode: 'set_lists',
        labelA: 'Cricket (A)',
        setA: formatSet(setA),
        labelB: 'Football (B)',
        setB: formatSet(setB),
        labelC: 'Basketball (C)',
        setC: formatSet(setC)
      },
      hint: "Find the single student who appears on ALL THREE rosters!",
      explanation: `${bothAll} is the only student listed in Cricket, Football, AND Basketball, so A ∩ B ∩ C = {${bothAll}}.`
    };
  }

  // Grand survey word problem with neither + only B
  const neither = randInt(2, 5);
  const nBoth = randInt(5, 9);
  const onlyA = randInt(6, 12);
  const onlyB = randInt(7, 13);
  const nA = onlyA + nBoth;
  const nB = onlyB + nBoth;
  const total = onlyA + onlyB + nBoth + neither;
  return {
    world,
    type: 'numeric_input',
    formatLabel: 'Number Input',
    ruleLabel: `✦ ${world.tag.toUpperCase()} · MASTER SURVEY`,
    prompt: `In a grade of ${total} students, ${nA} join Robotics, ${nB} join Coding, and ${neither} join neither club. How many students join BOTH clubs?`,
    correctNum: nBoth,
    unitLabel: 'students',
    diagramData: {
      mode: 'word_card',
      total,
      countA: nA,
      labelA: 'Robotics',
      countB: nB,
      labelB: 'Coding',
      neither,
      centerLabel: '?',
      footer: `FIND n(Robotics ∩ Coding)`
    },
    hint: `Club participants = ${total} - ${neither} = ${total - neither}. Then ${nA} + ${nB} - ${total - neither} = ?`,
    explanation: `${total - neither} students joined at least one club, so BOTH = ${nA} + ${nB} - ${total - neither} = ${nBoth} students.`
  };
}
