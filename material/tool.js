/* iOPEN 圖文素材工具（書籤小工具）
 * 在 mall.iopenmall.tw 任一頁執行：貼商品網址 → 480×480 圖檔、大標（7 字）、內文（10 字，從商品名稱與描述挑賣點自動產生）、mid碼、下單網址。
 * 因為在 iOPEN 網站本身執行，讀商品頁與商品圖不會被瀏覽器擋。mid 由 Yahoo 的轉換 API 查詢（只送出 P碼）。
 */
(function () {
  'use strict';
  if (!/(^|\.)iopenmall\.tw$/.test(location.hostname)) {
    alert('請先打開 iOPEN Mall（mall.iopenmall.tw）任一頁面，再點這個書籤。');
    if (confirm('要現在打開 iOPEN Mall 首頁嗎？')) location.href = 'https://mall.iopenmall.tw/';
    return;
  }
  var old = document.getElementById('iopen-mat-host');
  if (old) { old.style.display = 'block'; return; }

  var LIM = { head: 7, copy: 10 };
  var TAGS = ['限時購', '現貨', '免運', '熱銷款', '熱銷', '台灣出貨', '台灣現貨', '快速出貨', '附發票', '新品', '特價',
    '優惠', '限量', '預購', '韓國熱賣', '日本直送', '正品', '公司貨'];
  var items = [];

  var host = document.createElement('div');
  host.id = 'iopen-mat-host';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';
  document.body.appendChild(host);
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    ':host{all:initial}' +
    '*{box-sizing:border-box}' +
    '.bg{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;justify-content:center;align-items:flex-start;overflow:auto;padding:24px 12px;font-family:-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;font-size:14px;line-height:1.5;color:#1c2420}' +
    '.box{background:#f5f6f4;border-radius:14px;width:min(1000px,100%);padding:18px 18px 24px;box-shadow:0 10px 40px rgba(0,0,0,.3)}' +
    '.top{display:flex;align-items:center;gap:10px}h1{font-size:19px;margin:0}.x{margin-left:auto;border:0;background:transparent;font-size:22px;cursor:pointer;color:#66706b}' +
    '.sub{color:#66706b;font-size:12.5px;margin:4px 0 10px}' +
    'textarea{width:100%;min-height:110px;border:1px solid #dfe3e0;border-radius:10px;padding:9px;background:#fff;font:12px ui-monospace,Menlo,Consolas,monospace;color:#1c2420;resize:vertical}' +
    '.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0 14px}' +
    'button{font:inherit}.btn{font-weight:700;border:0;border-radius:8px;padding:9px 16px;background:#00704a;color:#fff;cursor:pointer}' +
    '.btn.sm{padding:4px 10px;font-size:12px;font-weight:500}.btn.ghost{background:#fff;color:#1c2420;border:1px solid #dfe3e0}.btn:disabled{opacity:.45;cursor:not-allowed}' +
    '.st{font-size:13px;color:#66706b}.toast{font-size:12px;color:#00704a;margin-left:auto}' +
    '.list{display:grid;gap:10px}' +
    '.m{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;background:#fff;border:1px solid #dfe3e0;border-radius:12px;padding:12px}' +
    '.im{display:flex;flex-direction:column;gap:6px}.n{font:12px ui-monospace,Menlo,monospace;color:#66706b}' +
    '.ph{width:120px;height:120px;border:1px solid #dfe3e0;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;color:#66706b;font-size:12px;overflow:hidden}.ph img{width:100%;height:100%;object-fit:contain}' +
    '.f{display:grid;grid-template-columns:56px minmax(0,1fr) 44px auto;gap:6px;align-items:center;margin-bottom:6px}' +
    '.f label{font-size:12px;color:#66706b;white-space:nowrap}' +
    '.f input{min-width:0;width:100%;border:1px solid #dfe3e0;border-radius:6px;padding:5px 8px;background:#f5f6f4;font-size:13px;color:#1c2420}' +
    '.f input.mono{font:11px ui-monospace,Menlo,Consolas,monospace;color:#66706b}.f input.over{border-color:#a14d00}' +
    '.ct{font:11px ui-monospace,Menlo,monospace;color:#66706b;text-align:right}.ct.over{color:#a14d00;font-weight:700}' +
    '.nm{font-size:12px;color:#66706b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.note{font-size:12px}.warn{color:#a14d00}.bad{color:#b3261e}' +
    '.chips{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:-2px 0 8px 62px}.chips .lb{font-size:11px;color:#66706b;margin-right:2px}' +
    '.chip{border:1px solid #dfe3e0;background:#fff;border-radius:999px;padding:2px 9px;font-size:12px;color:#1c2420;cursor:pointer}.chip:hover{border-color:#00704a;color:#00704a}.chip.on{background:#e3f1ea;border-color:#00704a;color:#00704a}' +
    '@media (max-width:560px){.chips{margin-left:0}}' +
    '@media (max-width:560px){.m{grid-template-columns:84px minmax(0,1fr);gap:8px}.ph{width:84px;height:84px}.f{grid-template-columns:48px minmax(0,1fr) auto}.ct{display:none}}' +
    '</style>' +
    '<div class="bg"><div class="box" role="dialog" aria-label="iOPEN 圖文素材工具">' +
    '<div class="top"><h1>iOPEN 圖文素材工具</h1><button class="x" id="x" title="關閉">✕</button></div>' +
    '<p class="sub">貼上商品網址（可多個，每行一個，也可以直接貼 P碼），按「產生」。圖檔 480×480；大標（7 字）自動產生；內文（10 字）優先取商品名稱下方的小字，下方的短句點一下就能替換；都可以直接修改。mid碼自動轉換。</p>' +
    '<textarea id="in" placeholder="https://mall.iopenmall.tw/002666/index.php?action=product_detail&amp;prod_no=P0266611964150"></textarea>' +
    '<div class="row"><button class="btn" id="go">產生</button><button class="btn ghost" id="all" disabled>複製全部（表格）</button><button class="btn ghost" id="clr">清空</button>' +
    '<span class="st" id="st"></span><span class="toast" id="toast"></span></div>' +
    '<div class="list" id="list"></div></div></div>';

  var $ = function (id) { return root.getElementById(id); };
  var len = function (s) { return Array.from(String(s || '')).length; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  try { $('in').value = localStorage.getItem('iopen-mat:in') || ''; } catch (e) {}
  $('in').addEventListener('input', function () { try { localStorage.setItem('iopen-mat:in', $('in').value); } catch (e) {} });
  $('x').onclick = function () { host.style.display = 'none'; };
  root.querySelector('.bg').addEventListener('click', function (e) { if (e.target === e.currentTarget) host.style.display = 'none'; });

  function toast(t) { var e = $('toast'); e.textContent = t; clearTimeout(e._t); e._t = setTimeout(function () { e.textContent = ''; }, 3500); }
  function copyText(v, label) {
    if (!v) { toast('沒有內容可以複製'); return; }
    var ok = false, a = document.createElement('textarea');
    a.value = v; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    root.appendChild(a); a.select();
    try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove();
    if (!ok && navigator.clipboard) navigator.clipboard.writeText(v).then(function () { toast('已複製' + label); }, function () { toast('無法自動複製，請手動選取'); });
    else toast(ok ? '已複製' + label : '無法自動複製，請手動選取');
  }
  function storeCode(p) { return p.length > 14 ? p.slice(1, 7) : '0' + p.slice(1, 6); }
  function productUrl(p) { return 'https://mall.iopenmall.tw/' + storeCode(p) + '/index.php?action=product_detail&prod_no=' + p; }
  /* ---- 大標（7 字）：拿掉標籤後，取第一段有 3 個以上中文字的詞，去掉前後的型號 ---- */
  function head(name) {
    var s = String(name || '').replace(/【[^】]*】|\[[^\]]*\]|［[^］]*］|〔[^〕]*〕|《[^》]*》|\([^)]*\)|（[^）]*）/g, ' ')
      .replace(/[\u{1F000}-\u{1FAFF}☀-➿️]/gu, ' ');
    TAGS.forEach(function (w) { s = s.split(w).join(' '); });
    var parts = s.split(/[\s/｜|,，、\-–—~～+＋!！]+/).filter(Boolean);
    var pick = parts.filter(function (p) { return (p.match(/[一-鿿]/g) || []).length >= 3; })[0] || parts[0] || String(name || '');
    pick = pick.replace(/^[A-Za-z0-9.%]+(?=[一-鿿])/, '').replace(/(?:[一-鿿])[A-Za-z0-9.]+$/, function (m) { return m.charAt(0); });
    return Array.from(pick).slice(0, LIM.head).join('');
  }

  /* ---- 內文（亮點 10 字）：從商品名稱與描述找賣點詞，依重要程度挑 1–2 個 ---- */
  // [比對規則, 產出文字, 重要程度]；產出文字可以是函式
  var POINTS = [
    [/贈\s*([^\s，,、。！!~～()（）【】\]\[]{2,4})/, function (m) { return '加贈' + m[1]; }, 10],
    [/買\s*\d+\s*送\s*\d+/, function (m) { return m[0].replace(/\s/g, ''); }, 10],
    [/防風.{0,6}(防潑水|防水)|(防潑水|防水).{0,6}防風/, '防風防潑水', 9],
    [/防潑水|防水/, '防潑水', 8], [/防風/, '防風保暖', 7],
    [/殺菌.{0,6}除臭|除臭.{0,6}殺菌/, '殺菌除臭', 9],
    [/極暖|發熱|蓄熱/, '發熱保暖', 8], [/加絨|刷毛|鋪棉|磨毛/, '內裡加絨', 8],
    [/仿羊絨|羊絨|喀什米爾/, '羊絨手感', 8], [/羊毛/, '羊毛材質', 7], [/羽絨/, '輕盈羽絨', 8],
    [/抗UV|防曬|UPF|紫外線/i, '抗UV', 8], [/抗風|\d+級.{0,2}風/, '抗強風', 8], [/自動傘|自動開收|一鍵開收/, '自動開收', 7],
    [/熱敷|溫熱|蒸氣/, '溫熱放鬆', 8], [/按摩|震動/, '按摩舒緩', 8], [/電熱|加熱/, '電熱保暖', 8],
    [/USB|充電/i, 'USB充電', 6], [/定時/, '可定時', 6], [/恆溫|溫控|調溫/, '恆溫', 6], [/速熱|快速加熱|即熱/, '快速加熱', 7],
    [/殺菌|除菌|抗菌/, '殺菌', 7], [/除臭|消臭/, '除臭', 7], [/除濕/, '除濕', 7], [/速乾|快乾/, '快速乾燥', 7],
    [/靜音/, '靜音', 5], [/節能|省電/, '省電', 5], [/無線/, '無線', 5],
    [/涼感|冰絲|冰涼/, '涼感舒適', 7], [/純棉/, '純棉親膚', 6], [/親膚/, '親膚舒適', 6], [/彈性|彈力/, '彈性好穿', 6],
    [/顯瘦|修身/, '修身顯瘦', 6], [/寬鬆|oversize/i, '寬鬆好穿', 5], [/透氣/, '透氣', 5], [/百搭/, '百搭', 4],
    [/厚底/, '厚底好走', 6], [/防滑/, '防滑', 6], [/一件式/, '一件式好穿', 6], [/三合一/, '三合一', 6],
    [/便攜|攜帶|輕巧|迷你|羽量/, '輕巧好帶', 6], [/折疊|摺疊/, '可折疊', 5], [/大容量/, '大容量', 6],
    [/保溫/, '保溫', 6], [/保冷/, '保冷', 6], [/不鏽鋼|不銹鋼/, '不鏽鋼', 5], [/耐用|耐磨/, '耐用', 4],
    [/薰衣草|玫瑰|柚|香味|香氛|花香/, '多種香味', 5],
    [/卡通|可愛|療癒/, '可愛造型', 6], [/午睡|午休/, '午休好用', 5], [/辦公/, '辦公室必備', 4],
    [/送禮|禮盒|交換禮物/, '送禮首選', 6],
    [/多色|色可選|色任選|[\d兩二三四五六七八九十]色/, '多色可選', 5], [/尺寸齊全|多尺寸|大尺碼/, '尺寸齊全', 5],
    [/男女|中性|情侶/, '男女可穿', 4], [/兒童|童裝|小孩/, '孩子好穿', 4],
    [/(\d+)\s*(入組|入|片|包|顆|罐)/, function (m) { return m[1] + m[2]; }, 4],
    [/口袋/, '附口袋', 3], [/連帽/, '連帽設計', 3],
    [/台灣製|MIT|台灣製造/i, '台灣製造', 4], [/日本製|日本進口/, '日本進口', 4], [/韓國|韓版/, '韓系', 3],
    [/現貨/, '現貨供應', 2], [/台灣出貨|快速出貨|24h|24小時/i, '快速出貨', 2], [/免運/, '免運', 3]
  ];
  function makeCopy(name, desc, hd) {
    var text = (name || '') + ' ' + String(desc || '').slice(0, 400);
    function collect(skipHead) {
      var found = [];
      POINTS.forEach(function (p) {
        var re = new RegExp(p[0].source, p[0].flags.replace('g', '') + 'g'), m, hit = null;
        while ((m = re.exec(text))) {
          if (skipHead && hd && hd.indexOf(m[0]) >= 0) continue;   // 大標已經講過的先不用
          var a = m.index, b = m.index + m[0].length;
          if (found.some(function (f) { return a < f.b && f.a < b; })) continue;   // 同一段字不重複用
          hit = m; break;
        }
        if (!hit) return;
        var w = typeof p[1] === 'function' ? p[1](hit) : p[1];
        if (!w || found.some(function (f) { return f.w === w; })) return;
        found.push({ w: w, score: p[2], a: hit.index, b: hit.index + hit[0].length });
      });
      return found.sort(function (x, y) { return y.score - x.score || x.a - y.a; });
    }
    function build(list) {
      var out = '';
      for (var i = 0; i < list.length; i++) {
        var next = out ? out + '，' + list[i].w : list[i].w;
        if (len(next) <= LIM.copy) out = next;
        if (out.indexOf('，') >= 0) break;   // 最多兩個賣點
      }
      return out;
    }
    var out = build(collect(true));
    if (out.indexOf('，') < 0) {           // 賣點不夠兩個時，大標講過的賣點也可以用
      var more = collect(false).filter(function (f) { return out.indexOf(f.w) < 0; });
      out = build((out ? [{ w: out }] : []).concat(more));
    }
    return out;
  }

  /* @@notes-begin ---- 內文：優先用商品名稱下方的小字（商品說明 .Product_notes） ---- */
  // 小字拆成一行一行
  function notesLines(html) {
    var s = String(html || '').replace(/<(br|\/p|\/div|\/li|\/h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '');
    s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    return s.split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 20);
  }
  // 不適合當內文的句子：價格、下單須知、出貨、尺碼等
  var NOTE_BAD = /\$|＄|元|價|折|優惠|免運|運費|下單|訂單|結帳|出貨|寄出|到貨|工作天|賣場|團購|門市|客服|注意|請勿|請在|敬請|感謝|謝謝|低消|限重|尺碼|尺寸表|版型|偏小|偏大|建議購買|退換|保固|發票|規格|編號|貨號|http|www|LINE|line|加入|聯絡|詢問|私訊|截止|預購|現貨|庫存|數量有限|售完|使用|撕開|取出|開封|拆開|為避免|為確保|佐證|若有|如有|如需|聯繫|取貨|退貨|期限|一單|每單|最多|限購|超商|宅配|配送|別錯過|錯過|快來|搶購|手刀|下殺|[一-鿿]{2}國$|^(台灣|日本|韓國|美國|西班牙|加拿大|澳洲|紐西蘭|法國|義大利|德國|英國|泰國|越南)$/;
  // 只是欄位名稱、沒有賣點的標籤
  var NOTE_GENERIC = /^(適用對象|適用|規格|材質|成分|產地|容量|尺寸|重量|顏色|保存方式|保存期限|有效期限|商品特色|商品介紹|產品特色|使用方式|使用方法|注意事項|內容物|包裝|品名|品牌|型號|特色|說明|規格說明)$/;
  function cleanSeg(x) {
    return String(x || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/^[\s\d０-９]+[.、．)）]\s*/, '')
      .replace(/[「」『』"“”《》〈〉【】\[\]〔〕()（）★☆◆◇●○■□▶►▸•・※#＃\/／~～*＊]/g, ' ')
      .replace(/\s+/g, '').replace(/[!！?？。.…]+$/, '')
      .replace(/^(還可以|也可以|可以|能夠|還能|也能|讓你|讓您|幫你|超級|非常|真的|就是|而且|並且|且|還|也|更|很|超)(?=[一-鿿]{2})/, '');
  }
  function pointScore(x) {
    var best = 0;
    POINTS.forEach(function (p) {
      if (/^\(\\d/.test(p[0].source)) return;   // 數量（12片、30入）不算賣點
      if (p[2] > best && new RegExp(p[0].source, p[0].flags.replace('g', '')).test(x)) best = p[2];
    });
    return best;
  }
  // 小字拆出的候選短句（含分數），依分數排序
  function noteCands(lines, name) {
    var nm = String(name || '').replace(/\s+/g, ''), out = [], seen = {};
    function add(seg, line, isLabel) {
      var x = cleanSeg(seg), n = len(x), zh = (x.match(/[一-鿿]/g) || []).length;
      if (n < 3 || n > LIM.copy || zh < 2 || seen[x]) return;
      if (NOTE_BAD.test(x) || NOTE_GENERIC.test(x)) return;
      if (nm && nm.indexOf(x) >= 0 && n >= 6) return;          // 跟商品名稱重複的不用
      seen[x] = 1;
      out.push({ w: x, score: pointScore(x) + (isLabel ? 3 : 0) + Math.max(0, 3 - line), line: line });
    }
    lines.forEach(function (raw, li) {
      var l = cleanSeg(raw) ? String(raw) : '';
      if (nm && cleanSeg(l) && nm.indexOf(cleanSeg(l)) >= 0) return;   // 整行就是商品名稱
      var parts = l.split(/[｜|：:]/), label = parts.length > 1 ? parts[0] : null, body = parts.length > 1 ? parts.slice(1).join(' ') : l;
      if (label) add(label, li, true);
      var whole = cleanSeg(body);
      if (len(whole) <= LIM.copy) add(whole, li, false);
      body.split(/[，,、；;。！!？?～~]|\s[×xX＋+]\s|×/).forEach(function (seg) { add(seg, li, false); });
    });
    return out.sort(function (a, b) { return b.score - a.score || a.line - b.line; });
  }
  // 預設內文：分數最高的一句；太短時再接一句（不同行、合計 10 字內）
  var NOTE_MIN = 3;   // 分數低於這個的句子只列在選項，不當預設內文
  function copyFromNotes(cands) {
    if (!cands.length || cands[0].score < NOTE_MIN) return '';
    var first = cands[0], out = first.w;
    if (len(out) <= 5) {
      for (var i = 1; i < cands.length; i++) {
        var c = cands[i];
        if (c.score < NOTE_MIN) break;
        if (c.line === first.line && !(first.score >= 3 && c.score >= 3)) continue;
        if (c.w.indexOf(out) >= 0 || out.indexOf(c.w) >= 0) continue;
        if (len(out + '，' + c.w) <= LIM.copy) { out = out + '，' + c.w; break; }
      }
    }
    return out;
  }
  /* @@notes-end */

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var MID_API = 'https://api.bid.yahoo.com/api/item/v1/iom/migration/listings/';
  async function midOf(p) {
    try {
      var r = await fetch(MID_API + encodeURIComponent(p) + '/mid', { credentials: 'omit' });
      if (r.status === 404) return { mid: null };
      if (!r.ok) return { err: 'mid 查詢失敗（' + r.status + '）' };
      var j = await r.json();
      return { mid: j && j.id ? String(j.id) : null };
    } catch (e) { return { err: 'mid 查詢連不上' }; }
  }
  async function addMid(out) {
    var a = await midOf(out.pid);
    out.mid = a.mid; out.midFrom = a.mid ? out.pid : null; out.midErr = a.err;
    if (!a.mid && !a.err) {
      // 限時購／規格副本沒有自己的 mid，改用商品圖檔名裡的原始商品 P碼
      var alts = (out.image || '').match(/P\d{10,15}/g) || [];
      for (var k = 0; k < alts.length; k++) {
        if (alts[k] === out.pid) continue;
        var b = await midOf(alts[k]);
        if (b.mid) { out.mid = b.mid; out.midFrom = alts[k]; }
        break;
      }
    }
    return out;
  }
  async function readItem(pid) {
    var url = productUrl(pid), out = { pid: pid, url: url };
    var r;
    try { r = await fetch(url, { credentials: 'include' }); } catch (e) { out.error = '商品頁讀取失敗'; return out; }
    var t = await r.text();
    var doc = new DOMParser().parseFromString(t, 'text/html');
    if (/reCAPTCHA|檢查瀏覽器/.test(doc.title || '')) { out.captcha = true; return out; }
    var prod = null;
    doc.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      try {
        var j = JSON.parse(s.textContent), arr = [].concat(j['@graph'] || j);
        arr.forEach(function (o) { if (o && o['@type'] === 'Product' && !prod) prod = o; });
      } catch (e) {}
    });
    if (!prod) { out.off = true; return out; }
    out.name = String(prod.name || '').trim();
    var offer = [].concat(prod.offers || [])[0] || {};
    out.price = offer.price || offer.lowPrice || '';
    var img = [].concat(prod.image || [])[0] || '';
    if (img && !/^https?:/.test(img)) img = 'https://mall.iopenmall.tw/website/uploads_product/' + img;
    out.image = img.replace(/^http:/, 'https:');
    doc.querySelectorAll('script,style,template,noscript').forEach(function (e) { e.remove(); });
    out.soldout = /補貨中，可訂購時通知我|已售完/.test(doc.body ? doc.body.textContent : '');
    out.head = head(out.name);
    var nEl = doc.querySelector('.Product_notes');
    out.notes = notesLines(nEl ? nEl.innerHTML : '');
    out.cands = noteCands(out.notes, out.name).slice(0, 8).map(function (c) { return c.w; });
    out.copy = copyFromNotes(noteCands(out.notes, out.name));
    out.copyFrom = out.copy ? 'notes' : 'name';
    if (!out.copy) out.copy = makeCopy(out.name, prod.description, out.head);   // 小字沒有可用的句子時，改從商品名稱挑賣點
    if (!out.copy && out.cands.length) { out.copy = out.cands[0]; out.copyFrom = 'notes-weak'; }   // 都挑不到時，用小字的第一個短句，不留空
    return await addMid(out);
  }
  async function square(src) {
    var r = await fetch(src, { credentials: 'include' });
    if (!r.ok) throw new Error('img');
    var bmp = await createImageBitmap(await r.blob());
    var c = document.createElement('canvas'); c.width = c.height = 480;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 480);
    var k = Math.min(480 / bmp.width, 480 / bmp.height), w = bmp.width * k, h = bmp.height * k;
    x.imageSmoothingQuality = 'high'; x.drawImage(bmp, (480 - w) / 2, (480 - h) / 2, w, h);
    return c.toDataURL('image/jpeg', 0.85);
  }
  function field(i, n, k, label) {
    var v = i[k] || '', o = len(v) > LIM[k];
    return '<div class="f"><label for="' + k + n + '">' + label + '</label><input id="' + k + n + '" data-n="' + n + '" data-k="' + k + '" value="' + esc(v) + '" class="' + (o ? 'over' : '') + '" placeholder="' + (k === 'copy' ? '亮點介紹 10 字' : '') + '">' +
      '<span class="ct' + (o ? ' over' : '') + '">' + len(v) + '/' + LIM[k] + '</span><button class="btn ghost sm" data-cf="' + k + n + '">複製</button></div>';
  }
  // 內文下方：小字拆出的短句，點一下替換內文
  function chips(i, n) {
    var c = (i.cands || []).filter(function (w) { return w; });
    if (!c.length) return '<div class="chips"><span class="lb">' + (i.notes && i.notes.length ? '小字沒有適合的短句，內文改從商品名稱挑賣點' : '這個商品沒有小字，內文從商品名稱挑賣點') + '</span></div>';
    return '<div class="chips"><span class="lb">小字：</span>' + c.map(function (w, k) {
      return '<button class="chip' + (i.copy && i.copy.indexOf(w) >= 0 ? ' on' : '') + '" data-pick="' + n + '" data-w="' + esc(w) + '" title="點一下換成這句；按住 Shift 點，接在目前內文後面">' + esc(w) + '</button>';
    }).join('') + '</div>';
  }
  function render() {
    $('list').innerHTML = items.map(function (i, n) {
      if (i.loading) return '<div class="m"><div class="im"><span class="n">#' + (n + 1) + '</span><div class="ph">讀取中…</div></div><div class="nm">' + esc(i.pid) + '</div></div>';
      var notes = [];
      if (i.error) notes.push(['bad', i.error]);
      if (i.off) notes.push(['bad', '商品頁打不開，可能已下架或 P碼有誤']);
      if (i.captcha) notes.push(['bad', '網站跳出驗證：請在這個分頁重新整理、通過驗證後再點書籤重試']);
      if (i.skipped) notes.push(['bad', '因網站驗證暫停，未讀取']);
      if (i.soldout) notes.push(['warn', '目前缺貨（補貨中）']);
      if (i.midErr) notes.push(['bad', i.midErr]);
      else if (i.head !== undefined && !i.mid) notes.push(['bad', '查無 mid']);
      if (i.mid && i.midFrom && i.midFrom !== i.pid) notes.push(['warn', 'mid 由原始商品 ' + i.midFrom + ' 轉換（限時購／規格副本），上稿前請確認是同一商品']);
      var ok = !i.off && !i.captcha && !i.skipped && !i.error;
      return '<div class="m"><div class="im"><span class="n">#' + (n + 1) + '</span><div class="ph">' + (i.img ? '<img src="' + i.img + '" alt="">' : (ok && i.image ? '圖片讀取失敗' : '無圖片')) + '</div>' +
        (i.img ? '<button class="btn sm" data-dl="' + n + '">下載圖片</button>' : '') + '</div><div>' +
        (ok ? field(i, n, 'head', '大標') + field(i, n, 'copy', '內文') + chips(i, n) +
          '<div class="f"><label for="mid' + n + '">mid碼</label><input id="mid' + n + '" class="mono" value="' + esc(i.mid || '') + '" placeholder="查無 mid" readonly><span class="ct">' + (i.mid && i.midFrom !== i.pid ? '原始' : '') + '</span><button class="btn ghost sm" data-cf="mid' + n + '">複製</button></div>' +
          '<div class="f"><label for="u' + n + '">下單網址</label><input id="u' + n + '" class="mono" value="' + esc(i.url) + '" readonly><span class="ct"></span><button class="btn ghost sm" data-cf="u' + n + '">複製</button></div>' : '') +
        '<div class="nm" title="' + esc(i.name || '') + '">' + esc(i.pid) + (i.price ? '・$' + esc(i.price) : '') + (i.name ? '・' + esc(i.name) : '') + '</div>' +
        notes.map(function (x) { return '<div class="note ' + x[0] + '">' + esc(x[1]) + '</div>'; }).join('') + '</div></div>';
    }).join('');
    root.querySelectorAll('input[data-k]').forEach(function (inp) {
      inp.oninput = function () {
        var i = items[+inp.dataset.n], k = inp.dataset.k; i[k] = inp.value;
        var o = len(inp.value) > LIM[k], ct = inp.parentElement.querySelector('.ct');
        ct.textContent = len(inp.value) + '/' + LIM[k]; ct.classList.toggle('over', o); inp.classList.toggle('over', o);
      };
    });
    $('all').disabled = !items.some(function (i) { return i.head !== undefined; });
  }
  root.addEventListener('click', function (e) {
    var pk = e.target.closest('[data-pick]');
    if (pk) {
      var it = items[+pk.dataset.pick], w = pk.dataset.w;
      it.copy = e.shiftKey && it.copy && it.copy.indexOf(w) < 0 ? it.copy + '，' + w : w;
      render(); toast('內文：' + it.copy + (len(it.copy) > LIM.copy ? '（超過 ' + LIM.copy + ' 字）' : ''));
      return;
    }
    var c = e.target.closest('[data-cf]');
    if (c) { var v = $(c.dataset.cf).value; copyText(v, '：' + v.slice(0, 24)); return; }
    var d = e.target.closest('[data-dl]');
    if (d) {
      var n = +d.dataset.dl, i = items[n];
      fetch(i.img).then(function (r) { return r.blob(); }).then(function (b) {
        var u = URL.createObjectURL(b), a = document.createElement('a');
        a.href = u; a.download = String(n + 1).padStart(2, '0') + '_' + i.pid + '.jpg';
        root.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        toast('已下載 ' + a.download);
      });
    }
  });
  $('all').onclick = function () {
    var rows = [['序號', '大標', '內文', 'mid碼', '下單網址', 'P碼']];
    items.forEach(function (i, n) { if (i.head !== undefined) rows.push([n + 1, i.head || '', i.copy || '', i.mid || '', i.url, i.pid]); });
    copyText(rows.map(function (r) { return r.join('\t'); }).join('\n'), '全部（可貼到試算表）');
  };
  $('clr').onclick = function () { items = []; $('in').value = ''; try { localStorage.removeItem('iopen-mat:in'); } catch (e) {} render(); $('st').textContent = ''; };
  $('go').onclick = async function () {
    var seen = {}, pids = ($('in').value.match(/P\d{10,15}/g) || []).filter(function (p) { return seen[p] ? false : (seen[p] = 1); });
    if (!pids.length) { $('st').textContent = '沒有找到 P碼，請確認貼的是商品網址'; return; }
    $('go').disabled = true;
    items = pids.map(function (p) { return { pid: p, loading: true }; }); render();
    for (var n = 0; n < items.length; n++) {
      $('st').textContent = '讀取中 ' + (n + 1) + ' / ' + items.length + '…';
      items[n] = await readItem(items[n].pid);
      if (items[n].image) { try { items[n].img = await square(items[n].image); } catch (e) {} }
      render();
      if (items[n].captcha) { for (var k = n + 1; k < items.length; k++) items[k] = { pid: items[k].pid, skipped: true }; render(); break; }
      await sleep(800);
    }
    var ok = items.filter(function (i) { return i.head !== undefined; }).length;
    var mids = items.filter(function (i) { return i.mid; }).length;
    $('st').textContent = '完成：' + items.length + ' 款，讀到 ' + ok + ' 款，mid ' + mids + ' 款';
    $('go').disabled = false;
  };
  render();
  $('in').focus();
})();
