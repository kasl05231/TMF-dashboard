// 微台和套利共用發布摘要，各自核對狀態。
const openFolds = new Set();       // 每分鐘重畫時，點開的維持點開

const esc = v => String(v ?? '—').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num2 = (v, d = 0) => v == null ? '—' : Number(v).toLocaleString('zh-TW', {minimumFractionDigits: d, maximumFractionDigits: d});
const twd = v => v == null ? '—' : '<b class="' + (v > 0 ? 'up' : v < 0 ? 'down' : '') + '">' + (v > 0 ? '+' : v < 0 ? '−' : '') + num2(Math.abs(v)) + '</b>';
const short = t => t ? esc(String(t).slice(5, 16).replace('T', ' ').replace('-', '/')) : '—';
// Date.parse 會將 2/30 自動轉入三月。日期必須可原樣還原。
function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const d=new Date(value+'T00:00:00Z');
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
function taipeiISO(ms){
  return new Date(ms+8*3600000).toISOString();
}
function arrival(value){
  if(typeof value!=='string'||!validDate(value.slice(0,10))||
    !/^.{10}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value))return NaN;
  return Date.parse(value);
}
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

const LIVE_LINKS = [['index.html', '微台', 'M3 19V13M9 19V5M15 19V10M21 19V3'], ['00981A.html', '00981A 套利', 'M4 8H19L15 4M20 16H5L9 20'],
  ['architecture.html', '架構圖', 'M9 3H15V8H9ZM3 16H9V21H3ZM15 16H21V21H15ZM12 8V12M6 16V12H18V16'],
  ['fanny.html', '盤感', 'M21 12A9 9 0 1 1 12 3M8 11L12 15L21 5'],
  ['history.html', '回測', 'M3 3V21H21M6 15L11 10L14 13L21 5']];
const liveNav = on => LIVE_LINKS.map(([url, name, path], i) =>
  '<a href="' + url + '"' + (i===on ? ' class="sel" aria-current="page"' : '') +
  (i===2 || i===4 ? ' data-desktop' : '') +
  '><svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>' + name + '</a>').join('');

// 更新程序或分頁休眠都不延長資料效期。舊請求回來時不覆蓋新結果。
function publicRefresh(url, read, fail) {
  let serial=0, expires=0, timer;
  function checkAge(){
    clearTimeout(timer);
    if(!expires)return;
    const wait=expires-Date.now();
    if(wait>0){timer=setTimeout(checkAge,wait);return}
    expires=0;
    fail('資料逾時，已隱藏舊數字');
  }
  document.addEventListener('visibilitychange',checkAge);
  window.addEventListener('pageshow',checkAge);
  return async function refresh(){
    const id=++serial;
    checkAge();
    try {
      const r=await fetch(url+'?t='+Math.floor(Date.now()/60000),{cache:'no-store',signal:AbortSignal.timeout(10000)});
      if(!r.ok)throw Error();
      const data=await r.json();
      if(id!==serial)return;
      const stamp=arrival(data?.at);
      if(!Number.isFinite(stamp)||stamp>Date.now()+60000)throw Error();
      expires=read(data,stamp);
      checkAge();
    } catch {
      if(id!==serial)return;
      expires=0;
      fail('讀不到有效資料，已隱藏舊數字');
    }
  }
}
