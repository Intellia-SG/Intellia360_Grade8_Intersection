import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load .env.local
const envPath = path.join(rootDir, '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].trim();
    }
  }
}

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY || "";
const VOICE_ID = process.env.VITE_ELEVENLABS_VOICE_ID || "Xb7hH8MSUJpSbSDYk0k2";
const MODEL_ID = "eleven_multilingual_v2";

const STYLE_VOICE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true }
};

export const phrases = [
  {
    key: "wonder_museum",
    text: "The intersection of two sets contains all elements common to both sets. Red Scanner A equals apple, ball, car, flower. Shape Scanner B equals ball, orange, clock, apple. Apple and ball are detected by both scanners, so they belong to A intersect B!",
    style: "emphasis"
  },
  {
    key: "story_museum_1",
    text: "Welcome, Leo! Something strange has happened in our museum. Our magical sorting machine has stopped working! Don't worry! I will help you solve the mystery. To repair the machine, you must discover which objects belong to two different groups at the same time.",
    style: "statement"
  },
  {
    key: "story_museum_2",
    text: "First, let's switch on the Red Scanner! A set is a well-defined collection of distinct objects. Click all 4 red objects to collect Set A: apple, ball, car, flower!",
    style: "instruction"
  },
  {
    key: "story_museum_3",
    text: "Awesome! Now I'm activating the Shape Scanner to group every round treasure into Set B. Select all 4 round objects to form Set B: ball, orange, clock, apple!",
    style: "encouragement"
  },
  {
    key: "story_museum_4",
    text: "Leo, can you find objects that are both red and round? Let's compare the two groups! The intersection of two sets is the set of elements common to both sets.",
    style: "emphasis"
  },
  {
    key: "story_museum_5",
    text: "Careful, Detective! Intersection A intersect B takes only objects in both sets. Union A union B takes objects in either set or both!",
    style: "statement"
  },
  {
    key: "story_museum_6",
    text: "Three scanners at once! Red A, Round B, and Small C. Which treasure satisfies all three scanners? A intersect B intersect C holds elements common to all three sets — spot the center gem!",
    style: "question"
  },
  {
    key: "story_museum_7",
    text: "Look at Odd Gems A equals 1, 3, 5 and Even Gems B equals 2, 4, 6. Can any number be in both sets? Zero overlap means disjoint sets: A intersect B equals the empty set!",
    style: "statement"
  },
  {
    key: "story_museum_8",
    text: "Solve all 5 treasure puzzles inside the Chamber to power up the sorting machine again!",
    style: "instruction"
  },
  {
    key: "story_museum_9",
    text: "You did it, Leo! The sorting machine is humming again — intersection means finding common elements between sets!",
    style: "celebration"
  },
  {
    key: "sim_1",
    text: "Explore our interactive Venn diagrams in Station 1 to highlight Set A, Set B, and their common region A intersect B!",
    style: "encouragement"
  },
  {
    key: "sim_1_1",
    text: "Use the buttons to show Set A, Set B, or A intersect B, and click any student name to see why they belong to the intersection!",
    style: "encouragement"
  },
  {
    key: "sim_1_2",
    text: "Toggle students between Music and Dance clubs and watch them move live into the exact Venn diagram region!",
    style: "statement"
  },
  {
    key: "sim_1_3",
    text: "Switch between Normal Overlap, Disjoint Sets, and Subsets to see what happens when sets share zero elements or an entire group!",
    style: "statement"
  },
  {
    key: "sim_2",
    text: "Now learn by doing! Drag students into Venn regions, complete missing sets, and find A intersect B on your own!",
    style: "instruction"
  },
  {
    key: "sim_2_1",
    text: "Drag or tap each student into Pizza Only, Both A intersect B, or Burgers Only based on the two club lists!",
    style: "instruction"
  },
  {
    key: "sim_2_2",
    text: "Set A has 2, 4, 6, and 8. Select the elements for Set B so that A intersect B equals 4 and 8!",
    style: "instruction"
  },
  {
    key: "sim_2_3",
    text: "Compare the Storybooks and Comics club lists and select only the students present in BOTH sets!",
    style: "instruction"
  },
  {
    key: "sim_3",
    text: "Welcome to the Challenge Zone! Test your skills across Easy, Medium, and Hard intersection problems!",
    style: "question"
  },
  {
    key: "sim_3_1",
    text: "Easy Challenge: Compare Set A and Set B and select all elements that belong to A intersect B!",
    style: "question"
  },
  {
    key: "sim_3_2",
    text: "Medium Challenge: Read the multi-element Venn diagram carefully and identify A intersect B!",
    style: "question"
  },
  {
    key: "sim_3_3",
    text: "Hard Challenge: In a class of 30 students, 18 like Cricket, 15 like Football, and 3 like neither. How many like BOTH?",
    style: "question"
  },
  {
    key: "quiz_1",
    text: "What does the intersection A intersect B of two sets A and B mean?",
    style: "question"
  },
  {
    key: "quiz_2",
    text: "Cricket set A has Rahul, Priya, Aman, and Sneha, and Football set B has Priya, Aman, Riya, and Karan. Find A intersect B.",
    style: "question"
  },
  {
    key: "quiz_3",
    text: "Given P equals 2, 4, 6, 8, 10 and Q equals 3, 6, 9, 10, 12, what is P intersect Q?",
    style: "question"
  },
  {
    key: "quiz_4",
    text: "Look at the School Library Venn diagram. Which students belong to Storybooks intersect Comics?",
    style: "question"
  },
  {
    key: "quiz_5",
    text: "From the Favourite Food Venn diagram, how many students like BOTH Pizza and Burgers?",
    style: "question"
  },
  {
    key: "quiz_6",
    text: "If X equals 1, 3, 5 and Y equals 2, 4, 6, what is X intersect Y?",
    style: "question"
  },
  {
    key: "quiz_7",
    text: "In a Grade 8 class of 30 students, 18 join Music, 15 join Dance, and 3 join neither. How many students join BOTH clubs?",
    style: "question"
  },
  {
    key: "reflect_1",
    text: "Great work finishing the School Club Challenge! In your own words, explain what set intersection A intersect B means using a real-life example.",
    style: "thinking"
  },
  {
    key: "cheer_sim",
    text: "Awesome! Intersection verified!",
    style: "celebration"
  },
  {
    key: "cheer_target",
    text: "Spot on! You locked in the intersection!",
    style: "celebration"
  },
  {
    key: "cheer_quiz",
    text: "Excellent! You found the common elements!",
    style: "celebration"
  },
  {
    key: "instruct_retry",
    text: "Not quite! Look for the elements present in BOTH sets.",
    style: "encouragement"
  },
  {
    key: "cheer_reflect",
    text: "Outstanding reflection! Lesson complete!",
    style: "celebration"
  }
];

const outAudioDir = path.join(rootDir, 'public', 'assets', 'audio');
const outMapPath = path.join(rootDir, 'src', 'utils', 'audioMap.js');

async function generate() {
  if (!API_KEY) {
    console.error('❌ Missing VITE_ELEVENLABS_API_KEY in .env.local or environment.');
    process.exit(1);
  }
  fs.mkdirSync(outAudioDir, { recursive: true });
  const mapObj = {};
  const metaObj = {};

  for (const item of phrases) {
    const fileName = `${item.key}.mp3`;
    const filePath = path.join(outAudioDir, fileName);
    const voiceSettings = STYLE_VOICE_SETTINGS[item.style] || STYLE_VOICE_SETTINGS.statement;

    console.log(`Generating ${fileName} [${item.style}]...`);
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': API_KEY
      },
      body: JSON.stringify({
        text: item.text,
        model_id: MODEL_ID,
        voice_settings: voiceSettings
      })
    });

    if (!res.ok) {
      const errTxt = await res.text();
      console.error(`❌ Failed ${fileName}: ${res.status} ${errTxt}`);
      process.exit(1);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(filePath, buf);
    console.log(`✅ Saved ${fileName} (${buf.length} bytes)`);

    const publicUrl = `/assets/audio/${fileName}`;
    mapObj[item.text] = publicUrl;
    metaObj[item.key] = {
      text: item.text,
      style: item.style,
      file: publicUrl
    };

    await new Promise(r => setTimeout(r, 250));
  }

  const mapContent = `/* =========================================================================
   AUDIO MAP — Auto-generated mapping of exact text & keys to ElevenLabs MP3s
   ========================================================================= */
export const audioMap = ${JSON.stringify(mapObj, null, 2)};

export const AUDIO_MAP = ${JSON.stringify(metaObj, null, 2)};
`;
  fs.writeFileSync(outMapPath, mapContent, 'utf-8');
  console.log(`\n🎉 Generated ${phrases.length} MP3s and updated src/utils/audioMap.js`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generate().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
