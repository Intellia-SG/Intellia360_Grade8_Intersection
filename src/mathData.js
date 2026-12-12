/* =========================================================================
   MATH DATA & PROCEDURAL QUESTION GENERATOR
   Procedurally generates unbounded non-repeating Grade 8 Intersection questions
   ========================================================================= */

export const WESTERN_NAMES = [
  "Leo", "Emma", "Alex", "Oliver", "Sophia", "Jack", "Maya", "Lucas",
  "Ethan", "Chloe", "Noah", "Liam", "Harper", "Ava", "Mason", "Ella",
  "James", "Mia", "Logan", "Charlotte"
];

export const PRACTICE_WORLDS = [
  { id: 0, name: "Crossroads Plaza", icon: "🚦", range: "Q1–10", difficulty: 1, context: "street crossing" },
  { id: 1, name: "Perpendicular Pier", icon: "📐", range: "Q11–20", difficulty: 1, context: "harbor bridge" },
  { id: 2, name: "Venn Valley", icon: "🔮", range: "Q21–30", difficulty: 2, context: "data overlap" },
  { id: 3, name: "Coordinate Harbor", icon: "🧭", range: "Q31–40", difficulty: 2, context: "navigation grid" },
  { id: 4, name: "Parallel Canyon", icon: "🛤️", range: "Q41–50", difficulty: 2, context: "railway track" },
  { id: 5, name: "Linear Crossing Lab", icon: "⚡", range: "Q51–60", difficulty: 3, context: "laser path" },
  { id: 6, name: "Axis Intercept Ridge", icon: "📈", range: "Q61–70", difficulty: 3, context: "altitude line" },
  { id: 7, name: "System Summit", icon: "⛰️", range: "Q71–80", difficulty: 3, context: "trail intersection" },
  { id: 8, name: "Break-Even Bazaar", icon: "⚖️", range: "Q81–90", difficulty: 4, context: "market plan" },
  { id: 9, name: "Intersection Citadel", icon: "🏰", range: "Q91–100", difficulty: 4, context: "grand challenge" }
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatExpr(m, c) {
  const mStr = m === 1 ? "x" : m === -1 ? "-x" : `${m}x`;
  if (c === 0) return mStr;
  return c > 0 ? `${mStr} + ${c}` : `${mStr} - ${Math.abs(c)}`;
}

function formatLinear(m, c) {
  return `y = ${formatExpr(m, c)}`;
}

function shuffleOptions(rawOptions) {
  const targetOption = rawOptions[0];
  const shuffled = [...rawOptions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return {
    options: shuffled,
    correctIndex: shuffled.indexOf(targetOption)
  };
}

function buildNumericOptions(correctVal, suffix = "", candidateDistractors = []) {
  const unique = [];
  const correctStr = `${correctVal}${suffix}`;
  for (const val of candidateDistractors) {
    const str = `${val}${suffix}`;
    if (str !== correctStr && !unique.includes(str)) {
      unique.push(str);
    }
  }
  let offset = 1;
  while (unique.length < 3) {
    const fallback = `${correctVal + offset}${suffix}`;
    if (fallback !== correctStr && !unique.includes(fallback)) unique.push(fallback);
    offset = offset > 0 ? -offset : -offset + 1;
  }
  return shuffleOptions([correctStr, unique[0], unique[1], unique[2]]);
}

function buildCoordOptions(px, py) {
  const correctStr = `(${px}, ${py})`;
  const candidates = [
    `(${py}, ${px})`,
    `(${px + 1}, ${py - 1})`,
    `(${-px}, ${py})`,
    `(${px}, ${py + 2})`,
    `(${px - 1}, ${py + 1})`
  ];
  const unique = [];
  for (const c of candidates) {
    if (c !== correctStr && !unique.includes(c)) unique.push(c);
  }
  return shuffleOptions([correctStr, unique[0], unique[1], unique[2]]);
}

export function makeQuestion(worldIndex = 0) {
  const world = PRACTICE_WORLDS[worldIndex] || PRACTICE_WORLDS[0];
  const name = pick(WESTERN_NAMES);

  let archetype;
  if (worldIndex === 0) archetype = pick(['vertical_angle', 'linear_pair']);
  else if (worldIndex === 1) archetype = pick(['perp_slope', 'perp_angle']);
  else if (worldIndex === 2) archetype = pick(['venn_overlap', 'venn_count']);
  else if (worldIndex === 3) archetype = pick(['verify_point', 'find_intersection_xy']);
  else if (worldIndex === 4) archetype = pick(['parallel_count', 'parallel_slope']);
  else if (worldIndex === 5) archetype = pick(['solve_x', 'find_intersection_xy']);
  else if (worldIndex === 6) archetype = pick(['x_intercept', 'y_intercept']);
  else if (worldIndex === 7) archetype = 'find_intersection_xy';
  else if (worldIndex === 8) archetype = 'break_even';
  else archetype = pick(['algebraic_angle', 'find_intersection_xy', 'perp_slope', 'break_even']);

  switch (archetype) {
    case 'vertical_angle': {
      const a = randInt(25, 145);
      const prompt = `${name} measures two intersecting laser beams at ${world.context}. One angle is ${a}°. What is the value of its vertically opposite angle x°?`;
      const { options, correctIndex } = buildNumericOptions(a, "°", [180 - a, 90 - Math.min(89, a), a + 20, 360 - a]);
      return {
        world,
        ruleLabel: "✦ INTERSECTION ANGLE RULE",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'angles', givenAngle: a, askType: 'opposite', exprLabel: 'x°' },
        hint: "Angles directly across from each other at an X-intersection are vertically opposite and equal.",
        explanation: `Vertically opposite angles formed by two intersecting lines are always equal: x = ${a}°.`
      };
    }

    case 'linear_pair': {
      const a = randInt(25, 145);
      const ans = 180 - a;
      const prompt = `Two straight roads cross at ${world.context}. If one angle in a linear pair is ${a}°, what is the adjacent supplementary angle x°?`;
      const { options, correctIndex } = buildNumericOptions(ans, "°", [a, 90 - Math.min(85, a), 360 - a, ans + 10]);
      return {
        world,
        ruleLabel: "✦ LINEAR PAIR RULE",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'angles', givenAngle: a, askType: 'adjacent', exprLabel: 'x°' },
        hint: `A straight line forms 180° total. Subtract ${a}° from 180°.`,
        explanation: `Adjacent angles on a straight line add to 180°, so x = 180° - ${a}° = ${ans}°.`
      };
    }

    case 'perp_slope': {
      const pairs = [
        { m1: "2", m2: "-1/2", wrong: ["1/2", "-2", "2"] },
        { m1: "3", m2: "-1/3", wrong: ["1/3", "-3", "3"] },
        { m1: "-4", m2: "1/4", wrong: ["-1/4", "4", "-4"] },
        { m1: "1/2", m2: "-2", wrong: ["2", "-1/2", "1/2"] },
        { m1: "-2/3", m2: "3/2", wrong: ["-3/2", "2/3", "-2/3"] },
        { m1: "5", m2: "-1/5", wrong: ["1/5", "-5", "5"] }
      ];
      const p = pick(pairs);
      const prompt = `${name} is designing a ${world.context} with slope m₁ = ${p.m1}. What slope m₂ must a second line have to intersect it perpendicularly (at 90°)?`;
      const { options, correctIndex } = shuffleOptions([p.m2, ...p.wrong]);
      return {
        world,
        ruleLabel: "✦ PERPENDICULAR SLOPE RULE",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'perpendicular', m1: p.m1, m2: '?' },
        hint: "Flip the fraction and switch the sign so that m₁ × m₂ = -1.",
        explanation: `Perpendicular lines have negative reciprocal slopes (m₁ × m₂ = -1), so m₂ = ${p.m2}.`
      };
    }

    case 'perp_angle': {
      const split = randInt(20, 70);
      const ans = 90 - split;
      const prompt = `Two perpendicular lines intersect at 90°. If one ray divides the right angle into ${split}° and x°, what is x°?`;
      const { options, correctIndex } = buildNumericOptions(ans, "°", [180 - split, split, 90 + split]);
      return {
        world,
        ruleLabel: "✦ RIGHT ANGLE INTERSECTION",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'perpendicular', m1: '90°', m2: `${split}° + x°` },
        hint: `Perpendicular lines form a 90° corner. Subtract ${split}° from 90°.`,
        explanation: `Perpendicular lines meet at 90°, so x = 90° - ${split}° = ${ans}°.`
      };
    }

    case 'venn_overlap': {
      const sets = [
        { a: [2, 4, 6, 8], b: [4, 8, 10, 12], ans: "{4, 8}", w: ["{2, 6, 10, 12}", "{2, 4, 6, 8, 10, 12}", "{6, 10}"] },
        { a: [1, 3, 5, 7], b: [3, 5, 9, 11], ans: "{3, 5}", w: ["{1, 7, 9, 11}", "{1, 3, 5, 7, 9, 11}", "{3, 9}"] },
        { a: [5, 10, 15, 20], b: [10, 20, 30], ans: "{10, 20}", w: ["{5, 15, 30}", "{5, 10, 15, 20, 30}", "{15, 30}"] },
        { a: [3, 6, 9, 12], b: [6, 12, 18], ans: "{6, 12}", w: ["{3, 9, 18}", "{3, 6, 9, 12, 18}", "{9, 18}"] }
      ];
      const s = pick(sets);
      const prompt = `Given Set A = {${s.a.join(', ')}} and Set B = {${s.b.join(', ')}}, what is the set intersection A ∩ B?`;
      const { options, correctIndex } = shuffleOptions([s.ans, ...s.w]);
      return {
        world,
        ruleLabel: "✦ SET INTERSECTION (A ∩ B)",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'venn', labelA: 'Set A', labelB: 'Set B', onlyA: `${s.a[0]}...`, both: '?', onlyB: `${s.b[s.b.length - 1]}` },
        hint: "Look for numbers that appear in BOTH Set A and Set B.",
        explanation: `A ∩ B contains only the elements shared by BOTH Set A and Set B: ${s.ans}.`
      };
    }

    case 'venn_count': {
      const onlyA = randInt(4, 12);
      const onlyB = randInt(4, 12);
      const total = randInt(onlyA + onlyB + 2, onlyA + onlyB + 10);
      const both = total - onlyA - onlyB;
      const prompt = `In a survey of ${total} Grade 8 students, ${onlyA} take ONLY Coding, ${onlyB} take ONLY Robotics, and the rest take BOTH. How many students are in the intersection (Coding ∩ Robotics)?`;
      const { options, correctIndex } = buildNumericOptions(both, " students", [onlyA + onlyB, total - onlyA, both + 4]);
      return {
        world,
        ruleLabel: "✦ VENN INTERSECTION COUNT",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'venn', labelA: 'Coding', labelB: 'Robotics', onlyA: `${onlyA}`, both: '?', onlyB: `${onlyB}` },
        hint: `Subtract (${onlyA} + ${onlyB}) from the total ${total} students.`,
        explanation: `Total = Only A + Both + Only B, so Both = ${total} - (${onlyA} + ${onlyB}) = ${both} students.`
      };
    }

    case 'verify_point': {
      const px = randInt(1, 5);
      const m1 = randInt(1, 3);
      const c1 = randInt(-3, 4);
      const py = m1 * px + c1;
      const m2 = -randInt(1, 2);
      const c2 = py - m2 * px;
      const eq1 = formatLinear(m1, c1);
      const eq2 = formatLinear(m2, c2);
      const isTrue = Math.random() < 0.5;
      const testY = isTrue ? py : py + pick([1, 2, -2]);
      const prompt = `${name} tests whether (${px}, ${testY}) is the intersection point of ${eq1} and ${eq2}. Is (${px}, ${testY}) on BOTH lines?`;
      const correctAns = isTrue ? `Yes, it satisfies both` : `No, it fails at least one`;
      const { options, correctIndex } = shuffleOptions([
        correctAns,
        isTrue ? `No, it fails at least one` : `Yes, it satisfies both`,
        `Only parallel lines intersect`,
        `Cannot tell without a graph`
      ]);
      return {
        world,
        ruleLabel: "✦ INTERSECTION POINT CHECK",
        prompt,
        options,
        correctIndex,
        diagramData: {
          mode: 'coord',
          px,
          py,
          m1,
          m2,
          eq1,
          eq2,
          pointLabel: `(${px}, ${testY})?`
        },
        hint: `Plug x = ${px} into both equations and check if both give y = ${testY}.`,
        explanation: isTrue
          ? `Substituting x = ${px} into both equations gives y = ${py}, so (${px}, ${py}) lies on both lines.`
          : `Substituting x = ${px} gives y = ${py}, not ${testY}, so (${px}, ${testY}) is NOT the intersection.`
      };
    }

    case 'parallel_count': {
      const m = randInt(2, 5);
      const c1 = randInt(1, 6);
      const c2 = -randInt(1, 6);
      const kind = pick(['parallel', 'intersecting', 'coincident']);
      const eq1 = formatLinear(m, c1);
      let eq2, correct, expl;
      if (kind === 'parallel') {
        eq2 = formatLinear(m, c2);
        correct = "0 intersections (Parallel)";
        expl = `Both lines have the same slope m = ${m} but different y-intercepts (${c1} vs ${c2}), so they are parallel and never meet.`;
      } else if (kind === 'intersecting') {
        eq2 = formatLinear(m - 1, c2);
        correct = "1 intersection";
        expl = `Their slopes are different (${m} vs ${m - 1}), so the two lines cross at exactly 1 point.`;
      } else {
        eq2 = formatLinear(m, c1);
        correct = "Infinitely many intersections";
        expl = `Both equations have the exact same slope and y-intercept, so they are the same coincident line.`;
      }
      const prompt = `How many intersection points exist between ${eq1} and ${eq2}?`;
      const { options, correctIndex } = shuffleOptions([
        correct,
        ...[
          "0 intersections (Parallel)",
          "1 intersection",
          "2 intersections",
          "Infinitely many intersections"
        ].filter(o => o !== correct).slice(0, 3)
      ]);
      return {
        world,
        ruleLabel: "✦ NUMBER OF INTERSECTIONS",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'compare_eqs', eq1, eq2 },
        hint: "Compare the slopes (m) first: different slopes = 1 crossing; same slope & different intercept = 0; identical = infinite.",
        explanation: expl
      };
    }

    case 'parallel_slope': {
      const m = pick([2, 3, -2, -3, 4]);
      const c1 = randInt(1, 5);
      const c2 = -randInt(1, 5);
      const eq1 = formatLinear(m, c1);
      const prompt = `${name} needs a line y = mx ${c2 >= 0 ? '+ ' + c2 : '- ' + Math.abs(c2)} that NEVER intersects ${eq1}. What slope m should they choose?`;
      const { options, correctIndex } = buildNumericOptions(m, "", [-m, m + 1, 0]);
      return {
        world,
        ruleLabel: "✦ ZERO INTERSECTION (PARALLEL)",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'parallel', eq1, eq2: `y = mx ${c2 >= 0 ? '+ ' + c2 : '- ' + Math.abs(c2)}` },
        hint: `Lines never intersect when they are parallel—which means they have the exact same slope as ${eq1}.`,
        explanation: `Parallel lines never intersect because they have equal slopes, so m = ${m}.`
      };
    }

    case 'solve_x': {
      const px = randInt(-3, 5);
      const m1 = randInt(2, 4);
      const m2 = randInt(-2, 1);
      const c1 = randInt(-4, 5);
      const py = m1 * px + c1;
      const c2 = py - m2 * px;
      const eq1 = formatLinear(m1, c1);
      const eq2 = formatLinear(m2, c2);
      const prompt = `Two linear paths ${eq1} and ${eq2} intersect at P(x, y). Solve ${formatExpr(m1, c1)} = ${formatExpr(m2, c2)} to find the x-coordinate of intersection.`;
      const { options, correctIndex } = buildNumericOptions(px, "", [px + 2, -px, py]);
      return {
        world,
        ruleLabel: "✦ SOLVE INTERSECTION X",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'coord', px, py, m1, m2, eq1, eq2, showUnknown: true },
        hint: "Move all x-terms to one side and constant numbers to the other side, then divide to isolate x.",
        explanation: `Setting y₁ = y₂ and solving for x gives x = ${px} (and y = ${py}).`
      };
    }

    case 'x_intercept': {
      const xInt = randInt(2, 6);
      const m = pick([2, 3, -2, -3]);
      const c = -m * xInt;
      const eq1 = formatLinear(m, c);
      const prompt = `Where does the line ${eq1} intersect the x-axis (where y = 0)?`;
      const { options, correctIndex } = buildCoordOptions(xInt, 0);
      return {
        world,
        ruleLabel: "✦ X-AXIS INTERSECTION",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'coord', px: xInt, py: 0, m1: m, eq1, axisHighlight: 'x', showUnknown: true },
        hint: `Set y = 0 in ${eq1} and solve for x. The y-coordinate must be 0.`,
        explanation: `At the x-axis intersection, y = 0: 0 = ${formatExpr(m, c)} gives x = ${xInt}, so (${xInt}, 0).`
      };
    }

    case 'y_intercept': {
      const m = pick([2, -3, 4, -2]);
      const c = randInt(-6, 8) || 3;
      const eq1 = formatLinear(m, c);
      const prompt = `At what point does the line ${eq1} intersect the y-axis (where x = 0)?`;
      const { options, correctIndex } = buildCoordOptions(0, c);
      return {
        world,
        ruleLabel: "✦ Y-AXIS INTERSECTION",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'coord', px: 0, py: c, m1: m, eq1, axisHighlight: 'y', showUnknown: true },
        hint: `Set x = 0 in ${eq1} to find y. The x-coordinate must be 0.`,
        explanation: `At the y-axis intersection, x = 0: y = ${m}(0) ${c >= 0 ? '+ ' + c : '- ' + Math.abs(c)} = ${c}, so (0, ${c}).`
      };
    }

    case 'break_even': {
      const fixed = randInt(2, 5) * 10;
      const diff = pick([2, 4, 5]);
      const costPer = randInt(2, 4);
      const revPer = costPer + diff;
      const units = fixed / diff;
      const totalMoney = revPer * units;
      const prompt = `${name} runs a Grade 8 tech booth. Cost is C = ${costPer}x + ${fixed} and Revenue is R = ${revPer}x. At how many items (x) do Cost and Revenue intersect to break even?`;
      const { options, correctIndex } = buildNumericOptions(units, " items", [units + 3, totalMoney, Math.max(1, units - 2)]);
      return {
        world,
        ruleLabel: "✦ BREAK-EVEN INTERSECTION",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'breakeven', eq1: `C = ${costPer}x + ${fixed}`, eq2: `R = ${revPer}x` },
        hint: `Break-even occurs where Revenue equals Cost: solve ${revPer}x = ${costPer}x + ${fixed}.`,
        explanation: `Set ${revPer}x = ${costPer}x + ${fixed}, so ${diff}x = ${fixed} → x = ${units} items (at $${totalMoney}).`
      };
    }

    case 'algebraic_angle': {
      const x = randInt(12, 35);
      const k = pick([2, 3]);
      const offset = randInt(5, 20);
      const targetAngle = k * x + offset;
      const prompt = `Two straight lines intersect so that a pair of vertically opposite angles measure (${k}x + ${offset})° and ${targetAngle}°. Solve for x.`;
      const { options, correctIndex } = buildNumericOptions(x, "", [x + 5, Math.max(2, x - 4), targetAngle]);
      return {
        world,
        ruleLabel: "✦ ALGEBRAIC INTERSECTION ANGLE",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'angles', givenAngle: targetAngle, askType: 'opposite', exprLabel: `${k}x+${offset}` },
        hint: `Vertically opposite angles are equal, so set ${k}x + ${offset} = ${targetAngle}.`,
        explanation: `Vertically opposite angles are equal: ${k}x + ${offset} = ${targetAngle} → ${k}x = ${targetAngle - offset} → x = ${x}.`
      };
    }

    case 'find_intersection_xy':
    default: {
      const px = randInt(-3, 4);
      const m1 = randInt(1, 3);
      const m2 = -randInt(1, 2);
      const c1 = randInt(-3, 4);
      const py = m1 * px + c1;
      const c2 = py - m2 * px;
      const eq1 = formatLinear(m1, c1);
      const eq2 = formatLinear(m2, c2);
      const prompt = `Find the exact point of intersection P(x, y) of the two lines ${eq1} and ${eq2}.`;
      const { options, correctIndex } = buildCoordOptions(px, py);
      return {
        world,
        ruleLabel: "✦ COORDINATE INTERSECTION",
        prompt,
        options,
        correctIndex,
        diagramData: { mode: 'coord', px, py, m1, m2, eq1, eq2, showUnknown: true },
        hint: `Set ${formatExpr(m1, c1)} = ${formatExpr(m2, c2)} to find x, then plug x back in to find y.`,
        explanation: `Solving ${eq1} and ${eq2} simultaneously gives x = ${px} and y = ${py}, so P(${px}, ${py}).`
      };
    }
  }
}
