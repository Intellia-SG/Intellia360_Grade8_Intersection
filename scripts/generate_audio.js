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

// NOTE: Per Voice Policy, ONLY paragraph text and questions are included — NEVER titles or headings.
export const phrases = [
  {
    key: "wonder_1",
    text: "At City Flight Control, Drone A flies along y equals x plus 2 and Drone B flies along y equals negative 0.5 x plus 8. A junior pilot claims: Since their equations are different, they will never collide! Wait — two straight paths have different slopes. Will they avoid each other, or intersect at one exact spot?",
    style: "question"
  },
  {
    key: "story_1",
    text: "Look around! City crossroads, railway switches, scissor blades, and intersecting bike trails all meet at a shared point. In mathematics, an intersection is the exact point or element shared by two or more lines, graphs, or sets!",
    style: "statement"
  },
  {
    key: "story_2",
    text: "Two straight lines in a flat plane can behave in three ways. Intersecting lines cross at exactly ONE point. Parallel lines have the same slope and NEVER meet. Coincident lines lie right on top of each other, sharing EVERY point!",
    style: "emphasis"
  },
  {
    key: "story_3",
    text: "When two straight lines cross, they form four angles around the intersection point. Adjacent angles along a straight line form a linear pair that adds up to 180 degrees. Opposite angles across the crossing are vertically opposite and always equal!",
    style: "statement"
  },
  {
    key: "story_4",
    text: "A special intersection happens when two lines meet at a crisp 90-degree right angle! These are called perpendicular lines. On a coordinate grid, the product of their slopes is always negative one.",
    style: "celebration"
  },
  {
    key: "story_5",
    text: "On a coordinate grid, every straight line follows the equation y equals m x plus c. The point of intersection P(x, y) is the ONLY ordered pair that satisfies BOTH equations at the exact same time!",
    style: "emphasis"
  },
  {
    key: "story_6",
    text: "To find where two lines meet without guessing, set their y expressions equal to each other! Solve for x first, then substitute x back into either equation to get y.",
    style: "emphasis"
  },
  {
    key: "story_7",
    text: "Intersection also works with data sets and business! In set theory, A intersect B holds items in BOTH sets. In economics, the intersection of a Cost line and a Revenue line reveals the exact break-even point where profit begins!",
    style: "encouragement"
  },
  {
    key: "story_8",
    text: "Awesome job! You've learned how intersecting lines, angles, slopes, algebraic crossings, and set intersections work. Now step into the lab to steer laser lines, build crossing equations, and solve inverse challenges!",
    style: "celebration"
  },
  {
    key: "sim_1",
    text: "Experiment with the interactive controls in Station 1 to see how angles, slopes, and overlapping sets create intersections in real time!",
    style: "encouragement"
  },
  {
    key: "sim_1_1",
    text: "Drag the slider or click an angle sector directly on the diagram to inspect vertically opposite angles and 180 degree linear pairs!",
    style: "encouragement"
  },
  {
    key: "sim_1_2",
    text: "Adjust Drone B's slope and intercept to observe when two linear paths cross at a point, or run parallel with zero intersection!",
    style: "statement"
  },
  {
    key: "sim_1_3",
    text: "Toggle students or click any Venn region right on the diagram to select and inspect items in Coding, Robotics, or their intersection A intersect B!",
    style: "encouragement"
  },
  {
    key: "sim_2",
    text: "Now try it yourself! Adjust slopes, intercepts, or units on your own to lock onto the target intersection point!",
    style: "instruction"
  },
  {
    key: "sim_2_1",
    text: "Path A is y equals x plus 1. Adjust slope m and intercept c, or click directly on the grid, so your Path B intersects Path A at the target beacon P(2, 3)!",
    style: "instruction"
  },
  {
    key: "sim_2_2",
    text: "Canal A has slope m1 equals 2. Select the exact bridge slope m2 so your bridge intersects the canal at a crisp 90 degree perpendicular angle!",
    style: "instruction"
  },
  {
    key: "sim_2_3",
    text: "At the tech fair, Cost is 2x plus 12 and Revenue is 5x. Step through x items sold to locate the exact break-even intersection!",
    style: "instruction"
  },
  {
    key: "sim_3",
    text: "In Inverse Solver, use the given intersection clues and work backwards to solve for the missing coordinate, angle, or slope!",
    style: "question"
  },
  {
    key: "sim_3_1",
    text: "Two paths intersect at P(3, 7). Path A is y equals 2x plus 1, and Path B is y equals negative x plus c. Work backwards to find the missing y-intercept c!",
    style: "question"
  },
  {
    key: "sim_3_2",
    text: "Two highways intersect so that one angle is 105 degrees and its vertically opposite angle measures 3x plus 15 degrees. Solve backwards for x!",
    style: "question"
  },
  {
    key: "sim_3_3",
    text: "Track A follows y equals 1.5x minus 4 and Track B follows y equals mx plus 5. What slope m ensures Track B never intersects Track A?",
    style: "question"
  },
  {
    key: "reflect_1",
    text: "Great work completing the module! In your own words, explain what an intersection is and how angles, slopes, or equations help us find where two paths meet.",
    style: "thinking"
  },
  {
    key: "cheer_sim",
    text: "Awesome! Intersection verified!",
    style: "celebration"
  },
  {
    key: "cheer_target",
    text: "Target locked! Both lines intersect cleanly!",
    style: "celebration"
  },
  {
    key: "cheer_quiz",
    text: "Correct! Great intersection math!",
    style: "celebration"
  },
  {
    key: "instruct_retry",
    text: "Not quite!",
    style: "encouragement"
  },
  {
    key: "cheer_reflect",
    text: "Outstanding reflection! Lesson complete!",
    style: "celebration"
  }
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function generate() {
  const audioDir = path.join(rootDir, 'public', 'assets', 'audio');
  const utilsDir = path.join(rootDir, 'src', 'utils');
  fs.mkdirSync(audioDir, { recursive: true });
  fs.mkdirSync(utilsDir, { recursive: true });

  const audioMap = {};
  const AUDIO_MAP = {};

  for (const item of phrases) {
    const filename = `${item.key}.mp3`;
    const filePath = path.join(audioDir, filename);
    const webPath = `/assets/audio/${filename}`;
    const settings = STYLE_VOICE_SETTINGS[item.style] || STYLE_VOICE_SETTINGS.statement;

    if (!fs.existsSync(filePath)) {
      console.log(`Generating ${filename} (${item.style})...`);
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
          voice_settings: settings
        })
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error(`Failed for ${filename}: ${res.status} ${errText}`);
        process.exit(1);
      }

      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(filePath, buf);
      console.log(`Saved ${filename} (${buf.length} bytes)`);
      await sleep(500);
    } else {
      console.log(`Skipping existing ${filename}`);
    }

    audioMap[item.text] = webPath;
    AUDIO_MAP[item.key] = {
      text: item.text,
      style: item.style,
      file: webPath
    };
  }

  const mapContent = `/* =========================================================================\n   AUDIO MAP — Auto-generated mapping of exact text & keys to ElevenLabs MP3s\n   ========================================================================= */\nexport const audioMap = ${JSON.stringify(audioMap, null, 2)};\n\nexport const AUDIO_MAP = ${JSON.stringify(AUDIO_MAP, null, 2)};\n`;
  fs.writeFileSync(path.join(utilsDir, 'audioMap.js'), mapContent, 'utf-8');
  console.log('Updated src/utils/audioMap.js successfully.');
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
