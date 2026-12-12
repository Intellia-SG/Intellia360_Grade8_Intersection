import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { audioMap, AUDIO_MAP } from '../src/utils/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const audioDir = path.join(rootDir, 'public', 'assets', 'audio');

if (!fs.existsSync(audioDir)) {
  console.log('No public/assets/audio directory found.');
  process.exit(0);
}

const activeFiles = new Set(
  [
    ...Object.values(audioMap),
    ...Object.values(AUDIO_MAP || {}).map(entry => entry?.file)
  ]
    .map(filePath => (filePath ? path.basename(filePath) : null))
    .filter(Boolean)
);

let removed = 0;
for (const file of fs.readdirSync(audioDir)) {
  if (file.endsWith('.mp3') && !activeFiles.has(file)) {
    fs.unlinkSync(path.join(audioDir, file));
    console.log(`Removed orphaned audio file: ${file}`);
    removed++;
  }
}

console.log(`Audio cleanup complete. Removed ${removed} orphaned file(s).`);
