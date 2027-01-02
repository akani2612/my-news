// ニュース・天気・鉄道遅延を集めて site/data/ に JSON で保存するスクリプト
// GitHub Actions から30分ごとに実行されます（追加ライブラリ不要、Node 20以上）
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { webcrypto as wc, randomBytes } from 'node:crypto';
import { publicKeyOf, unseal, cleanEvents } from './events.mjs';
import { EXCLUDE_FEEDS, makeFilter } from './filter.mjs';

// 合言葉（GitHub の Secrets に NEWS_KEY として登録）がある時だけ、
// 「個人の私的利用のみ可」の取得元も使い、ニュースのデータを暗号化して自分だけが読めるようにする
const KEY = process.env.NEWS_KEY || '';
const PRIVATE = KEY.length >= 4;

const OUT = process.argv[2] || 'site/data';
const MAX_BYTES = 5 * 1024 * 1024;
const UA = 'Mozilla/5.0 (compatible; personal-news-reader/1.0)';

// ---- 取得元 ----
const DOMESTIC = [
  { url: 'https://news.yahoo.co.jp/rss/topics/top-picks.xml', src: 'Yahoo!ニュース', cat: '主要' },
  { url: 'https://news.yahoo.co.jp/rss/topics/local.xml', src: 'Yahoo!ニュース', cat: '地域' },
  { url: 'https://news.yahoo.co.jp/rss/topics/domestic.xml', src: 'Yahoo!ニュース', cat: '社会' },
  { url: 'https://news.yahoo.co.jp/rss/topics/business.xml', src: 'Yahoo!ニュース', cat: '経済' },
  { url: 'https://news.yahoo.co.jp/rss/topics/science.xml', src: 'Yahoo!ニュース', cat: '科学・医療' },
];
// 個人利用に限って許可されている取得元（合言葉があるときだけ使う）
const DOMESTIC_PRIVATE = [
  { url: 'https://www.jiji.com/rss/ranking.rdf', src: '時事ドットコム', cat: '主要' },
  { url: 'https://www.asahi.com/rss/asahi/newsheadlines.rdf', src: '朝日新聞', cat: '主要' },
  { url: 'https://www.asahi.com/rss/asahi/national.rdf', src: '朝日新聞', cat: '社会' },
  { url: 'https://www.asahi.com/rss/asahi/politics.rdf', src: '朝日新聞', cat: '政治' },
  { url: 'https://www.asahi.com/rss/asahi/business.rdf', src: '朝日新聞', cat: '経済' },
  { url: 'https://mainichi.jp/rss/etc/mainichi-flash.rss', src: '毎日新聞', cat: '主要' },
];

const TECH = [
  { url: 'https://rss.itmedia.co.jp/rss/2.0/aiplus.xml', src: 'ITmedia AI+', cat: 'AI' },
  { url: 'https://rss.itmedia.co.jp/rss/2.0/news_bursts.xml', src: 'ITmedia NEWS', cat: 'IT・ネット' },
  { url: 'https://rss.itmedia.co.jp/rss/2.0/mobile.xml', src: 'ITmedia Mobile', cat: 'スマホ' },
  { url: 'https://rss.itmedia.co.jp/rss/2.0/pcuser.xml', src: 'ITmedia PC USER', cat: 'PC' },
  { url: 'https://pc.watch.impress.co.jp/data/rss/1.0/pcw/feed.rdf', src: 'PC Watch', cat: 'PC' },
  { url: 'https://k-tai.watch.impress.co.jp/data/rss/1.0/ktw/feed.rdf', src: 'ケータイ Watch', cat: 'スマホ' },
  { url: 'https://internet.watch.impress.co.jp/data/rss/1.0/iw/feed.rdf', src: 'INTERNET Watch', cat: 'IT・ネット' },
  { url: 'https://www.publickey1.jp/atom.xml', src: 'Publickey', cat: 'IT・ネット' },
  { url: 'https://news.yahoo.co.jp/rss/topics/it.xml', src: 'Yahoo!ニュース', cat: 'IT・ネット' },
];
const AI_WORDS = /(生成AI|AI|人工知能|ChatGPT|OpenAI|LLM|Gemini|Claude|Copilot|機械学習|ディープラーニング)/;

// ---- 都道府県（気象庁の予報区コード） ----
const PREFS = ['016000','020000','030000','040000','050000','060000','070000','080000','090000','100000',
  '110000','120000','130000','140000','150000','160000','170000','180000','190000','200000','210000','220000',
  '230000','240000','250000','260000','270000','280000','290000','300000','310000','320000','330000','340000',
  '350000','360000','370000','380000','390000','400000','410000','420000','430000','440000','450000','460100','471000'];

// ---- 共通 ----
async function get(url, type = 'text', tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      // 異常に大きいデータは受け取らない（処理が止まる攻撃・事故の対策）
      const body = await r.text();
      if (body.length > MAX_BYTES) throw new Error('too large');
      return type === 'json' ? JSON.parse(body) : body;
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise(r => setTimeout(r, 1500));
    }
  }
}
const decode = s => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&amp;/g, '&');
const strip = s => decode(decode(s || '').replace(/<[^>]*>/g, ' ')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (block, names) => {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    if (m) return m[1];
  }
  return '';
};

function parseFeed(xml) {
  const blocks = xml.slice(0, MAX_BYTES).match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  return blocks.map(b => {
    let link = strip(tag(b, ['link']));
    if (!link) { const m = b.match(/<link[^>]*href="([^"]+)"/i); if (m) link = decode(m[1]); }
    if (!link) { const m = b.match(/rdf:about="([^"]+)"/i); if (m) link = decode(m[1]); }
    const date = strip(tag(b, ['pubDate', 'dc:date', 'published', 'updated']));
    const t = Date.parse(date);
    return {
      t: strip(tag(b, ['title'])).slice(0, 300),
      l: link,
      p: isNaN(t) ? null : new Date(t).toISOString(),
    };
  }).filter(x => x.t && /^https?:\/\/[^\s"'<>]+$/.test(x.l) && x.l.length < 2000);
}

// 読み込めなかった分類は飛ばし、見出しの言葉などの判定だけで続ける
async function loadFilter() {
  const res = await Promise.allSettled(EXCLUDE_FEEDS.map(u => get(u)));
  const listed = res.flatMap(r => r.status === 'fulfilled' ? parseFeed(r.value) : []);
  console.log('除外用の一覧', listed.length, '件', res.filter(r => r.status !== 'fulfilled').map(r => '取得失敗 ' + (r.reason?.message || r.reason)).join(' '));
  return makeFilter(listed);
}

async function collect(feeds, isTech) {
  const seen = new Map();
  const status = [];
  const results = await Promise.allSettled(feeds.map(f => get(f.url)));
  results.forEach((r, i) => {
    const f = feeds[i];
    if (r.status !== 'fulfilled') { status.push({ src: f.src, cat: f.cat, ok: false, err: String(r.reason?.message || r.reason) }); return; }
    const items = parseFeed(r.value);
    let dropped = 0;
    for (const it of items) {
      if (excluded({ ...it, s: f.src })) { dropped++; continue; }
      const key = it.t.replace(/\s/g, '');
      let cat = f.cat;
      if (isTech && cat !== 'AI' && AI_WORDS.test(it.t)) cat = 'AI';
      const prev = seen.get(key);
      if (prev) { if (prev.c === '主要' && cat !== '主要') prev.c = cat; continue; }
      seen.set(key, { ...it, s: f.src, c: cat });
    }
    status.push({ src: f.src, cat: f.cat, ok: true, n: items.length, dropped });
  });
  const all = [...seen.values()].sort((a, b) => (b.p || '').localeCompare(a.p || ''));
  return { updated: new Date().toISOString(), items: all.slice(0, 300), status, all };
}

async function enc(obj) {
  if (!PRIVATE) return JSON.stringify(obj);
  const salt = randomBytes(16), iv = randomBytes(12);
  const base = await wc.subtle.importKey('raw', new TextEncoder().encode(KEY), 'PBKDF2', false, ['deriveKey']);
  const key = await wc.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const data = new Uint8Array(await wc.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj))));
  const b = u => Buffer.from(u).toString('base64');
  return JSON.stringify({ enc: 1, salt: b(salt), iv: b(iv), data: b(data) });
}

async function pool(list, n, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); } }));
  return out;
}

async function weather() {
  await mkdir(`${OUT}/weather`, { recursive: true });
  let ok = 0;
  await pool(PREFS, 4, async code => {
    const base = 'https://www.jma.go.jp/bosai';
    const [fc, ov, wn] = await Promise.allSettled([
      get(`${base}/forecast/data/forecast/${code}.json`, 'json'),
      get(`${base}/forecast/data/overview_forecast/${code}.json`, 'json'),
      get(`${base}/warning/data/warning/${code}.json`, 'json'),
    ]);
    const file = `${OUT}/weather/${code}.json`;
    let old = {};
    try { old = JSON.parse(await readFile(file, 'utf8')); } catch {}
    const data = {
      updated: new Date().toISOString(),
      forecast: fc.status === 'fulfilled' ? fc.value : old.forecast || null,
      overview: ov.status === 'fulfilled' ? ov.value : old.overview || null,
      warning: wn.status === 'fulfilled' ? { reportDatetime: wn.value.reportDatetime, headlineText: wn.value.headlineText, areaTypes: wn.value.areaTypes } : old.warning || null,
    };
    if (fc.status === 'fulfilled') ok++;
    await writeFile(file, JSON.stringify(data));
  });
  return ok;
}

// ---- 都道府県ごとの地域ニュース ----
// 国内ニュース（Yahoo!ニュース）と「地域」から、県名・主な市の名前が入った記事を選ぶ
const PREF_WORDS = [
  ['北海道','札幌','函館','旭川','釧路','帯広'],['青森','八戸','弘前'],['岩手','盛岡'],['宮城','仙台'],['秋田'],['山形'],['福島','郡山','いわき'],
  ['茨城','水戸','つくば'],['栃木','宇都宮'],['群馬','前橋','高崎'],['埼玉','さいたま','川口','川越'],['千葉','船橋','柏市','成田'],['東京','都内','都庁','八王子','町田'],['神奈川','横浜','川崎','相模原','横須賀'],
  ['新潟'],['富山'],['石川県','金沢','能登'],['福井'],['山梨','甲府'],['長野','松本'],['岐阜'],['静岡','浜松'],['愛知','名古屋','豊田'],['三重','四日市','津市'],
  ['滋賀','大津'],['京都府','京都市'],['大阪','堺市'],['兵庫','神戸','姫路','尼崎'],['奈良'],['和歌山'],
  ['鳥取'],['島根','松江','出雲'],['岡山','倉敷'],['広島','福山'],['山口','下関'],['徳島'],['香川','高松'],['愛媛','松山'],['高知'],
  ['福岡','北九州','博多'],['佐賀'],['長崎','佐世保'],['熊本'],['大分'],['宮崎'],['鹿児島'],['沖縄','那覇'],
];
const PREF_NAMES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県',
  '新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県',
  '鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
// Google ニュースは「自分の個人的な利用」に限り表示可のため、合言葉で自分だけが読める時だけ使う
async function googleLocal(name) {
  const q = encodeURIComponent(`"${name}" when:3d`);
  const xml = await get(`https://news.google.com/rss/search?q=${q}&hl=ja&gl=JP&ceid=JP:ja`);
  const out = [];
  for (const b of xml.slice(0, MAX_BYTES).match(/<item[\s>][\s\S]*?<\/item>/gi) || []) {
    const src = strip(tag(b, ['source'])).slice(0, 60);
    let t = strip(tag(b, ['title'])).slice(0, 300);
    if (src && t.endsWith(' - ' + src)) t = t.slice(0, -(src.length + 3));
    const l = strip(tag(b, ['link'])); const d = Date.parse(strip(tag(b, ['pubDate'])));
    if (!t || !/^https?:\/\/[^\s"'<>]+$/.test(l) || l.length > 2000 || excluded({ t, l, s: src })) continue;
    out.push({ t, l, s: src || 'Google ニュース', p: isNaN(d) ? null : new Date(d).toISOString() });
  }
  return out;
}
async function localNews(domestic) {
  await mkdir(`${OUT}/local`, { recursive: true });
  const pool2 = [...domestic];
  const extra = {};
  if (PRIVATE) await pool(PREF_NAMES.map((n, i) => [n, i]), 3, async ([n, i]) => {
    try { extra[i] = await googleLocal(n); } catch (e) { extra[i] = []; }
    await new Promise(r => setTimeout(r, 300));
  });
  let total = 0;
  for (let i = 0; i < PREF_WORDS.length; i++) {
    const seen = new Set(), items = [];
    for (const it of [...pool2, ...(extra[i] || [])]) {
      const t = it.t.replace(/東京都/g, '東京');   // 「東京都」の中の「京都」を京都府と間違えないように
      if (!(extra[i] || []).includes(it) && !PREF_WORDS[i].some(w => t.includes(w))) continue;
      const key = it.t.replace(/\s/g, ''); if (seen.has(key)) continue; seen.add(key);
      items.push({ t: it.t, l: it.l, s: it.s, p: it.p });
    }
    items.sort((a, b) => (b.p || '').localeCompare(a.p || ''));
    total += items.length;
    await writeFile(`${OUT}/local/${i + 1}.json`, await enc({ updated: new Date().toISOString(), items: items.slice(0, 40) }));
  }
  return total;
}

async function trains() {
  try {
    let list;
    try { list = await get('https://tetsudo.rti-giken.jp/free/delay.json', 'json'); }
    catch (e) { console.log('鉄道遅延(https):', e.message, e.cause?.code || ''); list = await get('http://tetsudo.rti-giken.jp/free/delay.json', 'json'); }
    return { updated: new Date().toISOString(), ok: true, items: (Array.isArray(list) ? list : []).slice(0, 500).map(x => ({ name: String(x.name ?? '').slice(0, 100), company: String(x.company ?? '').slice(0, 100), at: Number.isFinite(x.lastupdate_gmt) && x.lastupdate_gmt ? new Date(x.lastupdate_gmt * 1000).toISOString() : null })) };
  } catch (e) {
    return { updated: new Date().toISOString(), ok: false, err: String(e.message || e) + ' ' + (e.cause?.code || ''), items: [] };
  }
}

// ---- イベント（九州・山口・沖縄） ----
// 私的利用に限って使える情報のため、合言葉があるときだけ公開する
async function events() {
  if (!PRIVATE) return '合言葉がないため公開しません';
  console.log('イベント用の公開鍵', publicKeyOf(KEY));
  try {
    const data = cleanEvents(unseal(JSON.parse(await readFile(new URL('../events/sealed.json', import.meta.url), 'utf8')), KEY));
    await writeFile(`${OUT}/events.json`, await enc(data));
    return `${data.events.length}件（${data.date} 時点）、骨董・宝石 ${data.antiques.length}件`;
  } catch (e) { return '読み込み失敗 ' + (e.code || e.message); }
}

await mkdir(OUT, { recursive: true });
const excluded = await loadFilter();
const [news, tech, w, tr] = await Promise.all([collect(PRIVATE ? [...DOMESTIC, ...DOMESTIC_PRIVATE] : DOMESTIC, false), collect(TECH, true), weather(), trains()]);
console.log(PRIVATE ? '合言葉あり：暗号化して公開' : '合言葉なし：公開してよい取得元だけを使用');
const ln = await localNews(news.all);
delete news.all; delete tech.all;
await writeFile(`${OUT}/news.json`, await enc(news));
await writeFile(`${OUT}/tech.json`, await enc(tech));
await writeFile(`${OUT}/trains.json`, JSON.stringify(tr));
console.log('国内', news.items.length, '件'); console.table(news.status);
console.log('技術', tech.items.length, '件'); console.table(tech.status);
console.log('天気', w, '/', PREFS.length, '県');
console.log('地域ニュース 合計', ln, '件');
console.log('鉄道遅延', tr.ok ? tr.items.length + '件' : '取得失敗 ' + tr.err);
console.log('イベント', await events());
