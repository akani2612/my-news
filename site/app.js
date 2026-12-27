{
// ===== 基本データ =====
// [県名, 気象庁コード, 地方, 緯度, 経度]（並び順＝都道府県番号）
const PREFS = [
 ['北海道','016000','hokkaido',43.06,141.35],['青森県','020000','tohoku',40.82,140.74],['岩手県','030000','tohoku',39.70,141.15],
 ['宮城県','040000','tohoku',38.27,140.87],['秋田県','050000','tohoku',39.72,140.10],['山形県','060000','tohoku',38.24,140.36],
 ['福島県','070000','tohoku',37.75,140.47],['茨城県','080000','kanto',36.34,140.45],['栃木県','090000','kanto',36.57,139.88],
 ['群馬県','100000','kanto',36.39,139.06],['埼玉県','110000','kanto',35.86,139.65],['千葉県','120000','kanto',35.61,140.12],
 ['東京都','130000','kanto',35.69,139.69],['神奈川県','140000','kanto',35.45,139.64],['新潟県','150000','chubu',37.90,139.02],
 ['富山県','160000','chubu',36.70,137.21],['石川県','170000','chubu',36.59,136.63],['福井県','180000','chubu',36.07,136.22],
 ['山梨県','190000','chubu',35.66,138.57],['長野県','200000','chubu',36.65,138.18],['岐阜県','210000','chubu',35.39,136.72],
 ['静岡県','220000','chubu',34.98,138.38],['愛知県','230000','chubu',35.18,136.91],['三重県','240000','kinki',34.73,136.51],
 ['滋賀県','250000','kinki',35.00,135.87],['京都府','260000','kinki',35.02,135.76],['大阪府','270000','kinki',34.69,135.52],
 ['兵庫県','280000','kinki',34.69,135.18],['奈良県','290000','kinki',34.69,135.83],['和歌山県','300000','kinki',34.23,135.17],
 ['鳥取県','310000','chugoku',35.50,134.24],['島根県','320000','chugoku',35.47,133.05],['岡山県','330000','chugoku',34.66,133.93],
 ['広島県','340000','chugoku',34.40,132.46],['山口県','350000','chugoku',34.19,131.47],['徳島県','360000','shikoku',34.07,134.56],
 ['香川県','370000','shikoku',34.34,134.04],['愛媛県','380000','shikoku',33.84,132.77],['高知県','390000','shikoku',33.56,133.53],
 ['福岡県','400000','kyushu',33.61,130.42],['佐賀県','410000','kyushu',33.25,130.30],['長崎県','420000','kyushu',32.74,129.87],
 ['熊本県','430000','kyushu',32.79,130.74],['大分県','440000','kyushu',33.24,131.61],['宮崎県','450000','kyushu',31.91,131.42],
 ['鹿児島県','460100','kyushu',31.56,130.56],['沖縄県','471000','okinawa',26.21,127.68],
];
// 鉄道会社と地方の対応（遅延情報を地域で絞るため）
const RAIL = {
 hokkaido:['JR北海道','札幌市'],
 tohoku:['JR東日本','仙台市','IGR','青い森','三陸','阿武隈','福島交通','会津','山形鉄道','秋田内陸'],
 kanto:['JR東日本','東京メトロ','都営','東急','小田急','京王','西武','東武','京成','京急','相鉄','相模鉄道','りんかい','ゆりかもめ','つくばエクスプレス','首都圏新都市','横浜','みなとみらい','埼玉高速','東葉','北総','多摩モノレール','東京モノレール','江ノ電','江ノ島','湘南モノレール','関東鉄道','上信','上毛','秩父','新京成','千葉都市','いすみ','小湊','銚子','ひたちなか','真岡','わたらせ','野岩','流鉄','日暮里','金沢シーサイド','伊豆箱根'],
 chubu:['JR東海','JR東日本','JR西日本','名鉄','名古屋鉄道','名古屋市','あおなみ','リニモ','近鉄','静岡鉄道','遠州','伊豆急','富士急','しなの','長野電鉄','アルピコ','上田電鉄','えちごトキめき','北越急行','あいの風','IRいしかわ','ハピラインふくい','富山地方','富山ライトレール','万葉線','北陸鉄道','福井鉄道','えちぜん','長良川','樽見','明知','愛知環状','豊橋','天竜浜名湖','大井川','岳南','養老','三岐','伊勢'],
 kinki:['JR西日本','JR東海','近鉄','近畿日本','阪急','阪神','京阪','南海','大阪メトロ','Osaka Metro','大阪市','京都市','神戸市','山陽電','神戸電鉄','能勢','北大阪','泉北','大阪モノレール','叡山','嵐電','京福','叡電','北神','ポートライナー','六甲','和歌山電','紀州','近江鉄道','信楽','北近畿','京都丹後','伊賀','伊勢','三岐','水間'],
 chugoku:['JR西日本','広島電鉄','アストラム','広島高速','岡山電','井原','智頭','若桜','一畑','水島','錦川'],
 shikoku:['JR四国','伊予鉄','ことでん','高松琴平','土佐','阿佐海岸','とさでん'],
 kyushu:['JR九州','西鉄','西日本鉄道','福岡市','北九州','筑豊','平成筑豊','甘木','松浦','島原','長崎電気','熊本電','熊本市','肥薩','南阿蘇','くま川','鹿児島市'],
 okinawa:['ゆいレール','沖縄都市'],
};
const NEXCO = {
 hokkaido:['NEXCO東日本','https://www.e-nexco.co.jp/'],tohoku:['NEXCO東日本','https://www.e-nexco.co.jp/'],kanto:['NEXCO東日本','https://www.e-nexco.co.jp/'],
 chubu:['NEXCO中日本','https://www.c-nexco.co.jp/'],kinki:['NEXCO西日本','https://www.w-nexco.co.jp/'],chugoku:['NEXCO西日本','https://www.w-nexco.co.jp/'],
 shikoku:['NEXCO西日本','https://www.w-nexco.co.jp/'],kyushu:['NEXCO西日本','https://www.w-nexco.co.jp/'],okinawa:['NEXCO西日本','https://www.w-nexco.co.jp/'],
};
// 気象庁の警報・注意報コード
const WARN = {'02':'暴風雪警報','03':'大雨警報','04':'洪水警報','05':'暴風警報','06':'大雪警報','07':'波浪警報','08':'高潮警報',
 '10':'大雨注意報','12':'大雪注意報','13':'風雪注意報','14':'雷注意報','15':'強風注意報','16':'波浪注意報','17':'融雪注意報',
 '18':'洪水注意報','19':'高潮注意報','20':'濃霧注意報','21':'乾燥注意報','22':'なだれ注意報','23':'低温注意報','24':'霜注意報',
 '25':'着氷注意報','26':'着雪注意報','27':'その他の注意報','32':'暴風雪特別警報','33':'大雨特別警報','35':'暴風特別警報',
 '36':'大雪特別警報','37':'波浪特別警報','38':'高潮特別警報'};
const NEWS_CATS = ['主要','社会','政治','経済','科学・医療','地域'];
const TECH_CATS = ['AI','スマホ','PC','IT・ネット'];
const ACCENTS = [['#1f4e9c','藍'],['#c0392b','朱'],['#1e7a55','緑'],['#6b4fa0','紫'],['#c46a12','橙'],['#0f7c8c','青緑'],['#333a40','墨']];
const TABS = ['news','local','events','tech','settings'];
const START_TABS = TABS.filter(t => t !== 'settings');
const DEFAULTS = {start:'news',theme:'auto',size:16,font:'sans',accent:'#1f4e9c',refresh:15,dim:true,summary:true,newtab:true,count:20,hideNews:[],hideTech:[],mute:''};
const WD = '日月火水木金土';

// ===== 保存まわり =====
// 保存された設定は書き換えられている可能性もあるため、決められた値以外は使わない
function clean(o){
  o = (o && typeof o === 'object') ? o : {};
  const pick = (v, list, d) => list.includes(v) ? v : d;
  const num = (v, lo, hi, d) => Number.isInteger(v) && v >= lo && v <= hi ? v : d;
  const arr = (v, list) => Array.isArray(v) ? v.filter(x => list.includes(x)) : [];
  return {
    start: pick(o.start, START_TABS, DEFAULTS.start),
    theme: pick(o.theme, ['auto','light','dark'], DEFAULTS.theme),
    size: num(o.size, 13, 24, DEFAULTS.size),
    font: pick(o.font, ['sans','ud','round','serif'], DEFAULTS.font),
    accent: pick(o.accent, ACCENTS.map(x => x[0]), DEFAULTS.accent),
    refresh: pick(o.refresh, [0,5,10,15,30,60], DEFAULTS.refresh),
    dim: typeof o.dim === 'boolean' ? o.dim : DEFAULTS.dim,
    summary: typeof o.summary === 'boolean' ? o.summary : DEFAULTS.summary,
    newtab: typeof o.newtab === 'boolean' ? o.newtab : DEFAULTS.newtab,
    count: pick(o.count, [10,20,30,50,100], DEFAULTS.count),
    hideNews: arr(o.hideNews, NEWS_CATS), hideTech: arr(o.hideTech, TECH_CATS),
    mute: typeof o.mute === 'string' ? o.mute.slice(0, 1000) : '',
  };
}
const safeUrl = u => { try{ const x = new URL(u); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : null; }catch(e){ return null; } };
const store = {
  get(k, d){ try{ const v = localStorage.getItem('mynews.'+k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('mynews.'+k, JSON.stringify(v)); }catch(e){} },
};
// ホーム画面に追加したときの引き継ぎデータ（?c=…）。この端末側にまだ保存がないときだけ使う
const carry = (() => { try{
  const c = new URLSearchParams(location.search).get('c'); if(!c) return null;
  const bin = atob(c.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))));
}catch(e){ return null; } })();
if(carry){
  if(store.get('settings', null) == null && carry.s) store.set('settings', clean(carry.s));
  if(store.get('pref', null) == null && Number.isInteger(carry.p) && carry.p >= 1 && carry.p <= 47) store.set('pref', carry.p);
  if(store.get('evpref', null) == null && typeof carry.e === 'string') store.set('evpref', carry.e.slice(0, 10));
}
let S = clean(store.get('settings', {}));
let readSet = new Set((a => Array.isArray(a) ? a.filter(x => typeof x === 'string') : [])(store.get('read', [])));
let pref = store.get('pref', null); if(!(Number.isInteger(pref) && pref >= 1 && pref <= 47)) pref = null;
const saveS = () => store.set('settings', S);
const markRead = url => { readSet.add(url); const a = [...readSet].slice(-1500); readSet = new Set(a); store.set('read', a); };

// ===== 小道具 =====
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const md = d => `${d.getMonth()+1}/${d.getDate()}`;
function ago(iso){
  if(!iso) return '';
  const d = new Date(iso), m = Math.round((Date.now() - d) / 60000);
  if(m < 1) return 'たった今'; if(m < 60) return m + '分前'; if(m < 60*24) return Math.floor(m/60) + '時間前';
  return `${md(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function hm(iso){ const d = new Date(iso); return `${md(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function toast(t){ const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 1800); }
// 合言葉で鍵がかかったデータを開く（合言葉はこの端末にだけ保存）
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const keyCache = {};
async function decrypt(o, pass){
  const k = pass + '|' + o.salt;
  if(!keyCache[k]){
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    keyCache[k] = await crypto.subtle.deriveKey({name:'PBKDF2', salt:b64(o.salt), iterations:200000, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, ['decrypt']);
  }
  const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv:b64(o.iv)}, keyCache[k], b64(o.data));
  return JSON.parse(new TextDecoder().decode(plain));
}
let locked = false;
async function load(path){
  const r = await fetch(path + '?t=' + Date.now(), {cache:'no-store'}); if(!r.ok) throw new Error(r.status);
  const o = await r.json();
  if(!o || o.enc !== 1) return o;
  const pass = store.get('key', '');
  if(pass){ try{ const v = await decrypt(o, pass); setLocked(false); return v; }catch(e){} }
  setLocked(true); throw new Error('locked');
}
function setLocked(v){ locked = v; $('lock').hidden = !v; }
$('lock').addEventListener('submit', async e => {
  e.preventDefault();
  const pass = $('lock-key').value; if(!pass) return;
  $('lock-msg').textContent = '確認中…';
  try{
    const r = await fetch('data/news.json?t=' + Date.now(), {cache:'no-store'}); const o = await r.json();
    if(o.enc === 1) await decrypt(o, pass);
    store.set('key', pass); $('lock-key').value = ''; $('lock-msg').textContent = ''; setLocked(false); toast('開きました'); refreshAll();
  }catch(err){ $('lock-msg').textContent = '合言葉が違います。もう一度入力してください。'; }
});

// 天気アイコン（気象庁の天気コードの先頭の数字：1晴 2曇 3雨 4雪）
function icon(code){
  const k = String(code || '')[0];
  if(k === '1') return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="13" fill="#f5a623"/><g stroke="#f5a623" stroke-width="4" stroke-linecap="round"><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13.6 13.6l5.6 5.6M44.8 44.8l5.6 5.6M13.6 50.4l5.6-5.6M44.8 19.2l5.6-5.6"/></g></svg>';
  const cloud = '<path d="M18 46h30a10 10 0 0 0 0-20 14 14 0 0 0-27-3 11 11 0 0 0-3 23z" fill="#9aa5b1"/>';
  if(k === '2') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloud}</svg>`;
  if(k === '3') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloud.replace('46','40').replace('9aa5b1','7d8a97')}<g stroke="#2a7ad1" stroke-width="4" stroke-linecap="round"><path d="M22 46l-3 8M33 46l-3 8M44 46l-3 8"/></g></svg>`;
  if(k === '4') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloud.replace('46','40')}<g fill="#5aa9e6"><circle cx="20" cy="51" r="3.5"/><circle cx="32" cy="55" r="3.5"/><circle cx="44" cy="51" r="3.5"/></g></svg>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloud}</svg>`;
}

// ===== 見た目の反映 =====
const fontsLoaded = {};
function applyLook(){
  const r = document.documentElement;
  if(S.theme === 'auto') delete r.dataset.theme; else r.dataset.theme = S.theme;
  r.style.setProperty('--accent', S.accent);
  r.style.setProperty('--fs', S.size + 'px');
  r.dataset.font = S.font;
  document.querySelector('meta[name=theme-color]').content = S.accent;
  const gf = {ud:'BIZ+UDPGothic:wght@400;700', round:'M+PLUS+Rounded+1c:wght@400;700;800'}[S.font];
  if(gf && !fontsLoaded[S.font]){
    fontsLoaded[S.font] = 1;
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${gf}&display=swap`; document.head.appendChild(l);
  }
}

// ===== ニュース一覧（国内・技術で共通） =====
function makeFeed(key, file, cats, hideKey){
  const st = {data:null, chip:'すべて', shown:S.count, err:null};
  const list = $(key + '-list'), meta = $(key + '-meta'), more = $(key + '-more'), chips = $(key + '-chips');
  function visibleCats(){ return cats.filter(c => !S[hideKey].includes(c)); }
  function renderChips(){
    const have = new Set((st.data && st.data.items || []).map(it => it.c));
    const cs = ['すべて', ...visibleCats().filter(c => !st.data || have.has(c))];
    if(!cs.includes(st.chip)) st.chip = 'すべて';
    chips.innerHTML = cs.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === st.chip}">${esc(c)}</button>`).join('');
  }
  function items(){
    if(!st.data) return [];
    const mute = S.mute.split(/[、,，\n]/).map(s => s.trim()).filter(Boolean);
    const vc = visibleCats();
    return st.data.items.filter(it => it && typeof it.t === 'string' && (it.l = safeUrl(it.l)) &&
      vc.includes(it.c) && (st.chip === 'すべて' || it.c === st.chip) && !mute.some(w => it.t.includes(w)));
  }
  function render(){
    renderChips();
    if(st.err && !st.data){ meta.textContent = locked ? '上で合言葉を入力すると表示されます。' : 'ニュースを読み込めませんでした。少し待ってから「更新」を押してください。'; list.innerHTML = ''; return; }
    if(!st.data){ return; }
    meta.textContent = `${hm(st.data.updated)} 時点の情報`;
    const all = items(), arr = all.slice(0, st.shown);
    const tgt = S.newtab ? ' target="_blank" rel="noopener noreferrer"' : ' rel="noreferrer"';
    list.innerHTML = arr.length ? arr.map(it => {
      const isNew = it.p && Date.now() - new Date(it.p) < 3600e3 && !readSet.has(it.l);
      const cls = [S.dim && readSet.has(it.l) ? 'read' : '', isNew ? 'new' : ''].join(' ').trim();
      return `<li class="${cls}"><a href="${esc(it.l)}"${tgt} data-url="${esc(it.l)}">`
        + `<span class="t">${esc(it.t)}</span>`
        + (S.summary && it.d ? `<span class="d">${esc(it.d)}</span>` : '')
        + `<span class="m"><span class="c">${esc(it.c)}</span><span>${esc(it.s)}</span><span>${esc(ago(it.p))}</span></span></a></li>`;
    }).join('') : '<li class="empty">表示できる記事がありません。設定でカテゴリやキーワードを確認してください。</li>';
    more.hidden = all.length <= st.shown;
  }
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; st.chip = b.dataset.c; st.shown = S.count; render(); });
  list.addEventListener('click', e => { const a = e.target.closest('a[data-url]'); if(!a) return; markRead(a.dataset.url); setTimeout(render, 300); });
  more.addEventListener('click', () => { st.shown += S.count; render(); });
  async function refresh(){
    try{ st.data = await load('data/' + file); st.err = null; }catch(e){ st.err = e; }
    render();
  }
  return {refresh, render, reset(){ st.shown = S.count; }};
}
const newsFeed = makeFeed('news', 'news.json', NEWS_CATS, 'hideNews');
const techFeed = makeFeed('tech', 'tech.json', TECH_CATS, 'hideTech');

// ===== 地域（天気・交通） =====
let wxCache = {}, trainCache = null, localNews = {}, localAll = false;
function prefSelect(){
  $('pref').innerHTML = '<option value="">選んでください</option>' + PREFS.map((p, i) => `<option value="${i+1}">${p[0]}</option>`).join('');
  $('pref').value = pref || '';
}
// 気象庁の時刻（日本時間の文字列）から、日付と時をそのまま取り出す
const jd = t => { const m = String(t).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2})/); return m ? Object.assign(new Date(+m[1], m[2]-1, +m[3]), {h:+m[4]}) : new Date(t); };
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const todayJ = () => { const n = new Date(Date.now() + (9*60 + new Date().getTimezoneOffset()) * 60000); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
function parseWeather(d){
  const out = {days:[], pops:[], week:[], area:'', city:''};
  const f = d && d.forecast; if(!Array.isArray(f) || !f[0]) return out;
  const t0 = f[0].timeSeries || [];
  if(t0[0]){
    const a = t0[0].areas[0]; out.area = a.area.name;
    t0[0].timeDefines.forEach((t, i) => out.days.push({date:jd(t), code:a.weatherCodes?.[i], text:a.weathers?.[i], wind:a.winds?.[i]}));
  }
  if(t0[1]){ const a = t0[1].areas[0]; out.pops = t0[1].timeDefines.map((t, i) => ({t:jd(t), v:a.pops[i]})); }
  if(t0[2]){
    const a = t0[2].areas[0]; out.city = a.area.name;
    t0[2].timeDefines.forEach((t, i) => {
      const dt = jd(t), v = a.temps[i];
      const day = out.days.find(x => sameDay(x.date, dt)); if(!day || v === '' || v == null) return;
      if(dt.h === 0) day.lo = v; else day.hi = v;
    });
    // 夜中は発表済みの予報に「昨日」が残るため、今日より前の日は除く
    out.days = out.days.filter(x => x.date >= todayJ());
    out.days.forEach(x => { if(x.lo != null && x.lo === x.hi && sameDay(x.date, todayJ())) delete x.lo; });
  }
  const w = f[1] && f[1].timeSeries;
  if(w && w[0]){
    const a = w[0].areas[0], tt = w[1] && w[1].areas[0];
    w[0].timeDefines.forEach((t, i) => out.week.push({date:jd(t), code:a.weatherCodes[i], pop:a.pops?.[i], lo:tt?.tempsMin?.[i], hi:tt?.tempsMax?.[i]}));
    // 週間予報の1日目は気温が空のことがあるので、詳しい予報で補う
    out.week.forEach(x => { const d0 = out.days.find(y => sameDay(y.date, x.date)); if(d0){ if(!x.hi) x.hi = d0.hi; if(!x.lo) x.lo = d0.lo; } });
  }
  return out;
}
function parseWarnings(d){
  const w = d && d.warning; if(!w || !w.areaTypes) return null;
  const act = new Map();
  (w.areaTypes[0]?.areas || []).forEach(a => (a.warnings || []).forEach(x => {
    if(!x.code || x.status === '解除' || x.status === '発表警報・注意報はなし') return;
    act.set(x.code, (WARN[x.code] || `警報・注意報（コード${x.code}）`));
  }));
  return {head:w.headlineText || '', list:[...act.entries()], at:w.reportDatetime};
}
async function renderLocal(){
  const body = $('local-body');
  if(!pref){ $('local-title').textContent = '地域の天気と交通'; body.innerHTML = '<div class="card"><p>右上から都道府県を選んでください。選んだ県は保存され、次回も自動で表示されます。</p></div>'; return; }
  const [name, code, region, lat, lon] = PREFS[pref - 1];
  $('local-title').textContent = `${name}の天気と交通`;
  if(!wxCache[code]) body.innerHTML = '<p class="meta">読み込み中…</p>';
  try{ wxCache[code] = await load(`data/weather/${code}.json`); }catch(e){}
  try{ trainCache = await load('data/trains.json'); }catch(e){}
  try{ localNews[pref] = await load(`data/local/${pref}.json`); }catch(e){}
  const d = wxCache[code], w = parseWeather(d), wn = parseWarnings(d);
  let h = '';

  // 警報・注意報
  if(wn && wn.list.length){
    const isWarn = wn.list.some(([c, n]) => /警報/.test(n));
    h += `<div class="alert ${isWarn ? '' : 'caution'}"><b>${isWarn ? '警報が出ています' : '注意報が出ています'}</b>`
      + `<div class="tagrow">${wn.list.map(([c, n]) => `<span class="tag ${/警報/.test(n) ? '' : 'caution'}">${esc(n)}</span>`).join('')}</div>`
      + (wn.head ? `<p class="note mt">${esc(wn.head)}</p>` : '') + '</div>';
  }else if(wn){ h += '<p class="note">現在、警報・注意報は出ていません。</p>'; }

  // 天気
  h += '<div class="grid mt">';
  if(w.days.length){
    h += w.days.slice(0, 2).map((x, i) => `<div class="card"><h2>${sameDay(x.date, todayJ()) ? '今日' : sameDay(x.date, new Date(todayJ().getTime() + 864e5)) ? '明日' : ''} ${md(x.date)}(${WD[x.date.getDay()]}) <span class="meta">${esc(w.area)}</span></h2>`
      + `<div class="wx-now">${icon(x.code)}<div><div class="big">${esc((x.text || '').replace(/　/g, ' '))}</div>`
      + `<div class="temps">${x.hi != null ? `<span class="hi">${esc(x.hi)}℃</span>` : ''}${x.hi != null && x.lo != null ? ' / ' : ''}${x.lo != null ? `<span class="lo">${esc(x.lo)}℃</span>` : ''} <span class="meta">${esc(w.city)}</span></div></div></div>`
      + (i === 0 && w.pops.length ? `<div class="pops">${w.pops.slice(0, 4).map(p => `<div>${pad(p.t.h)}時〜<b>${esc(p.v)}%</b></div>`).join('')}</div><p class="note mt">降水確率</p>` : '')
      + (x.wind ? `<p class="note mt">風：${esc(x.wind.replace(/　/g, ' '))}</p>` : '') + '</div>').join('');
  }else{
    h += '<div class="card"><p>天気予報を読み込めませんでした。</p></div>';
  }
  h += '</div>';
  if(w.week.length){
    h += `<div class="card"><h2>週間予報</h2><div class="week">${w.week.slice(0, 7).map(x => `<div>${md(x.date)}<br>(${WD[x.date.getDay()]})${icon(x.code)}`
      + `<span class="hi">${x.hi ? esc(x.hi) : '-'}</span>/<span class="lo">${x.lo ? esc(x.lo) : '-'}</span><br><span class="meta">${x.pop ? esc(x.pop) + '%' : ''}</span></div>`).join('')}</div></div>`;
  }
  // 地域のニュース
  {
    const ln = localNews[pref];
    const mute = S.mute.split(/[、,，\n]/).map(s => s.trim()).filter(Boolean);
    const arr = ln && Array.isArray(ln.items) ? ln.items.filter(it => it && typeof it.t === 'string' && (it.l = safeUrl(it.l)) && !mute.some(w => it.t.includes(w))) : [];
    const shown = localAll ? arr : arr.slice(0, 10);
    const tgt = S.newtab ? ' target="_blank" rel="noopener noreferrer"' : ' rel="noreferrer"';
    h += `<div class="card"><h2>${esc(name)}のニュース</h2>`;
    h += arr.length ? `<ol class="list" id="local-list">${shown.map(it => `<li class="${S.dim && readSet.has(it.l) ? 'read' : ''}"><a href="${esc(it.l)}"${tgt} data-url="${esc(it.l)}"><span class="t">${esc(it.t)}</span><span class="m"><span>${esc(it.s)}</span><span>${esc(ago(it.p))}</span></span></a></li>`).join('')}</ol>`
      + (arr.length > shown.length ? '<button class="more" id="local-more" type="button">もっと見る</button>' : '')
      + `<p class="note mt">${esc(hm(ln.updated))} 時点・国内ニュースの中から、この県に関係する記事を表示しています（芸能・スポーツは除外）</p>`
      : '<p>この県のニュースはまだありません。少し待ってから「更新」を押してください。</p>';
    h += '</div>';
  }

  if(d && d.overview && d.overview.text){
    h += `<div class="card"><details><summary>気象庁の解説を読む（${esc(hm(d.overview.reportDatetime))} 発表）</summary><p class="overview">${esc(d.overview.text)}</p></details></div>`;
  }

  // 交通：鉄道
  // 取得元につながらないときは、この欄ごと出さずに下のリンクで確認してもらう
  if(trainCache && trainCache.ok){
    h += '<div class="card"><h2>鉄道の遅延</h2>';
    const keys = RAIL[region] || [];
    const mine = trainCache.items.filter(t => keys.some(k => (t.company || '').includes(k) || (t.name || '').includes(k)));
    const li = arr => `<ul class="delays">${arr.map(t => `<li><span>${esc(t.name)}<span class="meta">（${esc(t.company)}）</span></span><span>${t.at ? esc(ago(t.at)) : ''}</span></li>`).join('')}</ul>`;
    h += mine.length ? `<p class="note">この地方の鉄道会社で遅延が出ている路線</p>${li(mine)}` : '<p>この地方の鉄道会社では、遅延の情報は出ていません。</p>';
    if(trainCache.items.length) h += `<details><summary>全国の遅延（${trainCache.items.length}路線）</summary>${li(trainCache.items)}</details>`;
    h += `<p class="note">${esc(hm(trainCache.updated))} 時点。路線の詳細や運休は下のリンクで確認できます。</p></div>`;
  }

  // 交通：リンク
  const nx = NEXCO[region];
  const links = [
    ['電車の運行情報', 'Yahoo!路線情報（' + name + '）', `https://transit.yahoo.co.jp/diainfo/pref/${pref}`],
    ['道路の渋滞（地図）', 'Googleマップの交通状況', `https://www.google.com/maps/@${lat},${lon},11z/data=!5m1!1e1`],
    ['道路交通情報', '日本道路交通情報センター（JARTIC）', 'https://www.jartic.or.jp/'],
    ['高速道路', nx[0], nx[1]],
    ['通行止め・規制', '国土交通省 道路情報提供システム', 'https://www.road-info-prvs.mlit.go.jp/roadinfo/pc/'],
    ['天気の詳細', '気象庁（' + name + '）', `https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=${code}`],
  ];
  h += `<div class="card"><h2>交通情報・天気の詳細リンク</h2><div class="links">${links.map(l => `<a href="${esc(l[2])}" target="_blank" rel="noopener noreferrer">${esc(l[0])}<small>${esc(l[1])}</small></a>`).join('')}</div></div>`;
  body.innerHTML = h;
  const lm = $('local-more'); if(lm) lm.addEventListener('click', () => { localAll = true; renderLocal(); });
  const ll = $('local-list'); if(ll) ll.addEventListener('click', e => { const x = e.target.closest('a[data-url]'); if(x){ markRead(x.dataset.url); setTimeout(() => x.parentElement.classList.toggle('read', S.dim), 300); } });
}

// ===== イベント（九州・山口・沖縄） =====
// [県名, ウォーカープラスの地域コード]
const EV_PREFS = [['福岡県','ar1040'],['佐賀県','ar1041'],['長崎県','ar1042'],['熊本県','ar1043'],['大分県','ar1044'],['宮崎県','ar1045'],['鹿児島県','ar1046'],['沖縄県','ar1047'],['山口県','ar0835']];
const EV_KINDS = {i:'イルミネーション',x:'クリスマスマーケット',a:'展覧会・体験',f:'グルメ',o:'お祭り・そのほか'};
const ANTQ_KINDS = {k:'骨董・アンティーク',j:'宝石・鉱物'};
const EV_CODES = Object.fromEntries(EV_PREFS);
let evData = null, evErr = false, evCat = '';
// 選んだ県。まだ選んでいなければ、地域タブの県（9県のどれかのとき）か福岡県
function evPref(){
  const v = store.get('evpref', null);
  if(v === 'all' || v === 'antq' || Object.hasOwn(EV_CODES, v)) return v;
  const mine = pref && PREFS[pref - 1][0];
  return Object.hasOwn(EV_CODES, mine) ? mine : '福岡県';
}
// 日本時間の今日（YYYY-MM-DD）と時刻
function nowJ(){
  const n = new Date(Date.now() + 9 * 3600e3);
  return {day:n.toISOString().slice(0, 10), hour:n.getUTCHours(), wd:n.getUTCDay()};
}
const dayNum = d => Date.parse(d + 'T00:00:00Z') / 864e5;
async function refreshEvents(){
  try{ const d = await load('data/events.json'); if(!Array.isArray(d.events) || !Array.isArray(d.antiques)) throw new Error('format'); evData = d; evErr = false; }
  catch(e){ evErr = true; }
  renderEvents();
}
function renderEvents(){
  const {day:today, hour, wd} = nowJ(), tN = dayNum(today), year = today.slice(0, 4);
  const fmt = d => `${d.slice(0, 4) !== year ? +d.slice(0, 4) + '年' : ''}${+d.slice(5, 7)}月${+d.slice(8)}日`;
  $('ev-cal').className = 'ev-cal' + (wd === 0 ? ' sun' : wd === 6 ? ' sat' : '');
  $('ev-cal').innerHTML = `<span>${+year}年${+today.slice(5, 7)}月</span><b>${+today.slice(8)}</b><span>${WD[wd]}曜日</span>`;
  const ready = !!evData;
  ['ev-prefs','ev-links','ev-title','ev-note','ev-chips','ev-list','ev-credit'].forEach(id => { $(id).hidden = !ready; });
  if(!ready){
    $('ev-night').hidden = true;
    $('ev-meta').textContent = !evErr ? '読み込み中…' : locked ? '上で合言葉を入力すると表示されます。' : 'イベントを読み込めませんでした。少し待ってから「更新」を押してください。';
    return;
  }
  const sel = evPref(), antq = sel === 'antq', night = hour >= 16 || hour < 2;
  const open = x => (!x.s || x.s <= today) && x.e >= today && (!x.d || x.d.includes(today));
  const todays = evData.events.filter(open);
  // 骨董・宝石は、これから先の予定を次の開催日が近い順に
  const next = x => x.d ? x.d.find(d => d >= today) : x.e < today ? undefined : x.s > today ? x.s : today;
  const coming = evData.antiques.map(x => ({...x, nx:next(x)})).filter(x => x.nx).sort((a, b) => a.nx.localeCompare(b.nx));

  const when = antq ? evData.adate : evData.date;
  $('ev-meta').textContent = when ? `${fmt(when)}に集めた情報` : '';
  const btns = [...EV_PREFS.map(([n]) => [n, n.replace(/県$/, ''), todays.filter(x => x.p === n).length]), ['all', '9県すべて', todays.length], ['antq', '骨董・宝石', coming.length]];
  $('ev-prefs').innerHTML = btns.map(([v, l, n]) => `<button type="button" data-p="${esc(v)}" aria-pressed="${v === sel}">${esc(l)}<small>${v === 'antq' ? '全国' : ''}${n}件</small></button>`).join('');

  const area = sel === 'all' ? '九州・沖縄' : sel, md4 = today.slice(5).replace('-', '');
  const links = antq ? [['全国の骨董市・蚤の市をもっと見る', 'ふむふむJP', 'https://fmfm.jp/event/antique']]
    : [[`${area}の今日のイベントをすべて見る`, 'ウォーカープラス', `https://www.walkerplus.com/event_list/today/${sel === 'all' ? 'ar1000' : EV_CODES[sel]}/`],
       ['今夜見られるイルミネーション', 'ウォーカープラス（全国）', `https://illumi.walkerplus.com/calendar/${md4}/`]];
  $('ev-links').innerHTML = links.map(l => `<a href="${esc(l[2])}" target="_blank" rel="noopener noreferrer">${esc(l[0])}<small>${esc(l[1])}</small></a>`).join('');

  // 今日始まるもの → 7日以内に終わるもの → そのほか。夜は明かりのイベントを先に
  const rank = x => (x.s === today ? 0 : dayNum(x.e) - tN <= 7 ? 1 : 2) + (night && x.k !== 'i' && x.k !== 'x' ? 3 : 0);
  const list = antq ? coming : todays.filter(x => sel === 'all' || x.p === sel).sort((a, b) =>
    rank(a) - rank(b) || (sel === 'all' ? (b.p === '福岡県') - (a.p === '福岡県') : 0) || a.e.localeCompare(b.e));
  const kinds = antq ? {...ANTQ_KINDS, q:'九州・山口・沖縄'} : EV_KINDS;
  const inCat = (x, k) => k === 'q' ? Object.hasOwn(EV_CODES, x.p) : x.k === k;
  const cats = Object.keys(kinds).map(k => [k, kinds[k], list.filter(x => inCat(x, k)).length]).filter(c => c[2]);
  if(!cats.some(c => c[0] === evCat)) evCat = '';
  $('ev-chips').innerHTML = [['', 'すべて', list.length], ...cats].map(([k, l, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === evCat}">${esc(l)} ${n}</button>`).join('');

  $('ev-title').textContent = antq ? '全国の骨董・アンティーク・宝石の販売イベント' : `${sel === 'all' ? '九州・山口・沖縄' : sel}のピックアップ`;
  $('ev-note').textContent = !list.length ? '' : antq ? `今日から先の予定 ${list.length}件。近い順です。` : `今日開いているもの ${list.length}件。今日から始まるものと、もうすぐ終わるものが上です。`;
  $('ev-night').hidden = antq || !night || !list.some(x => x.k === 'i' || x.k === 'x');

  const badge = x => {
    if(antq){ const n = dayNum(x.nx) - tN; return n === 0 ? ['今日開催'] : n <= 7 ? [`${n}日後`, 1] : null; }
    if(x.s === today && x.e === today) return ['今日だけ'];
    if(x.d) return ['今日開催'];
    if(x.s === today) return ['今日から'];
    if(x.e === today) return ['今日まで'];
    const n = dayNum(x.e) - tN; return n <= 7 ? [`あと${n}日`, 1] : null;
  };
  const period = x => x.d ? '開催日 ' + x.d.filter(d => d >= today).map(fmt).join('・') : x.s === x.e ? fmt(x.s) : `${x.s ? fmt(x.s) : ''}〜${fmt(x.e)}`;
  const tgt = S.newtab ? ' target="_blank" rel="noopener noreferrer"' : ' rel="noreferrer"';
  const shown = evCat ? list.filter(x => inCat(x, evCat)) : list;
  $('ev-list').innerHTML = shown.map(x => {
    const url = safeUrl(x.u), b = badge(x); if(!url) return '';
    return `<li class="k-${esc(x.k)}"><a href="${esc(url)}"${tgt}>${esc(x.n)}</a>`
      + `<p>${antq || sel === 'all' ? esc(x.p) + ' ' : ''}${esc(x.c)}・${esc(x.v)}</p>`
      + `<div class="ev-when">${b ? `<b class="${b[1] ? 'soon' : ''}">${b[0]}</b>` : ''}<span>${esc(period(x))}${x.t ? '　' + esc(x.t) : ''}</span><span class="ev-kind">${esc(EV_KINDS[x.k] || ANTQ_KINDS[x.k])}</span></div></li>`;
  }).join('') || `<li class="empty">${antq ? '今日から先の予定' : 'この県のピックアップ'}は、いまはありません。上のリンクから探せます。</li>`;
}
$('ev-prefs').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; store.set('evpref', b.dataset.p); evCat = ''; renderEvents(); });
$('ev-chips').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; evCat = b.dataset.k; renderEvents(); });

// ヘッダーに今日の日付と保存した県の天気
function renderToday(){
  const n = new Date(); let t = `${n.getMonth()+1}月${n.getDate()}日(${WD[n.getDay()]})`;
  if(pref){ const p = PREFS[pref - 1], w = parseWeather(wxCache[p[1]]), x = w.days[0];
    if(x) t += `　${p[0].replace(/[都府県]$/, '')} ${(x.text || '').split(/\s|　/)[0]}${x.hi != null ? ' ' + x.hi + '℃' : ''}`; }
  $('today').textContent = t;
}

// ===== 設定画面 =====
const TIPS = [
  ['スマホ', [
    'ホーム画面に追加すると、アプリのようにワンタップで開けます。iPhoneはSafariの共有ボタン→「ホーム画面に追加」、Androidは Chrome のメニュー→「ホーム画面に追加」。',
    '文字が小さいときは、この設定の「文字の大きさ」を上げると、このサイトだけ大きくできます。',
    '夜はダークモードにすると目が疲れにくく、有機ELの機種では電池の節約にもなります。',
    'iPhoneは「設定→画面表示と明るさ→ダーク」を「自動」に、Androidは「設定→ディスプレイ→ダークテーマ」で、夜だけ暗くできます。このサイトの「自動」はその設定に合わせます。',
    '記事を後で読みたいときは、記事を開いて共有ボタン→「リーディングリストに追加」（iPhone）や「ブックマーク」に入れておくと便利です。',
  ]],
  ['PC', [
    'ブラウザのブックマークバーに登録しておくと、毎朝すぐ開けます（Ctrl＋D、Macは⌘＋D）。',
    'Ctrl＋F（Macは⌘＋F）でページ内の言葉を探せます。気になるキーワードの記事を探すのに便利です。',
    'Ctrl を押しながら記事をクリックすると、裏のタブで開けて一覧を見続けられます。',
    'Ctrl＋＋／Ctrl＋−（Macは⌘）で画面全体の拡大・縮小、Ctrl＋0で元に戻ります。',
    'このサイトの「更新」ボタンを押すと、最新の情報をすぐ読み込みます。',
  ]],
  ['このサイト', [
    '設定・既読・選んだ県は、使っている端末のブラウザに保存されます。スマホとPCでは別々に設定してください。',
    'ブラウザの履歴やサイトデータを消すと、設定も最初の状態に戻ります。',
    'iPhoneでは、Safariとホーム画面のアイコンで保存場所が別になります。画面上の「Safariで開く」を押すと、今の設定と県のままSafariで開けます。',
    'イベントタブで選んだ県も保存されます。地域タブの県とは別に選べます。',
    'ニュースは約30分ごとに自動で集め直しています（GitHubの混雑で少し遅れることがあります）。',
  ]],
];
function renderSettings(){
  document.querySelectorAll('#s-theme button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.theme));
  $('s-size').value = S.size; $('s-size-v').textContent = S.size + 'px';
  $('s-font').value = S.font;
  $('s-accent').innerHTML = ACCENTS.map(([c, n]) => `<button type="button" data-c="${c}" aria-label="${n}" title="${n}" aria-pressed="${c === S.accent}"></button>`).join('');
  $('s-accent').querySelectorAll('button').forEach(b => { b.style.background = b.dataset.c; });
  $('s-start').value = S.start;
  $('s-refresh').value = S.refresh;
  $('s-dim').checked = S.dim; $('s-newtab').checked = S.newtab;
  $('s-count').value = S.count;
  const box = (cats, key) => cats.map(c => `<label><input type="checkbox" data-k="${key}" value="${esc(c)}" ${S[key].includes(c) ? '' : 'checked'}>${esc(c)}</label>`).join('');
  $('s-cat-news').innerHTML = box(NEWS_CATS, 'hideNews');
  $('s-cat-tech').innerHTML = box(TECH_CATS, 'hideTech');
  $('s-mute').value = S.mute;
  $('tips').innerHTML = '<div class="tips">' + TIPS.map(([h, l]) => `<h3>${h}</h3><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('') + '</div>';
}
function changed(msg){ saveS(); applyLook(); newsFeed.reset(); techFeed.reset(); newsFeed.render(); techFeed.render(); renderEvents(); setupTimer(); if(msg) toast(msg); }
$('s-theme').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; S.theme = b.dataset.v; renderSettings(); changed('保存しました'); });
$('s-size').addEventListener('input', e => { S.size = +e.target.value; $('s-size-v').textContent = S.size + 'px'; changed(); });
$('s-size').addEventListener('change', () => toast('保存しました'));
$('s-font').addEventListener('change', e => { S.font = e.target.value; changed('保存しました'); });
$('s-accent').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; S.accent = b.dataset.c; renderSettings(); changed('保存しました'); });
$('s-start').addEventListener('change', e => { S.start = e.target.value; changed('保存しました。次に開いたときから使います'); });
$('s-refresh').addEventListener('change', e => { S.refresh = +e.target.value; changed(S.refresh ? `${S.refresh}分ごとに自動更新します` : '自動更新をオフにしました'); });
['dim','newtab'].forEach(k => $('s-' + k).addEventListener('change', e => { S[k] = e.target.checked; changed('保存しました'); }));
$('s-count').addEventListener('change', e => { S.count = +e.target.value; changed('保存しました'); });
['s-cat-news','s-cat-tech'].forEach(id => $(id).addEventListener('change', e => {
  const i = e.target, k = i.dataset.k; S[k] = S[k].filter(c => c !== i.value); if(!i.checked) S[k].push(i.value); changed('保存しました');
}));
$('s-mute').addEventListener('change', e => { S.mute = e.target.value; changed('保存しました'); });
$('s-clear-read').addEventListener('click', () => { readSet = new Set(); store.set('read', []); changed('既読を消しました'); });
$('s-reset').addEventListener('click', () => { $('s-reset-ask').hidden = false; });
$('s-reset-no').addEventListener('click', () => { $('s-reset-ask').hidden = true; });
$('s-reset-yes').addEventListener('click', () => { S = clean({}); $('s-reset-ask').hidden = true; renderSettings(); changed('初期設定に戻しました'); });

// ===== タブ切り替え =====
// サイトを開いたときは、設定で選んだタブから始める。ホーム画面のアイコンやブックマークのURLには
// 追加したときのタブ（#news など）が残るため、それよりも設定を優先する。
// 再読み込みや、記事から「戻る」で帰ってきたときは、見ていたタブのままにする
function openStartTab(){
  const q = new URLSearchParams(location.search), asked = q.get('tab'), hash = location.hash.slice(1);
  const nav = performance.getEntriesByType('navigation')[0];
  const stay = nav && nav.type !== 'navigate' && TABS.includes(hash);
  // ?tab= は「Safariで開く」で同じタブを開くための目印。アイコンに残らないよう、使ったら消す
  const tab = TABS.includes(asked) ? asked : stay ? hash : S.start;
  q.delete('tab');
  history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + '#' + tab);
}
function route(){
  const tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : S.start;
  TABS.forEach(t => { $('v-' + t).hidden = t !== tab; });
  document.querySelectorAll('.tabrow a').forEach(a => { if(a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if(tab === 'local') renderLocal().then(renderToday);
  if(tab === 'events') renderEvents();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
$('pref').addEventListener('change', e => { localAll = false; pref = +e.target.value || null; store.set('pref', pref); if(pref) toast('この県を保存しました'); renderLocal().then(renderToday); });

// ===== 更新 =====
let lastLoad = 0, timer = null;
async function refreshAll(){
  lastLoad = Date.now();
  const tasks = [newsFeed.refresh(), techFeed.refresh(), refreshEvents()];
  if(pref) tasks.push(load(`data/weather/${PREFS[pref-1][1]}.json`).then(d => { wxCache[PREFS[pref-1][1]] = d; }).catch(() => {}));
  await Promise.all(tasks);
  renderToday();
  if(location.hash === '#local') renderLocal();
}
function setupTimer(){
  clearInterval(timer); timer = null;
  if(S.refresh > 0) timer = setInterval(() => { if(!document.hidden) refreshAll(); }, S.refresh * 60000);
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && S.refresh > 0 && Date.now() - lastLoad > S.refresh * 60000) refreshAll(); });
$('reload').addEventListener('click', async () => { await refreshAll(); toast('最新の情報にしました'); });

// ===== ホーム画面に追加 =====
const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function carryUrl(){
  const json = JSON.stringify({s:S, p:pref, e:store.get('evpref', undefined)});
  const bytes = new TextEncoder().encode(json); let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
  return location.pathname + '?c=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '#news';
}
// 画面上の「Safariで開く」：ホーム画面のアイコンから開いていても、Safariで同じページを開く
function updateSafariLink(){
  const el = $('open-safari'); if(!el) return;
  const url = new URL(carryUrl(), location.href); url.hash = location.hash || '#news'; url.searchParams.set('tab', url.hash.slice(1));
  if(isIOS){ el.href = 'x-safari-' + url.href; el.removeAttribute('target'); el.textContent = 'Safariで開く'; }
  else { el.href = url.href; el.target = '_blank'; el.textContent = 'ブラウザで開く'; }
}
$('open-safari').addEventListener('click', updateSafariLink);
$('open-safari').addEventListener('touchstart', updateSafariLink, {passive:true});

// 保存した県や設定がブラウザに消されにくくなるよう、長期保存をお願いする
try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){}

// ===== 開始 =====
applyLook(); prefSelect(); renderSettings(); updateSafariLink(); renderToday(); openStartTab(); route(); setupTimer(); refreshAll();
}
