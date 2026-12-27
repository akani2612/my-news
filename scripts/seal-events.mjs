// 使い方: node scripts/seal-events.mjs <イベントページのHTML>
// イベントページからデータを取り出し、暗号化して events/sealed.json に保存する
import { readFile, writeFile } from 'node:fs/promises';
import { parsePage, seal } from './events.mjs';

const dir = new URL('../events/', import.meta.url);
const pub = (await readFile(new URL('public-key.txt', dir), 'utf8')).trim();
const data = parsePage(await readFile(process.argv[2], 'utf8'));
if (!data.date || data.events.length < 20) throw new Error(`イベントが少なすぎます（${data.events.length}件）。更新を中止しました。`);
await writeFile(new URL('sealed.json', dir), JSON.stringify(seal(data, pub)) + '\n');
console.log(`${data.date} 時点: イベント ${data.events.length}件、骨董・宝石 ${data.antiques.length}件を暗号化しました`);
