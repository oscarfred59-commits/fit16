// Checks that every exercise has a video and that YouTube still serves and allows embedding it.
// Run with: npm run check:videos
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const file = new URL('../src/data/videos.json', import.meta.url);
const videos = JSON.parse(fs.readFileSync(file, 'utf8'));
const entries = Object.entries(videos);
let failed = 0;

async function check([exercise, video]) {
  const page = `https://www.youtube.com/watch?v=${video.youtube}`;
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(page)}&format=json`;
  try {
    // curl is used so the check also works behind a proxy
    const { stdout } = await run('curl', ['-sS', '-f', '-m', '20', url]);
    const data = JSON.parse(stdout);
    if (process.argv.includes('--write')) {
      video.title = data.title;
      video.channel = data.author_name;
    }
  } catch {
    failed += 1;
    console.error(`FAILED  ${exercise}  ${page}`);
  }
}

const queue = [...entries];
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) await check(queue.shift()); }));
if (process.argv.includes('--write')) fs.writeFileSync(file, JSON.stringify(videos, null, 2) + '\n');
console.log(`${entries.length - failed} of ${entries.length} videos work.`);
process.exit(failed ? 1 : 0);
