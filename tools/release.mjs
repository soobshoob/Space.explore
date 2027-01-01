// node tools/release.mjs <version> <installer>: writes update.json, which the app reads, and notes.md for the page of the release.
// What is new comes from app/ui/news.js; without an entry for this version nothing is released.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const [version, file] = process.argv.slice(2), s = fs.readFileSync('app/ui/news.js', 'utf8');
const news = JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1));
if (news[0].v !== version) throw new Error(`app/ui/news.js begins with ${news[0].v}, not ${version}: write what is new`);
const data = fs.readFileSync(file), name = path.basename(file), sum = crypto.createHash('sha256').update(data).digest('hex');
const url = `https://github.com/soobshoob/Space.explore/releases/download/v${version}/${name}`;
fs.writeFileSync('update.json', JSON.stringify({ tag_name: 'v' + version, assets: [{ name, size: data.length, digest: 'sha256:' + sum, browser_download_url: url }], news: news.slice(0, 12) }, null, 2));
const list = a => a.map(x => '- ' + x).join('\n');
fs.writeFileSync('notes.md', `## Що нового\n${list(news[0].uk)}\n\n## What is new\n${list(news[0].en)}\n\n---\nInstaller: ${name}. No administrator rights needed; Windows may warn about an unknown publisher because the file is not signed. Portable: unpack the zip into one folder. Terms: LICENSE.md, LICENSE.uk.md.\n`);
console.log(fs.readFileSync('update.json', 'utf8') + '\n\n' + fs.readFileSync('notes.md', 'utf8'));
