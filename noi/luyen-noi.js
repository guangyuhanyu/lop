/* =====================================================================
   LUYỆN NÓI · khung dùng chung cho mọi bài (Guangyu Hanyu)
   Trang bài chỉ cần:  <div id="luyenNoi"></div>
                       <script>window.BAI_NOI = { ...nội dung bài... }</script>
                       <script src="/lop/noi/luyen-noi.js?v=1"></script>
   3 phần: (1) Nhìn tranh nói · (2) Nghe câu (ẩn chữ) và nói lại · (3) Nói theo đề tài
   Mỗi ô đều có ghi âm. Nộp bài → Apps Script (Sheet "Bài nói"): lưu Drive, ghi Sheet, mail cho Thầy.
   ===================================================================== */
(function () {
  'use strict';
  /* link /exec của Apps Script Sheet "Bài nói" (dán vào đây sau khi triển khai) */
  var NOI_URL = window.GY_NOI_URL || 'https://script.google.com/macros/s/AKfycbysQuyz2nP3KsXPwRQ7tQS7KjumcPeIGlM_XZ3Zae6mkzqfr7M6TOKKmhNaRuEq62mfVQ/exec';

  var B = window.BAI_NOI;
  var root = document.getElementById('luyenNoi');
  if (!B || !root) return;

  /* ---------- tiện ích ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function rb(s) { s = String(s == null ? '' : s); return /<ruby/.test(s) ? s : esc(s); }
  function tron(s) { return String(s == null ? '' : s).replace(/<rt>[^<]*<\/rt>/g, '').replace(/<[^>]+>/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function giay(n) { n = Math.max(0, Math.round(n)); return Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); }

  /* ---------- CSS riêng của phần luyện nói (dùng màu của trang bài) ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.ln-who{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:#fff;border:1.5px solid var(--cam-vien,#e0cba4);border-radius:16px;padding:12px 16px;margin:0 0 18px;box-shadow:0 3px 12px -6px rgba(90,60,40,.2)}',
    '.ln-who b{color:var(--xanh-duong,#2a5d76)} .ln-who .mo{font-size:13px;color:var(--muc-nhat,#5c4b3c)}',
    '.ln-who form{display:flex;flex-wrap:wrap;gap:8px;width:100%}',
    '.ln-who input{flex:1;min-width:150px;border:1.5px solid var(--cam-vien,#e0cba4);border-radius:10px;padding:9px 12px;font:600 15px "Be Vietnam Pro",system-ui,sans-serif;background:#fffdf9;color:var(--muc,#2c241f)}',
    '.ln-btn{display:inline-flex;align-items:center;gap:6px;border:1.5px solid rgba(42,93,118,.35);background:#fffaf1;color:var(--xanh-duong,#2a5d76);border-radius:999px;padding:8px 14px;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;line-height:1.2;-webkit-tap-highlight-color:transparent}',
    '.ln-btn:hover{background:#f1e7d4} .ln-btn:disabled{opacity:.45;cursor:not-allowed}',
    '.ln-btn.chinh{background:var(--xanh-duong,#2a5d76);border-color:var(--xanh-duong,#2a5d76);color:#fff}',
    '.ln-btn.ghi{background:#b5522a;border-color:#b5522a;color:#fff}',
    '.ln-btn.dang{background:#c0392b;border-color:#c0392b;color:#fff;animation:lnNhay 1.1s infinite}',
    '@keyframes lnNhay{50%{opacity:.6}}',
    '.ln-item{border:1.5px solid #f1e4d3;border-radius:14px;background:#fffdf9;padding:14px 16px;margin-bottom:14px}',
    '.ln-item:last-child{margin-bottom:0} .ln-item.xong{border-color:#b9cfa9;background:#fbfdf7}',
    '.ln-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}',
    '.ln-so{font-weight:800;color:var(--vang,#b5522a)} .ln-ten{font-weight:700;color:var(--muc,#2c241f)}',
    '.ln-tick{margin-left:auto;font-size:12.5px;font-weight:700;color:#5d7a4f;display:none} .ln-item.xong .ln-tick{display:inline}',
    '.ln-hang{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ln-rec{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}',
    '.ln-rec audio{height:36px;max-width:100%;flex:1 1 220px}',
    '.ln-tg{font:700 13px "Be Vietnam Pro",system-ui,sans-serif;color:var(--muc-nhat,#5c4b3c);min-width:42px}',
    '.ln-anh{position:relative;border-radius:12px;overflow:hidden;background:#f6ead3;border:1px solid var(--cam-vien,#e0cba4);margin:4px 0 10px}',
    '.ln-anh img{display:block;width:100%;max-height:420px;object-fit:contain;background:#fff}',
    '.ln-anh .cho{padding:30px 18px;text-align:center;font-size:14px;color:var(--muc-nhat,#5c4b3c)}',
    '.ln-anh .cho b{display:block;color:var(--vang,#b5522a);margin-bottom:6px}',
    '.ln-yc{font-size:14.5px;margin:0 0 8px;color:var(--muc,#2c241f)}',
    '.ln-chips{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}',
    '.ln-chip{display:inline-flex;flex-direction:column;align-items:center;background:#fff;border:1.5px solid #ead9bd;border-radius:10px;padding:5px 10px;min-width:58px}',
    '.ln-chip .hz{font:500 19px/1.3 "PingFang SC","Noto Sans SC",sans-serif;color:var(--muc,#2c241f)}',
    '.ln-chip .py,.ln-py{font-size:12.5px;color:#b5522a;font-family:"Be Vietnam Pro",system-ui,sans-serif}',
    '.ln-chip .vi{font-size:11.5px;color:var(--muc-nhat,#5c4b3c)} .ln-chip.them{border-style:dashed}',
    'body.nopy .ln-py,body.nopy .ln-chip .py{visibility:hidden}',
    '.ln-mau{display:none;margin-top:8px;background:#f8f3e8;border-left:3px solid var(--xanh-duong,#2a5d76);border-radius:8px;padding:10px 12px}',
    '.ln-mau.mo{display:block}',
    '.ln-cau{margin:0 0 8px} .ln-cau:last-child{margin:0}',
    '#luyenNoi ruby{ruby-position:over;ruby-align:center}#luyenNoi rt{font:500 .55em/1.1 "Be Vietnam Pro",system-ui,sans-serif;color:var(--vang,#b5522a);letter-spacing:0;text-transform:none}#luyenNoi .ln-ten,#luyenNoi .ln-yc,#luyenNoi .ln-vi,#luyenNoi .hz{line-height:2.1}',
    '#luyenNoi .ln-inst{font-size:16.5px!important;line-height:1.65}#luyenNoi .ln-yc{font-size:16.5px!important;line-height:1.75}#luyenNoi .ln-ten{font-size:17.5px!important}#luyenNoi .ln-so{font-size:17px!important}#luyenNoi .ln-btn{font-size:15px!important}#luyenNoi .ln-vi{font-size:14.5px!important}#luyenNoi .ln-hz{font-size:22px!important}#luyenNoi .ln-chip .hz{font-size:21px!important}#luyenNoi .ln-chip .py,#luyenNoi .ln-py{font-size:14px!important}#luyenNoi .ln-chip .vi{font-size:13px!important}#luyenNoi .ln-suon .b{font-size:14px!important}#luyenNoi .ln-vai{font-size:15px!important}@media(min-width:760px){#luyenNoi .ln-inst,#luyenNoi .ln-yc{font-size:18px!important}#luyenNoi .ln-ten{font-size:19px!important}#luyenNoi .ln-so{font-size:18px!important}#luyenNoi .ln-btn{font-size:16px!important}#luyenNoi .ln-vi{font-size:15.5px!important}#luyenNoi .ln-hz{font-size:24px!important}#luyenNoi .ln-chip .hz{font-size:23px!important}#luyenNoi .ln-chip .py,#luyenNoi .ln-py{font-size:15px!important}#luyenNoi .ln-chip .vi{font-size:14px!important}#luyenNoi .ln-suon .b{font-size:15px!important}}',
    '.ln-hz{font:500 20px/1.55 "PingFang SC","Noto Sans SC",sans-serif;color:var(--muc,#2c241f)}',
    '.ln-vi{font-size:13px;color:var(--muc-nhat,#5c4b3c)}',
    '.ln-an{margin-top:10px;background:#f8f3e8;border-radius:10px;padding:10px 12px;display:none} .ln-an.mo{display:block}',
    '.ln-de{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}',
    '@media(max-width:620px){.ln-de{grid-template-columns:1fr}}',
    '.ln-de label{display:block;border:2px solid #ead9bd;border-radius:14px;padding:12px 14px;background:#fff;cursor:pointer}',
    '.ln-de input{margin-right:6px;accent-color:#2a5d76} .ln-de label.on{border-color:var(--xanh-duong,#2a5d76);background:#f3f8f9}',
    '.ln-de .t{font-weight:800;color:var(--xanh-duong,#2a5d76)} .ln-de .hz{font:500 16px "PingFang SC","Noto Sans SC",sans-serif;margin:2px 0}',
    '.ln-suon{margin:0;padding:0;list-style:none;counter-reset:s}',
    '.ln-suon li{counter-increment:s;position:relative;padding:8px 10px 8px 40px;border-bottom:1px dashed #e6d5b8}',
    '.ln-suon li:last-child{border-bottom:0}',
    '.ln-suon li:before{content:counter(s);position:absolute;left:8px;top:9px;width:22px;height:22px;border-radius:50%;background:var(--xanh-duong,#2a5d76);color:#fff;font:700 12px/22px "Be Vietnam Pro",sans-serif;text-align:center}',
    '.ln-suon .b{font-size:13px;font-weight:700;color:var(--vang,#b5522a)}',
    '.ln-suon li.kia:before{background:#b9ae9c}',
    '.ln-kia{background:#f1ebe0;border-radius:8px;padding:5px 9px;margin:3px 0 5px;color:#6b5d4b;font-size:14px}',
    '.ln-kia-t{font-size:12.5px;font-weight:700;color:#8a7a64}',
    '.ln-inst{font-size:14px;color:var(--muc-nhat,#5c4b3c);margin:0 0 14px;background:rgba(255,255,255,.75);border-left:3px solid var(--xanh-duong,#2a5d76);padding:9px 12px;border-radius:8px}',
    '.ln-part .ln-item{background:#fffdf9;box-shadow:0 6px 18px -10px rgba(63,92,102,.25)}',
    '.ln-vai{font-size:13px;background:#eef4f6;border-left:3px solid var(--xanh-duong,#2a5d76);border-radius:8px;padding:7px 10px;margin:0 0 8px;color:var(--muc,#2c241f)}',
    '.ln-nop{position:sticky;bottom:10px;z-index:5;background:rgba(255,250,241,.97);border:2px solid var(--xanh-duong,#2a5d76);border-radius:18px;padding:12px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 10px 26px -10px rgba(42,93,118,.45);margin-top:6px}',
    '.ln-nop .dem{font-weight:700;font-size:14px} .ln-nop .dem small{display:block;font-weight:500;color:var(--muc-nhat,#5c4b3c);font-size:12.5px}',
    '.ln-msg{width:100%;font-size:13.5px;font-weight:600;border-radius:10px;padding:9px 12px;display:none}',
    '.ln-msg.ok{display:block;background:#edf6e8;color:#3f6b2f} .ln-msg.loi{display:block;background:#fbecea;color:#9b2f1f} .ln-msg.cho{display:block;background:#fbf3df;color:#8a5a12}',
    '.ln-thanh{height:6px;border-radius:9px;background:#eadcc4;overflow:hidden;margin-top:6px} .ln-thanh i{display:block;height:100%;width:0;background:var(--xanh-duong,#2a5d76);transition:width .3s}'
    , '.ln-sec{margin:0 0 18px;padding:18px 18px 8px;border-radius:14px;background:rgba(255,253,250,.94);box-shadow:0 2px 14px rgba(90,70,70,.12)}'
    , '.ln-sec-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-bottom:2px solid var(--vien,#e39aa6);padding-bottom:8px;margin-bottom:10px}'
    , '.ln-sec-h h2{margin:0;font-size:21px;color:var(--xanh-duong,#2a5d76);flex:1;min-width:10em}'
    , '.ln-sec-so{width:32px;height:32px;border-radius:50%;background:var(--xanh-duong,#2a5d76);color:#fff;font:700 16px/32px "Be Vietnam Pro",sans-serif;text-align:center;flex:none}'
    , '.ln-sec-ky{font-size:13px;color:#6b6266}'
    , '.ln-sec .ln-inst{font-size:15px;line-height:1.65;color:#3d3639;margin:0 0 12px}'
    , '.ln-nhac{--ln-mau:#2a5d76;box-sizing:border-box;max-width:860px;margin:0 auto 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(255,253,248,.96);border:1.5px solid var(--ln-mau);border-radius:14px;padding:11px 14px;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#2c241f}.ln-nhac b{display:block;font-size:15.5px;line-height:1.4;color:var(--ln-mau)}.ln-nhac span{font-size:13.5px;line-height:1.45;color:#4f463e}.ln-nhac button,.ln-noi button{flex:none;border:0;border-radius:999px;background:var(--ln-mau);color:#fff;font:700 14.5px/1.2 "Be Vietnam Pro",system-ui,sans-serif;padding:11px 15px;cursor:pointer;white-space:nowrap}.ln-nhac.xong{border-color:#b9cfa9;background:rgba(247,251,243,.96)}.ln-nhac.xong b{color:#3f6b2f}.ln-nhac.xong button{background:#fff;color:#3f6b2f;border:1.5px solid #b9cfa9}'
    , '.ln-noi{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:60;box-sizing:border-box;width:min(460px,calc(100vw - 24px));display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fffdf8;border:2px solid var(--ln-mau,#2a5d76);border-radius:18px;padding:10px 12px 10px 16px;box-shadow:0 10px 28px -8px rgba(40,30,20,.5);font:500 14.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#2c241f}'
    , '@media(max-width:560px){.ln-nhac{margin-bottom:12px;padding:10px 12px}.ln-nhac.le{margin-left:8px;margin-right:8px}.gy-tabs+.ln-nhac b{font-size:15px}}@media print{.ln-nhac,.ln-noi{display:none!important}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- học viên: mã 8 số + họ tên (lấy sẵn từ trang Lớp của tôi / trang bài giảng nếu có) ---------- */
  function timHocVien() {
    var qs = new URLSearchParams(location.search), ma = (qs.get('ma') || '').replace(/\D/g, ''), ten = qs.get('ten') || '';
    var luu = {}; try { luu = JSON.parse(lsGet('gy-noi-hv') || '{}') || {}; } catch (e) { }
    var sc = String(B.sach || '').toLowerCase(), ses = null;
    ['gy-' + sc + '-session', 'gy' + sc + '_sess', 'gy-' + sc + '-sess'].some(function (k) { try { ses = JSON.parse(lsGet(k) || 'null'); } catch (e) { ses = null; } return ses && ses.code; });
    if (ses && /^\d{8}$/.test(String(ses.code)) && ses.name) return { ma: String(ses.code), ten: String(ses.name).trim(), khoa: true };   // đã mở bài bằng mã → dùng luôn tên của mã
    if (!/^\d{8}$/.test(ma) && /^\d{8}$/.test(luu.ma || '')) ma = luu.ma;
    if (!/^\d{8}$/.test(ma) && /^\d{8}$/.test(lsGet('gy_ma_lop') || '')) ma = lsGet('gy_ma_lop');
    if (!ten && luu.ten) ten = luu.ten;
    if (!ten && ses && ses.name) ten = ses.name;
    return { ma: /^\d{8}$/.test(ma) ? ma : '', ten: String(ten || '').trim() };
  }
  var HV = timHocVien();

  /* ---------- đọc mẫu: file nghe (nếu có) hoặc giọng đọc của máy ---------- */
  var giongZh = null;
  function chonGiong() {
    if (!('speechSynthesis' in window)) return;
    var ds = speechSynthesis.getVoices().filter(function (v) { return /^zh[-_](CN|Hans)/i.test(v.lang) || /^cmn/i.test(v.lang); });
    giongZh = ds.filter(function (v) { return /Tingting|Ting-Ting|Xiaoxiao|Google/i.test(v.name); })[0] || ds[0] || null;
  }
  if ('speechSynthesis' in window) { chonGiong(); speechSynthesis.onvoiceschanged = chonGiong; }
  var dangPhat = null;
  function docMau(text, audioUrl, cham) {
    if (dangPhat) { try { dangPhat.pause(); } catch (e) { } dangPhat = null; }
    if (audioUrl) { var a = new Audio(audioUrl); a.playbackRate = cham ? 0.65 : 1; dangPhat = a; a.play().catch(function () { docMau(text, null, cham); }); return; }
    if (!('speechSynthesis' in window)) { alert('Máy chưa có giọng đọc tiếng Trung. Anh/chị/bạn thử mở bằng Safari hoặc Chrome nhé.'); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; if (giongZh) u.voice = giongZh;
    u.rate = cham ? 0.42 : 0.9;   // Safari iPhone: 0.6 gần như không chậm hơn, phải xuống ~0.4 mới rõ
    speechSynthesis.speak(u);
  }

  /* ---------- ghi âm ---------- */
  var REC = {};          // key -> {blob, mime, url, giay}
  var dang = null;       // {key, mr, stream, t0, timer, max}
  function mimeTot() {
    if (!window.MediaRecorder) return '';
    var ds = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < ds.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(ds[i])) return ds[i];
    return '';
  }
  function dungGhi() { if (dang && dang.mr.state === 'recording') dang.mr.stop(); }
  function batDauGhi(key, max) {
    if (dang) { var cu = dang.key; dungGhi(); if (cu === key) return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      alert('Trình duyệt này chưa ghi âm được. Anh/chị/bạn mở bài bằng Safari (iPhone) hoặc Chrome (Android/máy tính) nhé.'); return;
    }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
      var mime = mimeTot(), mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream), parts = [];
      mr.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
      mr.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        clearInterval(dang && dang.timer);
        var tg = (Date.now() - dang.t0) / 1000, type = (mr.mimeType || mime || 'audio/webm').split(';')[0];
        var blob = new Blob(parts, { type: type });
        dang = null;
        if (blob.size < 800 || tg < 0.6) { veO(key); return; }
        if (REC[key] && REC[key].url) URL.revokeObjectURL(REC[key].url);
        REC[key] = { blob: blob, mime: type, url: URL.createObjectURL(blob), giay: tg };
        veO(key); capNhatNop();
      };
      dang = { key: key, mr: mr, stream: stream, t0: Date.now(), max: max || 60 };
      mr.start(1000);
      dang.timer = setInterval(function () {
        if (!dang) return;
        var s = (Date.now() - dang.t0) / 1000, el = $('[data-tg="' + key + '"]');
        if (el) el.textContent = giay(s) + ' / ' + giay(dang.max);
        if (s >= dang.max) dungGhi();
      }, 250);
      veO(key);
    }).catch(function () {
      alert('Chưa được cấp quyền micro. Anh/chị/bạn bấm "Cho phép" khi máy hỏi (hoặc vào Cài đặt trình duyệt → Micro → Cho phép) rồi thử lại nhé.');
    });
  }
  function oGhi(key, max) {
    return '<div class="ln-rec" data-rec="' + key + '" data-max="' + (max || 60) + '"></div>';
  }
  function veO(key) {
    var box = $('[data-rec="' + key + '"]'); if (!box) return;
    var r = REC[key], dg = dang && dang.key === key, max = +box.dataset.max || 60;
    box.innerHTML = dg
      ? '<button type="button" class="ln-btn dang" data-ghi="' + key + '">⏹ Dừng</button><span class="ln-tg" data-tg="' + key + '">0:00 / ' + giay(max) + '</span><span class="ln-vi">Đang ghi âm…</span>'
      : r
        ? '<audio controls preload="metadata" src="' + r.url + '"></audio><button type="button" class="ln-btn" data-ghi="' + key + '">🎙 Ghi lại</button>'
        : '<button type="button" class="ln-btn ghi" data-ghi="' + key + '">🎙 Ghi âm</button><span class="ln-vi">tối đa ' + giay(max) + '</span>';
    var item = box.closest('.ln-item'); if (item) item.classList.toggle('xong', !!r);
  }

  /* ---------- dựng trang ---------- */
  function chip(t, them) { return '<span class="ln-chip' + (them ? ' them' : '') + '"><span class="hz">' + esc(t[0]) + '</span><span class="py">' + esc(t[1] || '') + '</span>' + (t[2] ? '<span class="vi">' + esc(t[2]) + '</span>' : '') + '</span>'; }
  function cauMau(c) { return '<p class="ln-cau"><span class="ln-hz">' + esc(c[0]) + '</span><br><span class="ln-py">' + esc(c[1] || '') + '</span>' + (c[2] ? '<br><span class="ln-vi">' + esc(c[2]) + '</span>' : '') + '</p>'; }
  /* dàn bài: [nhãn, chữ Hán, pinyin, 'k'?]
     'k' = lời của người kia (học viên không nói, chỉ để biết mình đáp lại câu nào);
     "A——B" = người kia nói A, học viên đáp B */
  function loiKia(hz, py) { return '<div class="ln-kia"><span class="ln-kia-t">👂 Người kia nói:</span> <span class="ln-hz" style="font-size:16px">' + esc(hz) + '</span>' + (py ? ' <span class="ln-py">' + esc(py) + '</span>' : '') + '</div>'; }
  function loiMinh(hz, py) { return '<span class="ln-hz" style="font-size:18px">' + esc(hz) + '</span><br><span class="ln-py">' + esc(py || '') + '</span>'; }
  function suon(ds) {
    return '<ol class="ln-suon">' + (ds || []).map(function (s) {
      var hz = String(s[1] || ''), py = String(s[2] || ''), nd;
      if (s[3] === 'k') return '<li class="kia"><div class="b">' + esc(s[0]) + '</div>' + loiKia(hz, py) + '</li>';
      if (hz.indexOf('——') > 0) {
        var h = hz.split('——'), p = py.split(/\s+—\s+/);
        nd = loiKia(h[0], p.length > 1 ? p[0] : '') + loiMinh(h[1], p.length > 1 ? p[1] : py);
      } else nd = loiMinh(hz, py);
      return '<li><div class="b">' + esc(s[0]) + '</div>' + nd + '</li>';
    }).join('') + '</ol>';
  }
  function vaiTag(v) { return v ? '<p class="ln-vai">🎭 Bạn đóng vai <b>' + esc(v) + '</b> và chỉ nói lời của mình. Dòng <span class="ln-kia-t">👂 Người kia nói</span> là câu của người kia, bạn không cần nói.</p>' : ''; }
  function phan(so, ten, ky, huong, noiDung) {
    if (B.khung === 'q2')   // khung trang ôn tập Quyển 2
      return '<div class="part-block ln-part"><div class="part-head"><div class="part-num">' + so + '</div><div><h2>' + ten + '</h2><p>' + ky + '</p></div></div>' +
        '<p class="ln-inst">' + huong + '</p>' + noiDung + '</div>';
    if (B.khung === 'q3')   // khung trang luyện tập Quyển 3–4
      return '<section class="ln-sec"><div class="ln-sec-h"><span class="ln-sec-so">' + so + '</span><h2>' + ten + '</h2><span class="ln-sec-ky">' + ky + '</span></div>' +
        '<p class="ln-inst">' + huong + '</p>' + noiDung + '</section>';
    return '<div class="section"><div class="section-head"><div class="num">' + so + '</div><h2>' + ten + '</h2><div class="skill">' + ky + '</div></div>' +
      '<div class="section-body"><p class="instruction">' + huong + '</p>' + noiDung + '</div></div>';
  }
  var KEYS = [], NHAN = {}, CAU = {}, so = 0, html = '';
  function sach(x) { return tron(x || '').replace(/\s+/g, ' ').replace(/‖/g, '|').trim(); }

  function veNguoi() {
    var box = $('#lnWho'); if (!box) return;
    box.innerHTML = HV.ten && !box.dataset.sua
      ? '<div>👤 Học viên: <b>' + esc(HV.ten) + '</b>' + (HV.ma ? ' <span class="mo">· mã ' + esc(HV.ma) + '</span>' : '') + '</div>' + (HV.khoa ? '' : '<button type="button" class="ln-btn" data-doi-hv>Đổi</button>')
      : '<form id="lnHvForm"><input name="ten" placeholder="Họ tên của anh/chị/bạn" value="' + esc(HV.ten) + '" autocomplete="name" required><input name="ma" placeholder="Mã học viên 8 số (nếu có)" value="' + esc(HV.ma) + '" inputmode="numeric" maxlength="8"><button class="ln-btn chinh">Lưu</button></form>';
  }

  /* Phần 1: nhìn tranh nói */
  if ((B.tranh || []).length) {
    so++;
    html += phan(so, 'Nhìn tranh và nói', '🖼 Nói · Từ vựng',
      B.tranh_huongdan || 'Nhìn tranh, dùng những từ đã học để nói về người và đồ vật trong tranh. Bấm <b>💡 Gợi ý từ</b> nếu chưa nhớ từ, <b>🧭 Dàn bài</b> để biết nên nói theo thứ tự nào. Chuẩn bị xong bấm <b>🎙 Ghi âm</b>.',
      B.tranh.map(function (t, i) {
        var key = 'tranh' + (i + 1); KEYS.push(key); NHAN[key] = 'Tranh ' + (i + 1); CAU[key] = [sach(t.ten), sach(t.yeuCau)].filter(Boolean).join(' — ');
        return '<div class="ln-item"><div class="ln-top"><span class="ln-so">Tranh ' + (i + 1) + '</span><span class="ln-ten">' + rb(t.ten) + '</span><span class="ln-tick">✓ Đã ghi âm</span></div>' +
          '<div class="ln-anh">' + (t.anh ? '<img src="' + esc(t.anh) + '" alt="' + esc(tron(t.ten)) + '" loading="lazy" data-cho="' + i + '">' : '') +
          '<div class="cho"' + (t.anh ? ' style="display:none"' : '') + '><b>🖼 Tranh đang cập nhật</b>' + esc(t.moTa || '') + '</div></div>' +
          '<p class="ln-yc">' + (t.yeuCau || '') + '</p>' +
          '<div class="ln-hang"><button type="button" class="ln-btn" data-mo="g' + i + '">💡 Gợi ý từ</button>' + ((t.dan || []).length ? '<button type="button" class="ln-btn" data-mo="n' + i + '">🧭 Dàn bài</button>' : '') + ((t.mau || []).length ? '<button type="button" class="ln-btn" data-mo="m' + i + '">📖 Câu mẫu</button>' : '') + '</div>' +
          '<div class="ln-mau" id="g' + i + '"><div class="ln-chips">' + (t.tu || []).map(function (x) { return chip(x); }).join('') + (t.tuThem || []).map(function (x) { return chip(x, 1); }).join('') + '</div>' + ((t.tuThem || []).length ? '<div class="ln-vi">Ô viền nét đứt: từ bổ sung, chưa có trong bài.</div>' : '') + '</div>' +
          ((t.dan || []).length ? '<div class="ln-mau" id="n' + i + '">' + vaiTag(t.vai) + suon(t.dan) + '</div>' : '') +
          '<div class="ln-mau" id="m' + i + '">' + (t.mau || []).map(cauMau).join('') + '</div>' +
          oGhi(key, t.max || 60) + '</div>';
      }).join(''));
  }

  /* Phần 2: nghe câu (ẩn chữ) và nói lại */
  if ((B.cau || []).length) {
    so++;
    var hoi = B.cau_kieu === 'hoi';
    html += phan(so, hoi ? 'Nghe câu hỏi và trả lời' : 'Nghe câu và nói lại', '🎧 Nghe · 🗣 Nói',
      B.cau_huongdan || hoi && 'Câu hỏi không hiện chữ. Bấm <b>🔊 Nghe câu hỏi</b> (nghe lại bao nhiêu lần cũng được, <b>🐢 Chậm</b> để nghe chậm), rồi bấm <b>🎙 Ghi âm</b> và <b>trả lời thành 2–3 câu</b> về chính anh/chị/bạn, cố gắng dùng ngữ pháp của bài. Chưa biết nói thế nào thì bấm <b>💡 Gợi ý</b>.' || 'Câu không hiện chữ. Bấm <b>🔊 Nghe</b> (nghe lại bao nhiêu lần cũng được, <b>🐢 Chậm</b> để nghe chậm), rồi bấm <b>🎙 Ghi âm</b> và nói lại đúng câu vừa nghe. Nghe chưa ra thì bấm <b>💡 Gợi ý</b>.',
      B.cau.map(function (c, i) {
        var key = 'cau' + (i + 1); KEYS.push(key); NHAN[key] = 'Câu ' + (i + 1); CAU[key] = sach(c.zh);
        return '<div class="ln-item"><div class="ln-top"><span class="ln-so">Câu ' + (i + 1) + '</span>' + (c.nhom ? '<span class="ln-vi">' + rb(c.nhom) + '</span>' : '') + '<span class="ln-tick">✓ Đã ghi âm</span></div>' +
          '<div class="ln-hang"><button type="button" class="ln-btn chinh" data-nghe="' + i + '">🔊 Nghe' + (hoi ? ' câu hỏi' : '') + '</button><button type="button" class="ln-btn" data-nghe="' + i + '" data-cham="1" title="Nghe chậm">🐢 Chậm</button>' + ((c.tu || []).length || c.goiY || c.mau ? '<button type="button" class="ln-btn" data-mo="c' + i + '">💡 ' + (hoi ? 'Gợi ý' : (c.tu || []).length ? 'Từ gợi ý' : 'Gợi ý') + '</button>' : '') + '</div>' +
          ((c.tu || []).length || c.goiY || c.mau ? '<div class="ln-mau" id="c' + i + '">' + ((c.tu || []).length ? '<div class="ln-chips">' + c.tu.map(function (x) { return chip(x); }).join('') + '</div>' : '') + (c.mau ? cauMau(c.mau) : '') + (c.goiY ? '<div class="ln-vi" style="font-size:14px">' + rb(c.goiY) + '</div>' : '') + '</div>' : '') +
          oGhi(key, hoi ? 45 : 20) + '</div>';
      }).join(''));
  }

  /* Phần 3: nói theo đề tài */
  if ((B.de || []).length) {
    so++;
    KEYS.push('detai'); NHAN.detai = 'Đề tài';
    var nhieu = B.de.length > 1;
    html += phan(so, B.de_tieuDe || 'Nói theo đề tài', '🗣 Nói · ' + (B.thoiLuong || '30–60 giây'),
      B.de_huongdan || ((nhieu ? 'Chọn <b>1 đề</b>, ' : '') + 'xem dàn bài gợi ý, chuẩn bị ý trong đầu rồi bấm <b>🎙 Ghi âm</b> và nói liền một mạch (không đọc từ giấy). Anh/chị/bạn nói về chính mình nhé.'),
      (nhieu ? '<div class="ln-de">' + B.de.map(function (d, i) {
        return '<label class="' + (i ? '' : 'on') + '"><input type="radio" name="lnDe" value="' + i + '"' + (i ? '' : ' checked') + '><span class="t">Đề ' + (i + 1) + ': ' + esc(d.ten) + '</span><div class="hz">' + rb(d.zh) + '</div><div class="ln-vi">' + esc(d.mota || '') + '</div></label>';
      }).join('') + '</div>' : '') +
      B.de.map(function (d, i) {
        return '<div class="ln-item ln-dei" data-de="' + i + '"' + (i ? ' style="display:none"' : '') + '><div class="ln-top"><span class="ln-so">' + (nhieu ? 'Đề ' + (i + 1) : 'Đề tài') + '</span><span class="ln-ten">' + esc(d.ten) + '</span></div>' +
          (d.anh ? '<div class="ln-anh"><img src="' + esc(d.anh) + '" alt="' + esc(d.ten || '') + '" loading="lazy"><div class="cho" style="display:none"><b>🖼 Tranh đang cập nhật</b>' + esc(d.moTa || '') + '</div></div>' : '') +
          (nhieu ? '' : '<p class="ln-yc"><span class="ln-hz">' + rb(d.zh) + '</span> ' + esc(d.mota || '') + '</p>') +
          ((d.tu || []).length ? '<div class="ln-hang"><button type="button" class="ln-btn" data-mo="dt' + i + '">💡 Gợi ý từ</button></div><div class="ln-mau" id="dt' + i + '"><div class="ln-chips">' + d.tu.map(function (x) { return chip(x); }).join('') + '</div></div>' : '') +
          vaiTag(d.vai) + suon(d.suon) +
          ((d.mau || []).length ? '<div class="ln-hang" style="margin-top:10px"><button type="button" class="ln-btn" data-mo="d' + i + '">📖 Bài nói mẫu</button></div><div class="ln-mau" id="d' + i + '">' + d.mau.map(cauMau).join('') + '</div>' : '') +
          '</div>';
      }).join('') +
      '<div class="ln-item"><div class="ln-top"><span class="ln-so">🎙 Bài nói của anh/chị/bạn</span><span class="ln-tick">✓ Đã ghi âm</span></div>' + oGhi('detai', B.maxDeTai || 120) + '</div>');
  }

  root.innerHTML = '<div class="ln-who" id="lnWho"></div>' + html +
    '<div class="ln-nop"><div class="dem" id="lnDem"></div><button type="button" class="ln-btn chinh" id="lnNopBtn">📤 Nộp bài cho Thầy</button><div class="ln-msg" id="lnMsg"></div><div class="ln-thanh" id="lnThanh" style="display:none;width:100%"><i></i></div></div>';
  veNguoi();
  KEYS.forEach(veO);

  /* tranh chưa có file → hiện khung mô tả */
  $$('.ln-anh img').forEach(function (im) {
    im.addEventListener('error', function () { im.style.display = 'none'; im.nextElementSibling.style.display = ''; });
  });

  function daGhi() { return KEYS.filter(function (k) { return REC[k]; }); }
  /* ---------- (01/2027) nhắc có phần ghi âm + nhắc chưa nộp + báo Thầy khi gửi lỗi ---------- */
  var KHOA_NOP = 'gy-noi-da-nop-' + (B.sach || '') + '-' + B.bai, GUI_ROI = {};
  function chuaNop() { return daGhi().filter(function (k) { return GUI_ROI[k] !== REC[k]; }); }
  var tabNoi = $('.gy-tab[data-tab="noi"]'), tabs = tabNoi && tabNoi.parentNode, mauNut = '#2a5d76';
  try { var tb = $('.gy-tab.on') || tabNoi; if (tb) mauNut = getComputedStyle(tb).backgroundColor || mauNut; } catch (e) { }
  function oTabNoi() { return root.offsetParent !== null; }
  function toiCho(el) { setTimeout(function () { if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }
  var nhac = null, noi = null;
  if (tabNoi) {
    nhac = document.createElement('div'); nhac.className = 'ln-nhac' + (B.khung === 'q3' ? ' le' : ''); nhac.style.setProperty('--ln-mau', mauNut);
    tabs.insertAdjacentElement('afterend', nhac);
    nhac.addEventListener('click', function (e) { if (!e.target.closest('button')) return; tabNoi.click(); toiCho(tabs); });
    noi = document.createElement('div'); noi.className = 'ln-noi'; noi.style.setProperty('--ln-mau', mauNut);
    document.body.appendChild(noi);
    noi.addEventListener('click', function (e) {
      if (!e.target.closest('button')) return; tabNoi.click();
      setTimeout(function () { $('#lnNopBtn').click(); veNhac(); }, 80);
    });
    tabs.addEventListener('click', function () { setTimeout(veNhac, 0); });
  }
  function veNhac() {
    if (!nhac) return;
    var mo = oTabNoi(), n = chuaNop().length, luc = +lsGet(KHOA_NOP) || 0, d = new Date(luc);
    nhac.style.display = mo ? 'none' : '';
    nhac.classList.toggle('xong', !!luc);
    nhac.innerHTML = luc
      ? '<div><b>Bạn đã nộp ghi âm bài này</b><span>Ngày ' + d.getDate() + '/' + (d.getMonth() + 1) + '. Muốn nói lại thì bấm bên cạnh nhé.</span></div><button type="button">Xem lại</button>'
      : '<div><b>Bài này có phần ghi âm nộp Thầy</b><span>Nói ' + KEYS.length + ' câu ngắn, làm được bao nhiêu nộp bấy nhiêu.</span></div><button type="button">🎙 Ghi âm ngay</button>';
    var hien = !mo && n > 0;
    noi.style.display = hien ? '' : 'none';
    if (hien) noi.innerHTML = '<span>Bạn còn <b>' + n + ' ghi âm chưa nộp</b></span><button type="button">📤 Nộp cho Thầy</button>';
  }

  /* gửi lỗi → ghi lại, báo về web quản lý của Thầy; đang mất mạng thì giữ trong máy, có mạng gửi sau */
  var SBU = 'https://tifzrefqfygavobfjysi.supabase.co', SBK = 'sb_publishable_PS5aOpMFzG8tC25KC5yFMg_XZFV1uli', KHOA_LOI = 'gy-noi-loi';
  function dsLoi() { try { return JSON.parse(lsGet(KHOA_LOI) || '[]') || []; } catch (e) { return []; } }
  function thietBi() { var u = navigator.userAgent; return (/iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Máy khác') + (/Zalo/i.test(u) ? ' · mở trong Zalo' : /FBA[NV]/.test(u) ? ' · mở trong Facebook' : ''); }
  function ghiLoi(bai, cho, er) {
    if (!/^\d{8}$/.test(HV.ma || '')) return;
    var ds = dsLoi().filter(function (x) { return x.p_tieu_de.indexOf(bai) < 0 || x.p_ma !== HV.ma; });
    ds.push({ p_ma: HV.ma, p_sach: String(B.sach || '').toLowerCase(), p_trang: location.pathname.split('/').pop(), p_tieu_de: 'LOI_NOP · ' + bai, p_muc: [cho, navigator.onLine === false ? 'Máy học viên đang mất mạng' : 'Lý do: ' + String(er && er.message || er || 'không rõ').slice(0, 120)], p_ghi_chu: thietBi() + ' · lúc ' + new Date().toLocaleString('vi-VN') });
    lsSet(KHOA_LOI, JSON.stringify(ds.slice(-5))); dayLoi();
  }
  var dangDay = false;
  function dayLoi() {
    var ds = dsLoi(); if (!ds.length || dangDay || navigator.onLine === false) return; dangDay = true;
    fetch(SBU + '/rest/v1/rpc/gui_chua_hieu', { method: 'POST', keepalive: true, headers: { apikey: SBK, Authorization: 'Bearer ' + SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(ds[0]) })
      .then(function (r) { dangDay = false; if (!r.ok) return; lsSet(KHOA_LOI, JSON.stringify(dsLoi().filter(function (x) { return x.p_ghi_chu !== ds[0].p_ghi_chu; }))); dayLoi(); })
      .catch(function () { dangDay = false; });
  }
  function xoaLoi(bai) { lsSet(KHOA_LOI, JSON.stringify(dsLoi().filter(function (x) { return x.p_tieu_de.indexOf(bai) < 0; }))); }
  window.addEventListener('online', function () { setTimeout(dayLoi, 1500); }); setTimeout(dayLoi, 4000);
  function capNhatNop() {
    var n = daGhi().length, c = chuaNop().length, el = $('#lnDem');
    el.innerHTML = c
      ? 'Bạn còn ' + c + ' ghi âm chưa nộp<small>Đã ghi ' + n + '/' + KEYS.length + ' câu · nộp luôn cũng được, không cần ghi đủ</small>'
      : n ? 'Đã nộp ' + n + ' ghi âm<small>' + (n < KEYS.length ? 'Muốn nói thêm thì ghi tiếp ' + (KEYS.length - n) + ' câu còn lại' : 'Đủ cả bài rồi') + '</small>'
        : 'Chưa ghi âm câu nào<small>Ghi xong nhớ bấm Nộp bài thì Thầy mới nhận được</small>';
    var nut = $('#lnNopBtn'); if (c && !nut.disabled) nut.textContent = '📤 Nộp bài cho Thầy';
    veNhac();
  }
  capNhatNop();

  /* ---------- sự kiện ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button,label'); if (!t) return;
    if (t.dataset.ghi) { var box = t.closest('[data-rec]'); batDauGhi(t.dataset.ghi, +box.dataset.max || 60); return; }
    if (t.dataset.nghe != null) { var c = B.cau[+t.dataset.nghe]; docMau(c.zh, c.audio, !!t.dataset.cham); return; }
    if (t.dataset.mo) { var m = document.getElementById(t.dataset.mo); m.classList.toggle('mo'); return; }
    if (t.hasAttribute('data-doi-hv')) { $('#lnWho').dataset.sua = '1'; veNguoi(); return; }
    if (t.tagName === 'LABEL' && t.closest('.ln-de')) {
      setTimeout(function () {
        var v = ($('input[name=lnDe]:checked') || {}).value || '0';
        $$('.ln-de label').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
        $$('.ln-dei').forEach(function (d) { d.style.display = d.dataset.de === v ? '' : 'none'; });
      }, 0);
    }
  });
  root.addEventListener('submit', function (e) {
    if (e.target.id !== 'lnHvForm') return;
    e.preventDefault();
    var f = e.target, ten = f.ten.value.trim().replace(/\s+/g, ' '), ma = f.ma.value.replace(/\D/g, '');
    if (ten.length < 2) { f.ten.focus(); return; }
    if (ma && ma.length !== 8) { alert('Mã học viên gồm 8 chữ số (mã mở bài giảng). Nếu không nhớ, anh/chị/bạn để trống cũng được.'); return; }
    HV = { ten: ten, ma: ma }; lsSet('gy-noi-hv', JSON.stringify(HV));
    delete $('#lnWho').dataset.sua; veNguoi();
  });
  window.addEventListener('beforeunload', function (e) { if (chuaNop().length) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- nộp bài ---------- */
  function b64(blob) {
    return new Promise(function (ok, loi) { var r = new FileReader(); r.onloadend = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = loi; r.readAsDataURL(blob); });
  }
  function gui(obj) {
    return fetch(NOI_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj), redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || 'loi'); return j; });
  }
  function guiLai(obj) { return gui(obj).catch(function () { return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return gui(obj); }); }); }
  function bao(cls, txt) { var m = $('#lnMsg'); m.className = 'ln-msg ' + cls; m.innerHTML = txt; }

  $('#lnNopBtn').addEventListener('click', function () {
    var btn = this;
    if (dang) dungGhi();
    if (!HV.ten) { $('#lnWho').dataset.sua = '1'; veNguoi(); $('#lnWho').scrollIntoView({ behavior: 'smooth', block: 'center' }); bao('loi', 'Anh/chị/bạn nhập <b>họ tên</b> (và mã học viên nếu có) rồi bấm Lưu trước khi nộp nhé.'); return; }
    var ds = daGhi();
    if (!ds.length) { bao('loi', 'Anh/chị/bạn chưa ghi âm ô nào.'); return; }
    if (ds.length < KEYS.length && !confirm('Còn ' + (KEYS.length - ds.length) + ' ô chưa ghi âm. Vẫn nộp phần đã làm?')) return;
    if (!NOI_URL) { bao('cho', 'Bài chưa được nối với hệ thống nộp bài. Anh/chị/bạn báo Thầy giúp mình nhé (Zalo 0358 840 411).'); return; }
    var deChon = (B.de || []).length > 1 ? +(($('input[name=lnDe]:checked') || {}).value || 0) : 0;
    var baiTen = (B.sach ? B.sach + ' · ' : '') + (B.tieuDe || ('Bài ' + B.bai));
    var lop = $('#lnThanh'), recs = [], i = 0;
    btn.disabled = true; lop.style.display = 'block';
    var stamp = Date.now();
    (function tiep() {
      if (i >= ds.length) {
        bao('cho', 'Đang hoàn tất…');
        return guiLai({ type: 'result', name: HV.ten, ma: HV.ma, sach: B.sach || '', lesson: baiTen, de: B.de && B.de.length ? 'Đề ' + (deChon + 1) + ': ' + B.de[deChon].ten : '', tong: KEYS.length, recs: recs })
          .then(function () {
            ds.forEach(function (k) { GUI_ROI[k] = REC[k]; }); xoaLoi(baiTen); lop.firstChild.style.width = '100%';
            bao('ok', '✅ Đã nộp ' + recs.length + ' bài ghi âm cho Thầy. Thầy nghe và sửa xong, lời sửa sẽ hiện trong trang <b>Lớp của tôi</b> nhé!');
            btn.textContent = '✔ Đã nộp · nộp lại';
            lsSet(KHOA_NOP, String(Date.now())); capNhatNop();
          })
          .catch(function (er) { ghiLoi(baiTen, 'Đã gửi ' + recs.length + ' ghi âm nhưng chưa ghi được vào Sheet', er); bao('loi', '⚠ Chưa gửi được. Anh/chị/bạn kiểm tra mạng rồi bấm Nộp lại nhé (các ghi âm vẫn còn).'); })
          .then(function () { btn.disabled = false; });
      }
      var k = ds[i], r = REC[k], ext = /mp4|m4a|aac/.test(r.mime) ? 'm4a' : /ogg/.test(r.mime) ? 'ogg' : 'webm';
      bao('cho', 'Đang gửi ghi âm ' + (i + 1) + '/' + ds.length + ' (' + NHAN[k] + ')…');
      b64(r.blob).then(function (data) {
        return guiLai({ name: HV.ten, ma: HV.ma, lesson: baiTen, file: (HV.ten || 'hv').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').replace(/[^A-Za-z0-9]+/g, '-') + '_' + (B.sach || '') + '-B' + B.bai + '_' + k + '_' + stamp + '.' + ext, mime: r.mime, data: data });
      }).then(function (j) {
        var cau = k === 'detai' && (B.de || [])[deChon] ? [sach(B.de[deChon].ten), sach(B.de[deChon].zh)].filter(Boolean).join('：') : CAU[k];
        recs.push({ nhan: NHAN[k] + (cau ? ' ‖ ' + cau.slice(0, 200) : ''), url: j.url }); i++;
        lop.firstChild.style.width = Math.round(i / (ds.length + 1) * 100) + '%';
        tiep();
      }).catch(function (er) {
        ghiLoi(baiTen, 'Kẹt ở ghi âm ' + (i + 1) + '/' + ds.length + ' (' + NHAN[k] + ', ' + (r.blob.size / 1048576).toFixed(1) + ' MB)', er);
        bao('loi', '⚠ Gửi ghi âm "' + NHAN[k] + '" bị lỗi. Anh/chị/bạn kiểm tra mạng rồi bấm Nộp lại nhé (các ghi âm vẫn còn).');
        btn.disabled = false;
      });
    })();
  });
})();
