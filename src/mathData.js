/* =========================================================================
   MATH DATA & FINAL ASSESSMENT — GRADE 8 INTERSECTION OF SETS (A ∩ B)
   ========================================================================= */

export const CLUB_STORY = {
  setAName: "Cricket (A)",
  setBName: "Football (B)",
  setA: ["Rahul", "Priya", "Aman", "Sneha"],
  setB: ["Priya", "Aman", "Riya", "Karan"],
  onlyA: ["Rahul", "Sneha"],
  both: ["Priya", "Aman"],
  onlyB: ["Riya", "Karan"]
};

export const FINAL_ASSESSMENT_QUESTIONS = [
  {
    id: 1,
    category: "Concept & Notation",
    ruleLabel: "✦ INTERSECTION DEFINITION",
    prompt: "What does the intersection A ∩ B of two sets A and B mean?",
    options: [
      "Only elements that belong to BOTH Set A and Set B",
      "All elements from Set A and Set B combined together",
      "Elements that are in Set A but not in Set B",
      "Elements that belong to neither Set A nor Set B"
    ],
    correctIndex: 0,
    diagramData: {
      mode: 'venn',
      labelA: 'Set A',
      labelB: 'Set B',
      onlyA: 'A only',
      both: 'A ∩ B',
      onlyB: 'B only',
      highlight: 'both',
      caption: 'COMMON ELEMENTS BELONGING TO BOTH SETS'
    },
    hint: "Think of the overlapping middle region shared by both circles!",
    explanation: "The intersection A ∩ B contains only the common elements present in BOTH Set A and Set B."
  },
  {
    id: 2,
    category: "School Sports Day",
    ruleLabel: "✦ FIND THE INTERSECTION",
    prompt: "Cricket A = {Rahul, Priya, Aman, Sneha} and Football B = {Priya, Aman, Riya, Karan}. Find A ∩ B.",
    options: [
      "{Priya, Aman}",
      "{Rahul, Sneha}",
      "{Rahul, Priya, Aman, Sneha, Riya, Karan}",
      "{Riya, Karan}"
    ],
    correctIndex: 0,
    diagramData: {
      mode: 'set_lists',
      labelA: 'Cricket (A)',
      setA: '{ Rahul, Priya, Aman, Sneha }',
      labelB: 'Football (B)',
      setB: '{ Priya, Aman, Riya, Karan }'
    },
    hint: "Compare both lists and pick only the names written in BOTH Set A and Set B.",
    explanation: "Priya and Aman appear in both Cricket (A) and Football (B), so A ∩ B = {Priya, Aman}."
  },
  {
    id: 3,
    category: "Common Elements",
    ruleLabel: "✦ NUMBER SETS",
    prompt: "Given P = {2, 4, 6, 8, 10} and Q = {3, 6, 9, 10, 12}, what is P ∩ Q?",
    options: [
      "{6, 10}",
      "{2, 3, 4, 6}",
      "{4, 8}",
      "{6, 9, 10}"
    ],
    correctIndex: 0,
    diagramData: {
      mode: 'set_lists',
      labelA: 'Set P',
      setA: '{ 2, 4, 6, 8, 10 }',
      labelB: 'Set Q',
      setB: '{ 3, 6, 9, 10, 12 }'
    },
    hint: "Check each number in Set P to see which ones also appear in Set Q.",
    explanation: "Only 6 and 10 appear in both sets, so P ∩ Q = {6, 10}."
  },
  {
    id: 4,
    category: "Venn Interpretation",
    ruleLabel: "✦ READ THE VENN DIAGRAM",
    prompt: "Look at the School Library Venn diagram. Which students belong to Storybooks ∩ Comics?",
    options: [
      "{Vivaan, Diya}",
      "{Sana, Rohan}",
      "{Arjun, Ira}",
      "{Sana, Rohan, Vivaan, Diya}"
    ],
    correctIndex: 0,
    diagramData: {
      mode: 'venn',
      labelA: 'Storybooks (A)',
      labelB: 'Comics (B)',
      onlyA: 'Sana, Rohan',
      both: 'Vivaan, Diya',
      onlyB: 'Arjun, Ira',
      highlight: 'both',
      caption: 'STORYBOOKS ∩ COMICS'
    },
    hint: "Read the names sitting inside the gold overlapping center region.",
    explanation: "Vivaan and Diya sit in the overlap of both circles, so Storybooks ∩ Comics = {Vivaan, Diya}."
  },
  {
    id: 5,
    category: "Counting Intersection",
    ruleLabel: "✦ CARDINALITY n(A ∩ B)",
    prompt: "From the Favourite Food Venn diagram, how many students like BOTH Pizza and Burgers — what is n(A ∩ B)?",
    options: [
      "3",
      "2",
      "4",
      "7"
    ],
    correctIndex: 0,
    diagramData: {
      mode: 'venn',
      labelA: 'Pizza (A)',
      labelB: 'Burgers (B)',
      onlyA: 'Aarav, Meera',
      both: 'Kabir, Tanya, Dev',
      onlyB: 'Nisha, Zoya',
      highlight: 'both',
      caption: 'COUNT ELEMENTS IN A ∩ B'
    },
    hint: "Count the names inside the middle overlapping section (A ∩ B).",
    explanation: "There are 3 students (Kabir, Tanya, Dev) in the overlapping region, so n(A ∩ B) = 3."
  },
  {
    id: 6,
    category: "Disjoint Sets",
    ruleLabel: "✦ EMPTY INTERSECTION (∅)",
    prompt: "If X = {1, 3, 5} and Y = {2, 4, 6}, what is X ∩ Y?",
    options: [
      "∅ (Empty set)",
      "{1, 2, 3, 4, 5, 6}",
      "{0}",
      "{1, 2}"
    ],
    correctIndex: 0,
    diagramData: {
      mode: 'venn_disjoint',
      labelA: 'Odd {1, 3, 5}',
      labelB: 'Even {2, 4, 6}',
      itemsA: '1, 3, 5',
      itemsB: '2, 4, 6'
    },
    hint: "Can a number be both odd and even at the same time?",
    explanation: "X and Y share zero common elements, so they are disjoint sets and X ∩ Y = ∅."
  },
  {
    id: 7,
    category: "Real-Life Word Problem",
    ruleLabel: "✦ CLUB SURVEY PROBLEM",
    prompt: "In a Grade 8 class of 30 students, 18 join Music (A), 15 join Dance (B), and 3 join neither. How many students join BOTH clubs, n(A ∩ B)?",
    options: [
      "6",
      "3",
      "9",
      "12"
    ],
    correctIndex: 0,
    diagramData: {
      mode: 'word_card',
      total: 30,
      countA: 18,
      labelA: 'Music (A)',
      countB: 15,
      labelB: 'Dance (B)',
      neither: 3
    },
    hint: "First find how many students joined at least one club (30 - 3 = 27), then use n(A ∩ B) = 18 + 15 - 27.",
    explanation: "27 students join at least one club. Adding 18 + 15 gives 33, which counts the overlap twice: 33 - 27 = 6 students join BOTH!"
  }
];

// Keep lightweight compatibility exports for existing helper references
export const PRACTICE_WORLDS = [
  { id: 0, name: "Final Assessment", icon: "🏆", range: "Q1–7", difficulty: 1 }
];

export function makeQuestion(index = 0) {
  return FINAL_ASSESSMENT_QUESTIONS[index % FINAL_ASSESSMENT_QUESTIONS.length];
}
