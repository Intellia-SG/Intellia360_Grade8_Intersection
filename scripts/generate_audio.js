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
    key: "intro_fest",
    text: "Hey Detective! Help Coordinator Meera find common club members in Dance, Music, and Art!",
    style: "encouragement"
  },
  {
    key: "wonder_fest",
    text: "Help Coordinator Meera organize our Annual School Fest! Dance Club A has Riya, Aman, Priya, and Rahul. Music Club B has Aman, Priya, Sneha, and Karan. Can you spot who belongs to both clubs?",
    style: "question"
  },
  {
    key: "story_fest_1",
    text: "Welcome, Festival Detective! Our Annual School Fest has three popular clubs: Dance, Music, and Art. Coordinator Meera needs your help: some students signed up for more than one club, and we must avoid scheduling clashes!",
    style: "statement"
  },
  {
    key: "story_fest_2",
    text: "Here are the three festival clubs: Dance Club A, Music Club B, and Art Club C. Tap any club card on the left to inspect its members. Notice any familiar names appearing in more than one list?",
    style: "encouragement"
  },
  {
    key: "story_fest_3",
    text: "The intersection of two sets contains all the elements that are common to both sets. For Dance A equals Riya, Aman, Priya, Rahul and Music B equals Aman, Priya, Sneha, Karan, only Aman and Priya appear in both lists — so A intersect B equals Aman and Priya!",
    style: "emphasis"
  },
  {
    key: "story_fest_4",
    text: "Now add Art Club C equals Priya, Sneha, Kabir, Diya! With three overlapping circles, some students join only one club, some share two clubs, and Priya joins all three: A intersect B intersect C equals Priya!",
    style: "statement"
  },
  {
    key: "story_fest_5",
    text: "Solve 4 quick festival detective tasks: drag students into Venn regions, pick common elements, read a Venn diagram, and solve a three-club challenge!",
    style: "instruction"
  },
  {
    key: "story_fest_6",
    text: "Hooray! Thanks to your detective skills, Coordinator Meera scheduled Dance, Music, and Art without a single student clash. Every common team member has been found accurately!",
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
