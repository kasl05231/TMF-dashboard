// 即時資料：VM 每 5 分鐘放到 data 分支。微台後台（index.html）和 00981A.html 共用；頁面要自己定義 liveRender()。
// 打開只看結論，除錯資料用 fold() 收起來。
const LIVE_URL = location.hostname.endsWith('github.io')
  ? 'https://raw.githubusercontent.com/kasl05231/TMF-dashboard/data/status.json' : './status.json';
let snap = null, liveError = '';
const openFolds = new Set();       // 每分鐘重畫時，點開的維持點開

const esc = v => String(v ?? '—').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num2 = (v, d = 0) => v == null ? '—' : Number(v).toLocaleString('zh-TW', {minimumFractionDigits: d, maximumFractionDigits: d});
const twd = v => v == null ? '—' : '<b class="' + (v > 0 ? 'up' : v < 0 ? 'down' : '') + '">' + (v > 0 ? '+' : v < 0 ? '−' : '') + num2(Math.abs(v)) + '</b>';
const short = t => t ? esc(String(t).slice(5, 16).replace('T', ' ').replace('-', '/')) : '—';
const agoMin = iso => iso ? Math.floor((Date.now() - Date.parse(iso)) / 60000) : null;
const box = (title, body, note) => '<section><h2>' + title + '</h2>' + body + (note ? '<p class="mut">' + note + '</p>' : '') + '</section>';
const fold = (title, body, note) => '<details class="fold"' + (openFolds.has(title) ? ' open' : '') + ' ontoggle="openFolds[this.open?\'add\':\'delete\'](\'' + title +
  '\')"><summary>' + title + '</summary>' + body + (note ? '<p class="mut">' + note + '</p>' : '') + '</details>';
const folds = items => '<h3>想看細節再點開</h3>' + items.join('');
const tbl = (heads, rows, empty) => rows.length
  ? '<div class="scroll"><table><thead><tr>' + heads.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'
  : '<p class="mut">' + empty + '</p>';
const facts = items => '<div class="facts">' + items.map(([k, v]) => '<div><small>' + k + '</small><b>' + v + '</b></div>').join('') + '</div>';

// 一筆兩行，手機寬度不會被截斷
const item = (left, right, sub) => '<div class="line"><div class="row"><b>' + left + '</b><span>' + right + '</span></div><small>' + sub + '</small></div>';
const list = (rows, empty) => rows.join('') || '<p class="mut">' + empty + '</p>';

const LIVE_LINKS = [['./', '微台', 'M3 19V13M9 19V5M15 19V10M21 19V3'], ['00981A.html', '00981A 套利', 'M4 8H19L15 4M20 16H5L9 20'],
  ['architecture.html', '架構圖', 'M9 3H15V8H9ZM3 16H9V21H3ZM15 16H21V21H15ZM12 8V12M6 16V12H18V16'],
  ['fanny.html', '盤感', 'M21 12A9 9 0 1 1 12 3M8 11L12 15L21 5']];
const liveNav = on => LIVE_LINKS.map(([url, name, path], i) => '<a href="' + url + '" class="' + (i === on ? 'sel' : '') + '"><svg viewBox="0 0 24 24"><path d="' + path + '"/></svg>' + name + '</a>').join('');

// alerts 由各頁傳自己的
function liveStamp(alerts) {
  if (!snap) return '<b class="' + (liveError ? 'down' : 'mut') + '">● ' + (liveError || '載入中…') + '</b>';
  const age = agoMin(snap.at), old = age > 15, red = alerts.some(a => a.level === 'red');
  return '<b class="' + (old || red ? 'down' : 'up') + '">● ' + (old ? '資料沒更新' : red ? '有問題要看' : '正常') +
    '</b><br><span class="mut">' + short(snap.at) + ' 更新</span>';
}

function liveAlerts(alerts) {
  const list = alerts.slice(), age = agoMin(snap.at);
  if (age > 15) list.unshift({level: 'red', text: '這頁 ' + num2(age) + ' 分鐘沒更新，下面是舊資料'});
  if (!list.length) return '<section class="okbox"><h2>● 一切正常</h2></section>';
  return '<section class="' + (list.some(a => a.level === 'red') ? 'redbox' : 'yellowbox') + '"><h2>要看的事</h2><ul class="alerts">' +
    list.map(a => '<li class="' + a.level + '">' + esc(a.text) + '</li>').join('') + '</ul></section>';
}

function liveEvents(list) {
  const color = {ERROR: 'down', CRITICAL: 'down', WARNING: 'warn', INFO: 'mut'};
  return fold('最近的紀錄（昨天到現在）', tbl(['時間', '內容'],
    list.map(e => [short(e.ts) + esc(e.ts.slice(16)), '<span class="wraptext ' + (color[e.level] || '') + '">' + esc(e.text) + '</span>']), '沒有紀錄。'),
    '紅色是錯誤，黃色要注意，灰色只是紀錄。');
}

const liveJobs = list => fold('排程有沒有跑', tbl(['名稱', '狀態', '上次執行'], list.map(j => [esc(j.name),
  j.ok ? '<span class="up">' + (j.running ? '執行中' : '正常') + '</span>' : '<b class="down">失敗</b>', j.last ? short(j.last) : '重開機後還沒跑']), '讀不到。'));

const liveWaiting = () => box(liveError ? '讀不到資料' : '載入中…', '<p class="mut">' + (liveError ? '每分鐘會自動再試一次。' : '') + '</p>');

// 平行模擬只讀獨立比較帳。未就緒時不以主帳損益或零值代替。
function liveAudit(a) {
  const labels = {ok:'三帳核對一致', mismatch:'發現帳務差異', unverified:'行情或帳本無法核對',
    error:'驗帳失敗', waiting:'等待首次驗帳', stale:'未收到最新驗帳結果'};
  const alert = {sent:'已送出 Telegram 通知', failed:'Telegram 通知失敗', pending:'Telegram 通知待確認'};
  const title = '每日獨立驗帳';
  if (!a || !Object.hasOwn(labels,a.state)) return box(title,'<p class="mut">等待驗帳資料</p>');
  const cls = a.state === 'ok' ? '' : a.state === 'waiting' ? 'mut' : 'warn';
  const head = '<p class="' + cls + '"><b>' + labels[a.state] + '</b>　' + esc(a.checked) + '</p>';
  const note = alert[a.alert] ? '<p class="warn">' + esc(alert[a.alert]) + '</p>' : '';
  const totals = Array.isArray(a.accounts) ? tbl(['帳戶','累計進場','累計出場','差異項目'],
    a.accounts.map(x => [esc(x.id),num2(x.entries),num2(x.exits),num2(x.issues)])) : '';
  return box(title, head + note + totals, '每天 13:53 從三帳起算點重新驗算進出場、成交價與損益。' +
    (a.through ? '核對至 ' + esc(a.through) + ' 起始的 5 分 K。' : ''));
}

function liveParallel(data) {
  const title = '平行模擬比較';
  const notes = {waiting: '等待第一批比較資料', gap: '行情缺棒，比較暫停', stale: '比較資料未更新', error: '比較帳讀取失敗'};
  const accounts = ['A', 'C', 'D'].map(id => Array.isArray(data?.accounts) && data.accounts.find(a => a?.id === id));
  if (data?.state !== 'ok' || !accounts.every(a => a && Number.isFinite(a.equity_twd) && Number.isFinite(a.delta_twd))) {
    const msg = !data ? '尚未收到平行模擬資料' : notes[data.state] || '比較資料不完整';
    return box(title, '<p class="' + (!data || data.state === 'waiting' ? 'mut' : 'warn') + '">' + esc(msg) + '</p>',
      data?.through ? '最後一根 5 分 K 起點 ' + esc(data.through) : '');
  }

  const labels = {A: '原四支', C: '四支＋②', D: '四支＋②⑤'};
  const symbols = {1:'①', 2:'②', 3:'③', 4:'④', 5:'⑤', 8:'⑧'};
  const money = v => twd(v) + ' 元';
  const rows = accounts.map(a => {
    const flag = a.halted ? '<span class="down">　已停機</span>' : a.locked ? '<span class="warn">　日鎖</span>' : '';
    const diff = a.id === 'A' ? '<span class="badge">基準</span>' : '較 A ' + money(a.delta_twd);
    return '<div class="line"><div class="row wrap"><b>' + a.id + '　' + labels[a.id] + flag + '</b><span>' + diff +
      '</span></div><small>權益 ' + num2(a.equity_twd) + ' 元　最大回落 ' + num2(a.dd_pct, 2) + '%</small></div>';
  }).join('');
  const detail = accounts.map(a => {
    const positions = Array.isArray(a.positions) ? a.positions.map(p => esc(symbols[p?.sid] || '—') + ' ' +
      esc(p?.side) + ' ' + num2(p?.price)).join('、') || '空手' : '部位不明';
    return '<div class="line"><b>' + a.id + '　' + labels[a.id] + '</b>' + facts([
      ['當日已實現（元）', twd(a.today_twd)], ['累計已實現（元）', twd(a.net_twd)],
      ['累計平倉', num2(a.closed) + ' 筆'], ['口數限制擋單', num2(a.blocked) + ' 次']]) +
      '<p class="mut">持倉與進價　' + positions + '</p></div>';
  }).join('');
  return box(title, '<p class="mut">交易日 ' + esc(data.day) + '　最新 5 分 K 起點 ' + esc(data.through) + '</p>' + rows +
    '<p>D 較 C 的權益差　' + money(accounts[2].equity_twd - accounts[1].equity_twd) + '</p>' +
    fold('三帳損益與持倉', detail, '② 帶量突破　⑤ GMMA 均線趨勢。各帳獨立計算持倉與風控，權益含浮動損益。'),
    '三帳自 ' + esc(data.start) + ' 同步空倉起算。A 只跑③⑧①④，與上方主帳分開記帳。');
}

// 微台後台
function liveView() {
  if (!snap) return liveWaiting();
  const s = snap.system, p = snap.paper, m = snap.market;
  return liveAlerts(snap.alerts) + (snap.notes || []).map(n => '<p class="mut">' + esc(n) + '</p>').join('') +
    box('賺賠（模擬）', facts([['今天', twd(p.today_twd) + ' 元'], ['從 12/21 累計', twd(p.net_twd) + ' 元']])) +
    box('手上部位', list(p.open.map(o => item(esc(o.strategy) + ' ' + esc(o.side), '約 ' + twd(o.twd) + ' 元',
      short(o.entry) + ' 進場 ' + num2(o.entry_price) + '，現價 ' + num2(o.last))), '目前空手。')) +
    box('最近成交', list(p.trades.slice(0, 5).map(t => item(esc(t.strategy) + ' ' + esc(t.side), twd(t.twd) + ' 元',
      short(t.entry) + ' → ' + short(t.exit) + (t.reason ? '，' + esc(t.reason) : ''))), '還沒有做完的交易。')) +
    liveParallel(snap.parallel) +
    liveAudit(snap.audit) +
    folds([
      fold('全部成交', tbl(['出場時間', '策略', '賺賠（元）', '點數', '方向', '進場時間', '進場價', '出場價', '出場原因'],
        p.trades.map(t => [short(t.exit), esc(t.strategy), twd(t.twd), num2(t.points), esc(t.side), short(t.entry), num2(t.entry_price), num2(t.exit_price), esc(t.reason)]), '還沒有做完的交易。'),
        '從 2026/12/21 起算，已扣成本。'),
      fold('策略訊號和有沒有成交', tbl(['時間', '策略', '結果', '動作', '價格'],
        p.decisions.map(d => [short(d.time), esc(d.strategy), esc(d.result), esc(d.effect === '進場' ? '做' + d.side : d.side + '單出場'), num2(d.price)]), '還沒有訊號。')),
      liveEvents(snap.events), liveJobs(snap.jobs),
      fold('行情有沒有收齊', facts([['最後一根 K 棒', short(m.last_bar)], ['這一盤收到', num2(m.bars) + ' 根'], ['少了', esc(m.missing.join('、') || '沒有')],
        ['晚收到', esc(m.slow.map(x => x[0] + ' 晚 ' + x[1] + ' 秒').join('、') || '沒有')]]) +
        tbl(['時間', '開', '高', '低', '收', '量'], m.recent.map(r => [esc(r[0]), ...r.slice(1).map(v => num2(v))]), '沒有 K 棒。')),
      snap.gates ? fold('能不能用真錢', facts([['做完（要 100 筆）', num2(snap.gates.trades_closed) + ' 筆'], ['已跑（要 6 個月）', num2(snap.gates.months_elapsed, 1) + ' 個月'],
        ['總賺÷總賠（要 1.25）', snap.gates.profit_factor === 'INF' ? '沒有虧損' : num2(snap.gates.profit_factor, 2)], ['扣掉最賺 5 筆（要賺）', num2(snap.gates.net_points_ex_top5) + ' 點'],
        ['滑價中間值（要 12 內）', num2(snap.gates.slip_median, 1) + ' 點'], ['滑價偏大時（要 21 內）', num2(snap.gates.slip_p90, 1) + ' 點'], ['滑價樣本', num2(snap.gates.slip_samples) + ' 筆'],
        ['④占總獲利（要 50% 內）', snap.gates.strat4_profit_share_pct == null ? '—' : num2(snap.gates.strat4_profit_share_pct) + '%']]), short(snap.gates.at) + ' 算的，每天 14:10 更新。全部達標後還要人工確認。') : '',
      fold('程式細節', facts([['現在是', {day: '日盤', night: '夜盤'}[s.session] || '休市'], ['程式最後回報', short(s.beat)],
        ['虧損上限', p.halted ? '從高點回落 15%，已停止' : p.locked ? '今天到了，停到收盤' : '沒碰到'], ['還沒完成的委託', num2(s.pending_orders)],
        ['最慢處理', num2(s.max_delay_s, 1) + ' 秒'], ['太晚到的報價', num2(s.late)], ['過期的報價', num2(s.stale)], ['來不及處理', num2(s.overflow)],
        ['歷史 K 棒', num2(s.history_bars) + ' 根，少 ' + num2(s.history_missing)], ['交易日曆還有', num2(s.calendar_days_left) + ' 天'], ['策略版本', esc(s.version)]])),
    ]);
}

async function refreshLive() {
  try {
    const r = await fetch(LIVE_URL + '?t=' + Math.floor(Date.now() / 60000), {cache: 'no-store'});
    if (!r.ok) throw new Error(r.status);
    const next = await r.json();
    if (next.v !== 1) throw new Error('version');
    if (!snap || Date.parse(next.at) >= Date.parse(snap.at)) snap = next;
    liveError = '';
  } catch { liveError = '讀不到最新資料'; }
  liveRender();
}
