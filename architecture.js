// 架構圖專用：K 棒示意圖、時間軸、泳道連線。依容器實際寬度重畫，手機上的字不會跟著縮小。
// 四張策略示意圖的 K 棒是編出來的，但訊號、進場、停損和出場位置都用策略程式算過。
const C = {navy: '#122c49', flow: '#2862a6', teal: '#00786f', sub: '#52677b', line: '#dfe8f0', red: '#a8322b', amber: '#8c570c', dash: '#879eae'};
const el = (tag, at, inner = '') => '<' + tag + Object.entries(at).map(([k, v]) => ' ' + k + '="' + v + '"').join('') + '>' + inner + '</' + tag + '>';
const txt = (x, y, s, o = {}) => el('text', {x, y, 'font-size': o.size || 13, fill: o.fill || C.sub, 'text-anchor': o.at || 'start',
  stroke: '#fff', 'stroke-width': o.halo ?? 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round'}, s);
const seg = (x1, y1, x2, y2, stroke, w = 1.5, dash = '') => el('line', {x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-dasharray': dash || 'none'});
const svg = (w, h, name, body) => '<svg viewBox="0 0 ' + w + ' ' + h + '" height="' + h + '" role="img" aria-label="' + name + '">' + body + '</svg>';

// 每根 K 棒：[開, 高, 低, 收, 量]
const K = {"s3":{"bars":[[38030,38075,38008,38040,1300],[38040,38172,38022,38150,1500],[38150,38308,38102,38260,1250],[38260,38400,38225,38350,1600],[38350,38368,38182,38210,1400],[38210,38245,38038,38060,1300],[38060,38082,37882,37900,1500],[37900,37948,37700,37760,1250],[37760,37868,37725,37840,1600],[37840,37998,37812,37980,1400],[37980,38145,37958,38110,1300],[38110,38300,38092,38240,1500],[38240,38288,38132,38180,1250],[38180,38208,38005,38040,1600],[38040,38058,37892,37920,1400],[37920,37955,37800,37850,1300],[37850,37982,37832,37960,1500],[37960,38138,37912,38090,1250],[38090,38248,38055,38220,1600],[38220,38430,38205,38400,3300],[38400,38555,38378,38520,1300],[38520,38712,38502,38690,1500],[38690,38928,38642,38880,1250],[38880,39150,38845,39070,1600],[39070,39088,38902,38930,1400],[38930,38965,38778,38800,1300],[38800,38822,38620,38680,1500],[38680,38868,38632,38820,1250],[38820,39018,38785,38990,1600],[38990,39198,38962,39180,1400],[39180,39395,39158,39360,1300],[39360,39500,39342,39450,1500],[39450,39498,39252,39300,1250],[39300,39328,39105,39140,1600],[39140,39158,38950,39010,1400],[39010,39195,38988,39160,1300],[39160,39352,39142,39330,1500],[39330,39560,39282,39480,1250],[39480,39508,39355,39390,1600],[39390,39408,39182,39210,1400],[39210,39245,38998,39020,1300],[39020,39042,38812,38830,1500],[38830,38878,38542,38590,1250],[38590,38618,38475,38510,1600]],"bull":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,38300,39150,39150,39150,39150,39150,39150,39500,39500,39500,39500],"bear":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,37700,37700,37700,37700,37700,37700,37700,37700,37700,37700,37700,37700,37700,37700,37800,37800,37800,37800,37800,37800,37800,37800,38620,38620,38620,38620,38620,38620,38620],"sig":19,"exit":42},"s1":{"bars":[[37330,37365,37218,37240,1400],[37240,37262,37102,37120,1300],[37120,37168,37000,37040,1500],[37040,37208,37005,37180,1900],[37180,37378,37152,37360,2100],[37360,37465,37338,37430,1800],[37430,37632,37412,37610,2200],[37610,37808,37562,37760,2000],[37760,37878,37725,37850,1900],[37850,38000,37822,37950,1700],[37950,37985,37848,37870,1200],[37870,37892,37742,37760,1100],[37760,37808,37592,37640,1250],[37640,37668,37525,37560,1050],[37560,37575,37400,37470,1150],[37470,37670,37455,37650,1600],[37650,37762,37632,37740,1500],[37740,37948,37692,37900,1700],[37900,38040,37865,38010,1800],[38010,38168,37982,38150,1600],[38150,38315,38128,38280,1500],[38280,38450,38262,38390,1550],[38390,38438,38292,38340,1200],[38340,38368,38265,38300,1250],[38300,38318,38172,38200,1500],[38200,38235,38128,38150,1300]],"ma":[37244.0,37258.0,37220.0,37182.0,37188.0,37226.0,37324.0,37468.0,37602.0,37720.0,37808.0,37838.0,37814.0,37756.0,37660.0,37616.0,37612.0,37664.0,37754.0,37890.0,38016.0,38146.0,38234.0,38292.0,38302.0,38276.0],"sig":15,"exit":24,"stop":37375,"p2":38000,"goal":39018},"s4":{"bars":[[37780,37935,37758,37900,1300],[37900,37922,37742,37760,1500],[37760,37808,37600,37640,1250],[37640,37788,37605,37760,1600],[37760,37868,37732,37850,1400],[37850,37995,37828,37960,1300],[37960,38042,37942,38020,1500],[38020,38148,37972,38100,1250],[38100,38128,37995,38030,1600],[38030,38048,37912,37940,1400],[37940,38035,37918,38000,1300],[38000,38092,37982,38070,1500],[38070,38168,38022,38120,1250],[38120,38148,38025,38060,1600],[38060,38078,37952,37980,1400],[37980,38015,37888,37910,1300],[37910,37982,37892,37960,1500],[37960,38068,37912,38020,1250],[38020,38128,37985,38100,1600],[38100,38188,38072,38170,1400],[38170,38205,38098,38120,1300],[38120,38142,38042,38060,1500],[38060,38148,38012,38100,1250],[38100,38178,38065,38150,1600],[38150,38168,38052,38080,1400],[38080,38115,37998,38020,1300],[38020,38042,37952,37970,1500],[37970,38078,37922,38030,1250],[38030,38128,37995,38100,1600],[38100,38158,38072,38140,1400],[38140,38235,38118,38200,1300],[38200,38222,38142,38160,1500],[38160,38208,38062,38110,1250],[38110,38168,38075,38140,1600],[38140,38218,38112,38200,1400],[38200,38285,38178,38250,1300],[38250,38272,38172,38190,1500],[38190,38238,38092,38140,1250],[38140,38168,38065,38100,1600],[38100,38178,38072,38160,1400],[38160,38245,38138,38210,1300],[38210,38272,38192,38250,1500],[38250,38348,38202,38300,1250],[38300,38328,38225,38260,1600],[38260,38278,38172,38200,1400],[38200,38285,38178,38250,1300],[38250,38312,38232,38290,1500],[38290,38338,38212,38260,1250],[38260,38338,38225,38310,1600],[38310,38328,38232,38260,1400],[38260,38355,38238,38320,1300],[38320,38342,38262,38280,1500],[38280,38358,38232,38310,1250],[38310,38378,38275,38350,1600],[38350,38368,38292,38320,1400],[38320,38375,38298,38340,1300],[38340,38392,38322,38370,1500],[38370,38418,38302,38350,1250],[38350,38418,38315,38390,1600],[38390,38468,38362,38450,1400],[38450,38485,38378,38400,1300],[38400,38492,38382,38470,1500],[38470,38518,38342,38390,1250],[38390,38418,38265,38300,1600],[38300,38318,38162,38190,1400],[38190,38225,38048,38070,1300],[38070,38092,37912,37930,1500],[37930,37978,37822,37870,1250],[37870,37898,37735,37770,1600],[37770,37788,37532,37560,1400],[37560,37595,37518,37540,1300]],"sig":57,"exit":69,"line":37600},"s8":{"night":[[37960,37984,37954,37975,420],[37975,37981,37960,37965,380],[37965,38002,37953,37990,400],[37990,38007,37981,38000,450]],"bars":[[38180,38229,38171,38215,2600],[38215,38224,38193,38200,1900],[38200,38250,38182,38232,1700],[38232,38261,38218,38250,1300],[38250,38282,38239,38275,1100],[38275,38289,38253,38262,900],[38262,38299,38255,38290,1000],[38290,38328,38272,38310,950],[38310,38321,38282,38296,2600],[38296,38332,38285,38325,1900],[38325,38359,38316,38345,1700],[38345,38354,38323,38330,1300],[38330,38348,38300,38318,1100],[38318,38351,38304,38340,900],[38340,38369,38329,38362,1000],[38362,38394,38353,38380,950],[38380,38389,38364,38371,2600],[38371,38410,38353,38392,1900],[38392,38403,38371,38385,1700],[38385,38409,38374,38402,1300],[38402,38434,38393,38420,1100],[38420,38429,38401,38408,900],[38408,38426,38378,38396,1000],[38396,38426,38382,38415,950],[38415,38437,38404,38430,2600],[38430,38444,38415,38424,1900],[38424,38444,38417,38435,1700],[38435,38453,38410,38428,1300],[38428,38451,38414,38440,1100]]}};
const HOURS = ['08:45', '09:45', '10:45', '11:45', '12:45', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00', '00:00', '01:00', '02:00', '03:00', '04:00'];
const hours = (n, from) => Array.from({length: n}, (_, i) => HOURS[(from + i) % 19]);

const CHARTS = {
  s3: () => ({name: '多空分界做多示意：收盤向上穿越多方線後，下一根開盤進場，收盤跌破空方線後出場', bars: K.s3.bars, times: hours(44, 0), volume: true,
    steps: [{v: K.s3.bull, stroke: C.flow, label: '多方線', shift: 8}, {v: K.s3.bear, stroke: C.amber, label: '空方線', shift: 0}],
    levels: [{y: 37400, from: 20, to: 43, stroke: C.red, label: '停損 37,400', under: true}],
    marks: [['A', 19, 38430, -26], ['B', 20, 38400, 34], ['C', 42, 38590, 30], ['D', 43, 38590, -40]], trades: [[20, 38400, 1], [43, 38590, 0]], lo: 37100, hi: 39750}),
  s8: () => ({name: '早盤缺口示意：跳空開高且前十五分鐘收紅，09:00 進場，11:00 出場', bars: [...K.s8.night, ...K.s8.bars],
    times: ['04:40', '04:45', '04:50', '04:55', ...Array.from({length: 29}, (_, i) => {const m = 525 + i * 5; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');})],
    ticks: ['08:45', '09:00', '09:30', '10:00', '10:30', '11:00'], breaks: [4],
    levels: [{y: 38000, from: 3, to: 6, stroke: C.dash, label: ''}, {y: 38180, from: 4, to: 9, stroke: C.flow, label: '日盤開盤 38,180', side: 1}, {y: 38082, from: 7, to: 31, stroke: C.red, label: '停損 38,082'}],
    marks: [['A', 3, 38000, 34], ['B', 4, 38180, 40], ['C', 6, 38250, -30], ['D', 7, 38232, 46], ['E', 31, 38435, -34]], trades: [[7, 38232, 1], [31, 38435, 0]], lo: 37930, hi: 38500}),
  s1: () => ({name: '趨勢回檔做多示意：推動後回檔 0.6，出現觸發 K 棒，下一根開盤進場，跌破五根均線出場', bars: K.s1.bars, times: hours(26, 3), volume: true,
    band: {from: 9, to: 16, a: 37214, b: 37500, label: '回檔 0.5～0.786'}, lines: [{v: K.s1.ma, stroke: C.amber, label: 'MA5'}],
    levels: [{y: 39018, from: 14, to: 25, stroke: C.teal, label: '目標 39,018'}, {y: 38000, from: 9, to: 19, stroke: C.flow, label: 'p2 38,000', side: -1}, {y: 37375, from: 16, to: 18, stroke: C.red, label: '停損 37,375', under: true}, {y: 37650, from: 18, to: 25, stroke: C.red, label: '保本 37,650', end: true, under: true}],
    marks: [['A', 2, 37000, 24], ['B', 9, 38000, -24], ['C', 14, 37400, 40], ['D', 15, 37670, -26], ['E', 18, 38040, -30], ['F', 25, 38200, -44]], trades: [[16, 37650, 1], [25, 38200, 0]], lo: 36700, hi: 39150}),
  s4: () => ({name: '時間窗示意：轉折低點後五十五根都沒跌破，下一根開盤進場，收盤跌破轉折價後出場', bars: K.s4.bars, times: hours(71, 2),
    levels: [{y: 37600, from: 2, to: 70, stroke: C.flow, label: '轉折價 37,600', shift: 22}, {y: 37350, from: 58, to: 70, stroke: C.red, label: '停損 37,350', end: true, under: true}],
    range: {from: 2, to: 57, y: 37300, label: '55 根有效 K 棒'},
    marks: [['A', 2, 37600, 28], ['B', 57, 38390, -30], ['C', 58, 38350, 40], ['D', 69, 37560, -96], ['E', 70, 37560, 26]], trades: [[58, 38350, 1], [70, 37560, 0]], lo: 37130, hi: 38620})
};

function candles(box, s) {
  const W = box.clientWidth, small = W < 560, H = small ? 330 : 400, vol = s.volume ? 52 : 0;
  const L = 6, R = small ? 48 : 56, T = 12, B = 24 + vol, n = s.bars.length, pitch = (W - L - R) / n, bw = Math.max(2.4, Math.min(13, pitch * .64));
  const x = i => L + pitch * (i + .5), y = p => T + (s.hi - p) / (s.hi - s.lo) * (H - T - B), base = H - B;
  let o = '';
  const step = [50, 100, 200, 250, 500].find(k => (s.hi - s.lo) / k <= 7);
  for (let p = Math.ceil(s.lo / step) * step; p <= s.hi; p += step) o += seg(L, y(p), W - R, y(p), C.line, 1) + txt(W - R + 6, y(p) + 4, p.toLocaleString('en-US'), {size: 12, halo: 0});
  const ticks = s.ticks || (small ? ['08:45'] : ['08:45', '15:00']);
  let last = -99;
  s.times.forEach((t, i) => {if (ticks.includes(t) && x(i) - last > 40) {last = x(i); o += seg(x(i), base, x(i), base + 4, C.dash, 1) + txt(Math.max(x(i), 18), base + 17, t, {size: 12, at: 'middle', halo: 0});}});
  for (const b of s.breaks || []) o += seg(x(b) - pitch / 2, T, x(b) - pitch / 2, base, C.dash, 1.2, '3 4');
  if (s.band) o += el('rect', {x: x(s.band.from), y: y(s.band.b), width: x(s.band.to) - x(s.band.from), height: y(s.band.a) - y(s.band.b), fill: '#2862a6', opacity: .11}) + txt(x(s.band.to - 2) - 13, y(s.band.a) + 15, s.band.label, {fill: C.flow, at: 'end', size: 12.5});
  for (const l of s.steps || []) {
    let d = '', prev = null;
    l.v.forEach((v, i) => {if (v != null) {d += prev == null ? 'M' + (x(i) - pitch / 2) + ' ' + y(v) : 'V' + y(v); d += 'H' + (x(i) + pitch / 2); prev = v;}});
    const at = l.v.findIndex(v => v != null);
    o += el('path', {d, fill: 'none', stroke: l.stroke, 'stroke-width': 1.9}) + txt(x(at + l.shift) - pitch / 2, y(l.v[at]) + 17, l.label, {fill: l.stroke});
  }
  s.bars.forEach(([op, hi, lo, cl], i) => {
    const up = cl >= op, top = y(Math.max(op, cl)), h = Math.max(1.4, y(Math.min(op, cl)) - top);
    o += seg(x(i), y(hi), x(i), y(lo), C.navy, 1.2) + el('rect', {x: x(i) - bw / 2, y: top, width: bw, height: h, fill: up ? '#fff' : C.navy, stroke: C.navy, 'stroke-width': 1.2});
  });
  if (vol) {
    const max = Math.max(...s.bars.map(b => b[4]));
    s.bars.forEach((b, i) => {const h = b[4] / max * (vol - 14); o += el('rect', {x: x(i) - bw / 2, y: H - h, width: bw, height: h, fill: '#a9bccf'});});
    o += txt(W - R + 6, H - 6, '成交量', {size: 12, halo: 0});
  }
  for (const l of s.lines || []) {
    o += el('path', {d: l.v.map((v, i) => v == null ? '' : 'L' + x(i) + ' ' + y(v)).join('').replace('L', 'M'), fill: 'none', stroke: l.stroke, 'stroke-width': 1.7});
    o += txt(x(1) - 2, y(l.v[1]) - 14, l.label, {fill: l.stroke});
  }
  for (const l of s.levels || []) o += seg(x(l.from) - pitch / 2, y(l.y), x(l.to) + pitch / 2, y(l.y), l.stroke, 1.7, '6 4') +
    txt(l.side > 0 ? x(l.to) + pitch / 2 + 6 : l.end ? x(l.to) + pitch / 2 : x(l.from + (l.shift || 0)) - pitch / 2 - (l.side < 0 ? 6 : 0),
      y(l.y) + (l.side ? 4 : l.under ? 16 : -6), l.label, {fill: l.stroke, at: l.end || l.side < 0 ? 'end' : 'start', size: 12.5});
  if (s.range) {
    const {from, to, label} = s.range, yy = y(s.range.y);
    o += seg(x(from), yy, x(to), yy, C.sub, 1.4) + seg(x(from), yy - 6, x(from), yy + 6, C.sub, 1.4) + seg(x(to), yy - 6, x(to), yy + 6, C.sub, 1.4) + txt((x(from) + x(to)) / 2, yy - 7, label, {at: 'middle', fill: C.navy});
  }
  for (const [i, p, entry] of s.trades) {
    const px = x(i) - bw / 2 - 1, py = y(p);
    o += entry ? el('path', {d: 'M' + (px - 11) + ' ' + (py - 7) + 'L' + px + ' ' + py + 'L' + (px - 11) + ' ' + (py + 7) + 'Z', fill: C.teal, stroke: '#fff', 'stroke-width': 1}) :
      el('rect', {x: px - 10, y: py - 5, width: 10, height: 10, fill: C.red, stroke: '#fff', 'stroke-width': 1});
  }
  for (const [t, i, p, d] of s.marks) {
    const cy = y(p) + d;
    o += seg(x(i), y(p) + Math.sign(d) * 4, x(i), cy, C.dash, 1) + el('circle', {cx: x(i), cy, r: 9, fill: C.navy, stroke: '#fff', 'stroke-width': 1.5}) + txt(x(i), cy + 4, t, {size: 11.5, fill: '#fff', at: 'middle', halo: 0});
  }
  box.innerHTML = svg(W, H, s.name, o);
}

// 02：09:45 到 11:00 的 5 分 K 與 60 分 K，現在是 10:47
function clock60(box) {
  const W = box.clientWidth, small = W < 700, L = small ? 4 : 116, top = small ? 24 : 0, x = m => L + m / 75 * (W - L - 4), row = small ? 78 : 62, H = small ? 292 : 250;
  let o = '';
  const cell = (a, b, y, h, kind, label = '', size = 13) => el('rect', {x: x(a) + 1, y, width: x(b) - x(a) - 2, height: h, rx: 3,
    fill: {done: '#e0f3ef', now: '#fff4dd', next: '#fff', no: '#edf1f5'}[kind], stroke: {done: '#8cc9bf', now: '#c99a3b', next: '#ccdae6', no: '#ccdae6'}[kind], 'stroke-width': 1.4, 'stroke-dasharray': kind === 'done' || kind === 'no' ? 'none' : '5 3'}) +
    (label ? txt((x(a) + x(b)) / 2, y + h / 2 + 5, label, {at: 'middle', size, halo: 0, fill: {done: C.teal, now: C.amber, next: C.sub, no: C.sub}[kind]}) : '');
  const name = (r, s) => txt(small ? 4 : 0, small ? 46 + r * row + top - 8 : 71 + r * row, s, {fill: C.navy, size: small ? 14 : 15, halo: 0});
  [[0, '09:45'], [30, '10:15'], [60, '10:45'], [75, '11:00']].forEach(([m, t]) => {o += txt(x(m), 16, t, {at: m === 0 ? 'start' : m === 75 ? 'end' : 'middle', size: 13, halo: 0});});
  const y0 = r => (small ? 46 + top : 48) + r * row;
  o += name(0, '5 分 K') + name(1, '60 分 K') + name(2, '策略可用資料');
  for (let i = 0; i < 15; i++) o += cell(i * 5, i * 5 + 5, y0(0), 38, i < 12 ? 'done' : i === 12 ? 'now' : 'next', small ? '' : String(i < 12 ? i + 1 : i - 11));
  o += cell(0, 60, y0(1), 38, 'done', small ? '09:45–10:45 已完成' : '09:45–10:45　已完成：開＝第 1 根開盤，收＝第 12 根收盤');
  o += cell(60, 75, y0(1), 38, 'now', small ? '未完成' : '10:45–11:45 未完成');
  o += cell(0, 60, y0(2), 38, 'done', small ? '只讀已封棒的 K 棒' : '只讀已封棒的 5 分 K 與 60 分 K') + cell(60, 75, y0(2), 38, 'no', small ? '不可讀' : '未封棒，不可讀');
  o += seg(x(60), 22, x(60), H - 28, C.flow, 2) + seg(x(62), 22, x(62), H - 28, C.red, 1.6, '4 3');
  o += txt(x(60) - 6, H - 8, '10:45 收棒，1 秒內封棒', {at: 'end', fill: C.flow, halo: 0}) + txt(small ? W : x(62) + 4, H - 8, '現在 10:47', {fill: C.red, halo: 0, at: small ? 'end' : 'start'});
  box.innerHTML = svg(W, H, '每十二根五分 K 合成一根六十分 K，策略只讀已封棒的 K 棒', o);
}

// 05：價差隨時間變化。上圖成立，下圖在送達前消失
function delay(box) {
  const W = box.clientWidth, H = 226, L = 4, x = t => L + t * (W - L - 8), o = [];
  const row = (y, a, b, ok, label, result) => {
    o.push(txt(L, y - 10, label, {fill: C.navy, size: 14, halo: 0}), seg(L, y + 30, W - 4, y + 30, '#ccdae6', 1.4),
      el('rect', {x: x(a), y, width: x(b) - x(a), height: 30, fill: ok ? '#e0f3ef' : '#fff4dd', stroke: ok ? '#8cc9bf' : '#c99a3b', 'stroke-width': 1.4}),
      txt(ok ? x(b) + 8 : x(.46) + 8, y + 20, result, {fill: ok ? C.teal : C.amber, size: 13.5, halo: 0}));
  };
  row(34, .06, .62, true, '價差持續 0.42 秒', W < 480 ? '期貨成交' : '送達時仍在：期貨成交');
  row(122, .06, .3, false, '價差持續 0.18 秒', W < 480 ? '不成交' : '送達前已消失：不成交');
  for (const y of [34, 122]) o.push(seg(x(.06), y - 6, x(.06), y + 38, C.flow, 2), seg(x(.46), y - 6, x(.46), y + 38, C.red, 1.8, '4 3'));
  o.push(txt(x(.06), 186, '出現（0 秒）', {fill: C.flow, halo: 0}), txt(x(.46), 186, '送達（0.3 秒）', {fill: C.red, at: 'middle', halo: 0}), txt(L, 214, '橫軸為時間；0.3 秒是假設值，尚未以真實委託量測', {size: 12.5, halo: 0}));
  box.innerHTML = svg(W, H, '價差要撐到零點三秒後還在，期貨才算模擬成交，接著才買現貨', o.join(''));
}

// 03：依節點實際位置畫連線，線只走欄與欄之間的空隙
function wires(box) {
  const old = box.querySelector('.wires');
  if (old) old.remove();
  if (matchMedia('(max-width:1000px)').matches) return;
  const at = box.getBoundingClientRect(), pos = id => {const r = box.querySelector('[data-id="' + id + '"]').getBoundingClientRect(); return {l: r.left - at.left, r: r.right - at.left, y: (r.top + r.bottom) / 2 - at.top};};
  let o = '';
  box.querySelectorAll('[data-to]').forEach(n => n.dataset.to.split(' ').reverse().forEach(to => {
    const no = to.startsWith('!'), a = pos(n.dataset.id), b = pos(to.replace('!', '')), mid = b.l - 20, cls = no ? ' class="no"' : '';
    o += '<path' + cls + ' d="M' + a.r + ' ' + a.y + (Math.abs(a.y - b.y) < 2 ? '' : 'H' + mid + 'V' + b.y) + 'H' + (b.l - 11) + '"/><polygon' + cls + ' points="' + (b.l - 12) + ',' + (b.y - 6.5) + ' ' + (b.l - 1) + ',' + b.y + ' ' + (b.l - 12) + ',' + (b.y + 6.5) + '"/>';
  }));
  box.insertAdjacentHTML('beforeend', '<svg class="wires" aria-hidden="true">' + o + '</svg>');
}

function draw() {
  document.querySelectorAll('[data-chart]').forEach(b => {
    const k = b.dataset.chart;
    k === 'clock60' ? clock60(b) : k === 'delay' ? delay(b) : candles(b, CHARTS[k]());
  });
  document.querySelectorAll('.lanes').forEach(wires);
}

document.getElementById('tabs').innerHTML = liveNav(2);
let width = 0;
new ResizeObserver(() => {if (innerWidth !== width) {width = innerWidth; draw();}}).observe(document.body);
draw();
document.fonts?.ready.then(draw);

// 捲到哪一頁，導覽就標哪一頁
const jumps = [...document.querySelectorAll('.jump a')];
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) jumps.forEach(a => {const on = a.hash === '#' + e.target.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');});
}), {rootMargin: '-30% 0px -65% 0px'});
document.querySelectorAll('.sheet').forEach(s => seen.observe(s));
