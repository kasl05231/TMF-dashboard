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
const folds = items => '<h3>除錯（點開看）</h3>' + items.join('');
const tbl = (heads, rows, empty) => rows.length
  ? '<div class="scroll"><table><thead><tr>' + heads.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'
  : '<p class="mut">' + empty + '</p>';
const facts = items => '<div class="facts">' + items.map(([k, v]) => '<div><small>' + k + '</small><b>' + v + '</b></div>').join('') + '</div>';

// 一筆兩行，手機寬度不會被截斷
const item = (left, right, sub) => '<div class="line"><div class="row"><b>' + left + '</b><span>' + right + '</span></div><small>' + sub + '</small></div>';
const list = (rows, empty) => rows.join('') || '<p class="mut">' + empty + '</p>';

const LIVE_LINKS = [['./', '微台', 'M3 19V13M9 19V5M15 19V10M21 19V3'], ['00981A.html', '00981A 套利', 'M4 8H19L15 4M20 16H5L9 20']];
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
  if (age > 15) list.unshift({level: 'red', text: '這頁的資料 ' + num2(age) + ' 分鐘沒更新，下面是舊的狀態'});
  if (!list.length) return '<section class="okbox"><h2>● 目前沒有異常</h2></section>';
  return '<section class="' + (list.some(a => a.level === 'red') ? 'redbox' : 'yellowbox') + '"><h2>要看的事</h2><ul class="alerts">' +
    list.map(a => '<li class="' + a.level + '">' + esc(a.text) + '</li>').join('') + '</ul></section>';
}

function liveEvents(list) {
  const color = {ERROR: 'down', CRITICAL: 'down', WARNING: 'warn', INFO: 'mut'};
  return fold('錯誤紀錄（昨天到現在）', tbl(['時間', '內容'],
    list.map(e => [short(e.ts) + esc(e.ts.slice(16)), '<span class="wraptext ' + (color[e.level] || '') + '">' + esc(e.text) + '</span>']), '沒有錯誤。'),
    '紅＝錯誤，黃＝注意，灰＝一般紀錄。');
}

const liveJobs = list => fold('排程', tbl(['名稱', '狀態', '最後執行'], list.map(j => [esc(j.name),
  j.ok ? '<span class="up">' + (j.running ? '執行中' : '正常') + '</span>' : '<b class="down">失敗</b>', j.last ? short(j.last) : '重開機後還沒跑']), '讀不到排程。'));

const liveWaiting = () => box(liveError ? '讀不到資料' : '載入中…', '<p class="mut">' + (liveError ? '每分鐘會自動再試一次。' : '') + '</p>');

// 微台後台
function liveView() {
  if (!snap) return liveWaiting();
  const s = snap.system, p = snap.paper, m = snap.market;
  return liveAlerts(snap.alerts) + (snap.notes || []).map(n => '<p class="mut">' + esc(n) + '</p>').join('') +
    box('損益', facts([['今天', twd(p.today_twd) + ' 元'], ['累計', twd(p.net_twd) + ' 元']])) +
    box('手上部位', list(p.open.map(o => item(esc(o.strategy) + ' ' + esc(o.side), '約 ' + twd(o.twd) + ' 元',
      short(o.entry) + ' 進場 ' + num2(o.entry_price) + '，現在 ' + num2(o.last))), '目前空手。')) +
    box('最近成交', list(p.trades.slice(0, 5).map(t => item(esc(t.strategy) + ' ' + esc(t.side), twd(t.twd) + ' 元',
      short(t.entry) + ' → ' + short(t.exit) + (t.reason ? '，' + esc(t.reason) : ''))), '還沒有平倉。')) +
    folds([
      fold('全部成交明細', tbl(['出場', '策略', '損益（元）', '點數', '方向', '進場', '進價', '出價', '原因'],
        p.trades.map(t => [short(t.exit), esc(t.strategy), twd(t.twd), num2(t.points), esc(t.side), short(t.entry), num2(t.entry_price), num2(t.exit_price), esc(t.reason)]), '還沒有平倉。'),
        '從 2026-12-21 起算，已扣成本。'),
      fold('每個訊號怎麼處理', tbl(['時間', '策略', '結果', '動作', '價格'],
        p.decisions.map(d => [short(d.time), esc(d.strategy), esc(d.result), esc(d.effect + d.side), num2(d.price)]), '還沒有訊號。')),
      liveEvents(snap.events), liveJobs(snap.jobs),
      fold('行情', facts([['最後一根 K 棒', short(m.last_bar)], ['這一盤', num2(m.bars) + ' 根'], ['少的 K 棒', esc(m.missing.join('、') || '無')],
        ['慢的 K 棒', esc(m.slow.map(x => x[0] + ' 慢 ' + x[1] + ' 秒').join('、') || '無')]]) +
        tbl(['收棒', '開', '高', '低', '收', '量'], m.recent.map(r => [esc(r[0]), ...r.slice(1).map(v => num2(v))]), '沒有 K 棒。')),
      snap.gates ? fold('真錢門檻', facts([['已平倉', num2(snap.gates.trades_closed) + ' / 100 筆'], ['已跑', num2(snap.gates.months_elapsed, 1) + ' / 6 個月'],
        ['獲利因子（要 1.25）', snap.gates.profit_factor === 'INF' ? '沒有虧損' : num2(snap.gates.profit_factor, 2)], ['去掉最好 5 筆（要 > 0）', num2(snap.gates.net_points_ex_top5) + ' 點'],
        ['滑價中位（要 12 內）', num2(snap.gates.slip_median, 1) + ' 點'], ['滑價九成（要 21 內）', num2(snap.gates.slip_p90, 1) + ' 點'], ['滑價樣本', num2(snap.gates.slip_samples) + ' 筆'],
        ['④佔總獲利（要 50% 內）', snap.gates.strat4_profit_share_pct == null ? '—' : num2(snap.gates.strat4_profit_share_pct) + '%']]), short(snap.gates.at) + ' 計算，每天 14:10 更新。') : '',
      fold('程式狀態', facts([['盤別', {day: '日盤', night: '夜盤'}[s.session] || '休市'], ['最後回報', short(s.beat)],
        ['風控', p.halted ? '已停止' : p.locked ? '今日鎖住' : '正常'], ['未完成委託', num2(s.pending_orders)],
        ['處理延遲', num2(s.max_delay_s, 1) + ' 秒'], ['太晚的成交', num2(s.late)], ['過期的成交', num2(s.stale)], ['處理不及', num2(s.overflow)],
        ['歷史 K 棒', num2(s.history_bars) + ' 根，缺 ' + num2(s.history_missing)], ['交易日曆剩', num2(s.calendar_days_left) + ' 天'], ['策略版本', esc(s.version)]])),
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
