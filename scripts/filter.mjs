// 芸能・スポーツの記事を見分ける（見出しの言葉、記事のURL、配信元、Yahoo!ニュースの分類の4つで判定）
const WORDS = [
  'プロ野球','野球','大リーグ','MLB','メジャーリーグ','甲子園','サッカー','Jリーグ','W杯','ワールドカップ','なでしこ',
  '大相撲','横綱','大関','力士','ゴルフ','テニス','駅伝','マラソン','フィギュア','五輪','オリンピック','パラリンピック',
  '競馬','競輪','競艇','卓球','バレーボール','バスケ','Bリーグ','ラグビー','ボクシング','格闘技','プロレス','スポーツ',
  '芸能','俳優','女優','歌手','アイドル','タレント','紅白','ドラマ','映画','声優','お笑い','芸人','ジャニーズ','熱愛','結婚発表',
  '主演','芸名','演歌','朝ドラ','連ドラ','バラエティ番組','女子アナ','元アナ','フリーアナ','アナウンサー','宝塚歌劇','タカラジェンヌ',
  '歌謡祭','レコード大賞','レコ大','M-1グランプリ','R-1グランプリ','キングオブコント','STARTO','旧ジャニ','K-POP','AKB48','乃木坂46','櫻坂46','日向坂46',
  'グラビア','写真集','交際報道','破局報道','が破局','と破局','第1子妊娠','第1子誕生','第1子出産','第2子妊娠','第2子誕生','第2子出産','ミュージシャン','シンガーソングライター','落語家','漫才',
  '結婚を報告','離婚を報告','離婚を発表','出産を報告','妊娠を報告','ホリプロ','SixTONES','Snow Man','King & Prince','なにわ男子',
];
// 芸能・スポーツ専門の配信元（Google ニュースの配信元名）
const SOURCES = /スポーツ|スポニチ|スポーツ報知|サンスポ|デイリースポーツ|東スポ|中スポ|オリコン|ORICON|モデルプレス|音楽ナタリー|お笑いナタリー|映画ナタリー|ナタリー|シネマトゥデイ|映画\.com|マイナビニュース エンタメ|クランクイン|リアルサウンド|BARKS|女性自身|女性セブン|週刊女性|FRIDAY|フライデー|ENCOUNT|Billboard JAPAN|THE ANSWER|Number Web|サッカーキング|ゲキサカ/i;
// 記事のURLに入っている分類
const PATHS = /\/(entertainment|entame|geino|geinou|showbiz|sports?)\/|^https?:\/\/mainichi\.jp\/articles\/\d{8}\/(spp\/|k00\/00m\/(050|200)\/)/i;

// Yahoo!ニュースの「エンタメ」「スポーツ」。ここに載っている記事は「主要」などにあっても除く
export const EXCLUDE_FEEDS = [
  'https://news.yahoo.co.jp/rss/topics/entertainment.xml',
  'https://news.yahoo.co.jp/rss/topics/sports.xml',
];

const norm = s => s.normalize('NFKC').replace(/\s/g, '');
const linkKey = l => l.replace(/[?#].*$/, '');
const NORM_WORDS = WORDS.map(norm);

// listed: EXCLUDE_FEEDS から読んだ記事。戻り値は「除くべき記事か」を答える関数
export function makeFilter(listed = []) {
  const titles = new Set(listed.map(x => norm(x.t)));
  const links = new Set(listed.map(x => linkKey(x.l)));
  return ({ t, l = '', s = '' }) => {
    const n = norm(t);
    return NORM_WORDS.some(w => n.includes(w)) || titles.has(n) || links.has(linkKey(l)) || PATHS.test(l) || SOURCES.test(s);
  };
}
