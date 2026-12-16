/* مِحك — لوحة المعلم */
(function () {
'use strict';
var M = window.MIHAK, call = M.call, ar = function (x) { return M.ar(String(x).replace(/(\d)\.(\d)/g, '$1٫$2')); };
var T = { token: null, data: null, tab: 'home', cls: 'الكل', q: '', charts: [] };
var LIBS = { chart: 'lib/chart.umd.js', pdf: 'lib/html2pdf.bundle.min.js', xlsx: 'lib/xlsx.core.min.js' };
var loaded = {};
function lib(k) {
  if (loaded[k]) return loaded[k];
  loaded[k] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = LIBS[k]; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  return loaded[k];
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function minAr(n) { n = +n || 0; var m = n % 100; return ar(n) + ' ' + ((m >= 3 && m <= 10) ? 'دقائق' : 'دقيقة'); }
function fmt(ms) { if (!ms) return '—'; var d = new Date(ms); return ar(d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)); }
function toLocal(ms) { if (!ms) return ''; var d = new Date(ms); return new Date(ms - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
function fromLocal(v) { return v ? new Date(v).getTime() : 0; }
function r1(x) { return Math.round(x * 10) / 10; }
/* الترتيب الأبجدي: أ إ آ ٱ تُعامل ألفًا واحدة، ويُهمل التشكيل والتطويل */
function nameKey(n) { return String(n || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/\s+/g, ' ').trim(); }
function byName(a, b) { return nameKey(a.name).localeCompare(nameKey(b.name), 'ar') || String(a.cls || '').localeCompare(String(b.cls || ''), 'ar'); }
var BRAND = '#0f5c5a', GOLD = '#e3a23b', RED = '#b03a2e';
var TEACHER = 'محمد آل سحمان';

/* ---------- الأنماط ---------- */
var css = document.createElement('style');
css.textContent = [
'#tp{position:fixed;inset:0;z-index:90;background:#f4f7f6;overflow:auto;-webkit-user-select:none;user-select:none;color:#16243a}',
'#tp .tb{position:sticky;top:0;z-index:5;background:#0f5c5a;color:#fff;padding:6px 12px;display:flex;align-items:center;gap:6px;flex-wrap:nowrap;box-shadow:0 3px 0 #e3a23b;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:22px 22px}',
'#tp .tb h2{margin:0;font-size:16px;font-weight:500;white-space:nowrap;display:flex;align-items:baseline;gap:8px;opacity:.97}#tp .tb h2 i{font-style:normal;font-family:"Aref Ruqaa",serif;font-weight:700;font-size:30px;line-height:1.2}#tp .tb h2 span{color:#e3a23b}',
'#tp .tb .sp{flex:1}#tp .x{background:rgba(255,255,255,.14);border:0;color:#fff;border-radius:10px;padding:5px 10px;font-size:13px;white-space:nowrap}',
'#tp .tabs{display:flex;flex-wrap:wrap;gap:2px 4px;padding:6px 10px 0;background:#fff;border-bottom:1px solid #dfe6ec;position:sticky;top:51px;z-index:4}',
'#tp .tabs button{border:0;border-bottom:3px solid transparent;background:none;border-radius:8px 8px 0 0;padding:6px 11px 5px;font-size:14px;font-weight:500;white-space:nowrap;color:#5f6f80}#tp .tabs button:hover{color:#0f5c5a;background:#f2f7f6}',
'#tp .tabs button.on{color:#0f5c5a;border-bottom-color:#e3a23b;background:#eef5f4;font-weight:700}',
'#tp main{max-width:1100px;margin:0 auto;padding:16px 14px 60px}',
'#tp .card{background:#fff;border:1px solid #dfe6ec;border-radius:14px;padding:16px 18px;margin-bottom:14px;box-shadow:0 1px 0 #dfe6ec}',
'#tp .card h3{margin:0 0 12px;font-size:17px;color:#16243a;padding-inline-start:10px;border-inline-start:4px solid #0f5c5a;line-height:1.5}',
'#tp .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px}',
'#tp .kpi{background:#fff;border:1px solid #dfe6ec;border-top:3px solid #0f5c5a;border-radius:12px;padding:12px;text-align:center}',
'#tp .kpi b{display:block;font-family:"Graphik Arabic";font-size:28px;color:#0f5c5a;line-height:1.3}#tp .kpi small{color:#5f6f80;font-size:13px}',
'#tp .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:760px){#tp .grid2{grid-template-columns:1fr}}',
'#tp label{display:block;font-size:13px;color:#6b7a89;margin:10px 0 4px}',
'#tp input,#tp select{font-family:inherit;font-size:16px;padding:9px 12px;border:1.5px solid #dfe6ec;border-radius:12px;width:100%;background:#fcfdfc;color:#16243a}#tp input:focus,#tp select:focus{outline:none;border-color:#0f5c5a;box-shadow:0 0 0 4px #e6f2f1}',
'#tp .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
'#tp .b{border:0;border-radius:12px;padding:9px 16px;font-size:15px;font-family:"Graphik Arabic";font-weight:700;background:#0f5c5a;color:#fff;box-shadow:inset 0 -3px 0 #0a3f3e}#tp .b.l,#tp .b.r{box-shadow:none}#tp .b:active{transform:translateY(1px)}',
'#tp .b.g{background:#e3a23b;color:#3a2600;box-shadow:inset 0 -3px 0 #b97f22}#tp .b.l{background:#eaf3f2;color:#0f5c5a}#tp .b.r{background:#fdf1f0;color:#b03a2e}',
'#tp .b:disabled{opacity:.5}',
'#tp .chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}#tp .chips button{border:1px solid #e3e8ee;background:#fff;border-radius:999px;padding:3px 12px;font-size:14px}#tp .chips button.on{background:#e3a23b;border-color:#e3a23b;color:#3a2600}',
'#tp table{width:100%;border-collapse:collapse;font-size:14.5px}#tp th{background:#eef5f4;color:#0f5c5a;font-weight:700;padding:9px 8px;text-align:right;position:sticky;top:0;border-bottom:2px solid #0f5c5a}',
'#tp td{border-top:1px solid #eef1f4;padding:7px 8px}#tp tr.click{cursor:pointer}#tp tr.click:hover td{background:#fafcfc}',
'#tp .st{display:inline-block;border-radius:999px;padding:0 10px;font-size:12.5px}',
'#tp .st.n{background:#eef1f4;color:#6b7a89}#tp .st.r{background:#fff4e0;color:#8a5a00}#tp .st.d{background:#e8f6ee;color:#1e8449}',
'#tp .tw{overflow:auto;max-height:65vh;border:1px solid #dfe6ec;border-radius:12px}',
'#tp .msg{font-size:14px;margin-top:8px;min-height:20px}#tp .ok{color:#1e8449}#tp .er{color:#b03a2e}',
'#tp .drawer{position:fixed;inset:0;z-index:95;background:rgba(10,30,30,.45);display:flex;justify-content:flex-start}',
'#tp .drawer .in{background:#f4f7f6;width:100%;max-width:440px;height:100%;overflow:auto;padding:18px;border-inline-end:4px solid #e3a23b}#tp .drawer .in h3{font-family:"Noto Naskh Arabic",serif}',
'#tp .bars{display:grid;gap:7px}#tp .bar{display:grid;grid-template-columns:150px 1fr 48px;gap:8px;align-items:center;font-size:14px}',
'#tp .bar i{display:block;height:12px;border-radius:6px;background:#eef1f4;overflow:hidden}#tp .bar i s{display:block;height:100%;background:#0f5c5a}',
'#tp .note{background:#fff8ea;border:1px solid #f1d9a6;border-inline-start:4px solid #e3a23b;border-radius:10px;padding:10px 14px;font-size:14px}',
'#tp .smap .bands{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px}',
'#tp .smap .band{border-radius:12px;padding:6px 2px;text-align:center;cursor:pointer;border:2px solid transparent;line-height:1.25}',
'#tp .smap .band.on{border-color:#1d2b3a}#tp .smap .band b{display:block;font-family:"Graphik Arabic";font-size:22px;line-height:1.15}#tp .smap .band small{display:block;font-size:11.5px;font-weight:600;white-space:nowrap}#tp .smap .band em{display:block;font-style:normal;font-size:11px;opacity:.85}',
'#tp .smap .sr{display:grid;grid-template-columns:38px 1fr 34px;gap:8px;align-items:center;padding:1px 2px;border-radius:8px;cursor:pointer}',
'#tp .smap .sr:hover{background:#f6f9f9}#tp .smap .sr.on{background:#eef5f5}',
'#tp .smap .sc{font-family:"Graphik Arabic";font-weight:700;border-radius:7px;text-align:center;font-size:14px;line-height:22px;color:#fff}',
'#tp .smap .tr{height:20px;background:#f1f4f6;border-radius:6px;overflow:hidden;display:flex;gap:2px;padding:2px}',
'#tp .smap i.rtd{display:inline-block;width:12px;height:12px;border-radius:4px;background:repeating-linear-gradient(45deg,#8e44ad 0 3px,#d7b8e6 3px 6px);vertical-align:middle}#tp .smap .tr i{display:block;flex:1 1 14px;max-width:14px;min-width:3px;border-radius:4px}#tp .smap .cn{font-family:"Graphik Arabic";font-weight:700;font-size:16px;text-align:center;color:#1d2b3a}',
'#tp .smap .names{margin:4px 0 10px 54px;display:flex;flex-wrap:wrap;gap:6px}#tp .smap .names span{background:#fff;border:1px solid #e3e8ee;border-radius:999px;padding:2px 10px;font-size:13.5px;cursor:pointer}',
'#tp .smap .zero{color:#b6c0c9}',
'#tp .rt{display:grid;grid-template-columns:28px 1fr auto auto;gap:8px;align-items:center;padding:7px 4px;border-bottom:1px solid #eef1f4;cursor:pointer}',
'#tp .rt input{width:20px;height:20px;margin:0}#tp .rt .s{font-family:"Graphik Arabic";font-weight:700;color:#fff;border-radius:7px;min-width:34px;text-align:center;padding:1px 6px}',
'#tp .rt small{color:#6b7a89}#tp .rtbar{position:sticky;bottom:0;background:#fff;border-top:1px solid #e3e8ee;padding:10px 0;margin-top:8px}',
'#tp .scards{display:flex;flex-direction:column;gap:6px}#tp .sc2{display:flex;align-items:center;gap:10px;border:1px solid #e9edf1;border-radius:14px;padding:8px 10px;cursor:pointer;background:#fff}',
'#tp .sc2 .n{color:#9aa7b3;font-size:12px;min-width:18px;text-align:center}#tp .sc2 .m{flex:1;min-width:0}#tp .sc2 .m b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'#tp .sc2 .m small{font-size:12.5px;color:#6b7a89}#tp .sc2 .g{min-width:54px;border-radius:12px;text-align:center;padding:4px 6px;line-height:1.15}#tp .sc2 .g b{display:block;font-family:"Graphik Arabic";font-size:20px}#tp .sc2 .g small{font-size:11px}',
'#tp .qgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:5px}#tp .qgrid div{border-radius:10px;padding:5px 2px;text-align:center;line-height:1.2;color:#fff}#tp .qgrid b{display:block;font-size:12px;opacity:.9}#tp .qgrid span{font-family:"Graphik Arabic";font-size:15px;font-weight:700}',
'#tp canvas{max-height:300px}',
'.tlogin{max-width:380px;margin:12vh auto 0}',
'#tp .qv{border:1px solid #e3e8ee;border-radius:16px;padding:12px 14px;margin-bottom:12px;background:#fff;-webkit-user-select:text;user-select:text}',
'#tp .qv h4{margin:0 0 6px;font-size:14px;color:#6b7a89;font-weight:500}#tp .qv h4 b{color:#0f5c5a;font-family:"Graphik Arabic"}',
'#tp .qv .qt{font-weight:500;font-size:16.5px}#tp .qv .figwrap{margin:8px 0}',
'#tp .qv ol{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}#tp .qv li{border:1.5px solid #e3e8ee;border-radius:12px;padding:6px 12px;display:flex;gap:10px;align-items:center}',
'#tp .qv li i{font-style:normal;font-family:"Graphik Arabic";width:24px;height:24px;border-radius:50%;background:#eef2f6;display:flex;align-items:center;justify-content:center;font-size:13px;flex:none}',
'#tp .qv li.ok{border-color:#1e8449;background:#eaf7ef}#tp .qv li.ok i{background:#1e8449;color:#fff}',
'#tp .qv li.bad{border-color:#b03a2e;background:#fbeceb}#tp .qv li.bad i{background:#b03a2e;color:#fff}',
'#tp .qv li em{margin-inline-start:auto;font-style:normal;font-size:12.5px;font-weight:600}',
'#tp .codebox{font-family:"Graphik Arabic";font-size:30px;letter-spacing:6px;color:#0f5c5a;text-align:center;background:#f1f6f6;border-radius:14px;padding:8px;direction:ltr}',
'#tp select,.hpsel{-webkit-appearance:none;appearance:none;direction:rtl;text-align:right;text-align-last:right;background:#fff url("data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 fill=%22none%22 stroke=%22%230f5a55%22 stroke-width=%222%22/></svg>") no-repeat left 10px center;background-size:12px 8px;padding-left:30px!important;padding-right:12px!important}',
'#tp input[type=number]{direction:rtl;text-align:right}',
'#tp .rtrow{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid #eef1f4}#tp .rtn{flex:1;min-width:0}#tp .rtw{display:flex;gap:6px;flex-wrap:wrap;width:240px;justify-content:flex-start}#tp .rtc{width:90px;text-align:center;font-size:14px}#tp .rth{font-size:12.5px;color:#6b7a89;font-weight:700;border-bottom:2px solid #e3e9ee}#tp .rth .rtc{font-size:12.5px}@media(max-width:700px){#tp .rtrow{flex-wrap:wrap}#tp .rtn{flex-basis:100%}#tp .rth .rtw{display:none}#tp .rtc{width:auto;flex:1}}',
'#tp .bell{position:relative;display:inline-flex;align-items:center;padding:5px 9px}#tp .bell b{position:absolute;top:-6px;left:-6px;min-width:18px;height:18px;border-radius:9px;background:#e3a23b;color:#3a2600;font-size:11px;line-height:18px;text-align:center;padding:0 4px;display:none}',
'#tBellP{position:fixed;top:52px;left:12px;z-index:96;width:min(380px,calc(100vw - 24px));max-height:72vh;display:flex;flex-direction:column;background:#fff;border:1px solid #dfe6ec;border-top:4px solid #e3a23b;border-radius:14px;box-shadow:0 18px 40px rgba(10,40,40,.25);overflow:hidden}',
'#tBellP .bh{display:flex;justify-content:space-between;align-items:baseline;padding:10px 14px;border-bottom:1px solid #eef1f4}#tBellP .bh small{color:#6b7a89;font-size:12px}',
'#tBellP .bl{overflow:auto;padding:6px 8px 10px}#tBellP .bi{border-inline-start:4px solid;border-radius:8px;padding:6px 10px;margin:4px 0;background:#fbfcfc;font-size:14px;line-height:1.6;display:flex;flex-direction:column}#tBellP .bi.new{background:#fff8ea}#tBellP .bi small{color:#6b7a89;font-size:11.5px}#tBellP .be{padding:14px;color:#6b7a89;font-size:14px;margin:0}',
'#tp .wag{display:flex;flex-direction:column;align-items:flex-start;gap:2px}#tp .waf{display:flex;gap:8px;font-size:11.5px;color:#6b7a89}#tp .waf label{display:inline-flex;align-items:center;gap:3px;margin:0;font-size:11.5px;color:#6b7a89;cursor:pointer}#tp .waf input{width:13px;height:13px;margin:0;padding:0}',
'.pdfwrap{position:absolute;left:0;top:0;width:0;height:0;overflow:hidden}',
'.html2pdf__overlay{direction:ltr!important;display:block!important}',
'.html2pdf__container{position:absolute!important;left:0!important;right:auto!important;top:0!important;margin:0!important;transform:none!important}',
'.pdfdoc{width:716px;box-sizing:border-box;background:#fff;color:#1d2b3a;direction:rtl;font-family:"Expo Arabic";font-size:13px;line-height:1.7;padding:0}',
'.pdfdoc h1{font-family:"Graphik Arabic";font-size:22px;margin:0;color:#0f5c5a}.pdfdoc h2{font-family:"Graphik Arabic";font-size:16px;margin:16px 0 6px;color:#0f5c5a}',
'.pdfdoc .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #0f5c5a;padding-bottom:8px;margin-bottom:10px}',
'.pdfdoc .hd small{color:#6b7a89}',
'.pdfdoc table{width:100%;border-collapse:collapse;font-size:12.5px}.pdfdoc th{background:#0f5c5a;color:#fff;padding:5px 6px;font-weight:600}',
'.pdfdoc td{border:1px solid #dfe5ea;padding:4px 6px;text-align:center}.pdfdoc td.nm{text-align:right}.pdfdoc tr:nth-child(even) td{background:#f7fafa}',
'.pdfdoc tr{page-break-inside:avoid}.pdfdoc .kp{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.pdfdoc .kp div{border:1px solid #dfe5ea;border-radius:10px;padding:6px;text-align:center}',
'.pdfdoc .kp b{display:block;font-family:"Graphik Arabic";font-size:20px;color:#0f5c5a}.pdfdoc .ft{margin-top:18px;display:flex;justify-content:space-between;color:#6b7a89;font-size:12px}',
'.pdfdoc img{max-width:100%}.pdfdoc .avoid{page-break-inside:avoid}'
].join('\n');
document.head.appendChild(css);

/* ---------- الهيكل ---------- */
var root = document.createElement('div'); root.id = 'tp'; root.className = 'hide'; document.body.appendChild(root);
function $(s) { return root.querySelector(s); }
function open() { root.classList.remove('hide'); document.body.style.overflow = 'hidden'; if (T.token) loadData(); else loginView(); }
function close() { root.classList.add('hide'); document.body.style.overflow = ''; clearInterval(T.auto); }
function frame(inner) {
  var tabs = [['home', 'المتابعة'], ['sched', 'جدولة الاختبار'], ['settings', 'الإعدادات'], ['students', 'الطلاب'], ['grades', 'الدرجات'], ['questions', 'الأسئلة'], ['analysis', 'التحليل'], ['retake', 'الفرصة الثانية'], ['gift', 'خاص'], ['comments', 'التعليقات' + (newCom() ? ' (' + ar(newCom()) + ')' : '')], ['export', 'التصدير'], ['guests', 'الضيوف'], ['log', 'السجل']];
  root.innerHTML = '<div class="tb"><h2 class="gh"><i>مِحك<span>.</span></i> لوحة المعلم</h2><span class="sp"></span><button class="x" id="tRef">تحديث</button><button class="x" id="tOut">خروج</button><button class="x" id="tClose">إغلاق ✕</button><button class="x bell" id="tBell" title="الإشعارات" aria-label="الإشعارات"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><b id="tBellN"></b></button></div>' +
    '<div class="tabs">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (T.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><main id="tMain">' + inner + '</main>';
  [].forEach.call(root.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { T.tab = b.getAttribute('data-t'); render(); }; });
  $('#tClose').onclick = close; $('#tRef').onclick = function () { this.textContent = 'جارٍ التحديث…'; this.disabled = true; loadData(); };
  bindBell();
  $('#tOut').onclick = function () { T.token = null; try { localStorage.removeItem('mihak_t'); } catch (e) {} close(); };
}
try { T.token = localStorage.getItem('mihak_t'); } catch (e) {}

function loginView(msg) {
  root.innerHTML = '<div class="tb"><h2 class="gh"><i>مِحك<span>.</span></i> لوحة المعلم</h2><span class="sp"></span><button class="x" id="tClose">إغلاق ✕</button></div>' +
    '<main><div class="card tlogin"><h3>دخول المعلم</h3><label>كلمة المرور</label><input type="password" id="tPw" autocomplete="current-password">' +
    '<p class="note" id="tFirst" style="margin-top:10px;display:none">أول دخول يعيّن كلمة المرور التي تكتبها (٦ أحرف فأكثر)، فاحفظها جيدًا.</p>' +
    '<button class="b" id="tGo" style="width:100%;margin-top:10px">دخول</button><div class="msg er" id="tMsg">' + esc(msg || '') + '</div></div></main>';
  $('#tClose').onclick = close;
  call({ action: 'tinfo' }).then(function (r) { if (r && r.ok && !r.hasPw && $('#tFirst')) $('#tFirst').style.display = 'block'; }).catch(function () {});
  var go = function () {
    var pw = $('#tPw').value; $('#tGo').disabled = true;
    call({ action: 'tlogin', password: pw }).then(function (r) {
      $('#tGo').disabled = false;
      if (!r.ok) { $('#tMsg').textContent = r.err; return; }
      T.token = r.token; try { localStorage.setItem('mihak_t', r.token); } catch (e) {}
      loadData();
    }).catch(function () { $('#tGo').disabled = false; $('#tMsg').textContent = 'تحقق من الاتصال'; });
  };
  $('#tGo').onclick = go; $('#tPw').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  setTimeout(function () { $('#tPw').focus(); }, 50);
}

function api(body) {
  body.token = T.token;
  /* الإجراءات الجماعية تُرسل مرة واحدة بلا إعادة تلقائية، حتى لا يُعاد تنفيذ ما نُفّذ */
  return call(body, /^(tretake|tunretake|tstudent|tguest|tsettings)$/.test(body.action) ? 1 : undefined).then(function (r) {
    if (!r.ok && /جلسة المعلم/.test(r.err || '') && body.action === 'tdata') { T.token = null; loginView('انتهت الجلسة، ادخل مرة أخرى'); throw new Error('session'); }
    return r;
  });
}
function normalize_(r) {
  r.students.forEach(function (s) { s.inRetake = false;
    if (s.retake > 0 && s.status !== 'أُرسل' && s.prev && s.prev.score !== null && s.prev.score !== undefined && +s.prev.score >= 0) {
      s.inRetake = true; s.score = +s.prev.score; s.s20 = s.prev.s20 === null || s.prev.s20 === undefined ? null : +s.prev.s20; } });
}
function loadData() {
  if (!T.data) root.innerHTML = '<div class="loading" style="padding-top:30vh"><div class="spin"></div>جارٍ تحميل البيانات…</div>';
  return api({ action: 'tdata' }).then(function (r) {
    if (!r.ok) { loginView(r.err); return; }
    normalize_(r); startWatch(); setTimeout(backfillAlerts, 1500); setTimeout(syncSentMarks, 2500);
    if (T.data) diffAlerts(T.data.students, r.students);
    T.data = r; T.bankUnit = {}; r.bank.forEach(function (b) { T.bankUnit[b.id] = b.unit; });
    T.units = []; r.bank.slice().sort(function (a, b) { return a.id - b.id; }).forEach(function (b) { if (T.units.indexOf(b.unit) < 0) T.units.push(b.unit); });
    render(); loadComments();
  }).catch(function (e) { if (e.message !== 'session') loginView('تعذّر الاتصال'); });
}

/* ---------- تعليقات الطلاب وأولياء الأمور ---------- */
function seenCom() { try { return +localStorage.getItem('mihak_cseen') || 0; } catch (e) { return 0; } }
function newCom() { var s = seenCom(); return (T.comments || []).filter(function (c) { return c.t > s; }).length; }
function loadComments() {
  return api({ action: 'tcomments' }).then(function (r) { if (!r || !r.ok) return;
    var old = T.comments, before = old ? old.length : -1; T.comments = r.items;
    if (old && r.items.length > before) r.items.slice(0, r.items.length - before).forEach(function (c) { pushAlert('تعليق جديد من ' + c.by + ' ' + c.name, '#8e44ad'); });
    if (T.tab === 'comments') { try { localStorage.setItem('mihak_cseen', String(Date.now())); } catch (e) {} }
    var tb = root.querySelector('.tabs button[data-t="comments"]'); if (tb) tb.textContent = 'التعليقات' + (newCom() ? ' (' + ar(newCom()) + ')' : '');
    if (T.tab === 'comments' && root.querySelector('#cmList')) render();
  }).catch(function () {});
}
function vComments() {
  var items = T.comments, seen = seenCom();
  try { localStorage.setItem('mihak_cseen', String(Date.now())); } catch (e) {}
  if (!items) { frame('<div class="card"><div class="loading"><div class="spin"></div>جارٍ تحميل التعليقات…</div></div>'); loadComments(); return; }
  var arr = items.filter(function (c) { return T.cls === 'الكل' || c.cls === T.cls; });
  frame(chips() + '<div class="card" id="cmList"><h3 style="margin-top:0">تعليقات الطلاب وأولياء الأمور (' + ar(arr.length) + ')</h3>' +
    '<p style="margin:0 0 10px;font-size:13.5px;color:#6b7a89">تصل من مربع «رسالتك للمعلم» أسفل كبسولة النتائج، وهي لك وحدك.</p>' +
    (arr.length ? arr.map(function (c) { var nw = c.t > seen;
      return '<div style="border:1px solid ' + (nw ? '#d7b8e6' : '#e3e9ee') + ';background:' + (nw ? '#faf5fd' : '#fff') + ';border-radius:14px;padding:12px 14px;margin-bottom:10px">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + esc(c.name) + ' <small style="color:#6b7a89;font-weight:400">' + esc(c.cls) + '</small></b><span class="st" style="background:' + (c.by === 'ولي الأمر' ? '#e8f0fb;color:#2471a3' : '#eef6f5;color:#0f5a55') + '">' + esc(c.by) + '</span></div>' +
        '<p style="margin:8px 0 6px;white-space:pre-wrap;line-height:1.8">' + esc(c.text) + '</p><small style="color:#9aa7b3">' + esc(fmt(c.t)) + (nw ? ' · <b style="color:#8e44ad">جديد</b>' : '') + '</small></div>'; }).join('') :
      '<p style="color:#6b7a89">لا توجد تعليقات حتى الآن.</p>') + '</div>');
  bindChips();
}

/* ---------- تنبيهات الفرصة الثانية ---------- */
var WHO_AR = { g: 'ولي الأمر', s: 'الطالب', b: 'ولي الأمر والطالب' };
function hm(ms) { try { return new Date(ms).toLocaleTimeString('ar-SA-u-nu-arab', { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
function diffAlerts(oldA, newA) {
  var o = {}; oldA.forEach(function (x) { o[x.acc] = x; });
  newA.forEach(function (n) {
    var p = o[n.acc]; if (!p || !(n.retake > 0)) return;
    var po = p.opened || {}, no = n.opened || {};
    ['b', 'g', 's'].forEach(function (w) { if (no[w] && !po[w]) pushAlert('فتح ' + WHO_AR[w] + ' كبسولة ' + n.name, '#2471a3'); });
    if (p.status !== n.status) {
      if (n.status === 'جارٍ') pushAlert(n.name + ' بدأ اختبار الفرصة الثانية', '#8a5a00');
      else if (n.status === 'أُرسل') pushAlert(n.name + ' أرسل اختباره — الدرجة المعتمدة ' + ar(n.s20) + ' من ٢٠', '#1e8449');
    }
  });
}
/* ---------- الإشعارات: تُحفظ كلها في الجهاز ولا يضيع منها شيء ---------- */
function loadAlerts() { if (T.alerts) return T.alerts; try { T.alerts = JSON.parse(localStorage.getItem('mihak_alerts') || '[]'); } catch (e) { T.alerts = []; } T.alertSeen = +(function () { try { return localStorage.getItem('mihak_alerts_seen'); } catch (e) { return 0; } })() || 0; return T.alerts; }
function saveAlerts() { try { localStorage.setItem('mihak_alerts', JSON.stringify(T.alerts.slice(0, 3000))); localStorage.setItem('mihak_alerts_seen', String(T.alertSeen || 0)); } catch (e) {} }
function addAlert(a) { loadAlerts(); T.alerts.unshift(a); T.alerts.sort(function (x, y) { return y.t - x.t; }); saveAlerts(); bellCount(); if (T.bellOpen) drawBell(); }
function bellCount() { var b = document.getElementById('tBellN'); if (!b) return; var n = loadAlerts().filter(function (a) { return a.t > (T.alertSeen || 0); }).length; b.textContent = n ? (n > 99 ? '٩٩+' : ar(n)) : ''; b.style.display = n ? '' : 'none'; }
function alertTime(t) { var d = new Date(t), now = new Date(); var same = d.toDateString() === now.toDateString(); return (same ? '' : HF({ weekday: 'long', day: 'numeric', month: 'long' }).format(d) + ' — ') + hm12(t); }
function drawBell() {
  var p = document.getElementById('tBellP'); if (!p) return; var A = loadAlerts(), seen = T.bellSeenBefore || 0;
  p.innerHTML = '<div class="bh"><b>الإشعارات</b><small>' + ar(A.length) + ' إشعارًا محفوظًا</small></div>' +
    (A.length ? '<div class="bl">' + A.map(function (a) { return '<div class="bi' + (a.t > seen ? ' new' : '') + '" style="border-inline-start-color:' + (a.c || '#0f5a55') + '"><span>' + esc(a.text) + '</span><small>' + esc(alertTime(a.t)) + '</small></div>'; }).join('') + '</div>'
      : '<p class="be">لا توجد إشعارات بعد. ستظهر هنا عند فتح الكبسولات وبدء الطلاب وإرسالهم.</p>');
}
function bindBell() {
  var b = document.getElementById('tBell'); if (!b) return; bellCount();
  b.onclick = function (e) {
    e.stopPropagation(); var p = document.getElementById('tBellP');
    if (p) { p.remove(); T.bellOpen = false; return; }
    p = document.createElement('div'); p.id = 'tBellP'; root.appendChild(p); T.bellOpen = true;
    T.bellSeenBefore = T.alertSeen || 0; T.alertSeen = Date.now(); saveAlerts(); bellCount(); drawBell();
    setTimeout(function () { document.addEventListener('click', function off(ev) { var q = document.getElementById('tBellP'); if (q && !q.contains(ev.target) && ev.target.id !== 'tBell') { q.remove(); T.bellOpen = false; document.removeEventListener('click', off); } }); }, 0);
  };
}
/* ما فات أثناء إغلاق اللوحة يُستكمل من سجل الخادم */
function backfillAlerts() {
  if (T.backfilled) return; T.backfilled = true; var since = (loadAlerts()[0] || {}).t || (Date.now() - 2 * 86400000), until = Date.now();
  api({ action: 'tlog' }).then(function (r) {
    if (!r || !r.ok || !T.data) return; var nm = {}; T.data.students.forEach(function (s) { nm[String(s.acc).split('@')[0]] = s.name; });
    var add = [];
    r.rows.forEach(function (x) {
      var t = x[0], acc = String(x[1] || '').split('@')[0], ev = x[2], d = String(x[3] || ''), n = nm[acc]; if (!t || t <= since || t > until || !n) return;
      if (ev === 'بدء') add.push({ t: t, text: n + ' بدأ الاختبار', c: '#8a5a00' });
      else if (ev === 'إرسال') add.push({ t: t, text: n + ' أرسل اختباره' + (/تجاوز حد الخروج/.test(d) ? ' (أُرسل تلقائيًا بسبب الخروج)' : /انتهاء الوقت|الوقت/.test(d) ? ' (انتهى الوقت)' : ''), c: '#1e8449' });
      else if (ev === 'خروج من الصفحة') add.push({ t: t, text: n + ' غادر صفحة الاختبار', c: '#b03a2e' });
      else if (ev === 'رمز خاطئ') add.push({ t: t, text: n + ' أدخل رمزًا خاطئًا', c: '#b03a2e' });
    });
    if (add.length) { loadAlerts(); T.alerts = T.alerts.concat(add).sort(function (a, b) { return b.t - a.t; }); saveAlerts(); bellCount(); if (T.bellOpen) drawBell(); }
  }).catch(function () {});
}
function pushAlert(text, color) {
  addAlert({ t: Date.now(), text: text, c: color || '#0f5a55' });
  var box = document.getElementById('mkToasts'); if (!box) { box = document.createElement('div'); box.id = 'mkToasts'; box.style.cssText = 'position:fixed;bottom:16px;left:16px;right:16px;z-index:99999;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none'; document.body.appendChild(box); }
  var el = document.createElement('div'); el.style.cssText = 'max-width:460px;width:100%;background:#fff;border-right:6px solid ' + (color || '#0f5a55') + ';box-shadow:0 8px 24px rgba(0,0,0,.18);border-radius:14px;padding:12px 14px;font:600 15px "Graphik Arabic",system-ui;color:#1d2b3a;direction:rtl;pointer-events:auto';
  el.textContent = text; box.appendChild(el); setTimeout(function () { el.remove(); }, 9000);
  try { var A = window.AudioContext || window.webkitAudioContext; if (A) { var c = T.ac || (T.ac = new A()), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.15, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .5); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .5); } } catch (e) {}
  try { if (window.Notification && Notification.permission === 'granted' && document.hidden) new Notification('مِحك', { body: text }); } catch (e) {}
}
function startWatch() {
  if (T.watch) return;
  T.watch = setInterval(function () {
    if (!T.data || !T.token || root.classList.contains('hide')) return;
    loadComments();
    var active = T.data.students.some(function (s) { return s.retake > 0 && s.status !== 'أُرسل'; }); if (!active) return;
    if (T.tab === 'home') return; /* المتابعة تتحدث وحدها */
    if (T.tab === 'retake') { var ae = document.activeElement; if (ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && root.contains(ae)) return; loadData(); return; }
    api({ action: 'tdata' }).then(function (r) { if (!r.ok || !T.data) return; normalize_(r); diffAlerts(T.data.students, r.students); T.data = r; }).catch(function () {});
  }, 30000);
}

/* ---------- حسابات ---------- */
function list() {
  return T.data.students.filter(function (s) { return T.cls === 'الكل' || s.cls === T.cls; }).sort(byName);
}
function classes() { var c = []; T.data.students.forEach(function (s) { if (c.indexOf(s.cls) < 0) c.push(s.cls); }); return c.sort(); }
function stats(arr) {
  var done = arr.filter(function (s) { return (s.status === 'أُرسل' || s.inRetake) && s.s20 !== null; }), v = done.map(function (s) { return +s.s20; }).sort(function (a, b) { return a - b; });
  var n = v.length, sum = v.reduce(function (a, b) { return a + b; }, 0);
  return { all: arr.length, done: n, run: arr.filter(function (s) { return s.status === 'جارٍ'; }).length, notyet: arr.filter(function (s) { return s.status === 'لم يبدأ' && !s.inRetake; }).length, inrt: arr.filter(function (s) { return s.inRetake; }).length,
    mean: n ? r1(sum / n) : 0, median: n ? (n % 2 ? v[(n - 1) / 2] : r1((v[n / 2 - 1] + v[n / 2]) / 2)) : 0, max: n ? v[n - 1] : 0, min: n ? v[0] : 0,
    pass: n ? Math.round(100 * v.filter(function (x) { return x >= 10; }).length / n) : 0,
    sd: n ? r1(Math.sqrt(v.reduce(function (a, x) { return a + (x - sum / n) * (x - sum / n); }, 0) / n)) : 0, vals: v };
}
function unitStats(arr) {
  var u = {}; T.units.forEach(function (n) { u[n] = { right: 0, total: 0 }; });
  arr.forEach(function (s) { if (s.result && s.result.perUnit) for (var k in s.result.perUnit) { if (!u[k]) u[k] = { right: 0, total: 0 }; u[k].right += s.result.perUnit[k].right; u[k].total += s.result.perUnit[k].total; } });
  return T.units.map(function (n) { return { unit: n, pct: u[n].total ? Math.round(100 * u[n].right / u[n].total) : 0 }; });
}
function itemStats(arr) {
  var q = {}; T.data.bank.forEach(function (b) { q[b.id] = { id: b.id, unit: b.unit, right: 0, total: 0, blank: 0 }; });
  arr.forEach(function (s) { if (s.result && s.result.detail) s.result.detail.forEach(function (d) { var x = q[d[0]]; if (!x) return; x.total++; if (d[3]) x.right++; if (d[1] === null) x.blank++; }); });
  return Object.keys(q).map(function (k) { var x = q[k]; x.pct = x.total ? Math.round(100 * x.right / x.total) : 0; return x; }).sort(function (a, b) { return a.id - b.id; });
}
function badge(s) { if (s.inRetake) return '<span class="st" style="background:#f3e8fa;color:#8e44ad">فرصة ثانية' + (s.status === 'جارٍ' ? ' — جارٍ' : '') + '</span>'; var c = s.status === 'أُرسل' ? 'd' : s.status === 'جارٍ' ? 'r' : 'n'; return '<span class="st ' + c + '">' + esc(s.status) + '</span>'; }
function chips() { return '<div class="chips">' + ['الكل'].concat(classes()).map(function (c) { return '<button data-c="' + esc(c) + '" class="' + (T.cls === c ? 'on' : '') + '">' + esc(c) + '</button>'; }).join('') + '</div>'; }
function bindChips() { [].forEach.call(root.querySelectorAll('.chips button'), function (b) { b.onclick = function () { T.cls = b.getAttribute('data-c'); render(); }; }); }

/* ---------- العرض ---------- */
function render() {
  T.charts.forEach(function (c) { c.destroy(); }); T.charts = [];
  clearInterval(T.auto);
  var f = { home: vHome, sched: vSched, settings: vSettings, students: vStudents, grades: vGrades, questions: vQuestions, analysis: vAnalysis, retake: vRetake, gift: vGift, comments: vComments, export: vExport, guests: vGuests, log: vLog }[T.tab];
  f();
}

/* ---------- خريطة الدرجات: عدد الطلاب عند كل درجة ---------- */
var BANDS = [
  { n: 'ممتاز', lo: 18, hi: 20, c: '#1e8449', bg: '#e8f6ee' },
  { n: 'جيد جدًا', lo: 15, hi: 17.99, c: '#0f5c5a', bg: '#e6f1f1' },
  { n: 'جيد', lo: 12, hi: 14.99, c: '#c48a1c', bg: '#fff4e0' },
  { n: 'مقبول', lo: 10, hi: 11.99, c: '#d4741f', bg: '#fdeee2' },
  { n: 'دون ١٠', lo: 0, hi: 9.99, c: '#b03a2e', bg: '#fbeceb' }
];
function bandOf(v) { for (var i = 0; i < BANDS.length; i++) if (v >= BANDS[i].lo && v <= BANDS[i].hi + 0.001) return BANDS[i]; return BANDS[BANDS.length - 1]; }
function scoreMap() {
  var done = list().filter(function (s) { return (s.status === 'أُرسل' || s.inRetake) && s.s20 !== null; }), nrt = done.filter(function (s) { return s.inRetake; }).length;
  if (!done.length) return '<div class="card smap"><h3>خريطة الدرجات</h3><p style="margin:0;color:#6b7a89">ستظهر هنا أعداد الطلاب عند كل درجة بعد أن يرسلوا اختباراتهم.</p></div>';
  var by = {}; done.forEach(function (s) { var k = Math.round(+s.s20); (by[k] = by[k] || []).push(s); });
  var mx = 1; for (var k in by) mx = Math.max(mx, by[k].length);
  var h = '<div class="card smap"><h3>خريطة الدرجات <small style="color:#6b7a89;font-weight:400">— ' + ar(done.length) + ' طالبًا' + (nrt ? '، منهم <b style="color:#8e44ad">' + ar(nrt) + '</b> في الفرصة الثانية بدرجتهم السابقة <i class="rtd"></i>' : ' أرسلوا') + '</small></h3><div class="bands">';
  BANDS.forEach(function (b, i) {
    var n = done.filter(function (s) { return bandOf(+s.s20) === b; }).length;
    h += '<div class="band' + (T.band === i ? ' on' : '') + '" data-b="' + i + '" style="background:' + b.bg + ';color:' + b.c + '"><b>' + ar(n) + '</b><small>' + b.n + '</small><em><bdi dir="ltr">' + ar(b.lo) + '–' + ar(Math.floor(b.hi)) + '</bdi></em><em style="font-weight:700;opacity:1">' + ar(Math.round(100 * n / done.length)) + '٪</em></div>';
  });
  h += '</div>';
  for (var sc = 20; sc >= 0; sc--) {
    var arr = by[sc] || [], b = bandOf(sc);
    if (T.band !== undefined && T.band !== null && BANDS[T.band] !== b) continue;
    if (!arr.length && sc < 20 && T.hideZero) continue;
    h += '<div class="sr' + (T.openScore === sc ? ' on' : '') + '" data-s="' + sc + '"><span class="sc" style="background:' + b.c + '">' + ar(sc) + '</span><span class="tr">' +
      arr.slice().sort(function (x, y) { return (x.inRetake ? 1 : 0) - (y.inRetake ? 1 : 0); }).map(function (s) { return s.inRetake ? '<i class="rtd" title="في الفرصة الثانية"></i>' : '<i style="background:' + b.c + '"></i>'; }).join('') + '</span><span class="cn' + (arr.length ? '' : ' zero') + '">' + ar(arr.length) + '</span></div>';
    if (T.openScore === sc && arr.length) h += '<div class="names">' + arr.sort(byName).map(function (s) { return '<span data-a="' + s.acc + '"' + (s.inRetake ? ' style="border-color:#8e44ad"' : '') + '>' + esc(s.name) + ' <small style="color:#6b7a89">' + esc(s.cls.replace('الثاني ', '')) + (s.inRetake ? ' · <b style="color:#8e44ad">فرصة ثانية</b>' : '') + '</small></span>'; }).join('') + '</div>';
  }
  h += '<button class="b r" id="smRt" style="width:100%;margin-top:10px">فرصة ثانية لأصحاب الدرجات المنخفضة ←</button>' + '<div class="row" style="margin-top:8px;font-size:13px;color:#6b7a89">اضغط على درجة لترى أسماء أصحابها، وعلى فئة لتصفيتها. <label style="display:inline-flex;gap:4px;align-items:center;margin:0 8px"><input type="checkbox" id="hz" style="width:auto" ' + (T.hideZero ? 'checked' : '') + '> إخفاء الدرجات الفارغة</label></div></div>';
  return h;
}
function bindScoreMap() {
  [].forEach.call(root.querySelectorAll('.smap .band'), function (el) { el.onclick = function () { var b = +el.getAttribute('data-b'); T.band = T.band === b ? null : b; T.openScore = null; render(); }; });
  [].forEach.call(root.querySelectorAll('.smap .sr'), function (el) { el.onclick = function () { var s = +el.getAttribute('data-s'); T.openScore = T.openScore === s ? null : s; render(); }; });
  [].forEach.call(root.querySelectorAll('.smap .names span'), function (el) { el.onclick = function () { studentDrawer(el.getAttribute('data-a')); }; });
  var rt = root.querySelector('#smRt'); if (rt) rt.onclick = function () { T.tab = 'retake'; render(); };
  var kr = root.querySelector('#kRt'); if (kr) kr.onclick = function () { T.tab = 'retake'; render(); };
  var hz = root.querySelector('#hz'); if (hz) hz.onchange = function () { T.hideZero = hz.checked; render(); };
}

/* ---------- الفرصة الثانية ---------- */

var ARMAP = ' اأإآءؤئبتةثجحخدذرزسشصضطظعغفقكلمنهوىيـ', ARKEY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function arEnc(x) { return String(x || '').trim().replace(/\s+/g, ' ').split('').map(function (ch) { var i = ARMAP.indexOf(ch); return i >= 0 ? ARKEY[i] : '.' + ('000' + ch.charCodeAt(0).toString(36)).slice(-4); }).join(''); }
function shortLink(st, who, tok, from) {
  var p = String(tok).split('~'), acc = p[0].replace(/^I:/, ''), cfg = T.data.settings;
  var prev = st.prev && st.prev.s20 != null ? st.prev.s20 : (st.s20 != null ? st.s20 : '');
  var f = [who, acc, (+p[1]).toString(36), p[2].slice(0, 10), arEnc(st.name), arEnc((st.guardian || '').replace(/\s*-\s*$/, '')), prev, Math.floor(from / 60000).toString(36), Math.floor((st.ownTo || 0) / 60000).toString(36), cfg.durationMin || 0, arEnc(st.cls.replace('الثاني ', ''))];
  return 'https://mihak.binsehman.com/?c=' + f.join('~');
}
function invPack(s) {
  var p = s.prev && s.prev.s20 != null ? s.prev.s20 : (s.s20 != null ? s.s20 : '');
  var a = [s.name, s.cls, s.guardian || '', p, s.ownFrom || s.from || (T.data.settings && T.data.settings.from) || 0, s.ownTo || s.to || (T.data.settings && T.data.settings.to) || 0, (T.data.settings && T.data.settings.durationMin) || 0, String(s.acc).split('@')[0]];
  var b = new TextEncoder().encode(JSON.stringify(a)), bin = ''; for (var i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/* أرقام التواصل بعد التحقق: إن تطابق جوال الطالب وولي الأمر يُكتفى برقم واحد */
function contactsOf(s) {
  var g = waNum(s.gphone), t = waNum(s.phone), out = [];
  if (g && t && g === t) out.push({ who: 'b', label: 'ولي الأمر والطالب', shared: true });
  else { if (g) out.push({ who: 'g', label: 'ولي الأمر' }); if (t) out.push({ who: 's', label: 'الطالب' }); }
  return out;
}
function flagOf(s, who) { var f = s.flags || {}; return who === 'b' ? (f.g || f.s || '') : (f[who] || ''); }
function flaggedList() {
  var out = []; (T.data.students || []).forEach(function (s) { var f = s.flags || {}, shared = waNum(s.phone) && waNum(s.phone) === waNum(s.gphone);
    if (shared && (f.g || f.s)) out.push({ s: s, who: 'b', kind: f.g || f.s, num: s.gphone });
    else { if (f.g) out.push({ s: s, who: 'g', kind: f.g, num: s.gphone }); if (f.s) out.push({ s: s, who: 's', kind: f.s, num: s.phone }); } });
  return out.sort(function (a, b) { return byName(a.s, b.s); });
}
function adminMsg() {
  var L = flaggedList(), line = function (x, i) { return ar(i + 1) + '. الطالب/ ' + x.s.name + ' (' + x.s.cls + ') — ' + (x.who === 'g' ? 'جوال ولي الأمر' : x.who === 's' ? 'جوال الطالب' : 'جوال ولي الأمر والطالب') + ': ' + localNum(x.num); };
  var a = L.filter(function (x) { return x.kind === 'nowa'; }), b = L.filter(function (x) { return x.kind === 'wrong'; });
  return 'السلام عليكم ورحمة الله وبركاته\nإدارة متوسطة بدر الكبرى الموقرة\n\nنفيدكم بأن الأرقام التالية المسجلة في منصة مدرستي تعذّر التواصل معها بشأن اختبار الفترة الثانية لمادة الرياضيات:' +
    (a.length ? '\n\nأولًا: أرقام ليس عليها واتساب:\n' + a.map(line).join('\n') : '') +
    (b.length ? '\n\n' + (a.length ? 'ثانيًا' : 'أولًا') + ': أرقام خطأ أو انتقلت لغير صاحبها:\n' + b.map(line).join('\n') : '') +
    '\n\nنأمل التكرم بالتواصل مع أولياء الأمور لتحديث الأرقام في منصة مدرستي، شاكرين لكم تعاونكم.\n\nمعلم المادة/ محمد آل سحمان\nمتوسطة بدر الكبرى';
}
function waSent(acc, who) { var st = T.data && T.data.students.filter(function (x) { return x.acc === acc; })[0]; if (st && st.wsent && st.wsent[who]) return true; try { return !!localStorage.getItem('mihak_wa_' + acc + '_' + who); } catch (e) { return false; } }
/* نقل علامات «أُرسل» المحفوظة في هذا الجهاز إلى الخادم مرة واحدة */
function syncSentMarks() {
  if (T.wsSynced || !T.data) return; T.wsSynced = true; var marks = [];
  try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i), m = /^mihak_wa_(.+)_([gsb])$/.exec(k || ''); if (!m) continue;
    var st = T.data.students.filter(function (x) { return x.acc === m[1]; })[0]; if (st && !(st.wsent && st.wsent[m[2]])) marks.push([m[1], m[2], +localStorage.getItem(k) || Date.now()]); } } catch (e) {}
  if (marks.length) api({ action: 'twsync', marks: marks }).then(function (r) { if (r && r.ok) marks.forEach(function (m) { var st = T.data.students.filter(function (x) { return x.acc === m[0]; })[0]; if (st) { st.wsent = st.wsent || {}; st.wsent[m[1]] = m[2]; } }); }).catch(function () {});
}
function localNum(p) { var n = waNum(p); return n && n.indexOf('966') === 0 ? '0' + n.slice(3) : (n || '—'); }
function niceTime(ms) {
  if (!ms) return '—';
  try { return HLONG.format(new Date(ms)).replace(/\s*هـ\s*$/, '') + 'هـ — الساعة ' + hm12(ms); } catch (e) { return fmt(ms); }
}
function retakeMsg(s, who) {
  var pv = s.prev && s.prev.s20 !== undefined && s.prev.s20 !== null ? ar(s.prev.s20) : '—';
  var dur = minAr(T.data.settings.durationMin), from = niceTime(s.ownFrom), to = niceTime(s.ownTo), link = 'https://mihak.binsehman.com';
  var g = s.guardian && s.guardian.replace(/\s*-\s*$/, '').trim() ? s.guardian.replace(/\s*-\s*$/, '').trim() : 'ولي أمر الطالب';
  var sign = '\n\nمعلم المادة/ محمد آل سحمان\nمتوسطة بدر الكبرى';
  var info = '\n\n• الموعد: من ' + from + '\n   إلى ' + to + '\n• المدة: ' + dur + ' من لحظة البدء\n• الرابط: ' + link;
  if (who === 'g') return 'ولي أمر الطالب رعاكم الله\nالسلام عليكم ورحمة الله وبركاته\nأسعد الله أوقاتكم بكل خير\n\n' +
    'نفيدكم بأن ابنكم الطالب/ ' + s.name + ' (' + s.cls + ') حصل في اختبار الفترة الثانية لمادة الرياضيات على (' + pv + ' من ٢٠).\n\n' +
    'وحرصًا على مصلحته أُتيحت له بإذن الله فرصة ثانية (اختبار تحسين) بنموذج جديد، وتُعتمد له الدرجة الأعلى من المحاولتين، فلا يخسر شيئًا.' +
    info + '\n• الدخول: حسابه في منصة مدرستي، والرمز آخر ٤ أرقام من جوال ولي الأمر المسجل في منصة مدرستي.\n\n' +
    'نأمل حثّه على المراجعة والدخول في الوقت المحدد.\nوفقه الله وبارك فيه.' + sign;
  return 'ابني الطالب/ ' + s.name + ' وفقك الله\nالسلام عليكم ورحمة الله وبركاته\nأسعد الله أوقاتكم بكل خير\n\n' +
    'حصلت في اختبار الفترة الثانية لمادة الرياضيات على (' + pv + ' من ٢٠)، وقد أُتيحت لك بإذن الله فرصة ثانية (اختبار تحسين) بنموذج جديد، وتُعتمد لك الدرجة الأعلى من المحاولتين، فلا تخسر شيئًا.' +
    info + '\n• الدخول: حسابك في منصة مدرستي، والرمز آخر ٤ أرقام من جوال ولي أمرك المسجل في منصة مدرستي.\n\n' +
    'راجع دروسك واستعن بالله، وأنت أهل للتفوق بإذن الله تعالى.' + sign;
}
function retakePDF(arr) {
  arr = sorted(arr); if (!arr.length) throw new Error('لا يوجد طلاب في الفرصة الثانية');
  var f = arr[0].ownFrom, t = arr[0].ownTo;
  var h = header('كشف طلاب الفرصة الثانية للتواصل') +
    '<p style="margin:0 0 8px;font-size:12px">موعد الفرصة الثانية: من ' + esc(niceTime(f)) + ' إلى ' + esc(niceTime(t)) + ' — تُعتمد الدرجة الأعلى من المحاولتين.</p>' +
    '<table><thead><tr><th style="width:26px">م</th><th>اسم الطالب</th><th style="width:58px">الفصل</th><th style="width:52px">السابقة من ٢٠</th><th>ولي الأمر</th><th style="width:92px">جوال ولي الأمر</th><th style="width:92px">جوال الطالب</th><th style="width:52px">تم التواصل</th></tr></thead><tbody>' +
    arr.map(function (s, i) {
      var pv = s.prev && s.prev.s20 !== undefined && s.prev.s20 !== null ? ar(s.prev.s20) : '—';
      return '<tr><td>' + ar(i + 1) + '</td><td class="nm">' + esc(s.name) + '</td><td>' + esc(s.cls.replace('الثاني ', '')) + '</td><td><b style="color:#b03a2e">' + (pv === '—' ? 'لم يختبر' : pv) + '</b></td><td class="nm" style="font-size:11px">' + esc((s.guardian || '').replace(/\s*-\s*$/, '')) + '</td>' +
        (contactsOf(s).some(function (c) { return c.shared; }) ? '<td colspan="2" data-keep><span dir="ltr">' + esc(localNum(s.gphone)) + '</span></td>' : '<td data-keep dir="ltr">' + esc(localNum(s.gphone)) + '</td><td data-keep dir="ltr">' + esc(localNum(s.phone)) + '</td>') + '<td>' + (waSent(s.acc, 'g') || waSent(s.acc, 's') || waSent(s.acc, 'b') ? '✓' : '☐') + '</td></tr>';
    }).join('') + '</tbody></table>' + footer();
  return makePDF(h, 'طلاب الفرصة الثانية - ' + fileTag() + '.pdf');
}
function vRetake() {
  if (T.rtMax === undefined) T.rtMax = 15;
  var isAbs = function (s) { return s.status === 'لم يبدأ' && !(s.retake > 0) && !s.start && (s.s20 === null || s.s20 === undefined); };
  var sent = list().filter(function (s) { return (s.status === 'أُرسل' && s.s20 !== null) || isAbs(s); }).sort(function (a, b) { if (T.rtSort !== 'grade') return byName(a, b); var x = isAbs(a) ? -1 : a.s20, y = isAbs(b) ? -1 : b.s20; return x - y || byName(a, b); });
  if (!T.rtSel || T.rtKey !== T.rtMax + '|' + T.cls) { T.rtSel = {}; T.rtKey = T.rtMax + '|' + T.cls; sent.forEach(function (s) { if (s.s20 < T.rtMax) T.rtSel[s.acc] = 1; }); }
  var n = sent.filter(function (s) { return T.rtSel[s.acc]; }).length;
  if (false) { var d = new Date(); d.setSeconds(0, 0); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5); T.rtFrom = d.getTime(); T.rtTo = T.rtFrom + 3 * 3600000; }
  var againH = '';
  var again = list().filter(function (s) { return s.retake > 0 && s.ownTo; });
  if (T.rtSort === 'grade') again.sort(function (a, b) { var x = a.prev && a.prev.s20 != null ? +a.prev.s20 : (a.s20 != null ? +a.s20 : -1), y = b.prev && b.prev.s20 != null ? +b.prev.s20 : (b.s20 != null ? +b.s20 : -1); return x - y || byName(a, b); });
  if (again.length) againH = '<div class="card"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h3 style="color:#0f5c5a;margin:0">✓ في فرصتهم الثانية الآن (' + ar(again.length) + ')</h3><div class="row" style="gap:8px"><button class="b l" id="rtSort2" style="padding:7px 14px">' + (T.rtSort === 'grade' ? 'ترتيب أبجدي' : 'ترتيب بالدرجة') + '</button>' + (function () { var n = flaggedList().length; return n ? '<button class="b g" id="rtAdm" style="padding:7px 14px">إبلاغ الإدارة بالأرقام (' + ar(n) + ')</button>' : ''; })() + '<button class="b r" id="rtPdf" style="padding:7px 14px">كشف التواصل — PDF</button><button class="b l" id="rtCancel" style="padding:7px 14px">إلغاء الفرصة الثانية لهم</button></div></div><div class="msg" id="rtCMsg"></div>' +
    (function () { var to = again[0] && again[0].ownTo, left = to ? Math.floor((to - Date.now()) / 60000) : 9999, dur = +T.data.settings.durationMin || 0;
      var info = to ? '<div style="margin:8px 0;padding:9px 12px;border-radius:12px;background:#eef6f5;color:#0f5a55;font-size:13.5px;font-weight:600">موعدهم الحالي: يُغلق ' + esc(niceTime(to)) + ' — الباقي ' + (left >= 60 ? ar(Math.floor(left / 60)) + ' س ' + ar(left % 60) + ' د' : minAr(Math.max(0, left))) + '، ومدة الاختبار ' + minAr(dur) + '</div>' : '';
      return info + (to && left < dur ? '<div style="margin:8px 0;padding:10px 12px;border-radius:12px;background:#fbeceb;color:#b03a2e;font-size:13.5px;font-weight:600">تنبيه: الباقي على إغلاق الفرصة الثانية ' + minAr(Math.max(0, left)) + '، وهو أقل من مدة الاختبار (' + minAr(dur) + '). من يبدأ الآن سيُقطع وقته عند الإغلاق؛ مدّد الموعد بإعادة فتح الفرصة بوقت أطول.</div>' : ''); })() +
    (loadAlerts().length ? '<div style="margin:8px 0;padding:10px 12px;border-radius:12px;background:#f4f8f8;font-size:13px;max-height:150px;overflow:auto"><b style="font-size:13.5px">آخر التنبيهات</b>' + T.alerts.slice(0, 12).map(function (x) { return '<div style="margin-top:4px;color:' + x.c + '">' + ar(hm(x.t)) + ' — ' + esc(x.text) + '</div>'; }).join('') + '</div>' : '') +
    '<p style="margin:6px 0 8px;font-size:12.5px;color:#6b7a89">اضغط «ولي الأمر» أو «الطالب» لفتح واتساب برسالة قصيرة فيها رابط كبسولة خاصة به: رسالتك كاملة باسمه ودرجته وموعده، وزر الدخول للاختبار. تظهر علامة ✓ على ما أرسلته.</p>' +
    '<div class="rtrow rth"><div class="rtn">الطالب</div><div class="rtw">الإرسال</div><div class="rtc">الحالة</div><div class="rtc">الدرجة</div></div>' +
    again.map(function (s) {
      var pv = s.prev && s.prev.s20 !== undefined && s.prev.s20 !== null ? ar(s.prev.s20) + ' من ٢٠' : 'لم يختبر';
      var sg = waSent(s.acc, 'g'), ss = waSent(s.acc, 's'), sb = waSent(s.acc, 'b');
      var stH = s.status === 'أُرسل' ? '<b style="color:#1e8449">اختبر</b>' : s.status === 'جارٍ' ? '<b style="color:#8a5a00">يختبر الآن</b>' : '<b style="color:#b03a2e">لم يختبر</b>';
      var grH = s.status === 'أُرسل' && s.s20 !== null && s.s20 !== undefined ? '<b style="color:#0f5a55">' + ar(s.s20) + ' من ٢٠</b>' : '<span style="color:#9aa7b3">—</span>';
      return '<div class="rtrow"><div class="rtn"><b style="font-size:14.5px">' + esc(s.name) + '</b><div style="font-size:12.5px;color:#6b7a89">' + esc(s.cls) + ' · السابقة: <b style="color:#b03a2e">' + pv + '</b>' + (function () { var o = s.opened || {}, k = Object.keys(o); return k.length ? ' · <span style="color:#2471a3">فُتحت الكبسولة: ' + k.map(function (w) { return WHO_AR[w] + ' ' + hm(o[w]); }).join('، ') + '</span>' : ' · <span style="color:#9aa7b3">لم تُفتح الكبسولة بعد</span>'; })() + '</div></div>' +
        '<div class="rtw">' + (function () { var cs = contactsOf(s); if (!cs.length) return '<span style="font-size:12.5px;color:#b03a2e">لا يوجد رقم جوال</span>';
          return cs.map(function (c) { var done = c.who === 'b' ? (sb || sg) : c.who === 'g' ? sg : ss, main = c.who !== 's';
            var fl = flagOf(s, c.who), bg = fl ? '#f1f3f5;color:#9aa7b3;border:1px dashed #c3ccd5;text-decoration:line-through' : done ? '#e8f6ee;color:#1e8449' : main ? '#25a35a;color:#fff' : '#fff;color:#1e8449;border:1px solid #25a35a';
            return '<div class="wag"><button class="b wa" data-wa="' + c.who + '" data-a="' + s.acc + '"' + (fl ? ' data-fl="1"' : '') + ' style="padding:6px 10px;background:' + bg + '"' + (c.shared ? ' title="جوال الطالب هو جوال ولي الأمر نفسه، فتكفي رسالة واحدة"' : '') + '>' + (done && !fl ? '✓ ' : '') + c.label + '</button>' +
              '<div class="waf"><label><input type="checkbox" data-flk="nowa" data-w="' + c.who + '" data-a="' + s.acc + '"' + (fl === 'nowa' ? ' checked' : '') + '>لا واتساب</label><label><input type="checkbox" data-flk="wrong" data-w="' + c.who + '" data-a="' + s.acc + '"' + (fl === 'wrong' ? ' checked' : '') + '>رقم خطأ</label></div></div>'; }).join(''); })() + '</div>' +
        '<div class="rtc">' + stH + '</div><div class="rtc">' + grH + '</div></div>';
    }).join('') + '</div>';
  var h = chips() +
    '<div class="card"><h3>فتح فرصة ثانية جديدة</h3><p style="margin:0 0 10px;color:#6b7a89;font-size:14px">يُفتح الاختبار للطلاب المحددين وحدهم في موعد الفرصة الثانية، وتُعتمد لكل طالب <b>الدرجة الأعلى</b> من محاولتيه. ويأتي كل طالب <b>نموذج جديد</b> يختلف عن نموذجه السابق في ترتيب الأسئلة والخيارات والأرقام.</p>' +
    '<div class="row" style="align-items:center;gap:8px"><label style="margin:0">حدّد تلقائيًا من درجتهم أقل من</label><input type="number" id="rtMax" min="1" max="20" value="' + T.rtMax + '" style="width:80px"><span>من ٢٠</span></div>' +
    (function () { var w = rtWin(), ok = w.from && w.to && w.to > Date.now();
      return '<div style="margin-top:12px;padding:10px 12px;border-radius:12px;background:' + (ok ? '#eef6f5;color:#0f5a55' : '#fbeceb;color:#b03a2e') + ';font-size:14px;font-weight:600">' + (ok ? 'موعد الفرصة الثانية: من ' + esc(niceTime(w.from)) + ' إلى ' + esc(niceTime(w.to)) : 'لم يُحدَّد موعد صالح للفرصة الثانية بعد') + ' <button class="b l" id="rtToSched" style="padding:4px 12px;margin-inline-start:6px;font-size:13px">' + (ok ? 'تعديل الموعد' : 'حدّد الموعد') + '</button><div style="font-weight:400;font-size:12.5px;margin-top:4px">يُضبط الموعد من تبويب «جدولة الاختبار» فقط، ويسري على كل من في الفرصة الثانية.</div></div>'; })() +
    '<!--AGAIN-->' +
    '<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">الطلاب (' + ar(sent.length) + ')</h3><span><button class="b l" id="rtSort" style="padding:6px 12px">' + (T.rtSort === 'grade' ? 'ترتيب أبجدي' : 'ترتيب بالدرجة') + '</button> <button class="b l" id="rtAll" style="padding:6px 12px">تحديد الكل</button> <button class="b l" id="rtNone" style="padding:6px 12px">إلغاء الكل</button></span></div>' +
    (sent.length ? sent.map(function (s) { var b = isAbs(s) ? { c: '#8a96a3' } : bandOf(+s.s20); return '<label class="rt"><input type="checkbox" data-a="' + s.acc + '"' + (T.rtSel[s.acc] ? ' checked' : '') + '><span>' + esc(s.name) + ' <small>' + esc(s.cls) + (s.retake ? ' · سبق إعادة فتحه' : '') + '</small></span><span class="s" style="background:' + b.c + ';min-width:74px;text-align:center">' + (isAbs(s) ? 'لم يختبر' : ar(s.s20) + ' من ٢٠') + '</span></label>'; }).join('') : '<p style="color:#6b7a89">لا يوجد طلاب في هذا الاختيار.</p>') +
    '<div class="rtbar"><button class="b" id="rtGo" style="width:100%"' + (n ? '' : ' disabled') + '>افتح الفرصة الثانية لـ ' + ar(n) + ' ' + (n > 2 && n < 11 ? 'طلاب' : 'طالبًا') + '</button><div class="msg" id="rtMsg"></div></div></div>';
  h = h.replace('<!--AGAIN-->', againH);
  if (!T.rtAdd) h = chips() + againH + '<div class="card" style="text-align:center"><button class="b" id="rtAdd" style="padding:10px 22px">＋ إضافة طلاب للفرصة الثانية</button><div style="font-size:12.5px;color:#6b7a89;margin-top:6px">تفتح قائمة الطلاب لتختار منها من تُفتح له الفرصة الثانية</div></div>';
  else h = h.replace('<h3>فتح فرصة ثانية جديدة</h3>', '<h3>إضافة طلاب للفرصة الثانية</h3>').replace('<button class="b l" id="rtAll"', '<button class="b l" id="rtHide" style="padding:6px 12px">إخفاء القائمة</button> <button class="b l" id="rtAll"');
  frame(h); bindChips();
  var need = again.filter(function (x) { return !(T.inv && T.inv[x.acc]); }).map(function (x) { return x.acc; });
  if (need.length && !T.invLoading) { T.invLoading = true; api({ action: 'tinvlinks', accounts: need }).then(function (r) { T.invLoading = false; if (r.ok) { T.inv = T.inv || {}; for (var k in r.links) T.inv[k] = r.links[k]; if (T.tab === 'retake') vRetake(); } }, function () { T.invLoading = false; }); }
  [].forEach.call(root.querySelectorAll('input[data-flk]'), function (c) { c.onchange = function () {
    var acc = c.getAttribute('data-a'), who = c.getAttribute('data-w'), kind = c.checked ? c.getAttribute('data-flk') : '', st = T.data.students.filter(function (x) { return x.acc === acc; })[0];
    [].forEach.call(root.querySelectorAll('input[data-flk][data-a="' + acc + '"][data-w="' + who + '"]'), function (o) { if (o !== c) o.checked = false; o.disabled = true; });
    api({ action: 'tflag', acc: acc, who: who, kind: kind }).then(function (r) { if (!r.ok) throw new Error(r.err); st.flags = r.flags; pushAlert((kind ? '✓ سُجّل ' + (kind === 'nowa' ? '«لا واتساب»' : '«رقم خطأ»') : '✓ أُلغي التسجيل') + ' — ' + (who === 'g' ? 'ولي أمر ' : who === 's' ? '' : 'رقم ') + st.name, '#8a5a00'); vRetake(); })
      .catch(function (e) { alert((e && e.message) || 'تعذّر الحفظ'); vRetake(); });
  }; });
  var adm = root.querySelector('#rtAdm'); if (adm) adm.onclick = function () { window.open('https://wa.me/966509504416?text=' + encodeURIComponent(adminMsg()), '_blank'); };
  [].forEach.call(root.querySelectorAll('button.wa'), function (b) { if (!(T.inv && T.inv[b.getAttribute('data-a')])) { b.disabled = true; b.style.opacity = .5; } b.onclick = function () {
    if (b.getAttribute('data-fl') && !confirm('هذا الرقم مسجّل أنه لا يعمل. هل تريد الإرسال إليه رغم ذلك؟')) return;
    var st = T.data.students.filter(function (x) { return x.acc === b.getAttribute('data-a'); })[0], who = b.getAttribute('data-wa');
    var num = waNum(who === 's' ? st.phone : st.gphone); if (!num) return;
    var tok = T.inv && T.inv[st.acc]; if (!tok) return;
    var now = Date.now(), dur = +T.data.settings.durationMin || 0, left = st.ownTo ? Math.floor((st.ownTo - now) / 60000) : 9999;
    if (st.ownTo && left < dur && !confirm('تنبيه: الباقي على إغلاق الفرصة الثانية ' + minAr(Math.max(0, left)) + ' فقط، وهو أقل من مدة الاختبار (' + minAr(dur) + ')، فسيُقطع وقت ' + st.name + ' عند الإغلاق.\n\nهل تريد الإرسال مع ذلك؟')) return;
    try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
    var url = shortLink(st, who, tok, st.ownFrom || now);
    api({ action: 'tinvsent', acc: st.acc, who: who }).catch(function () {}); st.wsent = st.wsent || {}; st.wsent[who] = Date.now();
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent('السلام عليكم ورحمة الله وبركاته\nأسعد الله أوقاتكم بكل خير\nعاجل من متوسطة بدر الكبرى\n\n' + url), '_blank');
    try { localStorage.setItem('mihak_wa_' + st.acc + '_' + who, String(Date.now())); } catch (e) {}
    setTimeout(vRetake, 400);
  }; });
  var rc = root.querySelector('#rtCancel'); if (rc) rc.onclick = function () {
    var pend = again.filter(function (x) { return x.status !== 'أُرسل'; }), ids = pend.filter(function (x) { return x.status !== 'جارٍ'; }).map(function (x) { return x.acc; }), run = pend.length - ids.length;
    if (!ids.length) { root.querySelector('#rtCMsg').innerHTML = '<span class="er">كلهم يختبرون الآن، فلا يُلغى لأحد منهم</span>'; return; }
    if (!confirm('سيُلغى اختبار الفرصة الثانية لـ ' + ar(ids.length) + ' ' + (ids.length > 2 && ids.length < 11 ? 'طلاب' : 'طالبًا') + '، ويعود كل منهم إلى محاولته السابقة بدرجتها وإجاباتها كما كانت، ويُحذفون من قائمة الفرصة الثانية.' + (run ? '\n(' + ar(run) + ' يختبرون الآن لن يُلغى لهم)' : '') + '\n\nمتابعة؟')) return;
    var btn = this, m = root.querySelector('#rtCMsg'); btn.disabled = true; btn.textContent = 'جارٍ الإلغاء…';
    api({ action: 'tunretake', accounts: ids }).then(function (r) {
      if (!r.ok) { m.innerHTML = '<span class="er">' + esc(r.err) + '</span>'; btn.disabled = false; btn.textContent = 'إلغاء الفرصة الثانية لهم'; return; }
      m.innerHTML = '<span class="ok">أُعيد ' + ar(r.done) + ' ' + (r.done > 2 && r.done < 11 ? 'طلاب' : 'طالبًا') + ' إلى محاولتهم السابقة</span>' + (r.fail && r.fail.length ? '<br><span class="er">' + r.fail.map(esc).join('<br>') + '</span>' : '');
      setTimeout(loadData, 1500);
    }, function (e) { if (e && e.net) { m.innerHTML = '<span class="er">' + esc(e.message) + '، وقد يكون الإلغاء تمّ فعلًا. جارٍ التحقق من النتيجة…</span>'; setTimeout(loadData, 3000); return; }
      m.innerHTML = '<span class="er">' + esc(e.message || 'تعذّر الاتصال') + '</span>'; btn.disabled = false; btn.textContent = 'إلغاء الفرصة الثانية لهم'; });
  };
  var rp = root.querySelector('#rtPdf'); if (rp) rp.onclick = function () {
    var b = this, t = b.textContent; b.disabled = true; b.textContent = 'جارٍ الإعداد…';
    Promise.resolve().then(function () { return retakePDF(again); }).catch(function (e) { alert(e.message || 'تعذّر إعداد الملف'); }).then(function () { b.disabled = false; b.textContent = t; });
  };
  var rs2 = root.querySelector('#rtSort2'); if (rs2) rs2.onclick = function () { T.rtSort = T.rtSort === 'grade' ? '' : 'grade'; vRetake(); };
  var ad = root.querySelector('#rtAdd'); if (ad) ad.onclick = function () { T.rtAdd = true; vRetake(); };
  var hd = root.querySelector('#rtHide'); if (hd) hd.onclick = function () { T.rtAdd = false; vRetake(); window.scrollTo(0, 0); };
  if (!T.rtAdd) return;
  root.querySelector('#rtMax').onchange = function () { var v = +this.value; if (v >= 1 && v <= 20) { T.rtMax = v; T.rtSel = null; vRetake(); } };
  root.querySelector('#rtToSched').onclick = function () { T.tab = 'sched'; T.schedKind = 'rt'; render(); };
  [].forEach.call(root.querySelectorAll('.rt input[data-a]'), function (c) { c.onchange = function () { if (c.checked) T.rtSel[c.getAttribute('data-a')] = 1; else delete T.rtSel[c.getAttribute('data-a')]; vRetake(); }; });
  root.querySelector('#rtSort').onclick = function () { T.rtSort = T.rtSort === 'grade' ? '' : 'grade'; vRetake(); };
  root.querySelector('#rtAll').onclick = function () { sent.forEach(function (s) { T.rtSel[s.acc] = 1; }); vRetake(); };
  root.querySelector('#rtNone').onclick = function () { T.rtSel = {}; vRetake(); };
  root.querySelector('#rtGo').onclick = function () {
    var btn = this, accs = sent.filter(function (s) { return T.rtSel[s.acc]; }).map(function (s) { return s.acc; });
    var w = rtWin(), f = Math.max(w.from || 0, Date.now()), t = w.to, m = root.querySelector('#rtMsg'), dur = +T.data.settings.durationMin || 0;
    if (!t || t - f < dur * 60000) { m.innerHTML = '<span class="er">موعد الفرصة الثانية غير صالح أو لا يكفي لمدة الاختبار؛ اضبطه من «جدولة الاختبار» أولًا</span>'; return; }
    if (!confirm('سيُفتح الاختبار لـ ' + ar(accs.length) + ' ' + (accs.length > 2 && accs.length < 11 ? 'طلاب' : 'طالبًا') + ' من ' + niceTime(f) + ' إلى ' + niceTime(t) + '، وتُعتمد لكل منهم الدرجة الأعلى من المحاولتين. متابعة؟')) return;
    btn.disabled = true; btn.textContent = 'جارٍ الفتح…';
    api({ action: 'tretake', accounts: accs, from: f, to: t }).then(function (r) {
      if (!r.ok) throw new Error(r.err);
      T.rtSel = null; T.rtKey = null; T.rtAdd = false;
      return loadData().then(function () { pushAlert('فُتحت الفرصة الثانية لـ ' + ar(r.done) + ' ' + (r.done > 2 && r.done < 11 ? 'طلاب' : 'طالبًا') + (r.fail.length ? '، وتعذّر: ' + r.fail.join('، ') : ''), '#1e8449'); });
    }).catch(function (e) { if (e && e.net) { m.innerHTML = '<span class="er">' + esc(e.message) + '، وقد يكون الفتح تمّ فعلًا. جارٍ التحقق من النتيجة…</span>'; setTimeout(loadData, 3000); return; }
      btn.disabled = false; btn.textContent = 'أعد المحاولة'; m.innerHTML = '<span class="er">' + esc(e.message || 'تعذّر الاتصال') + '</span>'; });
  };
}
function vHome() {
  var st = stats(list()), cfg = T.data.settings, open = cfg.isOpen === 'نعم';
  var nowS = T.data.now, stText, stColor;
  if (!open) { stText = 'مغلق'; stColor = RED; }
  else if (cfg.startAt && nowS < cfg.startAt) { stText = 'مجدول — يُفتح تلقائيًا ' + fmt(cfg.startAt); stColor = '#8a5a00'; }
  else if (cfg.endAt && nowS > cfg.endAt) { stText = 'انتهى — أُغلق تلقائيًا ' + fmt(cfg.endAt); stColor = RED; }
  else { stText = 'مفتوح الآن' + (cfg.endAt ? ' حتى ' + fmt(cfg.endAt) : ''); stColor = '#1e8449'; }
  var h = chips() + '<div class="kpis">' +
    '<div class="kpi"><b>' + ar(st.all) + '</b><small>طالبًا</small></div>' +
    '<div class="kpi"><b>' + ar(st.notyet) + '</b><small>لم يبدأ</small></div>' +
    '<div class="kpi"><b style="color:#8a5a00">' + ar(st.run) + '</b><small>يختبر الآن</small></div>' +
    '<div class="kpi"><b style="color:#1e8449">' + ar(st.done - st.inrt) + '</b><small>أرسل</small></div>' +
    (st.inrt ? '<div class="kpi" id="kRt" style="cursor:pointer"><b style="color:#8e44ad">' + ar(st.inrt) + '</b><small>في الفرصة الثانية</small></div>' : '') +
    '<div class="kpi"><b>' + ar(st.mean) + '</b><small>المتوسط من ٢٠</small></div></div>' +
    '<div class="card"><h3>حالة الاختبار: <span style="color:' + stColor + '">' + stText + '</span></h3>' +
    '<div class="row" style="font-size:14px;color:#6b7a89">من ' + fmt(cfg.startAt) + ' إلى ' + fmt(cfg.endAt) + ' — المدة ' + minAr(cfg.durationMin) + '</div>' +
    '<div class="row" style="margin-top:10px"><button class="b ' + (open ? 'r' : 'g') + '" id="tToggle">' + (open ? 'إغلاق الاختبار' : 'فتح الاختبار الآن') + '</button><button class="b l" id="tToSet">تعديل الموعد والمدة</button></div><div class="msg" id="hMsg"></div></div>' +
    scoreMap() +
    '<div class="card"><h3>يختبرون الآن</h3>' + runningTable() + '</div>' +
    '<p class="note">تتحدّث هذه الصفحة تلقائيًا كل ٣٠ ثانية.</p>';
  frame(h); bindChips(); bindScoreMap();
  $('#tToSet').onclick = function () { T.tab = 'sched'; T.schedKind = 'main'; render(); };
  $('#tToggle').onclick = function () {
    var x = { isOpen: !open };
    if (!open && !cfg.startAt) x.startAt = Date.now() - 60000;
    $('#tToggle').disabled = true;
    api({ action: 'tsettings', settings: x }).then(function (r) { if (r.ok) loadData(); else $('#hMsg').innerHTML = '<span class="er">' + esc(r.err) + '</span>'; });
  };
  bindRows();
  T.auto = setInterval(function () { if (T.tab === 'home' && !root.classList.contains('hide')) loadData(); }, 30000);
}
function runningTable() {
  var now = T.data.now, run = list().filter(function (s) { return s.status === 'جارٍ'; });
  if (!run.length) return '<p style="color:#6b7a89;margin:0">لا أحد يختبر الآن.</p>';
  return '<div class="tw"><table><tr><th>الاسم</th><th>الفصل</th><th>بدأ</th><th>مضى</th><th>خروج</th></tr>' + run.map(function (s) {
    return '<tr class="click" data-a="' + s.acc + '"><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + fmt(s.start) + '</td><td>' + ar(Math.round((now - s.start) / 60000)) + ' د</td><td>' + (s.exits ? '<b style="color:' + RED + '">' + ar(s.exits) + '</b>' : '٠') + '</td></tr>';
  }).join('') + '</table></div>';
}
/* ---------- التاريخ الهجري (أم القرى) أساسًا والميلادي معه ---------- */
var HF = function (o) { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', o); } catch (e) { return new Intl.DateTimeFormat('ar-SA', o); } };
var HPART = HF({ day: 'numeric', month: 'numeric', year: 'numeric' }), HMON = HF({ month: 'long', year: 'numeric' }), HLONG = HF({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
function hparts(d) { var o = {}; HPART.formatToParts(d).forEach(function (p) { if (p.type !== 'literal') o[p.type] = +String(p.value).replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[^\d]/g, ''); }); return o; }
function hm12(ms) { var d = new Date(ms), h = d.getHours(), m = d.getMinutes(); return ar((h % 12 || 12) + ':' + ('0' + m).slice(-2)) + ' ' + (h < 12 ? 'ص' : 'م'); }
function hijriLabel(ms) { if (!ms) return '<span style="color:#9aa7b3">اختر التاريخ والوقت</span>'; var d = new Date(ms);
  return '<b>' + esc(HLONG.format(d)) + '</b><br><small style="color:#6b7a89">' + ar(d.getDate() + ' / ' + (d.getMonth() + 1) + ' / ' + d.getFullYear()) + 'م · الساعة ' + hm12(ms) + '</small>'; }
function hpick(id, ms) { return '<button type="button" class="hpk" id="' + id + '" data-v="' + (ms || '') + '" style="width:100%;text-align:right;padding:10px 12px;border:1px solid #d6e2e6;border-radius:12px;background:#fff;font:inherit;line-height:1.6;cursor:pointer">' + hijriLabel(ms) + '</button>'; }
function hpickOpen(btn, onSet) {
  var cur = +btn.getAttribute('data-v') || 0, now = new Date(); now.setSeconds(0, 0);
  var sel = new Date(cur || (Math.ceil(now.getTime() / 300000) * 300000)), view = new Date(sel.getTime());
  var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(10,30,30,.45);display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl';
  document.body.appendChild(o);
  var startOfHMonth = function (d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); while (hparts(x).day !== 1) x.setDate(x.getDate() - 1); return x; };
  var draw = function () {
    var first = startOfHMonth(view), hm = hparts(first).month, days = [], x = new Date(first.getTime());
    while (hparts(x).month === hm) { days.push(new Date(x.getTime())); x.setDate(x.getDate() + 1); }
    var lead = first.getDay(), today = new Date(), ts = function (d) { return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
    var cells = ''; for (var k = 0; k < lead; k++) cells += '<span></span>';
    days.forEach(function (d) { var isSel = ts(d) === ts(sel), isT = ts(d) === ts(today), past = d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      cells += '<button type="button" data-d="' + d.getTime() + '" style="border:' + (isT ? '2px solid #c9a227' : '1px solid #e3e9ee') + ';background:' + (isSel ? '#0f5a55' : '#fff') + ';color:' + (isSel ? '#fff' : past ? '#b8c2cb' : '#1d2b3a') + ';border-radius:10px;padding:4px 0;cursor:pointer;font:inherit"><b style="display:block;font-size:15px">' + ar(hparts(d).day) + '</b><small style="font-size:10px;opacity:.75">' + ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + '</small></button>'; });
    var h = sel.getHours(), mi = sel.getMinutes(), opt = function (n, v) { return '<option value="' + n + '"' + (n === v ? ' selected' : '') + '>' + ar(n < 10 && v !== undefined && n >= 0 && arguments.length > 1 && typeof v === 'number' && v > 12 ? n : n) + '</option>'; };
    var hours = ''; for (var hh = 1; hh <= 12; hh++) hours += '<option value="' + hh + '"' + ((h % 12 || 12) === hh ? ' selected' : '') + '>' + ar(hh) + '</option>';
    var mins = ''; for (var mm = 0; mm < 60; mm += 5) mins += '<option value="' + mm + '"' + (Math.floor(mi / 5) * 5 === mm ? ' selected' : '') + '>' + ar(('0' + mm).slice(-2)) + '</option>';
    o.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:380px;width:100%;padding:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);font-family:inherit">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><button type="button" id="hpPrev" style="border:0;background:#eef6f5;border-radius:10px;padding:6px 12px;cursor:pointer;font:inherit">‹ السابق</button><b style="color:#0f5a55">' + esc(HMON.format(first)) + '</b><button type="button" id="hpNext" style="border:0;background:#eef6f5;border-radius:10px;padding:6px 12px;cursor:pointer;font:inherit">التالي ›</button></div>' +
      '<div style="text-align:center;font-size:12px;color:#6b7a89;margin-bottom:6px">' + ar((days[0].getMonth() + 1) + '/' + days[0].getFullYear()) + ' – ' + ar((days[days.length - 1].getMonth() + 1) + '/' + days[days.length - 1].getFullYear()) + 'م</div>' +
      '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px;color:#6b7a89;margin-bottom:4px"><span>أحد</span><span>إثنين</span><span>ثلاثاء</span><span>أربعاء</span><span>خميس</span><span>جمعة</span><span>سبت</span></div>' +
      '<div id="hpDays" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">' + cells + '</div>' +
      '<div style="display:flex;gap:8px;align-items:flex-end;margin-top:12px;direction:rtl"><b style="padding-bottom:8px">الوقت</b><div><small style="display:block;font-size:11px;color:#6b7a89;margin-bottom:3px">الساعة</small><select id="hpH" class="hpsel" style="padding:7px 12px;border:1px solid #d6e2e6;border-radius:10px;font:inherit;min-width:72px">' + hours + '</select></div><b style="padding-bottom:8px">:</b><div><small style="display:block;font-size:11px;color:#6b7a89;margin-bottom:3px">الدقيقة</small><select id="hpM" class="hpsel" style="padding:7px 12px;border:1px solid #d6e2e6;border-radius:10px;font:inherit;min-width:72px">' + mins + '</select></div><div><small style="display:block;font-size:11px;color:#6b7a89;margin-bottom:3px">الفترة</small><select id="hpA" class="hpsel" style="padding:7px 12px;border:1px solid #d6e2e6;border-radius:10px;font:inherit;min-width:72px"><option value="0"' + (h < 12 ? ' selected' : '') + '>صباحًا</option><option value="1"' + (h >= 12 ? ' selected' : '') + '>مساءً</option></select></div></div>' +
      '<div id="hpSum" style="margin-top:10px;font-size:13px;color:#0f5a55;background:#eef6f5;border-radius:10px;padding:8px 10px;line-height:1.6"></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" id="hpOk" style="flex:1;border:0;background:#0f5a55;color:#fff;border-radius:12px;padding:10px;font:600 15px inherit;cursor:pointer">تم</button><button type="button" id="hpToday" style="border:0;background:#f6efd9;color:#8a5a00;border-radius:12px;padding:10px 14px;font:inherit;cursor:pointer">اليوم</button><button type="button" id="hpX" style="border:0;background:#f1f3f5;border-radius:12px;padding:10px 14px;font:inherit;cursor:pointer">إلغاء</button></div></div>';
    var q = function (id) { return o.querySelector('#' + id); };
    var setTime = function () { var hh = +q('hpH').value % 12 + (q('hpA').value === '1' ? 12 : 0); sel.setHours(hh, +q('hpM').value, 0, 0); q('hpSum').innerHTML = hijriLabel(sel.getTime()); };
    setTime();
    ['hpH', 'hpM', 'hpA'].forEach(function (k) { q(k).onchange = setTime; });
    [].forEach.call(o.querySelectorAll('#hpDays button'), function (b) { b.onclick = function () { var d = new Date(+b.getAttribute('data-d')); sel.setFullYear(d.getFullYear(), d.getMonth(), d.getDate()); view = new Date(sel.getTime()); draw(); }; });
    q('hpPrev').onclick = function () { view = new Date(startOfHMonth(view).getTime() - 2 * 86400000); draw(); };
    q('hpNext').onclick = function () { var f2 = startOfHMonth(view); view = new Date(f2.getTime() + 32 * 86400000); draw(); };
    q('hpToday').onclick = function () { var t = new Date(); sel.setFullYear(t.getFullYear(), t.getMonth(), t.getDate()); view = new Date(sel.getTime()); draw(); };
    q('hpX').onclick = function () { o.remove(); };
    q('hpOk').onclick = function () { setTime(); btn.setAttribute('data-v', sel.getTime()); btn.innerHTML = hijriLabel(sel.getTime()); o.remove(); if (onSet) onSet(sel.getTime()); };
  };
  o.onclick = function (e) { if (e.target === o) o.remove(); };
  draw();
}
/* ---------- أيقونة الموعد الموحّدة: البداية والنهاية والمدة مع فحص تلقائي ---------- */
function freshStart() { var d = new Date(); d.setSeconds(0, 0); return Math.ceil(d.getTime() / 300000) * 300000; }
function timeBox(p, from, to, dur, note) {
  dur = dur || 90;
  var old = to && to < Date.now(), oldTxt = old && from ? '<p style="margin:0 0 8px;font-size:13px;color:#8a5a00;background:#fff7e6;border-radius:10px;padding:7px 10px">الموعد السابق انتهى: من ' + esc(HLONG.format(new Date(from))) + ' إلى ' + esc(HLONG.format(new Date(to))) + '. وهذا موعد جديد مقترح يبدأ اليوم، ولا يُحفظ إلا بالضغط على الزر.</p>' : '';
  if (old || !from) { from = freshStart(); to = from + (dur + 15) * 60000; }
  return '<div class="tbx" style="border:1.5px solid #cfe0de;border-radius:16px;padding:12px 14px;margin-top:12px;background:#fbfdfd">' + oldTxt +
    '<div class="grid2"><div><label>يبدأ</label>' + hpick(p + 'From', from) + '</div><div><label>ينتهي (آخر وقت للدخول والإرسال)</label>' + hpick(p + 'To', to) + '</div></div>' +
    '<label style="margin-top:8px">مدة الاختبار لكل طالب (دقيقة)</label><input type="number" id="' + p + 'Dur" min="5" max="300" value="' + dur + '" style="max-width:140px">' +
    (note ? '<p style="margin:6px 0 0;font-size:12.5px;color:#6b7a89">' + note + '</p>' : '') +
    '<div id="' + p + 'Chk" style="margin-top:10px;padding:9px 12px;border-radius:12px;font-size:14px;font-weight:600"></div></div>';
}
function bindTimeBox(p) {
  var g = function (id) { return root.querySelector('#' + p + id); }, box = { valid: false };
  var val = function (id) { return +g(id).getAttribute('data-v') || 0; };
  var setV = function (id, ms) { g(id).setAttribute('data-v', ms); g(id).innerHTML = hijriLabel(ms); };
  var check = function () {
    var f = val('From'), t = val('To'), d = +g('Dur').value || 0, c = g('Chk');
    box.from = f; box.to = t; box.dur = d; box.valid = false;
    var span = f && t ? Math.floor((t - Math.max(f, Date.now())) / 60000) : 0, hm = function (m) { m = Math.max(0, m); return m >= 60 ? ar(Math.floor(m / 60)) + ' س' + (m % 60 ? ' و' + ar(m % 60) + ' د' : '') : ar(m) + ' د'; };
    var bad = function (msg, fix) { c.style.background = '#fbeceb'; c.style.color = '#b03a2e'; c.innerHTML = msg + (fix ? ' <button type="button" class="b" id="' + p + 'Fix" style="padding:4px 10px;margin-inline-start:6px;font-size:13px">اضبط النهاية تلقائيًا</button>' : '');
      var fx = g('Fix'); if (fx) fx.onclick = function () { var base = Math.max(f || Date.now(), Date.now()); setV('To', Math.ceil((base + (d + 15) * 60000) / 300000) * 300000); check(); }; };
    if (!f || !t) return bad('حدّد البداية والنهاية', false);
    if (d < 5) return bad('اكتب مدة الاختبار بالدقائق', false);
    if (t <= f) return bad('النهاية قبل البداية', true);
    if (t <= Date.now()) return bad('النهاية في وقت مضى', true);
    if (span < d) return bad('الوقت المتاح ' + hm(span) + ' فقط، وهو أقل من مدة الاختبار (' + hm(d) + ')', true);
    box.valid = true; c.style.background = '#e8f6ee'; c.style.color = '#1e8449';
    c.innerHTML = '✓ الوقت المتاح ' + hm(span) + '، ويكفي لمدة الاختبار (' + hm(d) + '). من يبدأ حتى الساعة ' + hm12(t - d * 60000) + ' يُكمل مدته كاملة.';
  };
  ['From', 'To'].forEach(function (k) { g(k).onclick = function () { hpickOpen(g(k), function (ms) { if (k === 'From' && (!val('To') || val('To') <= ms)) setV('To', ms + ((+g('Dur').value || 90) + 15) * 60000); check(); if (box.onchange) box.onchange(); }); }; });
  g('Dur').oninput = check; g('Dur').onchange = check;
  check(); box.check = check; return box;
}
function rtWin() {
  var c = T.data.settings, f = c.rtFrom || 0, t = c.rtTo || 0;
  if (!f || !t) { var a = (T.data.students || []).filter(function (x) { return x.retake > 0 && x.ownTo && x.status !== 'أُرسل'; })[0]; if (a) { f = a.ownFrom || 0; t = a.ownTo; } }
  return { from: f, to: t };
}
function vSched() {
  var c = T.data.settings, k = T.schedKind || 'main';
  var inRt = (T.data.students || []).filter(function (x) { return x.retake > 0 && x.status !== 'أُرسل'; }).length;
  var sel = '<label>نوع الاختبار</label><select id="sKind">' +
    '<option value="p1" disabled>اختبار الفترة الأولى — قريبًا بإذن الله</option>' +
    '<option value="main"' + (k === 'main' ? ' selected' : '') + '>اختبار الفترة الثانية</option>' +
    '<option value="rt"' + (k === 'rt' ? ' selected' : '') + '>الفرصة الثانية لاختبار الفترة الثانية</option>' +
    '<option value="fin" disabled>الاختبار النهائي — قريبًا بإذن الله</option></select>';
  var h;
  if (k === 'rt') {
    var w = rtWin();
    h = '<div class="card"><h3>جدولة الاختبار</h3>' + sel +
      timeBox('q', w.from, w.to, c.durationMin, 'هذا موعد الفرصة الثانية الوحيد: يسري فورًا على من في الفرصة الثانية الآن ولم يُرسلوا (' + ar(inRt) + ' ' + (inRt > 2 && inRt < 11 ? 'طلاب' : 'طالبًا') + ')، وعلى كل من تفتح له الفرصة بعد ذلك من تبويب «الفرصة الثانية». والمدة واحدة لجميع الطلاب.') +
      '<div class="row" style="margin-top:12px"><button class="b" id="qSave">حفظ موعد الفرصة الثانية</button></div><div class="msg" id="qMsg"></div></div>';
  } else {
    h = '<div class="card"><h3>جدولة الاختبار</h3>' + sel +
      '<label style="margin-top:10px">عنوان الاختبار</label><input id="sTitle" value="' + esc(c.examTitle) + '">' +
      timeBox('s', c.startAt, c.endAt, c.durationMin) +
      '<div class="grid2" style="margin-top:10px"><div><label>الحالة</label><select id="sOpen"><option value="1"' + (c.isOpen === 'نعم' ? ' selected' : '') + '>مفتوح</option><option value="0"' + (c.isOpen !== 'نعم' ? ' selected' : '') + '>مغلق</option></select></div></div>' +
      '<p class="note" style="margin-top:12px">للفتح والإغلاق التلقائي: حدّد «يبدأ» و«ينتهي» واجعل الحالة «مفتوح»؛ فلا يدخل أحد قبل البداية، ويُغلق الاختبار عند النهاية وتُرسل إجابات من لم يرسل تلقائيًا. يبدأ وقت كل طالب لحظة ضغطه «ابدأ الاختبار»، ولا يتجاوز وقت الانتهاء العام. الطالب الذي تمدّد له يُضاف وقته إلى المدة وإلى وقت الانتهاء.</p>' +
      '<div class="row"><button class="b" id="sSave">حفظ الإعدادات</button></div><div class="msg" id="sMsg"></div></div>';
  }
  frame(h);
  $('#sKind').onchange = function () { T.schedKind = this.value; vSched(); };
  if (k === 'rt') {
    var tq = bindTimeBox('q');
    $('#qSave').onclick = function () {
      tq.check(); var m = $('#qMsg'), btn = this, oldDur = +c.durationMin || 0;
      if (!tq.valid) { m.innerHTML = '<span class="er">صحّح الموعد أولًا كما في المربع الأحمر</span>'; return; }
      if (!confirm('سيصبح موعد الفرصة الثانية من ' + niceTime(tq.from) + ' إلى ' + niceTime(tq.to) + '، ويسري على ' + ar(inRt) + ' ' + (inRt > 2 && inRt < 11 ? 'طلاب' : 'طالبًا') + ' في الفرصة الثانية الآن.' + (tq.dur !== oldDur ? '\nوتتغير مدة الاختبار من ' + minAr(oldDur) + ' إلى ' + minAr(tq.dur) + ' لجميع الطلاب.' : '') + '\n\nمتابعة؟')) return;
      btn.disabled = true; btn.textContent = 'جارٍ الحفظ…';
      var pre = tq.dur === oldDur ? Promise.resolve({ ok: true }) : api({ action: 'tsettings', settings: { durationMin: tq.dur } });
      pre.then(function (r0) { if (!r0.ok) throw new Error(r0.err); c.durationMin = tq.dur; return api({ action: 'tretakewin', from: tq.from, to: tq.to }); }).then(function (r) {
        if (!r.ok) throw new Error(r.err);
        c.rtFrom = tq.from; c.rtTo = tq.to;
        return loadData().then(function () { var mm = $('#qMsg'); if (mm) mm.innerHTML = '<span class="ok">حُفظ موعد الفرصة الثانية، وطُبّق على ' + ar(r.n) + ' ' + (r.n > 2 && r.n < 11 ? 'طلاب' : 'طالبًا') + '</span>'; });
      }).catch(function (e) { if (e && e.net) { m.innerHTML = '<span class="er">' + esc(e.message) + '، وقد يكون الحفظ تمّ فعلًا. جارٍ التحقق…</span>'; setTimeout(loadData, 3000); return; }
        btn.disabled = false; btn.textContent = 'حفظ موعد الفرصة الثانية'; m.innerHTML = '<span class="er">' + esc(e.message || 'تعذّر الاتصال') + '</span>'; });
    };
    return;
  }
  var tb = bindTimeBox('s');
  $('#sSave').onclick = function () {
    tb.check(); var x = { examTitle: $('#sTitle').value.trim(), startAt: tb.from, endAt: tb.to, durationMin: tb.dur, isOpen: $('#sOpen').value === '1' };
    if (x.isOpen && !tb.valid) { $('#sMsg').innerHTML = '<span class="er">صحّح الموعد أولًا كما في المربع الأحمر</span>'; return; }
    $('#sSave').disabled = true;
    api({ action: 'tsettings', settings: x }).then(function (r) {
      $('#sSave').disabled = false;
      if (r.ok) { $('#sMsg').innerHTML = '<span class="ok">حُفظت الإعدادات</span>'; Object.assign(T.data.settings, { examTitle: x.examTitle, startAt: x.startAt, endAt: x.endAt, durationMin: x.durationMin, isOpen: x.isOpen ? 'نعم' : 'لا' }); }
      else $('#sMsg').innerHTML = '<span class="er">' + esc(r.err) + '</span>';
    });
  };
}
function vSettings() {
  var c = T.data.settings;
  var h = '<div class="card"><h3>كبسولة النتائج للطلاب</h3><p style="margin:0 0 10px;font-size:14px;color:#6b7a89">عند إظهارها يرى كل طالب أرسل اختباره، إذا دخل بحسابه ورمزه، كبسولة فيها درجته من ٢٠ ووقت دخوله وعدد محاولاته، وإتقانه للوحدات، وأصعب الأسئلة ونسب الإجابة لكل سؤال مقارنة بفصله وبجميع الطلاب، والأسئلة التي لم يُوفَّق فيها.</p>' +
    '<div class="row" style="align-items:center;gap:10px"><span class="st" style="' + (c.showResults ? 'background:#e8f6ee;color:#1e8449' : 'background:#f1f3f5;color:#6b7a89') + '">' + (c.showResults ? 'ظاهرة للطلاب الآن' : 'مخفية عن الطلاب') + '</span><button class="b' + (c.showResults ? ' l' : '') + '" id="sRes">' + (c.showResults ? 'إخفاء النتائج' : 'إظهار النتائج للطلاب') + '</button></div><div class="msg" id="sResMsg"></div></div>' +
    '';
  frame(h);
  root.querySelector('#sRes').onclick = function () { var on = !T.data.settings.showResults, b = this;
    if (!confirm(on ? 'سيرى كل طالب أرسل اختباره كبسولة نتيجته عند دخوله. متابعة؟' : 'ستُخفى كبسولة النتائج عن الطلاب. متابعة؟')) return;
    b.disabled = true; api({ action: 'tshowres', on: on }).then(function (r) { if (!r.ok) { root.querySelector('#sResMsg').innerHTML = '<span class="er">' + esc(r.err) + '</span>'; b.disabled = false; return; } T.data.settings.showResults = on; render(); }, function (e) { root.querySelector('#sResMsg').innerHTML = '<span class="er">' + esc(e.message) + '</span>'; b.disabled = false; }); };

}
function vStudents() {
  var rows = list().filter(function (s) { return !T.q || s.name.indexOf(T.q) >= 0 || s.acc.indexOf(T.q.toLowerCase()) >= 0; });
  var h = chips() + '<div class="card"><div class="row" style="margin-bottom:10px"><input id="qS" placeholder="ابحث بالاسم أو الحساب" value="' + esc(T.q) + '" style="max-width:320px"></div>' +
    (window.innerWidth < 720 ? '<div class="scards">' + rows.map(function (s, i) {
      var b = s.s20 === null ? null : bandOf(+s.s20);
      return '<div class="sc2 click" data-a="' + s.acc + '"><span class="n">' + ar(i + 1) + '</span><div class="m"><b>' + esc(s.name) + '</b><small>' + esc(s.cls) + ' · ' + badge(s) +
        (s.exits ? ' · خروج ' + ar(s.exits) : '') + (s.extra ? ' · +' + ar(s.extra) + ' د' : '') + '</small></div>' +
        '<div class="g" style="' + (b ? 'background:' + b.bg + ';color:' + b.c : 'background:#f1f4f6;color:#9aa7b3') + '"><b>' + (s.s20 === null ? '—' : ar(s.s20)) + '</b><small>من ٢٠</small></div></div>';
    }).join('') + '</div>' :
    '<div class="tw"><table><tr><th>#</th><th>الاسم</th><th>الفصل</th><th>الحالة</th><th>من ٢٠</th><th>خروج</th><th>إضافي</th></tr>' +
    rows.map(function (s, i) {
      return '<tr class="click" data-a="' + s.acc + '"><td>' + ar(i + 1) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + badge(s) + '</td><td><b>' + (s.s20 === null ? '—' : ar(s.s20)) + '</b></td><td>' + ar(s.exits) + '</td><td>' + (s.extra ? ar(s.extra) + ' د' : '—') + '</td></tr>';
    }).join('') + '</table></div>') + '<p style="font-size:13px;color:#6b7a89;margin:8px 0 0">اضغط على أي طالب لتمديد وقته، أو إعادة فتح الاختبار له، أو تغيير رمزه، أو تنزيل تقريره.</p></div>';
  frame(h); bindChips(); bindRows();
  var q = $('#qS'); q.oninput = function () { T.q = q.value.trim(); var pos = q.selectionStart; vStudents(); var n = $('#qS'); n.focus(); n.setSelectionRange(pos, pos); };
}
function bindRows() { [].forEach.call(root.querySelectorAll('tr.click,.sc2.click'), function (tr) { tr.onclick = function () { studentDrawer(tr.getAttribute('data-a')); }; }); }
function studentDrawer(acc) {
  var s = T.data.students.filter(function (x) { return x.acc === acc; })[0]; if (!s) return;
  var d = document.createElement('div'); d.className = 'drawer';
  var us = s.result ? unitStats([s]) : null;
  d.innerHTML = '<div class="in"><div class="row"><h3 style="margin:0;flex:1">' + esc(s.name) + '</h3><button class="b l" id="dX">✕</button></div>' +
    '<p style="margin:4px 0;color:#6b7a89;font-size:14px">' + esc(s.cls) + ' — <span dir="ltr">' + esc(s.acc) + '</span></p>' +
    '<p style="margin:4px 0">' + badge(s) + ' ' + (s.s20 !== null ? ' الدرجة: <b>' + ar(s.s20) + '</b> من ٢٠' : '') + '</p>' +
    '<p style="margin:4px 0;font-size:14px;color:#6b7a89">البدء: ' + fmt(s.start) + ' — الإرسال: ' + fmt(s.sent) + ' — مرات الخروج: ' + ar(s.exits) + '</p>' +
    (us ? '<div class="card" style="margin-top:10px"><h3>إتقان الوحدات</h3><div class="bars">' + us.map(function (u) { return '<div class="bar"><span>' + esc(u.unit) + '</span><i><s style="width:' + u.pct + '%;background:' + (u.pct >= 50 ? BRAND : RED) + '"></s></i><b>' + ar(u.pct) + '٪</b></div>'; }).join('') + '</div><button class="b g" id="dRep" style="margin-top:12px;width:100%">تقرير الطالب PDF</button><button class="b" id="dCap" style="margin-top:8px;width:100%">معاينة كبسولة نتيجته</button></div>' : '') +
    '<div class="card"><h3>تمديد الوقت</h3><div class="row"><button class="b l" data-m="5">٥ دقائق</button><button class="b l" data-m="10">١٠ دقائق</button><button class="b l" data-m="15">١٥ دقيقة</button><button class="b l" data-m="30">٣٠ دقيقة</button></div><p style="font-size:13px;color:#6b7a89;margin:6px 0 0">الإضافي الحالي: ' + ar(s.extra) + ' دقيقة</p></div>' +
    (s.retake > 0 ? '<div class="card"><h3>موعد الفرصة الثانية</h3><p style="margin:0 0 8px;font-size:14px;line-height:1.9">من: <b>' + esc(niceTime(s.ownFrom)) + '</b><br>إلى: <b>' + esc(niceTime(s.ownTo)) + '</b></p><p style="margin:0 0 8px;font-size:12.5px;color:#6b7a89">يُضبط موعد الفرصة الثانية من «جدولة الاختبار» فقط، ويسري على جميع طلابها.</p><button class="b l" id="dToSched">تعديل من الجدولة</button></div>' : '' +
    '<div class="card"><h3>فتح خاص (لغائب أو معذور)</h3><label>من</label><input type="datetime-local" id="dFrom" value="' + toLocal(s.ownFrom) + '"><label>إلى</label><input type="datetime-local" id="dTo" value="' + toLocal(s.ownTo) + '">' +
    '<div class="row" style="margin-top:10px"><button class="b" id="dWin">حفظ الفتح الخاص</button><button class="b l" id="dWinClr">إلغاؤه</button></div></div>') +
    '<div class="card"><h3>إعادة الاختبار</h3><div class="row"><button class="b r" id="dReopen">إعادة فتح من البداية</button>' + (s.status !== 'لم يبدأ' ? '<button class="b l" id="dResume">استئناف بإجاباته السابقة</button>' : '') + '</div>' +
    '<p style="font-size:13px;color:#6b7a89;margin:6px 0 0">«إعادة الفتح» تمسح إجاباته ودرجته ويبدأ من جديد. «الاستئناف» يعيده إلى الاختبار بإجاباته، مفيد إذا أُرسل اختباره آليًا بالخطأ.</p></div>' +
    '<div class="card"><h3>رمز الدخول</h3><div class="row"><input id="dPin" inputmode="numeric" maxlength="4" value="' + esc(s.pin) + '" style="max-width:120px;direction:ltr"><button class="b" id="dPinSave">حفظ الرمز</button></div></div>' +
    '<div class="msg" id="dMsg"></div></div>';
  root.appendChild(d);
  var msg = function (t, ok) { d.querySelector('#dMsg').innerHTML = '<span class="' + (ok ? 'ok' : 'er') + '">' + esc(t) + '</span>'; };
  var act = function (body, okText, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    body.action = 'tstudent'; body.account = s.acc;
    var bs = d.querySelectorAll('.in button'); [].forEach.call(bs, function (x) { x.disabled = true; }); msg('جارٍ التنفيذ…', true);
    api(body).then(function (r) {
      if (r.ok) { pushAlert('✓ ' + okText + ' — ' + s.name, '#1e8449'); loadData().then(function () { d.remove(); studentDrawer(acc); var m2 = root.querySelector('.drawer #dMsg'); if (m2) m2.innerHTML = '<span class="ok">✓ ' + esc(okText) + '</span>'; }); }
      else if (r.running && !body.force) { [].forEach.call(bs, function (x) { x.disabled = false; }); msg(r.err);
        if (window.confirm(r.err + '.\n\nإعادة الفتح الآن تقطع اختباره وتمسح ما أجاب به في هذه المحاولة.\nهل تريد المتابعة رغم ذلك؟')) { body.force = true; act(body, okText); } }
      else { [].forEach.call(bs, function (x) { x.disabled = false; }); msg(r.err); }
    }).catch(function (e) { [].forEach.call(bs, function (x) { x.disabled = false; }); msg((e && e.message) || 'تعذّر الاتصال'); });
  };
  api({ action: 'tstudent', op: 'peek', account: s.acc }).then(function (r) {
    if (!r || !r.ok || !d.parentNode) return;
    if (r.status !== s.status) { s.status = r.status; s.start = r.start; s.sent = r.sent; s.s20 = r.s20; d.remove(); studentDrawer(acc); var m2 = root.querySelector('.drawer #dMsg'); if (m2) m2.innerHTML = '<span class="ok">تحدّثت حالة الطالب الآن: ' + esc(r.status) + '</span>'; }
  }).catch(function () {});
  d.onclick = function (e) { if (e.target === d) d.remove(); };
  d.querySelector('#dX').onclick = function () { d.remove(); };
  [].forEach.call(d.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { act({ op: 'extend', minutes: +b.getAttribute('data-m') }, 'تم التمديد'); }; });
  var ds = d.querySelector('#dToSched'); if (ds) ds.onclick = function () { d.remove(); T.tab = 'sched'; T.schedKind = 'rt'; render(); };
  if (d.querySelector('#dWin')) d.querySelector('#dWin').onclick = function () { var f = fromLocal(d.querySelector('#dFrom').value), t = fromLocal(d.querySelector('#dTo').value); if (!f || !t || t <= f) return msg('حدّد وقتًا صحيحًا للبداية والنهاية'); act({ op: 'window', from: f, to: t }, 'حُفظ الفتح الخاص'); };
  if (d.querySelector('#dWinClr')) d.querySelector('#dWinClr').onclick = function () { act({ op: 'window', from: 0, to: 0 }, 'أُلغي الفتح الخاص'); };
  d.querySelector('#dReopen').onclick = function () { act({ op: 'reopen' }, 'أُعيد فتح الاختبار من البداية', 'سيُمسح ما أجاب به الطالب ودرجته، ويبدأ الاختبار من جديد. متابعة؟'); };
  if (d.querySelector('#dResume')) d.querySelector('#dResume').onclick = function () { act({ op: 'resume' }, 'أُعيد الطالب إلى اختباره', 'سيعود الطالب إلى اختباره بإجاباته السابقة، وتُلغى درجته الحالية حتى يرسل من جديد. متابعة؟'); };
  d.querySelector('#dPinSave').onclick = function () { var p = d.querySelector('#dPin').value.replace(/\D/g, ''); if (p.length !== 4) return msg('الرمز أربعة أرقام'); act({ op: 'pin', pin: p }, 'حُفظ الرمز الجديد'); };
  if (d.querySelector('#dRep')) d.querySelector('#dRep').onclick = function () { studentPDF(s); };
  if (d.querySelector('#dCap')) d.querySelector('#dCap').onclick = function () { var b = this; b.disabled = true; b.textContent = 'جارٍ التحميل…';
    api({ action: 'tresult', acc: s.acc }).then(function (r) { b.disabled = false; b.textContent = 'معاينة كبسولة نتيجته'; if (!r.ok) return msg(r.err);
      var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(10,30,30,.55);overflow:auto;padding:16px 10px;direction:rtl';
      o.innerHTML = '<div style="max-width:560px;margin:0 auto"><button id="capX" style="margin:0 0 10px;padding:9px 16px;border:0;border-radius:12px;background:#fff;color:#0f5a55;font:600 15px Graphik Arabic,system-ui;cursor:pointer">إغلاق المعاينة ×</button><div id="capBox"></div></div>'; document.body.appendChild(o);
      o.querySelector('#capX').onclick = function () { o.remove(); }; M.showResults(r.results, o.querySelector('#capBox')); }, function (e) { b.disabled = false; b.textContent = 'معاينة كبسولة نتيجته'; msg(e.message); }); };
}
function vAnalysis() {
  if (T.anKind === 'pf') return vAnalysisPF();
  var sw = '<div class="row" style="gap:8px;margin-bottom:12px;align-items:center"><button class="b" id="anEx">تحليل الاختبار</button><button class="b l" id="anPf">تحليل المهام والمشاركة</button><button class="b r" id="anPdf" style="margin-inline-start:auto">تصدير هذا التحليل — PDF</button></div><div class="msg" id="anMsg"></div>';
  var arr = list(), st = stats(arr);
  if (!st.done) { frame(chips() + sw + '<div class="card"><p style="margin:0">لا توجد نتائج بعد في هذا الاختيار.</p></div>'); bindChips(); bindAnSw(); return; }
  var items = itemStats(arr), hard = items.slice().sort(function (a, b) { return a.pct - b.pct; }).slice(0, 10);
  var h = chips() + sw + '<div class="kpis">' +
    kp(st.done, 'أرسلوا') + kp(st.mean, 'المتوسط') + kp(st.median, 'الوسيط') + kp(st.max, 'الأعلى') + kp(st.min, 'الأدنى') + kp(st.sd, 'الانحراف المعياري') + kp(st.pass + '٪', 'نسبة النجاح (١٠ فأعلى)') + '</div>' +
    scoreMap() +
    '<div class="grid2"><div class="card"><h3>توزيع الدرجات (من ٢٠)</h3><canvas id="c1"></canvas></div><div class="card"><h3>متوسط كل فصل</h3><canvas id="c2"></canvas></div></div>' +
    '<div class="card"><h3>إتقان الوحدات</h3><canvas id="c3"></canvas></div>' +
    '<div class="card"><h3>أصعب عشرة أسئلة</h3><p style="margin:-4px 0 8px;font-size:12.5px;color:#6b7a89">رقم السؤال حسب ترتيبه في النموذج الأصلي.</p>' +
    hard.map(function (x) { return '<div style="display:flex;align-items:center;gap:8px;padding:6px 2px;border-bottom:1px solid #eef1f4"><b style="min-width:40px;font-family:Graphik Arabic">س' + ar(x.id) + '</b><span style="flex:1;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(x.unit) + '</span><b style="color:' + (x.pct < 40 ? RED : BRAND) + '">' + ar(x.pct) + '٪</b><small style="color:#6b7a89;min-width:62px;text-align:left">' + (x.blank ? 'تركه ' + ar(x.blank) : '') + '</small></div>'; }).join('') + '</div>' +
    '<div class="card"><h3>كل الأسئلة — نسبة الإجابة الصحيحة</h3><div class="qgrid">' + items.slice().sort(function (a, b) { return a.id - b.id; }).map(function (x) {
      var c = x.pct >= 80 ? '#1e8449' : x.pct >= 60 ? '#0f5c5a' : x.pct >= 40 ? '#c48a1c' : '#b03a2e';
      return '<div style="background:' + c + '"><b>س' + ar(x.id) + '</b><span>' + ar(x.pct) + '٪</span></div>'; }).join('') + '</div>' +
    '<p style="margin:8px 0 0;font-size:12.5px;color:#6b7a89">الأخضر ٨٠٪ فأكثر، والأخضر الداكن ٦٠–٧٩٪، والذهبي ٤٠–٥٩٪، والأحمر أقل من ٤٠٪.</p></div>';
  frame(h); bindScoreMap(); bindChips(); bindAnSw();
  lib('chart').then(function () {
    Chart.defaults.font.family = 'Expo Arabic'; Chart.defaults.color = '#1d2b3a';
    var cs = classes(), cm = cs.map(function (c) { return stats(T.data.students.filter(function (s) { return s.cls === c; })).mean; });
    var us = unitStats(arr);
    T.charts.push(chart('c1', distChart(st.vals)));
    T.charts.push(chart('c2', { type: 'bar', data: { labels: cs, datasets: [{ data: cm, backgroundColor: GOLD, borderRadius: 8 }] }, options: base(20) }));
    T.charts.push(chart('c3', { type: 'bar', data: { labels: us.map(function (u) { return u.unit; }), datasets: [{ data: us.map(function (u) { return u.pct; }), backgroundColor: us.map(function (u) { return u.pct >= 50 ? BRAND : RED; }), borderRadius: 6 }] }, options: base(100, true) }));
  });
}
function kp(v, t) { return '<div class="kpi"><b>' + ar(v) + '</b><small>' + t + '</small></div>'; }
function base(max, horiz) {
  return { indexAxis: horiz ? 'y' : 'x', animation: false, responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false } },
    scales: { x: horiz ? { min: 0, max: max, ticks: { callback: function (v) { return ar(v); } } } : { ticks: { autoSkip: false } }, y: horiz ? { ticks: { font: { size: 12 } } } : { min: 0, max: max, ticks: { callback: function (v) { return ar(v); } } } } };
}
function distChart(vals) {
  var bins = ['٠–٤', '٥–٩', '١٠–١٢', '١٣–١٥', '١٦–١٨', '١٩–٢٠'], lim = [[0, 4], [5, 9], [10, 12], [13, 15], [16, 18], [19, 20]];
  var cnt = lim.map(function (l) { return vals.filter(function (v) { return v >= l[0] && v <= l[1]; }).length; });
  var o = base(Math.max.apply(null, cnt) + 1); o.scales.y.max = undefined; o.scales.y.ticks = { precision: 0, callback: function (v) { return ar(v); } };
  return { type: 'bar', data: { labels: bins, datasets: [{ data: cnt, backgroundColor: [RED, RED, GOLD, BRAND, BRAND, BRAND], borderRadius: 8 }] }, options: o };
}
function chart(id, cfg) { var el = typeof id === 'string' ? root.querySelector('#' + id) : id; return new Chart(el, cfg); }
/* ---------- الدرجات: المهام الأدائية (من ٣٠) والمشاركة (من ١٠) والمجموع (من ٦٠) ---------- */
function isNum(x) { return x !== null && x !== undefined && x !== '' && isFinite(+x); }
function tkGift() { return +(T.data.settings.tkGift || 0); }
function tkOf(s) { if (!isNum(s.tk)) return null; var g = isNum(s.tkg) ? +s.tkg : tkGift(); return r1(Math.max(0, Math.min(30, +s.tk + g))); }
function paOf(s) { return isNum(s.pa) ? r1(Math.max(0, Math.min(10, +s.pa))) : null; }
function totOf(s) { var a = tkOf(s), b = paOf(s); return isNum(s.s20) && a !== null && b !== null ? r1(+s.s20 + a + b) : null; }
function dash(v) { return v === null || v === undefined ? '—' : ar(v); }
function toNum(x) { if (x === null || x === undefined) return null; var t = String(x).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٫,]/g, '.').replace(/[^\d.\-]/g, ''); if (t === '' || t === '.' || t === '-') return null; var n = +t; return isFinite(n) ? n : null; }
/* «أثر» يجبر كسر كل جزء إلى الأعلى ثم يجمع (٠٫٨ + ٥٫٢ ← ١ + ٦ = ٧)، والجزآن معروضان بخانة عشرية واحدة؛ فيُقبل الإجمالي بين الجزء الصحيح للمجموع وجبر الجزأين مع هامش درجة */
function sumOk(f, g, t) { var x = Math.round((f + g) * 100) / 100; return t >= Math.floor(x) && t <= Math.ceil(f - 1e-9) + Math.ceil(g - 1e-9) + 1; }
function accOf(x) { var m = String(x || '').toLowerCase().match(/s\d{5,10}/); if (m) return m[0] + '@asrb.moe.gov.sa'; m = String(x || '').match(/(\d{5,10})s@|@(\d{5,10})s\b/i); return m ? 's' + (m[1] || m[2]) + '@asrb.moe.gov.sa' : ''; }
/* قراءة كشف «أثر» من إكسل: يُتعرَّف على الأعمدة من عناوينها */
function readExcel(file) {
  return lib('xlsx').then(function () { return file.arrayBuffer(); }).then(function (buf) {
    var wb = XLSX.read(buf, { type: 'array' }), out = [];
    wb.SheetNames.forEach(function (sn) {
      var a = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' }), hi = -1, c = {};
      for (var i = 0; i < Math.min(a.length, 15); i++) if (a[i].some(function (x) { return /البريد|الحساب/.test(String(x)); })) { hi = i; break; }
      if (hi < 0) return;
      a[hi].forEach(function (h, j) { h = String(h); if (/البريد|الحساب/.test(h)) c.acc = j; else if (/الإجمالي|الاجمالي|المهام/.test(h)) c.tk = j; else if (/المشاركة/.test(h)) c.pa = j; else if (/المتابعة/.test(h)) c.f = j; else if (/الانتظام/.test(h)) c.a = j; else if (/اسم/.test(h)) c.name = j; });
      if (c.acc === undefined || (c.tk === undefined && c.pa === undefined)) return;
      for (var r = hi + 1; r < a.length; r++) { var row = a[r], acc = accOf(row[c.acc]); if (!acc) continue;
        var it = { acc: acc, name: c.name !== undefined ? String(row[c.name]) : '' };
        if (c.tk !== undefined) it.tk = toNum(row[c.tk]);
        if (c.pa !== undefined) it.pa = toNum(row[c.pa]);
        if (c.f !== undefined && c.a !== undefined && it.tk !== null && it.tk !== undefined) { var f = toNum(row[c.f]), g = toNum(row[c.a]); if (f !== null && g !== null && !sumOk(f, g, it.tk)) it.warn = 'الإجمالي لا يساوي المتابعة والانتظام (' + ar(f) + ' + ' + ar(g) + ')'; }
        out.push(it); }
    });
    return { rows: out, kind: 'إكسل', has: { tk: out.some(function (x) { return x.tk !== undefined; }), pa: out.some(function (x) { return x.pa !== undefined; }) } };
  });
}
/* قراءة كشف «أثر» من PDF: كل سطر فيه بريد الطالب، والأرقام بعده: المتابعة، الانتظام، الإجمالي */
function pdfLib() { LIBS.pdfjs = 'lib/pdf.min.js'; return lib('pdfjs').then(function () { var P = window.pdfjsLib; P.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; return P; }); }
function readPdf(file) {
  return pdfLib().then(function (P) { return file.arrayBuffer().then(function (b) { return P.getDocument({ data: new Uint8Array(b) }).promise; }); }).then(function (doc) {
    var pages = []; for (var p = 1; p <= doc.numPages; p++) pages.push(doc.getPage(p).then(function (pg) { return pg.getTextContent(); }));
    return Promise.all(pages);
  }).then(function (all) {
    var out = [], isN = function (s) { return /^[\d٠-٩]+([.,٫][\d٠-٩]+)?$/.test(s.trim()); };
    all.forEach(function (tc) {
      var items = tc.items.filter(function (it) { return it.str && it.str.trim(); }).map(function (it) { return { s: it.str.trim(), x: it.transform[4], y: it.transform[5] }; });
      items.filter(function (it) { return /@|asrb/i.test(it.s) && accOf(it.s); }).forEach(function (em) {
        var nums = items.filter(function (it) { return Math.abs(it.y - em.y) <= 6 && isN(it.s); }).sort(function (a, b) { return b.x - a.x; });
        var row = nums.filter(function (n) { return n.x < em.x; }).map(function (n) { return toNum(n.s); });
        var it = { acc: accOf(em.s), name: '' };
        if (row.length >= 3) { var f = row[row.length - 3], g = row[row.length - 2], t = row[row.length - 1]; it.tk = t; if (!sumOk(f, g, t)) it.warn = 'لم أتحقق من الأرقام في هذا السطر'; }
        else { it.tk = null; it.warn = 'لم أجد درجات هذا الطالب في السطر'; }
        out.push(it);
      });
    });
    return { rows: out, kind: 'PDF', has: { tk: true, pa: false } };
  });
}
/* استيراد ملف أو عدة ملفات معًا (مثل كشوف الفصول الثلاثة) في معاينة واحدة */
function importFiles(files, done) {
  files = [].slice.call(files || []); if (!files.length) return Promise.resolve();
  return Promise.all(files.map(function (f) {
    var nm = f.name || '', isPdf = /\.pdf$/i.test(nm) || f.type === 'application/pdf';
    return (isPdf ? readPdf(f) : readExcel(f)).then(function (r) { r.rows.forEach(function (x) { x.file = nm; }); return { name: nm, r: r, err: r.rows.length ? '' : 'لم أجد فيه عمود البريد الإلكتروني مع درجات المهام أو المشاركة' }; },
      function (e) { return { name: nm, r: null, err: 'تعذّرت قراءته' + (e && e.message ? ': ' + e.message : '') }; });
  })).then(function (res) {
    var ok = res.filter(function (x) { return x.r && x.r.rows.length; });
    if (!ok.length) throw new Error(res.map(function (x) { return x.name + ': ' + x.err; }).join(' — '));
    var all = { rows: [], has: { tk: false, pa: false }, files: res };
    ok.forEach(function (x) { all.rows = all.rows.concat(x.r.rows); if (x.r.has.tk) all.has.tk = true; if (x.r.has.pa) all.has.pa = true; x.kind = x.r.kind; });
    importPreview(all, res.length === 1 ? res[0].name : ar(res.length) + ' ملفات', done);
  });
}
function importFile(file, done) { return importFiles([file], done); }
function importPreview(r, fname, done) {
  var by = {}; T.data.students.forEach(function (s) { by[s.acc] = s; });
  var occ = {}; r.rows.forEach(function (x) { (occ[x.acc] = occ[x.acc] || []).push(x.file || 'الملف'); });
  var seen = {}, rows = r.rows.map(function (x) {
    var s = by[x.acc], o = { x: x, s: s, ok: true, msg: '' };
    var fs = occ[x.acc]; if (fs.length > 1) { o.ok = false; o.msg = 'مكرر — لن يُرصد حتى تصححه: ' + fs.filter(function (v, i) { return fs.indexOf(v) === i; }).join(' و'); } seen[x.acc] = 1;
    if (!s) { o.ok = false; o.msg = 'غير موجود في مِحك'; }
    else if (x.warn) { o.ok = false; o.msg = x.warn; }
    else if (x.tk !== undefined && x.tk !== null && (x.tk < 0 || x.tk > 30)) { o.ok = false; o.msg = 'درجة المهام خارج الحد (٠–٣٠)'; }
    else if (x.pa !== undefined && x.pa !== null && (x.pa < 0 || x.pa > 10)) { o.ok = false; o.msg = 'درجة المشاركة خارج الحد (٠–١٠)'; }
    else if (x.tk === null && (x.pa === undefined || x.pa === null)) { o.ok = false; o.msg = 'لا توجد درجة'; }
    if (o.ok && s) { var same = (x.tk === undefined || x.tk === null || +x.tk === +s.tk) && (x.pa === undefined || x.pa === null || +x.pa === +s.pa); o.same = same; }
    return o;
  });
  var cls = []; rows.forEach(function (o) { if (o.s && cls.indexOf(o.s.cls) < 0) cls.push(o.s.cls); }); cls.sort(function (a, b) { return a.localeCompare(b, 'ar'); });
  var missing = T.data.students.filter(function (s) { return cls.indexOf(s.cls) >= 0 && !seen[s.acc]; });
  var bn = function (p, q) { return byName(p.s || { name: p.x.name || p.x.acc }, q.s || { name: q.x.name || q.x.acc }); }; missing.sort(byName);
  var good = rows.filter(function (o) { return o.ok && !o.same; }).sort(bn), same = rows.filter(function (o) { return o.ok && o.same; }).sort(bn), bad = rows.filter(function (o) { return !o.ok; }).sort(bn);
  var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(10,30,30,.55);overflow:auto;padding:16px 10px;direction:rtl';
  var cell = function (old, nw) { if (nw === undefined) return '<td>—</td>'; if (nw === null) return '<td>—</td>'; return '<td>' + (isNum(old) && +old !== +nw ? '<s style="color:#9aa7b3">' + ar(old) + '</s> ← ' : '') + '<b>' + ar(nw) + '</b></td>'; };
  var tbl = function (arr, cap) { return arr.length ? '<div class="tw"><table><tr><th>#</th><th>الطالب</th><th>الفصل</th>' + (r.has.tk ? '<th>المهام</th>' : '') + (r.has.pa ? '<th>المشاركة</th>' : '') + (cap ? '<th>' + cap + '</th>' : '') + '</tr>' +
    arr.map(function (q, i) { return '<tr><td>' + ar(i + 1) + '</td><td>' + esc(q.s ? q.s.name : (q.x.name || q.x.acc)) + (q.s ? '' : ' <small dir="ltr" style="color:#6b7a89">' + esc(q.x.acc) + '</small>') + '</td><td>' + esc(q.s ? q.s.cls : '—') + '</td>' + (r.has.tk ? cell(q.s && q.s.tk, q.x.tk) : '') + (r.has.pa ? cell(q.s && q.s.pa, q.x.pa) : '') + (cap ? '<td style="color:#b03a2e">' + esc(q.msg) + '</td>' : '') + '</tr>'; }).join('') + '</table></div>' : ''; };
  o.innerHTML = '<div style="max-width:760px;margin:0 auto"><div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">معاينة الاستيراد</h3><button class="b l" id="imX">إغلاق ×</button></div>' +
    (r.files ? '<div style="margin:8px 0">' + r.files.map(function (f) { var fc = []; if (f.r) f.r.rows.forEach(function (x) { var st = by[x.acc]; if (st && fc.indexOf(st.cls) < 0) fc.push(st.cls); }); return '<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;margin-bottom:4px;background:' + (f.err ? '#fbeceb' : '#f4f8f8') + ';font-size:13.5px"><span>📄 ' + esc(f.name) + (f.kind ? ' <small style="color:#6b7a89">(' + f.kind + ')</small>' : '') + '</span><b style="color:' + (f.err ? '#b03a2e' : '#0f5a55') + '">' + (f.err ? esc(f.err) : ar(f.r.rows.length) + ' طالبًا' + (fc.length ? ' — ' + esc(fc.join('، ')) : '')) + '</b></div>'; }).join('') + '</div>' : '') +
    '<p style="margin:6px 0;color:#6b7a89;font-size:14px">' + (r.files && r.files.length > 1 ? 'الملفات: ' + ar(r.files.length) : 'الملف: ' + esc(fname)) + ' — يُستورد منه: ' + [r.has.tk ? 'المهام الأدائية من ٣٠' : '', r.has.pa ? 'المشاركة من ١٠' : ''].filter(Boolean).join(' و') + '. المطابقة بالبريد الإلكتروني.</p>' +
    '<div class="gfk" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:10px 0"><div style="background:#e8f6ee;border-radius:12px;padding:10px;text-align:center"><b style="display:block;font-size:22px;color:#1e8449">' + ar(good.length) + '</b>تُرصد أو تتحدّث</div><div style="background:#f4f8f8;border-radius:12px;padding:10px;text-align:center"><b style="display:block;font-size:22px">' + ar(same.length) + '</b>لم تتغير</div><div style="background:#fbeceb;border-radius:12px;padding:10px;text-align:center"><b style="display:block;font-size:22px;color:#b03a2e">' + ar(bad.length) + '</b>لن تُرصد</div><div style="background:#fff4e0;border-radius:12px;padding:10px;text-align:center"><b style="display:block;font-size:22px;color:#8a5a00">' + ar(missing.length) + '</b>' + (r.files && r.files.length > 1 ? 'من الفصول ليسوا في الملفات' : 'من الفصل ليسوا في الملف') + '</div></div>' +
    (bad.length ? '<h3 style="color:#b03a2e">لن تُرصد — راجعها</h3>' + tbl(bad, 'السبب') : '') +
    (good.length ? '<h3>تُرصد أو تتحدّث</h3>' + (cls.length > 1 ? cls.map(function (c) { var g = good.filter(function (q) { return q.s && q.s.cls === c; }); return g.length ? '<h4 style="margin:12px 0 6px;color:#0f5a55">' + esc(c) + ' (' + ar(g.length) + ')</h4>' + tbl(g) : ''; }).join('') : tbl(good)) : '') +
    (missing.length ? '<h3 style="color:#8a5a00">' + (r.files && r.files.length > 1 ? 'من هذه الفصول وليسوا في الملفات' : 'من الفصل وليسوا في الملف') + ' (لا تتغير درجاتهم)</h3><p style="font-size:14px">' + missing.map(function (s) { return esc(s.name) + ' <small style="color:#6b7a89">' + esc(s.cls) + '</small>'; }).join('، ') + '</p>' : '') +
    (same.length ? '<details style="margin-top:8px"><summary style="cursor:pointer;color:#6b7a89">لم تتغير درجاتهم (' + ar(same.length) + ')</summary>' + tbl(same) + '</details>' : '') +
    '<div class="row" style="margin-top:14px;gap:8px"><button class="b" id="imGo" style="flex:1"' + (good.length ? '' : ' disabled') + '>' + (good.length ? 'اعتماد ' + ar(good.length) + ' ' + (good.length > 2 && good.length < 11 ? 'طلاب' : 'طالبًا') : 'لا جديد للاعتماد') + '</button><button class="b l" id="imNo">إلغاء</button></div><div class="msg" id="imMsg"></div></div></div>';
  root.appendChild(o);
  var x = function () { o.remove(); }; o.querySelector('#imX').onclick = x; o.querySelector('#imNo').onclick = x;
  o.querySelector('#imGo').onclick = function () {
    var b = this; b.disabled = true; b.textContent = 'جارٍ الرصد…';
    var items = good.map(function (q) { var it = { acc: q.x.acc }; if (q.x.tk !== undefined && q.x.tk !== null) it.tk = q.x.tk; if (q.x.pa !== undefined && q.x.pa !== null) it.pa = q.x.pa; return it; });
    api({ action: 'tgrades', items: items, src: fname }).then(function (res) {
      if (!res.ok) throw new Error(res.err);
      x(); pushAlert('✓ رُصدت درجات ' + ar(res.n) + ' ' + (res.n > 2 && res.n < 11 ? 'طلاب' : 'طالبًا') + ' بتوفيق الله' + (res.fail.length ? '، وتعذّر ' + ar(res.fail.length) : ''), '#1e8449');
      return loadData().then(function () { if (done) done(); });
    }).catch(function (e) { b.disabled = false; b.textContent = 'إعادة المحاولة'; o.querySelector('#imMsg').innerHTML = '<span class="er">' + esc((e && e.message) || 'تعذّر الحفظ') + '</span>'; });
  };
}
function vGrades() {
  var arr = list();
  var h = chips() + '<div class="card" id="grDrop"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">درجات المادة</h3>' +
    '<div class="row" style="gap:8px"><label class="b g" style="padding:8px 14px;cursor:pointer;margin:0">استيراد كشوف «أثر» — ملف أو أكثر<input type="file" id="grFile" multiple accept=".xlsx,.xls,.csv,.pdf,application/pdf" style="display:none"></label></div></div>' +
    '<p style="margin:8px 0 0;font-size:13.5px;color:#6b7a89">الاختبار من ٢٠ + المهام الأدائية من ٣٠ + المشاركة من ١٠ = المجموع من ٦٠. يُطابق الاستيراد الطلاب بالبريد الإلكتروني، ويعرض لك معاينة قبل الحفظ. ولك أن تختار كشوف الفصول كلها معًا (اضغط Ctrl مع النقر على كل ملف)، أو تسحبها وتُفلتها على هذا المربع.</p><div class="msg" id="grMsg"></div></div>' +
    '<div class="card"><div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><b>' + ar(arr.length) + ' طالبًا</b><span id="paSt" style="font-size:13.5px;color:#6b7a89">الدرجات تُحفظ تلقائيًا</span></div>' +
    '<p style="margin:0 0 8px;font-size:13px;color:#6b7a89">تعدّل المهام والمشاركة هنا يدويًا متى شئت، ولو بعد الاستيراد. اكتب الدرجة ثم اضغط <b>Enter</b> للانتقال إلى الطالب التالي في العمود نفسه. وللتكرار: اكتب الدرجة ثم انقر على خانتها <b>نقرًا مزدوجًا</b> فتتكرر في الخانات الفارغة من العمود نفسه في هذه القائمة. وفي خانة المهام تكتب الدرجة الأصلية، وتُضاف إليها هدية المهام إن وُجدت.</p>' +
    '<div class="tw"><table><tr><th>#</th><th>الاسم</th><th>الفصل</th><th>الاختبار<br><small>من ٢٠</small></th><th>المهام<br><small>من ٣٠</small></th><th>المشاركة<br><small>من ١٠</small></th><th>المجموع<br><small>من ٦٠</small></th></tr>' +
    arr.map(function (s, i) {
      return '<tr><td>' + ar(i + 1) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + dash(isNum(s.s20) ? +s.s20 : null) + '</td>' +
        '<td><input class="gIn" data-f="tk" data-a="' + s.acc + '" inputmode="decimal" enterkeyhint="next" value="' + esc(isNum(s.tk) ? String(s.tk) : '') + '" placeholder="—" style="width:64px;text-align:center;padding:6px"><small class="tkF" data-a="' + s.acc + '" style="display:block;font-size:11px;color:#6b7a89;min-height:14px">' + tkNote(s) + '</small></td>' +
        '<td><input class="gIn" data-f="pa" data-a="' + s.acc + '" inputmode="decimal" enterkeyhint="next" value="' + esc(isNum(s.pa) ? String(s.pa) : '') + '" placeholder="—" style="width:64px;text-align:center;padding:6px"></td><td><b class="paTot" data-a="' + s.acc + '">' + dash(totOf(s)) + '</b></td></tr>'; }).join('') +
    '</table></div></div>';
  frame(h); bindChips();
  var runImp = function (fl) { if (!fl || !fl.length) return; var m = root.querySelector('#grMsg'); m.innerHTML = '<span class="ok">جارٍ قراءة ' + (fl.length > 1 ? ar(fl.length) + ' ملفات' : 'الملف') + '…</span>';
    importFiles(fl, function () { if (T.tab === 'grades') render(); }).then(function () { var mm = root.querySelector('#grMsg'); if (mm) mm.innerHTML = ''; }).catch(function (e) { var mm = root.querySelector('#grMsg'); if (mm) mm.innerHTML = '<span class="er">' + esc((e && e.message) || 'تعذّرت قراءة الملف') + '</span>'; }); };
  root.querySelector('#grFile').onchange = function () { var fl = [].slice.call(this.files || []); this.value = ''; runImp(fl); };
  var dz = root.querySelector('#grDrop'); if (dz) { dz.ondragover = function (e) { e.preventDefault(); dz.style.outline = '2px dashed #e3a23b'; }; dz.ondragleave = function () { dz.style.outline = ''; }; dz.ondrop = function (e) { e.preventDefault(); dz.style.outline = ''; runImp([].slice.call(e.dataTransfer.files || [])); }; }
  var stu = function (a) { return T.data.students.filter(function (x) { return x.acc === a; })[0]; };
  var Q = T.grQ || (T.grQ = {}), st = root.querySelector('#paSt'), LIM = { tk: 30, pa: 10 }, NM = { tk: 'المهام', pa: 'المشاركة' };
  var el = function (a, f) { return root.querySelector('.gIn[data-a="' + a + '"][data-f="' + f + '"]'); };
  var mark = function (inp, c) { if (!inp) return; inp.style.borderColor = c || ''; inp.style.background = c === '#e3a23b' ? '#fff8ea' : c === '#1e8449' ? '#eef8f1' : c === '#b03a2e' ? '#fbeceb' : ''; };
  var flush = function () {
    clearTimeout(T.grT); var keys = Object.keys(Q); if (!keys.length || T.grBusy) return;
    var items = keys.map(function (a) { var it = { acc: a }; for (var f in Q[a]) it[f] = Q[a][f] === '' ? null : Q[a][f]; return it; });
    T.grBusy = true; var sent = Q; T.grQ = Q = {}; if (st) st.innerHTML = 'جارٍ الحفظ…';
    api({ action: 'tgrades', items: items, src: 'تعديل يدوي' }).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.err) || 'تعذّر الحفظ');
      Object.keys(sent).forEach(function (a) { for (var f in sent[a]) if (!(Q[a] && f in Q[a])) mark(el(a, f), '#1e8449'); });
      var s0 = root.querySelector('#paSt'); if (s0) s0.innerHTML = '<span style="color:#1e8449">✓ حُفظت بحمد الله</span>' + (r.fail && r.fail.length ? ' <span style="color:#b03a2e">— تعذّر ' + ar(r.fail.length) + '</span>' : '');
    }).catch(function (e) {
      Object.keys(sent).forEach(function (a) { for (var f in sent[a]) { if (!(Q[a] && f in Q[a])) { (Q[a] = Q[a] || {})[f] = sent[a][f]; } mark(el(a, f), '#b03a2e'); } });
      var s0 = root.querySelector('#paSt'); if (s0) s0.innerHTML = '<span style="color:#b03a2e">لم تُحفظ: ' + esc((e && e.message) || 'تعذّر الاتصال') + ' — ستُعاد المحاولة</span>';
      T.grT = setTimeout(flush, 4000);
    }).then(function () { T.grBusy = false; if (Object.keys(Q).length) T.grT = setTimeout(flush, 600); });
  };
  var commit = function (inp) {
    var a = inp.getAttribute('data-a'), f = inp.getAttribute('data-f'), s = stu(a), v = inp.value.trim(), n0 = v === '' ? '' : toNum(v);
    if (v !== '' && (n0 === null || n0 < 0 || n0 > LIM[f])) { mark(inp, '#b03a2e'); if (st) st.innerHTML = '<span style="color:#b03a2e">' + NM[f] + ' رقم من ٠ إلى ' + ar(LIM[f]) + ' — ' + esc(s.name) + '</span>'; return false; }
    var cur = isNum(s[f]) ? +s[f] : '';
    if (n0 === cur) { mark(inp, ''); return true; }
    s[f] = n0 === '' ? null : n0; (Q[a] = Q[a] || {})[f] = n0; mark(inp, '#e3a23b');
    var t = root.querySelector('.paTot[data-a="' + a + '"]'); if (t) t.textContent = dash(totOf(s));
    var nf = root.querySelector('.tkF[data-a="' + a + '"]'); if (nf) nf.innerHTML = tkNote(s);
    clearTimeout(T.grT); T.grT = setTimeout(flush, 900); if (st) st.innerHTML = 'سيُحفظ بعد لحظة…';
    return true;
  };
  ['tk', 'pa'].forEach(function (f) {
    var ins = [].slice.call(root.querySelectorAll('.gIn[data-f="' + f + '"]'));
    ins.forEach(function (inp, k) {
      inp.onchange = function () { commit(inp); };
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!commit(inp)) return; var nx = ins[k + 1]; if (nx) { nx.focus(); nx.select(); } else inp.blur(); } };
      inp.ondblclick = function () {
        if (!commit(inp)) return; var v = inp.value.trim(); if (v === '') return;
        var n = 0; ins.forEach(function (o) { if (o !== inp && o.value.trim() === '') { o.value = v; commit(o); n++; } });
        if (st) st.innerHTML = n ? 'تكررت درجة ' + NM[f] + ' ' + esc(ar(v)) + ' في ' + (n === 1 ? 'خانة واحدة' : n === 2 ? 'خانتين' : ar(n) + ' ' + (n > 2 && n < 11 ? 'خانات' : 'خانة')) + '، وتُحفظ الآن…' : 'لا توجد خانات فارغة في هذا العمود';
      };
    });
  });
}
/* ملاحظة صغيرة تحت خانة المهام: الدرجة النهائية بعد الهدية (للمعلم وحده) */
function tkNote(s) { var f = tkOf(s); return f !== null && +f !== +s.tk ? 'النهائية ' + ar(f) : ''; }
/* هدية المهام الأدائية — في تبويب «خاص» */
function tkGiftCard() {
  var g = tkGift(), arr = sorted(list()).filter(function (s) { return isNum(s.tk); }), dr = T.tkgDraft || (T.tkgDraft = {}), n = Object.keys(dr).length;
  return '<div class="card" id="tkgCard"><h3 style="margin-top:0">هدية المهام الأدائية (من ٣٠)</h3>' +
    '<p style="margin:0 0 8px;font-size:14px;color:#6b7a89">تُضاف الهدية إلى درجة المهام القادمة من «أثر»، ولا تتجاوز النتيجة ٣٠. تكتب هدية عامة لكل الطلاب، ولك أن تخص طالبًا بهدية مختلفة تحلّ محل العامة. ولا يرى الطالب ولا ولي الأمر ولا الإدارة إلا الدرجة النهائية.</p>' +
    '<div class="row" style="align-items:center;gap:8px"><label style="margin:0">الهدية العامة</label><input id="tkgAll" inputmode="decimal" value="' + esc(String(g)) + '" style="width:90px;text-align:center"><button class="b" id="tkgAllGo">حفظ الهدية العامة</button></div><div class="msg" id="tkgMsg"></div>' +
    (arr.length ? '<div class="row" style="justify-content:space-between;align-items:center;margin:12px 0 6px"><b>هدية خاصة بطالب (اتركها فارغة لتسري عليه العامة)</b><button class="b" id="tkgSave"' + (n ? '' : ' disabled') + '>' + (n ? 'حفظ (' + ar(n) + ')' : 'حفظ') + '</button></div>' +
    '<div class="tw"><table><tr><th>#</th><th>الاسم</th><th>الفصل</th><th>من «أثر»</th><th>هديته</th><th>النهائية من ٣٠</th></tr>' + arr.map(function (s, i) { var dv = dr[s.acc], v = dv !== undefined ? dv : (isNum(s.tkg) ? s.tkg : '');
      var tmp = { tk: s.tk, tkg: dv !== undefined ? (dv === '' ? null : dv) : s.tkg };
      return '<tr><td>' + ar(i + 1) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + ar(s.tk) + '</td><td><input class="tkgIn" data-a="' + s.acc + '" inputmode="decimal" value="' + esc(String(v)) + '" placeholder="' + esc(ar(g)) + '" style="width:70px;text-align:center;padding:6px;' + (dv !== undefined ? 'border-color:#e3a23b;background:#fff8ea' : '') + '"></td><td><b>' + dash(tkOf(tmp)) + '</b></td></tr>'; }).join('') + '</table></div>'
      : '<p style="font-size:14px;color:#6b7a89;margin:10px 0 0">لم تُرصد درجات المهام بعد؛ استوردها من تبويب «الدرجات».</p>') + '</div>';
}
function bindTkGift() {
  var c = root.querySelector('#tkgCard'); if (!c) return; var dr = T.tkgDraft, msg = function (t, ok) { c.querySelector('#tkgMsg').innerHTML = '<span class="' + (ok ? 'ok' : 'er') + '">' + esc(t) + '</span>'; };
  c.querySelector('#tkgAllGo').onclick = function () { var v = c.querySelector('#tkgAll').value.trim(), g = v === '' ? 0 : toNum(v); if (g === null) return msg('اكتب الهدية رقمًا');
    var b = this; b.disabled = true; api({ action: 'ttkgift', gift: g }).then(function (r) { if (!r.ok) throw new Error(r.err); T.data.settings.tkGift = r.gift; pushAlert('✓ الهدية العامة للمهام: ' + ar(r.gift), '#1e8449'); render(); }).catch(function (e) { b.disabled = false; msg((e && e.message) || 'تعذّر الحفظ'); }); };
  [].forEach.call(c.querySelectorAll('.tkgIn'), function (inp) { inp.onchange = function () { var a = inp.getAttribute('data-a'), s = T.data.students.filter(function (x) { return x.acc === a; })[0], v = inp.value.trim(), n0 = v === '' ? '' : toNum(v);
    if (v !== '' && n0 === null) { alert('اكتب الهدية رقمًا'); inp.value = isNum(s.tkg) ? s.tkg : ''; return; }
    if ((n0 === '' && !isNum(s.tkg)) || (n0 !== '' && isNum(s.tkg) && +s.tkg === n0)) delete dr[a]; else dr[a] = n0; var sy = window.scrollY; render(); window.scrollTo(0, sy); }; });
  var sv = c.querySelector('#tkgSave'); if (sv) sv.onclick = function () { var items = Object.keys(dr).map(function (a) { return { acc: a, tkg: dr[a] === '' ? null : dr[a] }; }); var b = this; b.disabled = true; b.textContent = 'جارٍ الحفظ…';
    api({ action: 'tgrades', items: items, src: 'هدية المهام الخاصة' }).then(function (r) { if (!r.ok) throw new Error(r.err); T.tkgDraft = {}; pushAlert('✓ حُفظت هدايا ' + ar(r.n) + ' ' + (r.n > 2 && r.n < 11 ? 'طلاب' : 'طالبًا'), '#1e8449'); return loadData(); }).catch(function (e) { b.disabled = false; b.textContent = 'إعادة المحاولة'; msg((e && e.message) || 'تعذّر الحفظ'); }); };
}
/* ---------- تحليل المهام الأدائية + المشاركة (من ٤٠) ---------- */
var PF_LV = [[36, 'ممتاز', '#1e8449'], [32, 'جيد جدًا', '#0f5c5a'], [28, 'جيد', '#c48a1c'], [24, 'مقبول', '#d4741f'], [-1, 'ضعيف', '#b03a2e']];
function pfOf(s) { var a = tkOf(s), b = paOf(s); return a !== null && b !== null ? r1(a + b) : null; }
function pfLevel(v) { for (var i = 0; i < PF_LV.length; i++) if (v >= PF_LV[i][0]) return PF_LV[i]; return PF_LV[PF_LV.length - 1]; }
function pfStats(arr) {
  var has = arr.filter(function (s) { return pfOf(s) !== null; }), v = has.map(pfOf).sort(function (a, b) { return a - b; }), n = v.length, sum = v.reduce(function (a, b) { return a + b; }, 0), mean = n ? sum / n : 0;
  var lv = PF_LV.map(function (l) { return { n: l[1], c: l[2], k: 0 }; }); has.forEach(function (s) { var L = pfLevel(pfOf(s)); lv.filter(function (x) { return x.n === L[1]; })[0].k++; });
  return { all: arr.length, n: n, miss: arr.length - n, mean: r1(mean), median: n ? r1(n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2) : 0, max: n ? v[n - 1] : 0, min: n ? v[0] : 0,
    sd: n ? r1(Math.sqrt(v.reduce(function (a, x) { return a + (x - mean) * (x - mean); }, 0) / n)) : 0, pass: n ? Math.round(100 * v.filter(function (x) { return x >= 24; }).length / n) : 0,
    lv: lv, weak: has.filter(function (s) { return pfOf(s) < 24; }).sort(byName) };
}
function pfClassRows() { return classes().map(function (c) { var p = pfStats(T.data.students.filter(function (s) { return s.cls === c; })); return { cls: c, p: p }; }); }
function vAnalysisPF() {
  var arr = list(), p = pfStats(arr);
  var sw = '<div class="row" style="gap:8px;margin-bottom:12px;align-items:center"><button class="b l" id="anEx">تحليل الاختبار</button><button class="b" id="anPf">تحليل المهام والمشاركة</button><button class="b r" id="anPdf" style="margin-inline-start:auto">تصدير هذا التحليل — PDF</button></div><div class="msg" id="anMsg"></div>';
  if (!p.n) { frame(chips() + sw + '<div class="card"><p style="margin:0">لم تُرصد المهام الأدائية والمشاركة معًا لأي طالب في هذا الاختيار بعد.</p></div>'); bindChips(); bindAnSw(); return; }
  var cr = pfClassRows();
  var h = chips() + sw + '<div class="card" style="padding:10px 16px"><p style="margin:0;font-size:13.5px;color:#6b7a89">الدرجة من ٤٠ = المهام الأدائية (من ٣٠) + المشاركة (من ١٠). يشمل التحليل من رُصدت له الدرجتان: <b>' + ar(p.n) + '</b> من ' + ar(p.all) + (p.miss ? '، ولم يكتمل رصد <b style="color:#b03a2e">' + ar(p.miss) + '</b>' : '') + '.</p></div>' +
    '<div class="kpis">' + kp(p.n, 'رُصدت درجاتهم') + kp(p.mean, 'المتوسط من ٤٠') + kp(p.median, 'الوسيط') + kp(p.max, 'الأعلى') + kp(p.min, 'الأدنى') + kp(p.sd, 'الانحراف المعياري') + kp(p.pass + '٪', 'نسبة النجاح (٢٤ فأعلى)') + '</div>' +
    '<div class="grid2"><div class="card"><h3>توزيع التقديرات</h3><canvas id="p1"></canvas><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + p.lv.map(function (l) { return '<span style="background:' + l.c + ';color:#fff;border-radius:999px;padding:3px 10px;font-size:13px">' + l.n + ': ' + ar(l.k) + '</span>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>متوسط كل فصل (من ٤٠)</h3><canvas id="p2"></canvas></div></div>' +
    '<div class="card"><h3>مقارنة الفصول</h3><div class="tw"><table><tr><th>الفصل</th><th>رُصدوا</th><th>المتوسط</th><th>الأعلى</th><th>الأدنى</th><th>النجاح</th><th>ضعيف</th></tr>' +
    cr.map(function (x) { return '<tr><td>' + esc(x.cls) + '</td><td>' + ar(x.p.n) + ' / ' + ar(x.p.all) + '</td><td>' + (x.p.n ? ar(x.p.mean) : '—') + '</td><td>' + (x.p.n ? ar(x.p.max) : '—') + '</td><td>' + (x.p.n ? ar(x.p.min) : '—') + '</td><td>' + (x.p.n ? ar(x.p.pass) + '٪' : '—') + '</td><td>' + ar(x.p.lv[4].k) + '</td></tr>'; }).join('') + '</table></div></div>' +
    '<div class="card"><h3 style="color:#b03a2e">يحتاجون إلى متابعة — دون ٢٤ من ٤٠ (' + ar(p.weak.length) + ')</h3>' + (p.weak.length ? '<div class="tw"><table><tr><th>#</th><th>الاسم</th><th>الفصل</th><th>المهام من ٣٠</th><th>المشاركة من ١٠</th><th>من ٤٠</th></tr>' +
    p.weak.map(function (s, i) { return '<tr class="click" data-a="' + s.acc + '"><td>' + ar(i + 1) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + ar(tkOf(s)) + '</td><td>' + ar(paOf(s)) + '</td><td><b style="color:#b03a2e">' + ar(pfOf(s)) + '</b></td></tr>'; }).join('') + '</table></div>' : '<p style="margin:0;color:#1e8449">لا يوجد طالب دون ٢٤، ولله الحمد.</p>') + '</div>';
  frame(h); bindChips(); bindAnSw(); bindRows();
  lib('chart').then(function () {
    Chart.defaults.font.family = 'Expo Arabic'; Chart.defaults.color = '#1d2b3a';
    T.charts.push(chart('p1', pfLvChart(p))); T.charts.push(chart('p2', pfClsChart(cr)));
  });
}
function pfLvChart(p) { var o = base(Math.max.apply(null, p.lv.map(function (l) { return l.k; })) + 1); o.scales.y.max = undefined; o.scales.y.ticks = { precision: 0, callback: function (v) { return ar(v); } }; o.scales.x.reverse = true; o.scales.y.position = 'right';
  return { type: 'bar', data: { labels: p.lv.map(function (l) { return l.n; }), datasets: [{ data: p.lv.map(function (l) { return l.k; }), backgroundColor: p.lv.map(function (l) { return l.c; }), borderRadius: 8 }] }, options: o }; }
function pfClsChart(cr) { var x = cr.filter(function (r) { return r.p.n; }), o = base(40); o.scales.x.reverse = true; o.scales.y.position = 'right'; return { type: 'bar', data: { labels: x.map(function (r) { return r.cls; }), datasets: [{ data: x.map(function (r) { return r.p.mean; }), backgroundColor: GOLD, borderRadius: 8 }] }, options: o }; }
function bindAnSw() { var a = root.querySelector('#anEx'), b = root.querySelector('#anPf'), e = root.querySelector('#anPdf');
  if (e) e.onclick = function () { var bt = this, t = bt.textContent; bt.disabled = true; bt.textContent = 'جارٍ الإعداد…'; Promise.resolve().then(T.anKind === 'pf' ? pfPDF : analysisPDF).catch(function (x) { var m = root.querySelector('#anMsg'); if (m) m.innerHTML = '<span class="er">تعذّر التصدير: ' + esc((x && x.message) || x) + '</span>'; }).then(function () { bt.disabled = false; bt.textContent = t; }); }; if (a) a.onclick = function () { T.anKind = 'exam'; render(); }; if (b) b.onclick = function () { T.anKind = 'pf'; render(); }; }
function pfPDF() {
  return lib('chart').then(function () {
    Chart.defaults.font.family = 'Expo Arabic';
    var arr = list(), p = pfStats(arr); if (!p.n) throw new Error('لم تُرصد المهام الأدائية والمشاركة معًا لأي طالب في هذا الاختيار بعد');
    var cr = pfClassRows();
    var h = header('تحليل المهام الأدائية والمشاركة (من ٤٠)') +
      '<p style="font-size:12px;color:#4a5866;background:#f4f8f8;border-radius:8px;padding:8px 10px;margin:8px 0">الدرجة من ٤٠ = المهام الأدائية (من ٣٠) + المشاركة (من ١٠). يشمل التحليل من رُصدت له الدرجتان: ' + ar(p.n) + ' من ' + ar(p.all) + '. التقديرات: ممتاز ٣٦ فأكثر، جيد جدًا ٣٢، جيد ٢٨، مقبول ٢٤، ضعيف دون ٢٤.</p>' +
      '<div class="kp avoid"><div><b>' + ar(p.n) + '</b>رُصدت درجاتهم</div><div><b>' + ar(p.mean) + '</b>المتوسط</div><div><b>' + ar(p.median) + '</b>الوسيط</div><div><b>' + ar(p.pass) + '٪</b>نسبة النجاح</div>' +
      '<div><b>' + ar(p.max) + '</b>الأعلى</div><div><b>' + ar(p.min) + '</b>الأدنى</div><div><b>' + ar(p.sd) + '</b>الانحراف المعياري</div><div><b>' + ar(p.lv[4].k) + '</b>ضعيف</div></div>' +
      '<div class="avoid"><h2>توزيع التقديرات</h2>' + chartImg(pfLvChart(p), 700, 240) + '</div>' +
      '<div class="avoid"><h2>مقارنة الفصول</h2><table><thead><tr><th>الفصل</th><th>رُصدوا</th><th>المتوسط</th><th>الأعلى</th><th>الأدنى</th><th>النجاح</th><th>ضعيف</th></tr></thead><tbody>' +
      cr.map(function (x) { return '<tr><td>' + esc(x.cls) + '</td><td>' + ar(x.p.n) + ' / ' + ar(x.p.all) + '</td><td>' + (x.p.n ? ar(x.p.mean) : '—') + '</td><td>' + (x.p.n ? ar(x.p.max) : '—') + '</td><td>' + (x.p.n ? ar(x.p.min) : '—') + '</td><td>' + (x.p.n ? ar(x.p.pass) + '٪' : '—') + '</td><td>' + ar(x.p.lv[4].k) + '</td></tr>'; }).join('') + '</tbody></table>' +
      (cr.filter(function (r) { return r.p.n; }).length > 1 ? chartImg(pfClsChart(cr), 700, 220) : '') + '</div>' +
      '<h2>يحتاجون إلى متابعة — دون ٢٤ من ٤٠ (' + ar(p.weak.length) + ')</h2>' + (p.weak.length ? '<table><thead><tr><th>م</th><th>اسم الطالب</th><th>الفصل</th><th>المهام من ٣٠</th><th>المشاركة من ١٠</th><th>من ٤٠</th></tr></thead><tbody>' +
      p.weak.map(function (s, i) { return '<tr><td>' + ar(i + 1) + '</td><td class="nm">' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + ar(tkOf(s)) + '</td><td>' + ar(paOf(s)) + '</td><td><b>' + ar(pfOf(s)) + '</b></td></tr>'; }).join('') + '</tbody></table>' : '<p>لا يوجد طالب دون ٢٤، ولله الحمد.</p>') + footer();
    return makePDF(h, 'تحليل المهام والمشاركة - ' + fileTag() + '.pdf');
  });
}
function vExport() {
  var h = chips() + '<div class="card"><h3>التصدير والمشاركة</h3><p style="margin:0 0 10px;color:#6b7a89;font-size:14px">يُصدَّر الفصل المختار أعلاه. بعد تجهيز الملف تختار: فتحه في صفحة جديدة، أو مشاركته (واتساب، البريد…)، أو تنزيله، وتبقى في اللوحة.</p>' +
    '<div class="grid2">' +
    '<button class="b" id="e1">كشف الدرجات — PDF</button>' +
    '<button class="b" id="e2">التحليل العام بالرسوم — PDF</button>' +
    '<button class="b" id="e6">تحليل المهام والمشاركة (من ٤٠) — PDF</button>' +
    '<button class="b g" id="e3">ملف Excel (الدرجات والتحليل)</button>' +
    '<button class="b l" id="e4">تقارير الطلاب الفردية — PDF واحد</button>' +
    '<button class="b r" id="e5">الطلاب الذين لم يدخلوا الاختبار — PDF (' + ar(list().filter(function (x) { return x.status === 'لم يبدأ'; }).length) + ')</button>' +
    '</div><div class="msg" id="eMsg"></div></div>';
  frame(h); bindChips();
  var busy = function (b, f) { b.disabled = true; var t = b.textContent; b.textContent = 'جارٍ الإعداد…'; Promise.resolve().then(f).catch(function (e) { $('#eMsg').innerHTML = '<span class="er">تعذّر التصدير: ' + esc(e.message || e) + '</span>'; }).then(function () { b.disabled = false; b.textContent = t; }); };
  $('#e1').onclick = function () { busy(this, gradesPDF); };
  $('#e2').onclick = function () { busy(this, analysisPDF); };
  $('#e6').onclick = function () { busy(this, pfPDF); };
  $('#e3').onclick = function () { busy(this, excel); };
  $('#e4').onclick = function () { busy(this, allStudentsPDF); };
  $('#e5').onclick = function () { busy(this, absentPDF); };
}
/* ---------- الأسئلة ---------- */
var LET = ['أ', 'ب', 'ج', 'د', 'هـ'];
function vQuestions() {
  T.bankCache = T.bankCache || {};
  var sel = T.qacc || '';
  var opts = '<option value="">النموذج الأصلي — بترتيب الأسئلة الأصلي</option>';
  classes().forEach(function (c) {
    opts += '<optgroup label="' + esc(c) + '">' + T.data.students.filter(function (s) { return s.cls === c; }).sort(byName).map(function (s) { return '<option value="' + s.acc + '"' + (s.acc === sel ? ' selected' : '') + '>' + esc(s.name) + (s.status !== 'لم يبدأ' ? ' — ' + esc(s.status) : '') + '</option>'; }).join('') + '</optgroup>';
  });
  if (T.guests && T.guests.length) opts += '<optgroup label="الضيوف">' + T.guests.map(function (g) { return '<option value="g:' + g.code + '"' + ('g:' + g.code === sel ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</optgroup>';
  frame('<div class="card"><h3>معاينة أسئلة الاختبار</h3><label>اختر النموذج</label><select id="qSel">' + opts + '</select>' +
    '<p style="font-size:13px;color:#6b7a89;margin:8px 0 0">الأخضر هو الإجابة الصحيحة، والأحمر اختيار خاطئ للطالب. نموذج كل طالب يختلف في الترتيب والأرقام.</p></div><div id="qList"><div class="loading"><div class="spin"></div></div></div>');
  root.querySelector('#qSel').onchange = function () { T.qacc = this.value; vQuestions(); };
  var key = sel || '__orig__';
  var draw = function (r) {
    var box = root.querySelector('#qList'); if (!box) return;
    if (!r.ok) { box.innerHTML = '<div class="card er">' + esc(r.err || 'تعذّر التحميل') + '</div>'; return; }
    var right = 0, answered = 0;
    var h = r.items.map(function (it, i) {
      if (it.chosen !== undefined && it.chosen !== null) { answered++; if (it.chosen === it.ans) right++; }
      return '<div class="qv"><h4>' + (sel ? 'سؤال <b>' + ar(i + 1) + '</b> في نموذجه — وهو س' + ar(it.id) + ' في الأصلي' : 'س<b>' + ar(it.id) + '</b>') + ' · ' + esc(it.unitName) + '</h4>' +
        '<div class="qt">' + it.text + '</div>' + (it.fig ? '<div class="figwrap">' + it.fig + '</div>' : '') +
        '<ol>' + it.choices.map(function (c, j) {
          var ok = j === it.ans, mine = it.chosen === j;
          return '<li class="' + (ok ? 'ok' : (mine ? 'bad' : '')) + '"><i>' + LET[j] + '</i><span>' + c + '</span>' + (mine ? '<em>' + (ok ? 'اختياره ✓' : 'اختياره ✗') + '</em>' : (ok && sel ? '<em style="color:#1e8449">الصحيحة</em>' : '')) + '</li>';
        }).join('') + '</ol></div>';
    }).join('');
    var head = sel ? '<div class="card"><b>' + esc(r.name) + '</b> — ' + esc(r.status) + ' · أجاب عن ' + ar(answered) + ' من ' + ar(r.items.length) + ' · الصحيح ' + ar(right) + '</div>' : '';
    box.innerHTML = head + h;
  };
  if (T.bankCache[key]) return draw(T.bankCache[key]);
  api(sel ? { action: 'tbank', account: sel } : { action: 'tbank' }).then(function (r) { if (r.ok && !sel) T.bankCache[key] = r; draw(r); }).catch(function () { draw({ ok: false }); });
}

/* ---------- الضيوف ---------- */
function guestMsg(g) {
  return 'السلام عليكم ورحمة الله وبركاته\n' + 'أهلًا ' + g.name + '، يسعدني مشاركتك في اختبار «مِحك» للرياضيات — الصف الثاني المتوسط.\n\n' +
    '🔗 الرابط: https://mihak.binsehman.com\n' + '🔑 اضغط «لست من طلاب الصف؟ ادخل برمز الضيف» ثم اكتب الرمز: ' + g.code + '\n' +
    '⏱️ المدة: ' + T.data.settings.durationMin + ' دقيقة من لحظة البدء، ومحاولة واحدة.\n\nبعد الإرسال تظهر لك درجتك مباشرة. شاكر لك تعاونك، وبالله التوفيق.';
}
function waNum(p) {
  p = String(p || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, '');
  if (p.indexOf('00') === 0) p = p.slice(2);
  if (/^966966/.test(p)) p = p.slice(3);
  if (/^9660\d/.test(p)) p = '966' + p.slice(4);
  if (/^05\d{8}$/.test(p)) p = '966' + p.slice(1);
  else if (/^5\d{8}$/.test(p)) p = '966' + p;
  return p.length >= 9 ? p : '';
}
function sendGuest(g) {
  var n = waNum(g.phone), msg = guestMsg(g);
  if (n) { window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(msg), '_blank'); return Promise.resolve('wa'); }
  return Promise.resolve(shareText(msg));
}
function shareText(t) {
  if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) return navigator.share({ text: t }).catch(function () {});
  if (navigator.clipboard) return navigator.clipboard.writeText(t).then(function () { return 'copied'; });
}
function vGift() {
  var NQ = (T.data.bank && T.data.bank.length) || 68, cur = +(T.data.settings.gift || 0);
  var done = list().filter(function (s) { return s.score !== null && s.score !== undefined && s.score !== '' && +s.score >= 0; });
  var base = function (s) { return Math.ceil(+s.score * 20 / NQ); };
  var val = T.giftDraft !== undefined ? T.giftDraft : (cur || 1);
  var prev = function (g) {
    var full = 0, capped = 0, lost = 0, sumB = 0, sumA = 0;
    done.forEach(function (s) { var b = base(s), a = Math.min(20, b + g); sumB += b; sumA += a; if (a === 20) full++; if (b + g > 20) { capped++; lost += b + g - 20; } });
    var n = done.length || 1;
    return { full: full, capped: capped, lost: lost, avgB: Math.round(sumB / n * 10) / 10, avgA: Math.round(sumA / n * 10) / 10 };
  };
  var draw = function () {
    var g = +val || 0, p = prev(g), p0 = prev(0);
    var box = root.querySelector('#gfPrev'); if (!box) return;
    box.innerHTML = '<div class="gfk"><div><b>' + ar(done.length) + '</b><span>طالبًا تشملهم</span></div><div><b>' + ar(p0.avgB) + ' ← ' + ar(p.avgA) + '</b><span>المتوسط من ٢٠</span></div><div><b>' + ar(p0.full) + ' ← ' + ar(p.full) + '</b><span>الحاصلون على ٢٠</span></div><div><b>' + ar(p.capped) + '</b><span>بلغوا الحد فأُهمل الزائد</span></div></div>' +
      (g ? '<p style="margin:10px 0 0;color:#6b7a89;font-size:14px">مثال: طالب درجته ١٢ تصبح ' + ar(Math.min(20, 12 + g)) + '، وطالب درجته ١٩ تصبح ' + ar(Math.min(20, 19 + g)) + (19 + g > 20 ? ' (يُهمل الزائد)' : '') + '.</p>' : '');
    var go = root.querySelector('#gfGo'); if (go) { go.disabled = g === cur; go.textContent = g === cur ? (cur ? 'الهدية معتمدة حاليًا' : 'اختر درجة الهدية') : (g ? 'امنح الطلاب ' + ar(g) + ' ' + (g === 1 ? 'درجة' : g === 2 ? 'درجتين' : (g <= 10 ? 'درجات' : 'درجة')) : 'إلغاء الهدية'); }
    [].forEach.call(root.querySelectorAll('.gfq button'), function (b) { b.classList.toggle('on', +b.getAttribute('data-g') === g); });
  };
  frame('<style>.gfk{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.gfk div{background:#f4f8f8;border-radius:14px;padding:12px;text-align:center}.gfk b{display:block;font-family:Graphik Arabic;font-size:22px;color:#0f5a55}.gfk span{font-size:13px;color:#6b7a89}.gfq{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.gfq button{min-width:52px;padding:10px 0;border-radius:12px;border:1.5px solid #cfe0de;background:#fff;font-family:Graphik Arabic;font-size:18px;cursor:pointer}.gfq button.on{background:#0f5a55;color:#fff;border-color:#0f5a55}.gfnow{display:inline-block;padding:6px 14px;border-radius:999px;font-size:14px;font-weight:600}</style>' +
    '<div class="card" style="border:1.5px dashed #c9b27a"><h3 style="margin-top:0">خاص بالمعلم</h3><p style="margin:0;font-size:14px;color:#6b7a89">هذا التبويب لك وحدك، ولا يظهر شيء مما فيه في الملفات المصدَّرة ولا في بقية التبويبات؛ فهي تعرض الدرجات النهائية فقط.</p>' +
    '<div class="gfk" style="margin-top:12px"><div><b>' + ar(NQ) + '</b><span>عدد أسئلة الاختبار</span></div><div><b>' + ar(cur) + '</b><span>الهدية الحالية</span></div></div>' +
    '<p style="margin:12px 0 0;font-size:14px">طريقة التحويل إلى ٢٠: الدرجة من ' + ar(NQ) + ' × ٢٠ ÷ ' + ar(NQ) + '، ويُجبر الكسر إلى العدد الأعلى' + (cur ? '، ثم تُضاف الهدية (' + ar(cur) + ') بحيث لا تتجاوز ٢٠' : '') + '.</p></div>' +
    '<div class="card"><h3 style="margin-top:0">هديتي</h3>' +
    '<p style="margin:0 0 6px"><span class="gfnow" style="' + (cur ? 'background:#e8f6ee;color:#1e8449' : 'background:#f1f3f5;color:#6b7a89') + '">' + (cur ? 'الهدية الحالية: ' + ar(cur) + ' ' + (cur === 1 ? 'درجة' : cur === 2 ? 'درجتان' : 'درجات') + ' لكل طالب' : 'لا توجد هدية حاليًا') + '</span></p>' +
    '<p style="font-size:14px;color:#6b7a89;margin:8px 0 0">تُضاف الدرجة إلى درجة كل طالب من ٢٠، ولا تتجاوز الدرجة النهائية ٢٠؛ فإن زادت قُبل منها ما يكمّل العشرين وأُهمل الباقي. وتشمل تلقائيًا من يرسل لاحقًا، ويمكن تغييرها أو إلغاؤها في أي وقت فتعود الدرجات الأصلية كما هي.</p>' +
    '<div class="gfq">' + [1, 2, 3, 4, 5].map(function (g) { return '<button data-g="' + g + '">' + ar(g) + '</button>'; }).join('') + '</div>' +
    '<div class="row" style="align-items:center;gap:8px"><label style="margin:0">أو درجة أخرى</label><input type="number" id="gfIn" min="0" max="20" step="1" value="' + val + '" style="width:90px;text-align:center"></div>' +
    '<div id="gfPrev" style="margin-top:12px"></div>' +
    '<div class="row" style="margin-top:14px;gap:8px"><button class="b" id="gfGo" style="flex:1"></button>' + (cur ? '<button class="b l" id="gfOff">إلغاء الهدية</button>' : '') + '</div><div class="msg" id="gfMsg"></div></div>' +
    '<div class="card"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">الكشف الداخلي</h3><button class="b r" id="gfPdf" style="padding:7px 14px">الكشف الداخلي — PDF</button></div>' +
    '<div class="tw" style="margin-top:10px"><table><tr><th>#</th><th>الاسم</th><th>الفصل</th><th>من ' + ar(NQ) + '</th><th>من ٢٠ قبل الهدية</th><th>بعد الهدية</th></tr>' +
    sorted(list()).map(function (s, i) { var has = s.score !== null && s.score !== undefined && s.score !== '' && +s.score >= 0, b0 = has ? base(s) : null;
      return '<tr><td>' + ar(i + 1) + '</td><td>' + esc(s.name) + (s.inRetake ? ' <small style="color:#8e44ad">فرصة ثانية</small>' : '') + '</td><td>' + esc(s.cls) + '</td><td>' + (has ? ar(s.score) : '—') + '</td><td>' + (has ? ar(b0) : '—') + '</td><td><b>' + (has ? ar(Math.min(20, b0 + cur)) : '—') + '</b></td></tr>'; }).join('') +
    '</table></div></div>' + tkGiftCard());
  bindTkGift();
  root.querySelector('#gfPdf').onclick = function () { var b = this, t = b.textContent; b.disabled = true; b.textContent = 'جارٍ الإعداد…'; Promise.resolve().then(privatePDF).catch(function (e) { alert(e.message || 'تعذّر إعداد الملف'); }).then(function () { b.disabled = false; b.textContent = t; }); };
  var set = function (g) { g = Math.round(+g); if (isNaN(g)) g = 0; val = Math.max(0, Math.min(20, g)); T.giftDraft = val; var i = root.querySelector('#gfIn'); if (i && +i.value !== val) i.value = val; draw(); };
  [].forEach.call(root.querySelectorAll('.gfq button'), function (b) { b.onclick = function () { set(b.getAttribute('data-g')); }; });
  root.querySelector('#gfIn').oninput = function () { set(this.value); };
  var apply = function (g) {
    if (!confirm(g ? 'سيُضاف ' + ar(g) + ' إلى درجة كل طالب (بحد أقصى ٢٠). متابعة؟' : 'ستُلغى الهدية وتعود الدرجات الأصلية. متابعة؟')) return;
    var go = root.querySelector('#gfGo'), m = root.querySelector('#gfMsg'); go.disabled = true; go.textContent = 'جارٍ الاعتماد…';
    api({ action: 'tgift', gift: g }).then(function (r) {
      if (!r.ok) { m.innerHTML = '<span class="er">' + esc(r.err) + '</span>'; draw(); return; }
      T.giftDraft = undefined; m.innerHTML = '<span class="ok">' + (g ? 'تم بحمد الله: أُضيفت الهدية لـ ' + ar(r.n) + ' طالبًا' : 'أُلغيت الهدية وعادت الدرجات الأصلية') + '</span>';
      setTimeout(loadData, 1200);
    }, function (e) { m.innerHTML = '<span class="er">' + esc(e.message || 'تعذّر الاتصال') + '</span>'; draw(); });
  };
  root.querySelector('#gfGo').onclick = function () { apply(+val || 0); };
  var off = root.querySelector('#gfOff'); if (off) off.onclick = function () { apply(0); };
  draw();
}
function vGuests() {
  frame('<div class="card"><h3>إضافة ضيف</h3><p style="font-size:13.5px;color:#6b7a89;margin:0">الضيوف (المدير، الزملاء، طلاب من خارج المدرسة…) يحلّون الاختبار بنموذج خاص بهم، ويرون درجتهم فقط دون الإجابات الصحيحة، ولا تدخل نتائجهم في نتائج طلابك ولا تحليلهم. ويختبرون في أي وقت دون التقيّد بموعد الطلاب.</p>' +
    '<div class="grid2"><div><label>الاسم</label><input id="gName" placeholder="مثل: أ. عبدالله الشهري"></div><div><label>رقم الجوال (واتساب)</label><input id="gPhone" inputmode="tel" placeholder="05xxxxxxxx" style="direction:ltr;text-align:right"></div></div>' +
    '<label>الصفة (اختياري)</label><input id="gNote" placeholder="مدير المدرسة، زميل، طالب من مدرسة أخرى…">' +
    '<div class="row" style="margin-top:10px"><button class="b" id="gAdd">إنشاء رمز للضيف</button></div><div class="msg" id="gMsg"></div><div id="gNew"></div></div>' +
    '<div class="card"><h3>الضيوف</h3><div id="gList" class="loading"><div class="spin"></div></div></div>');
  var load = function () {
    return api({ action: 'tguests' }).then(function (r) {
      if (!r.ok) return; r.guests.sort(byName); T.guests = r.guests;
      var box = root.querySelector('#gList'); if (!box) return;
      if (!r.guests.length) { box.outerHTML = '<p id="gList" style="color:#6b7a89;margin:0">لا يوجد ضيوف بعد.</p>'; return; }
      box.outerHTML = '<div id="gList" class="tw"><table><tr><th>الاسم</th><th>الصفة</th><th>الرمز</th><th>الحالة</th><th>من ٢٠</th><th>إجراءات</th></tr>' + r.guests.map(function (g) {
        return '<tr><td>' + esc(g.name) + (g.active ? '' : ' <span class="st n">موقوف</span>') + (waNum(g.phone) ? '<br><small style="color:#6b7a89;direction:ltr;display:inline-block">' + esc(String(g.phone).replace(/^'/, '')) + '</small>' : '') + '</td><td>' + esc(g.note || '—') + '</td><td style="direction:ltr;font-family:Graphik Arabic;letter-spacing:2px">' + esc(g.code) + '</td><td>' + badge(g) + '</td><td><b>' + (g.s20 === null ? '—' : ar(g.s20)) + '</b></td>' +
          '<td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="b ' + (waNum(g.phone) ? 'g' : 'l') + '" data-g="msg" data-c="' + g.code + '">' + (waNum(g.phone) ? 'واتساب' : 'الرسالة') + '</button>' + (g.status !== 'لم يبدأ' ? '<button class="b l" data-g="view" data-c="' + g.code + '">إجاباته</button>' : '') +
          '<button class="b l" data-g="toggle" data-c="' + g.code + '">' + (g.active ? 'إيقاف' : 'تفعيل') + '</button><button class="b l" data-g="reopen" data-c="' + g.code + '">إعادة</button><button class="b r" data-g="delete" data-c="' + g.code + '">حذف</button></div></td></tr>';
      }).join('') + '</table></div>';
      [].forEach.call(root.querySelectorAll('[data-g]'), function (b) {
        b.onclick = function () {
          var op = b.getAttribute('data-g'), code = b.getAttribute('data-c'), g = T.guests.filter(function (x) { return x.code === code; })[0];
          if (op === 'msg') { sendGuest(g).then(function (x) { root.querySelector('#gMsg').innerHTML = x === 'copied' ? '<span class="ok">نُسخت رسالة ' + esc(g.name) + '، الصقها في واتساب.</span>' : (x === 'wa' ? '<span class="ok">فُتحت محادثة ' + esc(g.name) + ' في واتساب والرسالة جاهزة، اضغط إرسال.</span>' : ''); }); return; }
          if (op === 'view') { T.qacc = 'g:' + code; T.tab = 'questions'; return render(); }
          if (op === 'delete' && !window.confirm('حذف الضيف «' + g.name + '» ونتيجته نهائيًا؟')) return;
          if (op === 'reopen' && !window.confirm('إعادة الاختبار للضيف «' + g.name + '» من البداية؟')) return;
          b.disabled = true;
          api({ action: 'tguest', op: op, code: code }).then(function (r) { if (!r.ok) root.querySelector('#gMsg').innerHTML = '<span class="er">' + esc(r.err) + '</span>'; load(); });
        };
      });
    });
  };
  root.querySelector('#gAdd').onclick = function () {
    var name = root.querySelector('#gName').value.trim(), note = root.querySelector('#gNote').value.trim(), phone = root.querySelector('#gPhone').value.trim();
    if (!name) { root.querySelector('#gMsg').innerHTML = '<span class="er">اكتب اسم الضيف</span>'; return; }
    if (phone && !waNum(phone)) { root.querySelector('#gMsg').innerHTML = '<span class="er">رقم الجوال غير صحيح، اكتبه مثل 0551234567</span>'; return; }
    var btn = this; btn.disabled = true;
    api({ action: 'tguest', op: 'add', name: name, note: note, phone: phone }).then(function (r) {
      btn.disabled = false;
      if (!r.ok) { root.querySelector('#gMsg').innerHTML = '<span class="er">' + esc(r.err) + '</span>'; return; }
      var g = { name: name, note: note, code: r.code, phone: phone };
      root.querySelector('#gName').value = ''; root.querySelector('#gNote').value = ''; root.querySelector('#gPhone').value = '';
      root.querySelector('#gNew').innerHTML = '<div class="note" style="margin-top:12px"><b>رمز ' + esc(name) + ':</b><div class="codebox">' + esc(r.code) + '</div><button class="b g" id="gSend" style="width:100%;margin-top:8px">' + (waNum(phone) ? 'إرسال الرمز إليه عبر واتساب' : 'نسخ الرسالة مع الرابط والرمز') + '</button></div>';
      root.querySelector('#gSend').onclick = function () { sendGuest(g).then(function (x) { if (x === 'copied') root.querySelector('#gMsg').innerHTML = '<span class="ok">نُسخت الرسالة، الصقها في واتساب.</span>'; if (x === 'wa') root.querySelector('#gMsg').innerHTML = '<span class="ok">فُتحت محادثته في واتساب والرسالة جاهزة، اضغط إرسال.</span>'; }); };
      load();
    });
  };
  load();
}
function vLog() {
  frame('<div class="card"><h3>سجل الأحداث (آخر ٤٠٠)</h3><div id="lg" class="loading"><div class="spin"></div></div></div>');
  api({ action: 'tlog' }).then(function (r) {
    if (!r.ok) return;
    var det = function (ev, d) {
      d = String(d || '');
      if (d === 'hidden' || d === 'blur' || d === 'pagehide') return 'غادر صفحة الاختبار';
      if (d === 'reload') return 'أعاد تحميل الصفحة';
      if (ev === 'تعديل الإعدادات') { try { var o = JSON.parse(d); return 'المدة ' + minAr(o.durationMin) + ' · ' + (String(o.isOpen) === 'true' || o.isOpen === true || o.isOpen === 'نعم' ? 'مفتوح' : 'مغلق'); } catch (e) { return ''; } }
      if (ev === 'إجراء المعلم') { var m = { extend: 'تمديد الوقت', window: 'فتح خاص', reopen: 'إعادة فتح من البداية', resume: 'استئناف', pin: 'تغيير الرمز', retake: 'فرصة ثانية' }; var k = d.split(' ')[0]; return m[k] || d.replace(/\{.*\}/, ''); }
      return d.replace(/\b(\d+)\/(\d+)\b/g, function (a, x, y) { return ar(x) + ' من ' + ar(y); }).slice(0, 90);
    };
    root.querySelector('#lg').outerHTML = '<div class="lgl">' + r.rows.map(function (x) {
      var s = T.data.students.filter(function (y) { return y.acc === String(x[1]).toLowerCase(); })[0];
      var who = s ? s.name + ' · ' + s.cls.replace('الثاني ', '') : (x[1] ? x[1] : 'المعلم');
      return '<div style="padding:8px 2px;border-bottom:1px solid #eef1f4"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:14px">' + esc(x[2]) + '</b><small style="color:#6b7a89;white-space:nowrap">' + fmt(x[0]) + '</small></div>' +
        '<div style="font-size:13.5px;color:#34495e">' + esc(who) + '</div>' + (x[3] ? '<div style="font-size:12.5px;color:#6b7a89">' + esc(det(x[2], x[3])) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  });
}

/* ---------- التصدير ---------- */
function scopeName() { return T.cls === 'الكل' ? 'جميع الفصول' : T.cls; }
function header(title) {
  var c = T.data.settings;
  return '<div class="hd"><div><h1>' + title + '</h1><small>' + esc(c.examTitle) + ' — ' + esc(scopeName()) + '</small></div><div style="text-align:left"><b style="font-family:Graphik Arabic;color:#0f5c5a;font-size:20px">مِحك<span style="color:#e3a23b">.</span></b><br><small data-keep dir="ltr" style="display:inline-block">' + fmt(Date.now()) + '</small></div></div>';
}
function footer() { return '<div class="ft"><span>معلم المادة: ' + TEACHER + '</span><span>التوقيع: ....................</span></div>'; }
function sorted(arr) { return arr.slice().sort(byName); }
var PDFOPT = { margin: [10, 10, 12, 10], image: { type: 'jpeg', quality: 0.95 }, html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, windowWidth: 1400 },
  jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }, pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.avoid'] } };
/* parts: نص HTML أو قائمة نصوص؛ كل جزء يُرسم وحده ثم تُضم الصفحات (لتجنب حد حجم اللوحة في الملفات الطويلة) */
function makePDF(parts, name) {
  if (typeof parts === 'string') parts = [parts];
  return lib('pdf').then(function () { return document.fonts ? document.fonts.ready : null; }).then(function () {
    var wrap = document.createElement('div'); wrap.className = 'pdfwrap'; document.body.appendChild(wrap);
    var els = parts.map(function (h) { var el = document.createElement('div'); el.className = 'pdfdoc'; el.innerHTML = h; wrap.appendChild(el); splitWords(el); return el; });
    var pg = null, tot = els.length;
    if (tot > 1) { pg = document.createElement('div'); pg.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:2147483600;background:#1d2b3a;color:#fff;border-radius:999px;padding:10px 18px;font:15px Expo Arabic,sans-serif;direction:rtl;box-shadow:0 6px 20px rgba(0,0,0,.2)'; document.body.appendChild(pg); }
    var tick = function (i) { if (pg) pg.textContent = 'جارٍ إعداد التقرير ' + ar(i) + ' من ' + ar(tot) + '…'; };
    tick(1);
    var w = html2pdf().set(PDFOPT).from(els[0]).toPdf();
    els.slice(1).forEach(function (el, k) { w = w.get('pdf').then(function (pdf) { tick(k + 2); pdf.addPage(); }).from(el).toContainer().toCanvas().toPdf(); });
    var done = function () { wrap.remove(); if (pg) pg.remove(); };
    return w.outputPdf('blob').then(function (blob) { done(); return share(blob, name, 'application/pdf'); }, function (e) { done(); throw e; });
  });
}
/* html2canvas يُسقط المسافات بين الكلمات العربية؛ نجعل كل كلمة عنصرًا مستقلًا ليحفظ المتصفح مواضعها */
function splitWords(root) {
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
  while ((n = w.nextNode())) if (/\S\s+\S|[:،.؛!؟,]/.test(n.nodeValue) && !n.parentNode.closest('[data-keep]')) nodes.push(n);
  nodes.forEach(function (t) {
    var frag = document.createDocumentFragment();
    t.nodeValue.split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
      else part.split(/([:،.؛!؟,]+)/).forEach(function (bit) { if (!bit) return; var sp = document.createElement('span'); sp.style.display = 'inline-block'; sp.textContent = bit; frag.appendChild(sp); });
    });
    t.parentNode.replaceChild(frag, t);
  });
}
function share(blob, name, type) {
  /* بعد إعداد الملف تظهر نافذة صغيرة: فتح في صفحة جديدة، أو مشاركة، أو تنزيل؛ فلا يغادر المعلم اللوحة */
  var url = URL.createObjectURL(blob), file = null;
  try { file = new File([blob], name, { type: type }); } catch (e) {}
  var canShare = file && navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent);
  var isPdf = type === 'application/pdf';
  var old = document.getElementById('tShare'); if (old) old.remove();
  var d = document.createElement('div'); d.id = 'tShare';
  d.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(15,30,40,.45);display:flex;align-items:flex-end;justify-content:center';
  d.innerHTML = '<div style="background:#fff;width:100%;max-width:480px;border-radius:22px 22px 0 0;padding:18px 18px 26px;direction:rtl;font-family:Expo Arabic,sans-serif;box-shadow:0 -8px 30px rgba(0,0,0,.15)">' +
    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px"><div style="width:44px;height:44px;border-radius:12px;background:#e6f1f1;color:#0f5c5a;display:flex;align-items:center;justify-content:center;font-weight:700">' + (isPdf ? 'PDF' : 'XLS') + '</div>' +
    '<div style="flex:1"><b style="font-family:Graphik Arabic;font-size:16px;color:#1d2b3a">الملف جاهز</b><div style="font-size:13px;color:#6b7a89">' + esc(name) + '</div></div>' +
    '<button id="shX" style="border:0;background:#f1f4f6;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer">✕</button></div>' +
    (isPdf ? '<a id="shOpen" href="' + url + '" target="_blank" rel="noopener" style="display:block;text-align:center;background:#0f5c5a;color:#fff;text-decoration:none;border-radius:14px;padding:13px;font-weight:700;margin-bottom:8px">فتح في صفحة جديدة</a>' : '') +
    (canShare ? '<button id="shShare" style="display:block;width:100%;border:0;background:#25a35a;color:#fff;border-radius:14px;padding:13px;font-weight:700;font-family:inherit;font-size:15px;margin-bottom:8px;cursor:pointer">مشاركة (واتساب، البريد…)</button>' : '') +
    '<button id="shDl" style="display:block;width:100%;border:1px solid #d5dde4;background:#fff;color:#1d2b3a;border-radius:14px;padding:12px;font-family:inherit;font-size:15px;cursor:pointer">تنزيل الملف</button></div>';
  document.body.appendChild(d);
  var close = function () { d.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); };
  d.onclick = function (e) { if (e.target === d) close(); };
  d.querySelector('#shX').onclick = close;
  var so = d.querySelector('#shOpen'); if (so) so.onclick = function () { setTimeout(close, 300); };
  var ss = d.querySelector('#shShare'); if (ss) ss.onclick = function () { navigator.share({ files: [file], title: name }).then(close, function () {}); };
  d.querySelector('#shDl').onclick = function () { download(blob, name); close(); };
  $('#eMsg') && ($('#eMsg').innerHTML = '<span class="ok">جُهّز الملف: ' + esc(name) + '</span>');
}
function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
function fileTag() { return (T.cls === 'الكل' ? 'جميع الفصول' : T.cls); }
function privatePDF() {
  var NQ = (T.data.bank && T.data.bank.length) || 68, cur = +(T.data.settings.gift || 0), arr = sorted(list());
  var h = header('الكشف الداخلي — خاص بالمعلم') +
    '<p style="font-size:12px;color:#4a5866;background:#f4f8f8;border-radius:8px;padding:8px 10px;margin:8px 0">عدد الأسئلة ' + ar(NQ) + '. تُحوَّل الدرجة من ' + ar(NQ) + ' إلى درجة من ٢٠ مع جبر الكسر إلى العدد الأعلى' + (cur ? '، ثم تُضاف الهدية (' + ar(cur) + ') بحيث لا تتجاوز ٢٠ ويُهمل الزائد' : '') + '.</p>' +
    '<table><thead><tr><th>م</th><th>اسم الطالب</th><th>الفصل</th><th>من ' + ar(NQ) + '</th><th>من ٢٠ قبل الهدية</th><th>بعد الهدية</th></tr></thead><tbody>' +
    arr.map(function (s, i) { var has = s.score !== null && s.score !== undefined && s.score !== '' && +s.score >= 0, b0 = has ? Math.ceil(+s.score * 20 / NQ) : null;
      return '<tr><td>' + ar(i + 1) + '</td><td class="nm">' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + (has ? ar(s.score) : '—') + '</td><td>' + (has ? ar(b0) : '—') + '</td><td><b>' + (has ? ar(Math.min(20, b0 + cur)) : '—') + '</b></td></tr>'; }).join('') +
    '</tbody></table>' + footer();
  return makePDF(h, 'الكشف الداخلي - ' + fileTag() + '.pdf');
}
function gradesPDF() {
  var arr = sorted(list()), st = stats(arr), hT = arr.some(function (s) { return tkOf(s) !== null; }), hP = arr.some(function (s) { return paOf(s) !== null; }), hS = hT && hP;
  var h = header('كشف الدرجات') + '<div class="kp avoid"><div><b>' + ar(arr.length) + '</b>طالبًا</div><div><b>' + ar(st.done) + '</b>أرسلوا</div><div><b>' + ar(st.mean) + '</b>المتوسط من ٢٠</div><div><b>' + ar(st.pass) + '٪</b>نسبة النجاح</div></div>' +
    '<h2>الدرجات</h2><table><thead><tr><th>م</th><th>اسم الطالب</th><th>الفصل</th><th>الحالة</th><th>الاختبار<br>من ٢٠</th>' + (hT ? '<th>المهام الأدائية<br>من ٣٠</th>' : '') + (hP ? '<th>المشاركة<br>من ١٠</th>' : '') + (hS ? '<th>المجموع<br>من ٦٠</th>' : '') + '</tr></thead><tbody>' +
    arr.map(function (s, i) { return '<tr><td>' + ar(i + 1) + '</td><td class="nm">' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + (s.inRetake ? '<b style="color:#8e44ad">فرصة ثانية</b>' : s.status === 'أُرسل' ? 'أدّى' : s.status === 'جارٍ' ? 'جارٍ' : '<b style="color:#c0392b">لم يختبر</b>') + '</td><td>' + (s.s20 === null ? '—' : ar(s.s20)) + '</td>' + (hT ? '<td>' + dash(tkOf(s)) + '</td>' : '') + (hP ? '<td>' + dash(paOf(s)) + '</td>' : '') + (hS ? '<td><b>' + dash(totOf(s)) + '</b></td>' : '') + '</tr>'; }).join('') +
    '</tbody></table>' + footer();
  return makePDF(h, 'كشف الدرجات - ' + fileTag() + '.pdf');
}
function absentPDF() {
  var all = list(), arr = sorted(all.filter(function (s) { return s.status === 'لم يبدأ' && !s.inRetake; }));
  if (!arr.length) throw new Error('لا يوجد طلاب لم يدخلوا الاختبار في هذا الاختيار');
  var cs = []; arr.forEach(function (s) { if (cs.indexOf(s.cls) < 0) cs.push(s.cls); });
  var h = header('الطلاب الذين لم يدخلوا الاختبار') +
    '<div class="kp avoid"><div><b>' + ar(all.length) + '</b>عدد الطلاب</div><div><b style="color:#b03a2e">' + ar(arr.length) + '</b>لم يدخلوا</div><div><b>' + ar(all.length - arr.length) + '</b>دخلوا</div><div><b>' + ar(Math.round(100 * arr.length / all.length)) + '٪</b>نسبة الغياب</div></div>';
  cs.forEach(function (c) {
    var g = arr.filter(function (s) { return s.cls === c; });
    h += '<h2>' + esc(c) + ' — ' + ar(g.length) + ' ' + (g.length > 2 && g.length < 11 ? 'طلاب' : 'طالبًا') + '</h2><table><thead><tr><th style="width:34px">م</th><th>اسم الطالب</th><th style="width:150px">حساب مدرستي</th><th style="width:170px">ملاحظة</th></tr></thead><tbody>' +
      g.map(function (s, i) { return '<tr><td>' + ar(i + 1) + '</td><td class="nm">' + esc(s.name) + '</td><td data-keep dir="ltr">' + esc(s.acc.split('@')[0]) + '</td><td></td></tr>'; }).join('') + '</tbody></table>';
  });
  h += '<p style="font-size:11px;color:#6b7a89">يشمل الكشف من لم يسجّل الدخول ولم يبدأ الاختبار حتى وقت إصداره.</p>' + footer();
  return makePDF(h, 'لم يدخلوا الاختبار - ' + fileTag() + '.pdf');
}
function chartImg(cfg, w, hgt) {
  var c = document.createElement('canvas'); c.width = w; c.height = hgt; c.style.width = w + 'px'; c.style.height = hgt + 'px';
  var holder = document.createElement('div'); holder.style.cssText = 'position:fixed;left:-9000px;top:0;width:' + w + 'px;height:' + hgt + 'px'; holder.appendChild(c); document.body.appendChild(holder);
  cfg.options.responsive = false; cfg.options.devicePixelRatio = 2;
  var ch = new Chart(c, cfg), url = c.toDataURL('image/png'); ch.destroy(); holder.remove();
  return '<img src="' + url + '" style="width:' + w + 'px">';
}
function analysisPDF() {
  return lib('chart').then(function () {
    Chart.defaults.font.family = 'Expo Arabic';
    var arr = list(), st = stats(arr); if (!st.done) throw new Error('لا توجد نتائج بعد');
    var cs = classes(), us = unitStats(arr), items = itemStats(arr), hard = items.slice().sort(function (a, b) { return a.pct - b.pct; }).slice(0, 10);
    var classRows = cs.map(function (c) { var s = stats(T.data.students.filter(function (x) { return x.cls === c; })); return '<tr><td>' + esc(c) + '</td><td>' + ar(s.all) + '</td><td>' + ar(s.done) + '</td><td>' + ar(s.mean) + '</td><td>' + ar(s.max) + '</td><td>' + ar(s.min) + '</td><td>' + ar(s.pass) + '٪</td></tr>'; }).join('');
    var h = header('تحليل نتائج الاختبار') +
      '<div class="kp avoid"><div><b>' + ar(st.done) + '</b>أدّوا الاختبار</div><div><b>' + ar(st.mean) + '</b>المتوسط</div><div><b>' + ar(st.median) + '</b>الوسيط</div><div><b>' + ar(st.pass) + '٪</b>نسبة النجاح</div>' +
      '<div><b>' + ar(st.max) + '</b>أعلى درجة</div><div><b>' + ar(st.min) + '</b>أدنى درجة</div><div><b>' + ar(st.sd) + '</b>الانحراف المعياري</div><div><b>' + ar(st.all - st.done) + '</b>لم يؤدوا</div></div>' +
      '<div class="avoid"><h2>توزيع الدرجات (من ٢٠)</h2>' + chartImg(distChart(st.vals), 700, 240) + '</div>' +
      '<div class="avoid"><h2>مقارنة الفصول</h2><table><thead><tr><th>الفصل</th><th>العدد</th><th>أدّوا</th><th>المتوسط</th><th>الأعلى</th><th>الأدنى</th><th>النجاح</th></tr></thead><tbody>' + classRows + '</tbody></table></div>' +
      '<div class="avoid"><h2>إتقان الوحدات</h2>' + chartImg({ type: 'bar', data: { labels: us.map(function (u) { return u.unit; }), datasets: [{ data: us.map(function (u) { return u.pct; }), backgroundColor: us.map(function (u) { return u.pct >= 50 ? BRAND : RED; }), borderRadius: 6 }] }, options: base(100, true) }, 700, 290) + '</div>' +
      '<div class="avoid"><h2>نسبة الإجابة الصحيحة لكل سؤال</h2>' + chartImg({ type: 'bar', data: { labels: items.map(function (x) { return ar(x.id); }), datasets: [{ data: items.map(function (x) { return x.pct; }), backgroundColor: items.map(function (x) { return x.pct >= 50 ? BRAND : RED; }) }] }, options: base(100) }, 700, 250) + '</div>' +
      '<div class="avoid"><h2>أصعب عشرة أسئلة</h2><table><thead><tr><th>السؤال</th><th>الوحدة</th><th>نسبة الإجابة الصحيحة</th><th>تركوه</th></tr></thead><tbody>' + hard.map(function (x) { return '<tr><td>س' + ar(x.id) + '</td><td>' + esc(x.unit) + '</td><td>' + ar(x.pct) + '٪</td><td>' + ar(x.blank) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p style="font-size:11px;color:#6b7a89">أرقام الأسئلة حسب ترتيبها في النموذج الأصلي؛ إذ يختلف ترتيبها في نموذج كل طالب.</p></div>' + footer();
    return makePDF(h, 'تحليل النتائج - ' + fileTag() + '.pdf');
  });
}
function studentBlock(s) {
  var us = unitStats([s]), wrong = s.result ? s.result.detail.filter(function (d) { return !d[3]; }).map(function (d) { return d[0]; }).sort(function (a, b) { return a - b; }) : [];
  var strong = us.filter(function (u) { return u.pct >= 75; }).map(function (u) { return u.unit; }), weak = us.filter(function (u) { return u.pct < 50; }).map(function (u) { return u.unit; });
  return '<div class="kp avoid"><div><b>' + (s.s20 === null ? '—' : ar(s.s20)) + '</b>الاختبار من ٢٠</div>' + (tkOf(s) !== null ? '<div><b>' + ar(tkOf(s)) + '</b>المهام من ٣٠</div>' : '') + (paOf(s) !== null ? '<div><b>' + ar(paOf(s)) + '</b>المشاركة من ١٠</div>' : '') + (totOf(s) !== null ? '<div><b>' + ar(totOf(s)) + '</b>المجموع من ٦٠</div>' : '') + '<div><b>' + esc(s.cls) + '</b>الفصل</div><div><b>' + ar(s.exits) + '</b>مرات الخروج</div></div>' +
    '<h2>إتقان الوحدات</h2><table><thead><tr><th>الوحدة</th><th>الإتقان</th><th>المستوى</th></tr></thead><tbody>' + us.map(function (u) {
      return '<tr><td class="nm">' + esc(u.unit) + '</td><td><div style="height:10px;background:#eef1f4;border-radius:5px;overflow:hidden"><div style="height:10px;width:' + u.pct + '%;background:' + (u.pct >= 50 ? BRAND : RED) + '"></div></div></td><td>' + ar(u.pct) + '٪</td></tr>';
    }).join('') + '</tbody></table>' +
    '<h2>ملاحظات</h2><p>' + (strong.length ? 'يتميّز في: ' + strong.join('، ') + '. ' : '') + (weak.length ? 'يحتاج إلى مراجعة: ' + weak.join('، ') + '.' : 'مستواه جيد في جميع الوحدات، بارك الله فيه.') + '</p>' +
    (wrong.length ? '<p style="font-size:12px;color:#6b7a89">الأسئلة التي لم يُوفَّق فيها حسب ترتيب النموذج الأصلي: ' + wrong.map(function (x) { return 'س' + ar(x); }).join('، ') + '</p>' : '');
}
function studentPDF(s) {
  if (!s.result) return;
  var h = header('تقرير الطالب: ' + esc(s.name)) + studentBlock(s) + footer();
  return makePDF(h, 'تقرير ' + s.name + '.pdf');
}
function allStudentsPDF() {
  var arr = sorted(list()).filter(function (s) { return s.result; }); if (!arr.length) throw new Error('لا توجد نتائج بعد');
  var parts = arr.map(function (s) { return header('تقرير الطالب: ' + esc(s.name)) + studentBlock(s) + footer(); });
  return makePDF(parts, 'تقارير الطلاب - ' + fileTag() + '.pdf');
}
function excel() {
  return lib('xlsx').then(function () {
    var arr = sorted(list()), wb = XLSX.utils.book_new(), hT = arr.some(function (s) { return tkOf(s) !== null; }), hP = arr.some(function (s) { return paOf(s) !== null; }), hS = hT && hP;
    var ex = function (s) { var o = []; if (hT) o.push(tkOf(s) === null ? '' : tkOf(s)); if (hP) o.push(paOf(s) === null ? '' : paOf(s)); if (hS) o.push(totOf(s) === null ? '' : totOf(s)); return o; };
    var exH = [].concat(hT ? ['المهام الأدائية من ٣٠'] : [], hP ? ['المشاركة من ١٠'] : [], hS ? ['المجموع من ٦٠'] : []);
    var g = [['م', 'الاسم', 'الفصل', 'الحساب', 'الحالة', 'الدرجة من ٢٠'].concat(exH, ['مرات الخروج', 'دقائق إضافية', 'وقت البدء', 'وقت الإرسال'])].concat(arr.map(function (s, i) {
      return [i + 1, s.name, s.cls, s.acc, s.status, s.s20 === null ? '' : s.s20].concat(ex(s), [s.exits, s.extra, s.start ? new Date(s.start) : '', s.sent ? new Date(s.sent) : '']);
    }));
    var ws = XLSX.utils.aoa_to_sheet(g, { cellDates: true }); ws['!cols'] = [{ wch: 5 }, { wch: 34 }, { wch: 11 }, { wch: 28 }, { wch: 10 }, { wch: 12 }].concat(exH.map(function () { return { wch: 16 }; }), [{ wch: 12 }, { wch: 11 }, { wch: 12 }, { wch: 18 }, { wch: 18 }]);
    XLSX.utils.book_append_sheet(wb, ws, 'الدرجات');
    var units = T.units, u = [['الاسم', 'الفصل'].concat(units)].concat(arr.filter(function (s) { return s.result; }).map(function (s) { var x = unitStats([s]); return [s.name, s.cls].concat(x.map(function (y) { return y.pct / 100; })); }));
    var ws2 = XLSX.utils.aoa_to_sheet(u); ws2['!cols'] = [{ wch: 34 }, { wch: 11 }].concat(units.map(function () { return { wch: 16 }; }));
    for (var k in ws2) if (k[0] !== '!' && ws2[k].t === 'n') ws2[k].z = '0%';
    XLSX.utils.book_append_sheet(wb, ws2, 'إتقان الوحدات');
    var it = itemStats(arr), q = [['السؤال', 'الوحدة', 'أجابوا', 'صحيح', 'تركوه', 'نسبة الصحيح']].concat(it.map(function (x) { return ['س' + x.id, x.unit, x.total, x.right, x.blank, x.pct / 100]; }));
    var ws3 = XLSX.utils.aoa_to_sheet(q); ws3['!cols'] = [{ wch: 8 }, { wch: 22 }, { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 12 }];
    for (var k3 in ws3) if (k3[0] !== '!' && k3[0] === 'F' && ws3[k3].t === 'n') ws3[k3].z = '0%';
    XLSX.utils.book_append_sheet(wb, ws3, 'تحليل الأسئلة');
    var pp = pfStats(arr);
    if (pp.n) {
      var pr = [['م', 'الاسم', 'الفصل', 'المهام الأدائية من ٣٠', 'المشاركة من ١٠', 'المجموع من ٤٠', 'التقدير']].concat(arr.filter(function (s) { return pfOf(s) !== null; }).map(function (s, i) { return [i + 1, s.name, s.cls, tkOf(s), paOf(s), pfOf(s), pfLevel(pfOf(s))[1]]; }));
      pr.push([]); pr.push(['', 'المؤشرات (من ٤٠)']); [['رُصدت درجاتهم', pp.n + ' من ' + pp.all], ['المتوسط', pp.mean], ['الوسيط', pp.median], ['الأعلى', pp.max], ['الأدنى', pp.min], ['الانحراف المعياري', pp.sd], ['نسبة النجاح (٢٤ فأعلى)', pp.pass + '٪']].forEach(function (r) { pr.push(['', r[0], r[1]]); });
      pr.push([]); pr.push(['', 'توزيع التقديرات', 'العدد']); pp.lv.forEach(function (l) { pr.push(['', l.n, l.k]); });
      pr.push([]); pr.push(['', 'الفصل', 'رُصدوا', 'المتوسط', 'الأعلى', 'الأدنى', 'النجاح']); pfClassRows().forEach(function (x) { if (x.p.n) pr.push(['', x.cls, x.p.n, x.p.mean, x.p.max, x.p.min, x.p.pass + '٪']); });
      var ws4 = XLSX.utils.aoa_to_sheet(pr); ws4['!cols'] = [{ wch: 5 }, { wch: 34 }, { wch: 12 }, { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, ws4, 'المهام والمشاركة');
    }
    wb.Workbook = { Views: [{ RTL: true }] };
    var out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return share(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'درجات وتحليل - ' + fileTag() + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  });
}

window.MIHAK_T = { open: open };
})();
