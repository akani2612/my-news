// イベント情報（九州・山口・沖縄）の読み取りと暗号化
// 情報元の利用条件が「私的利用の範囲」のため、公開リポジトリには暗号化したものだけを置く。
// 合言葉（NEWS_KEY）から作る鍵のうち「閉じる鍵」（公開鍵）は公開してよく、「開く鍵」は合言葉を知るGitHub Actionsだけが作れる。
import { pbkdf2Sync, createPrivateKey, createPublicKey, generateKeyPairSync, diffieHellman, hkdfSync, createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export const EVENT_PREFS = ['福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県','山口県'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// ページ内の const 名前=[...]; を、プログラムとして実行せずに文字として読み取る
function readArray(html, name) {
  const m = html.match(new RegExp(`const ${name}=(\\[[\\s\\S]*?\\n\\]);`));
  if (!m) throw new Error(`${name} が見つかりません`);
  const json = m[1]
    .replace(/'((?:[^'\\\n]|\\.)*)'/g, (_, s) => JSON.stringify(s.replace(/\\(.)/g, '$1')))
    .replace(/,(\s*\])/g, '$1');
  return JSON.parse(json);
}
const readDate = (html, name) => (html.match(new RegExp(`const ${name}='(\\d{4}-\\d{2}-\\d{2})'`)) || [])[1] || null;

export function parsePage(html) {
  const row = (a, url) => ({ n: a[0], p: a[1], c: a[2], v: a[3], s: a[4], e: a[5], k: a[6], u: url(a[7]), t: a[8] || '', d: a[9] });
  return cleanEvents({
    date: readDate(html, 'DATA_DATE'), adate: readDate(html, 'A_DATE'),
    events: readArray(html, 'E').map(a => row(a, id => `https://www.walkerplus.com/event/${id}/`)),
    antiques: readArray(html, 'A').map(a => row(a, u => u)),
  });
}

// 決められた形のデータだけを通す
export function cleanEvents(o) {
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const day = v => (typeof v === 'string' && DAY.test(v) ? v : null);
  const rows = (list, kinds, prefs) => (Array.isArray(list) ? list : []).slice(0, 1000).map(x => {
    const r = { n: str(x.n, 200), p: str(x.p, 10), c: str(x.c, 60), v: str(x.v, 200), s: day(x.s), e: day(x.e), k: x.k, u: str(x.u, 500), t: str(x.t, 200) };
    if (Array.isArray(x.d)) r.d = x.d.filter(day).slice(0, 200).sort();
    return r;
  }).filter(r => r.n && r.e && kinds.includes(r.k) && (!prefs || prefs.includes(r.p)) && /^https:\/\/[^\s"'<>]+$/.test(r.u));
  return {
    date: day(o?.date), adate: day(o?.adate),
    events: rows(o?.events, ['i', 'x', 'a', 'f', 'o'], EVENT_PREFS),
    antiques: rows(o?.antiques, ['k', 'j']),
  };
}

const b64 = u => Buffer.from(u).toString('base64');
const un64 = s => Buffer.from(String(s), 'base64');
const pubFrom = s => createPublicKey({ key: un64(s), format: 'der', type: 'spki' });
const pubText = k => b64(k.export({ format: 'der', type: 'spki' }));

function privateFrom(pass) {
  const seed = pbkdf2Sync(pass, 'my-news/events/v1', 600000, 32, 'sha256');
  return createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), seed]), format: 'der', type: 'pkcs8' });
}
export const publicKeyOf = pass => pubText(createPublicKey(privateFrom(pass)));

const aesKey = (privateKey, publicKey, salt) =>
  Buffer.from(hkdfSync('sha256', diffieHellman({ privateKey, publicKey }), salt, 'my-news events', 32));

export function seal(obj, pub) {
  const eph = generateKeyPairSync('x25519'), salt = randomBytes(16), iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', aesKey(eph.privateKey, pubFrom(pub), salt), iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return { v: 1, epk: pubText(eph.publicKey), salt: b64(salt), iv: b64(iv), tag: b64(c.getAuthTag()), data: b64(data) };
}
export function unseal(o, pass) {
  const d = createDecipheriv('aes-256-gcm', aesKey(privateFrom(pass), pubFrom(o.epk), un64(o.salt)), un64(o.iv), { authTagLength: 16 });
  d.setAuthTag(un64(o.tag));
  return JSON.parse(Buffer.concat([d.update(un64(o.data)), d.final()]).toString('utf8'));
}
