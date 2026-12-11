/* iOPEN 圖文素材工具（書籤小工具）
 * 在 mall.iopenmall.tw 任一頁執行：貼商品網址 → 480×480 圖檔、大標（7 字）、內文（10 字）、mid碼、下單網址。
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
    '@media (max-width:560px){.m{grid-template-columns:84px minmax(0,1fr);gap:8px}.ph{width:84px;height:84px}.f{grid-template-columns:48px minmax(0,1fr) auto}.ct{display:none}}' +
    '</style>' +
    '<div class="bg"><div class="box" role="dialog" aria-label="iOPEN 圖文素材工具">' +
    '<div class="top"><h1>iOPEN 圖文素材工具</h1><button class="x" id="x" title="關閉">✕</button></div>' +
    '<p class="sub">貼上商品網址（可多個，每行一個，也可以直接貼 P碼），按「產生」。圖檔 480×480；大標自動擷取商品名 7 字，可修改；內文請自己填 10 字；mid碼自動轉換。</p>' +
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
  function head(name) {
    var s = name.replace(/【[^】]*】|\[[^\]]*\]|［[^］]*］|〔[^〕]*〕|《[^》]*》|\([^)]*\)|（[^）]*）/g, ' ')
      .replace(/[\u{1F000}-\u{1FAFF}☀-➿️]/gu, ' ');
    TAGS.forEach(function (w) { s = s.split(w).join(' '); });
    var parts = s.split(/[\s/｜|,，、\-–—~～+＋!！]+/).filter(Boolean);
    return Array.from(parts[0] || name).slice(0, LIM.head).join('');
  }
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
    out.copy = '';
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
        (ok ? field(i, n, 'head', '大標') + field(i, n, 'copy', '內文') +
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
