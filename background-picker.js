/* DSH 玻璃主题 - 右下角「总开关」控制面板
 * 平时只显示一个小圆钮，点它弹出面板：
 *   [更换背景] + 模糊滑块(0~40px) + 透明滑块(20%~150%) + 恢复默认
 * 背景图、模糊值、透明度都持久化。Esc / 点面板外收起。
 */
(function () {
  'use strict';
  var KEY_BG = 'dsh-glass-bg-image';
  var KEY_BLUR = 'dsh-glass-blur';
  var KEY_ALPHA = 'dsh-glass-alpha';

  var STYLE = [
    /* 总开关小圆钮 */
    '.dsh-bg-toggle{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,0.5);background:rgba(255,255,255,0.5);color:rgba(30,30,34,0.85);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.2);backdrop-filter:blur(10px) saturate(1.6);-webkit-backdrop-filter:blur(10px) saturate(1.6);transition:transform .15s ease,background .15s ease}',
    '.dsh-bg-toggle:hover{transform:scale(1.06);background:rgba(255,255,255,0.72)}',
    'body[data-ds-dark-theme] .dsh-bg-toggle{background:rgba(30,36,52,0.6);border-color:rgba(255,255,255,0.22);color:rgba(255,255,255,0.9)}',
    'body[data-ds-dark-theme] .dsh-bg-toggle:hover{background:rgba(44,52,74,0.75)}',
    /* 弹出面板 */
    '.dsh-bg-popover{position:fixed;right:18px;bottom:66px;z-index:2147483000;display:flex;flex-direction:column;gap:12px;width:240px;padding:14px;border-radius:16px;border:1px solid rgba(255,255,255,0.55);background:rgba(255,255,255,0.68);box-shadow:0 12px 32px rgba(0,0,0,0.25);backdrop-filter:blur(18px) saturate(1.7);-webkit-backdrop-filter:blur(18px) saturate(1.7);opacity:0;transform:translateY(8px) scale(0.97);pointer-events:none;transition:opacity .18s ease,transform .18s ease}',
    '.dsh-bg-popover.dsh-open{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}',
    'body[data-ds-dark-theme] .dsh-bg-popover{background:rgba(26,32,48,0.74);border-color:rgba(255,255,255,0.2)}',
    '.dsh-bg-title{font-size:12px;line-height:1;color:rgba(30,30,34,0.6);margin:0}',
    'body[data-ds-dark-theme] .dsh-bg-title{color:rgba(255,255,255,0.55)}',
    '.dsh-bg-row{display:flex;align-items:center;gap:8px}',
    '.dsh-bg-key{font-size:11px;line-height:1;color:rgba(30,30,34,0.6);min-width:26px}',
    'body[data-ds-dark-theme] .dsh-bg-key{color:rgba(255,255,255,0.55)}',
    '.dsh-bg-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:32px;border-radius:10px;border:1px solid rgba(0,0,0,0.08);background:rgba(255,255,255,0.6);color:rgba(30,30,34,0.85);cursor:pointer;font-size:12px}',
    '.dsh-bg-btn:hover{background:rgba(255,255,255,0.85)}',
    'body[data-ds-dark-theme] .dsh-bg-btn{background:rgba(44,52,74,0.7);border-color:rgba(255,255,255,0.15);color:rgba(255,255,255,0.9)}',
    'body[data-ds-dark-theme] .dsh-bg-btn:hover{background:rgba(58,68,94,0.85)}',
    '.dsh-bg-range{flex:1;width:auto;accent-color:#3b82f6;cursor:pointer;margin:0}',
    '.dsh-bg-label{font-size:11px;line-height:1;color:rgba(30,30,34,0.75);min-width:34px;text-align:right;font-variant-numeric:tabular-nums}',
    'body[data-ds-dark-theme] .dsh-bg-label{color:rgba(255,255,255,0.75)}',
    '.dsh-bg-reset{height:28px;border-radius:8px;border:none;background:transparent;color:rgba(30,30,34,0.6);cursor:pointer;font-size:12px;text-align:left;padding:0}',
    '.dsh-bg-reset:hover{color:rgba(30,30,34,0.9)}',
    'body[data-ds-dark-theme] .dsh-bg-reset{color:rgba(255,255,255,0.55)}',
    'body[data-ds-dark-theme] .dsh-bg-reset:hover{color:rgba(255,255,255,0.85)}',
    /* 高级设置（轮播）折叠区 */
    '.dsh-bg-adv{display:flex;align-items:center;justify-content:space-between;height:30px;border:none;background:transparent;color:rgba(30,30,34,0.7);cursor:pointer;font-size:12px;padding:0;text-align:left;width:100%}',
    'body[data-ds-dark-theme] .dsh-bg-adv{color:rgba(255,255,255,0.7)}',
    '.dsh-bg-adv:hover{color:rgba(30,30,34,0.95)}',
    'body[data-ds-dark-theme] .dsh-bg-adv:hover{color:rgba(255,255,255,0.95)}',
    '.dsh-bg-adv-body{display:none;flex-direction:column;gap:10px;padding:10px;border-radius:10px;background:rgba(0,0,0,0.05);border:1px solid rgba(0,0,0,0.07)}',
    'body[data-ds-dark-theme] .dsh-bg-adv-body{background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.1)}',
    '.dsh-bg-btn.dsh-on{border-color:rgba(59,130,246,0.55);background:rgba(59,130,246,0.12);color:#1d4ed8}',
    'body[data-ds-dark-theme] .dsh-bg-btn.dsh-on{border-color:rgba(96,165,250,0.5);background:rgba(59,130,246,0.2);color:#93c5fd}',
    /* 背景淡入淡出覆盖层 */
    '.dsh-bg-fade{position:fixed;inset:0;z-index:-1;pointer-events:none;background-size:cover;background-position:center;background-repeat:no-repeat;display:none}',
    /* 任务完成提醒开关 + 完成提示 toast */
    '.dsh-bg-notify{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:10px;border-top:1px solid rgba(0,0,0,0.08);margin-top:2px}',
    'body[data-ds-dark-theme] .dsh-bg-notify{border-top-color:rgba(255,255,255,0.12)}',
    '.dsh-bg-notify-label{font-size:12px;line-height:1;color:rgba(30,30,34,0.8);display:flex;align-items:center;gap:6px;cursor:pointer;user-select:none}',
    'body[data-ds-dark-theme] .dsh-bg-notify-label{color:rgba(255,255,255,0.8)}',
    '.dsh-bg-switch{position:relative;width:36px;height:20px;border-radius:10px;background:rgba(120,130,150,0.35);border:1px solid rgba(0,0,0,0.12);cursor:pointer;transition:background .18s ease;flex:none;padding:0}',
    '.dsh-bg-switch::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.3);transition:left .18s ease}',
    '.dsh-bg-switch.dsh-on{background:#3b82f6;border-color:rgba(59,130,246,0.6)}',
    '.dsh-bg-switch.dsh-on::after{left:20px}',
    'body[data-ds-dark-theme] .dsh-bg-switch{background:rgba(150,160,180,0.3)}',
    'body[data-ds-dark-theme] .dsh-bg-switch.dsh-on{background:#3b82f6}',
    '.dsh-done-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483001;background:rgba(24,30,46,0.88);color:#fff;padding:11px 20px;border-radius:14px;font-size:14px;line-height:20px;box-shadow:0 10px 32px rgba(0,0,0,0.35);backdrop-filter:blur(14px) saturate(1.5);-webkit-backdrop-filter:blur(14px) saturate(1.5);pointer-events:none;transition:opacity .35s;white-space:nowrap}',
    'body[data-ds-dark-theme] .dsh-done-toast{background:rgba(14,18,30,0.9)}'
  ].join('\n');

  var TUNE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="7" cy="18" r="2"/></svg>';
  var IMG_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>';

  function injectStyle() {
    var tag = document.createElement('style');
    tag.id = 'dsh-bg-picker-style';
    tag.textContent = STYLE;
    document.head.appendChild(tag);
  }

  var popover, resetBtn, toggleBtn, open = false;
  var singlePickBtn = null, rotatePickBtn = null;

  /* ---- 任务完成提醒：检测「停止生成」按钮，消失即完成，弹系统通知/页内提示 ---- */
  var KEY_NOTIFY = 'dsh-done-notify';
  var notifyOn = false;
  var notifyHadStop = false;
  var notifyPending = null;
  var notifyFired = false;
  var notifyReturnToast = false;
  var notifyAwait = false;
  var notifyAwaitFired = false;
  var notifySwitch = null;

  function notifyHasStop() {
    var labels = ['停止生成', 'Stop generating'];
    for (var i = 0; i < labels.length; i++) {
      if (document.querySelector('[aria-label="' + labels[i] + '"]')) return true;
    }
    return false;
  }

  /* 等待审批/提问/计划确认：面板带 data-approval-key / data-question-key / data-plan-review-key */
  function notifyHasAwait() {
    return !!document.querySelector('[data-approval-key], [data-question-key], [data-plan-review-key]');
  }

  /* 统一标题状态标记：🔄 工作中 / ✋ 等审批 / ✅ 完成，避免重复写入 */
  function setTitleMarker(marker) {
    try {
      var t = document.title;
      var clean = t.replace(/^(✅|🔄|✋)\s*/, '');
      var next = marker ? marker + ' ' + clean : clean;
      if (next !== t) document.title = next;
    } catch (e) {}
  }

  function notifyAwaitAlert() {
    var msg = '需要你的审批/确认 ✋ 请回来看一下';
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('DeepSeek Harness', { body: msg, tag: 'dsh-await' });
      } catch (e) { notifyToast(msg); }
    } else {
      notifyToast(msg);
    }
  }

  function notifyToast(msg) {
    var old = document.getElementById('dsh-done-toast');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var t = document.createElement('div');
    t.id = 'dsh-done-toast';
    t.className = 'dsh-done-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () {
      t.style.opacity = '0';
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 400);
    }, 4200);
  }

  function notifyDone() {
    if (!notifyOn || notifyFired) return;
    if (notifyHasAwait()) return; // 还在等审批/提问，不算完成
    notifyFired = true;
    var msg = '任务已完成 ✅ 可以回来看结果了';
    if (document.hidden) {
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('DeepSeek Harness', { body: msg, tag: 'dsh-done' });
        } catch (e) { notifyReturnToast = true; }
      } else {
        notifyReturnToast = true; // 后台且无系统通知权限：回到页面时只补一条
      }
    } else {
      notifyToast(msg);
    }
    setTitleMarker('✅');
  }

  function notifyWatch() {
    var has = notifyHasStop();
    var hasAwait = notifyHasAwait();

    // 等待审批/提问：立即提示一次，不再走「完成」判定
    if (hasAwait) {
      if (notifyPending) { clearTimeout(notifyPending); notifyPending = null; }
      if (!notifyAwait) {
        notifyAwait = true;
        notifyAwaitFired = false;
      }
      if (notifyOn && !notifyAwaitFired) {
        notifyAwaitFired = true;
        notifyAwaitAlert();
      }
      setTitleMarker('✋');
      return;
    }
    if (notifyAwait) {
      // 审批已处理，回到工作/空闲
      notifyAwait = false;
      notifyAwaitFired = false;
    }

    if (has) {
      if (notifyPending) { clearTimeout(notifyPending); notifyPending = null; }
      if (!notifyHadStop) {
        notifyFired = false;
        notifyReturnToast = false;
      }
      notifyHadStop = true;
      setTitleMarker('🔄');
    } else if (notifyHadStop) {
      if (!notifyPending) {
        notifyPending = setTimeout(function () {
          notifyPending = null;
          if (!notifyHasStop() && !notifyHasAwait()) notifyDone();
        }, 150);
      }
    } else {
      setTitleMarker('');
    }
  }

  function notifyArm() {
    notifyOn = true;
    notifyFired = false;
    notifyHadStop = notifyHasStop();
    saveToStorage(KEY_NOTIFY, '1');
    notifyPaint();
  }

  function notifyDisarm() {
    notifyOn = false;
    if (notifyPending) { clearTimeout(notifyPending); notifyPending = null; }
    saveToStorage(KEY_NOTIFY, '0');
    notifyPaint();
  }

  function notifyPaint() {
    if (!notifySwitch) return;
    notifySwitch.classList.toggle('dsh-on', notifyOn);
    notifySwitch.title = notifyOn ? '任务完成提醒已开启（后台也会弹系统通知）' : '任务完成提醒已关闭';
  }

  function notifyToggleClick() {
    if (notifyOn) {
      notifyDisarm();
      notifyToast('任务完成提醒已关闭');
      return;
    }
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        notifyArm();
        notifyToast('任务完成提醒已开启：后台也会弹系统通知');
        return;
      }
      if (Notification.permission === 'denied') {
        notifyArm();
        notifyToast('已开启（仅页面内提示）：通知权限被拒绝，无法弹系统通知；可在地址栏左侧图标中允许后获得后台通知');
        return;
      }
      // 权限未决定：先开启页面内提示，再询问一次系统通知权限（浏览器只会询问一次）
      notifyArm();
      notifyToast('任务完成提醒已开启。是否允许系统通知？允许后即使浏览器在后台也会弹通知');
      Notification.requestPermission().then(function (p) {
        if (p === 'granted') {
          notifyToast('已获得通知权限：以后任务完成时后台也会弹系统通知');
        } else {
          notifyToast('未获得系统通知权限，将仅在页面内提示（可稍后在地址栏左侧图标中允许）');
        }
      });
    } else {
      notifyArm();
      notifyToast('任务完成提醒已开启（此浏览器不支持系统通知，仅页面内提示）');
    }
  }

  function setOpen(v) {
    open = v;
    popover.classList.toggle('dsh-open', v);
    toggleBtn.setAttribute('aria-expanded', v ? 'true' : 'false');
  }

  function saveToStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      try {
        if (e && e.name === 'QuotaExceededError') {
          notifyToast('保存失败：浏览器本地存储空间不足（背景图可能过大），请点「恢复默认背景」释放空间后重试');
        }
      } catch (e2) {}
      return false;
    }
  }

  /* ---- 背景：单图 或 轮播（二选一） ---- */
  var KEY_BG_LIST = 'dsh-glass-bg-images';
  var KEY_BG_INTERVAL = 'dsh-glass-bg-interval';
  var bgImages = [];
  var bgTimer = null;
  var bgIndex = 0;
  var bgSingle = null;
  var bgMode = 'none'; // 'single' | 'rotate' | 'none'
  var bgIntervalSec = 30;
  var bgFade = null, bgFadeOld = null, bgFadeTimer = null;

  function bgEnsureFade() {
    if (!bgFade) {
      bgFade = document.createElement('div');
      bgFade.className = 'dsh-bg-fade';
      document.body.appendChild(bgFade);
    }
  }

  // 新图立即画到 body 背景（毛玻璃模糊始终正常），再把上一张图在覆盖层上淡出
  function bgApplyImage(url) {
    if (url) {
      document.body.style.setProperty('--dsw-glass-bg-image', 'url("' + url + '")');
      if (bgFadeOld) {
        bgEnsureFade();
        bgFade.style.backgroundImage = 'url("' + bgFadeOld + '")';
        bgFade.style.display = 'block';
        bgFade.style.transition = 'none';
        bgFade.style.opacity = '1';
        void bgFade.offsetWidth; // 强制重排，让过渡生效
        bgFade.style.transition = 'opacity .6s ease';
        bgFade.style.opacity = '0';
        clearTimeout(bgFadeTimer);
        bgFadeTimer = setTimeout(function () { bgFade.style.display = 'none'; }, 650);
      }
    } else {
      document.body.style.removeProperty('--dsw-glass-bg-image');
      if (bgFade) bgFade.style.display = 'none';
    }
    bgFadeOld = url;
  }

  function bgApplyCurrent() {
    if (bgMode === 'rotate' && bgImages.length) {
      bgApplyImage(bgImages[bgIndex % bgImages.length]);
    } else if (bgMode === 'single') {
      bgApplyImage(bgSingle);
    } else {
      bgApplyImage(null);
    }
  }

  function bgSaveList() {
    if (!bgImages.length) {
      try { localStorage.removeItem(KEY_BG_LIST); } catch (e) {}
      return;
    }
    saveToStorage(KEY_BG_LIST, JSON.stringify(bgImages));
  }

  // 单图模式：设一张背景，同时清空轮播列表
  function bgSetSingle(url) {
    bgMode = 'single';
    bgSingle = url;
    bgStopRotation();
    bgImages = [];
    bgIndex = 0;
    try { localStorage.removeItem(KEY_BG_LIST); } catch (e) {}
    try { localStorage.setItem(KEY_BG, url); } catch (e) { if (e && e.name === 'QuotaExceededError') notifyToast('保存失败：图片过大，本地存储空间不足'); }
    bgApplyCurrent();
    updateBgUi();
  }

  // 轮播模式：追加多张图，同时清空单图
  function bgAddRotate(urls) {
    if (bgMode !== 'rotate' || !bgImages.length) {
      bgMode = 'rotate';
      bgSingle = null;
      try { localStorage.removeItem(KEY_BG); } catch (e) {}
    }
    var added = 0;
    for (var i = 0; i < urls.length; i++) {
      if (bgImages.length >= 6) {
        notifyToast('轮播背景最多 6 张，已忽略多余的图片');
        break;
      }
      bgImages.push(urls[i]);
      added++;
    }
    if (added) {
      bgSaveList();
      bgApplyCurrent();
      updateBgUi();
      bgStartRotation();
    }
  }

  function bgClear() {
    bgStopRotation();
    bgImages = [];
    bgIndex = 0;
    bgSingle = null;
    bgMode = 'none';
    try { localStorage.removeItem(KEY_BG); } catch (e) {}
    try { localStorage.removeItem(KEY_BG_LIST); } catch (e) {}
    bgApplyCurrent();
    updateBgUi();
  }

  function bgStartRotation() {
    bgStopRotation();
    if (bgMode === 'rotate' && bgImages.length > 1) {
      bgTimer = setInterval(function () {
        bgIndex = (bgIndex + 1) % bgImages.length;
        bgApplyCurrent();
      }, bgIntervalSec * 1000);
    }
  }

  function bgStopRotation() {
    if (bgTimer) { clearInterval(bgTimer); bgTimer = null; }
  }

  function bgLoad() {
    var listRaw = null, singleRaw = null;
    try { listRaw = localStorage.getItem(KEY_BG_LIST); } catch (e) {}
    try { singleRaw = localStorage.getItem(KEY_BG); } catch (e) {}
    if (listRaw) {
      try {
        var arr = JSON.parse(listRaw);
        if (Array.isArray(arr) && arr.length) {
          bgImages = arr.filter(function (x) { return typeof x === 'string' && x.indexOf('data:') === 0; });
          if (bgImages.length) {
            bgMode = 'rotate';
            bgIndex = 0;
          }
        }
      } catch (e) { bgImages = []; }
    }
    if (bgMode !== 'rotate' && singleRaw) {
      // 旧版可能存了 url("data:...") 包裹，剥掉
      var m = /^url\("(data:[^"]+)"\)$/.exec(singleRaw);
      bgSingle = m ? m[1] : (singleRaw.indexOf('data:') === 0 ? singleRaw : null);
      if (bgSingle) bgMode = 'single';
    }
  }

  function updateBgUi() {
    if (!singlePickBtn || !rotatePickBtn) return;
    var n = bgImages.length;
    var s = singlePickBtn.querySelector('span');
    if (s) s.textContent = bgMode === 'single' ? '更换背景图' : '添加背景图';
    var r = rotatePickBtn.querySelector('span');
    if (r) r.textContent = n ? '轮播背景（已选 ' + n + ' 张）' : '轮播背景（可多选）';
    if (bgMode === 'rotate' && n) {
      resetBtn.textContent = '清除轮播背景（' + n + ' 张）';
      resetBtn.style.display = 'block';
    } else if (bgMode === 'single') {
      resetBtn.textContent = '清除背景图';
      resetBtn.style.display = 'block';
    } else {
      resetBtn.textContent = '恢复默认背景';
      resetBtn.style.display = 'none';
    }
    rotatePickBtn.classList.toggle('dsh-on', bgMode === 'rotate');
  }

  function setBlur(px, skipSave) {
    document.body.style.setProperty('--dsw-glass-blur', px + 'px');
    if (!skipSave) saveToStorage(KEY_BLUR, String(px));
  }

  function setAlpha(pct, skipSave) {
    document.body.style.setProperty('--dsw-glass-alpha', String(pct / 100));
    if (!skipSave) saveToStorage(KEY_ALPHA, String(pct));
  }

  function downscale(dataUrl, cb) {
    var img = new Image();
    img.onload = function () {
      try {
        var maxW = 1600, maxH = 900;
        var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        var scale = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL('image/jpeg', 0.7));
      } catch (e) {
        cb(dataUrl);
      }
    };
    img.onerror = function () { cb(dataUrl); };
    img.src = dataUrl;
  }

  function build() {
    injectStyle();

    // 总开关
    toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'dsh-bg-toggle';
    toggleBtn.title = '背景与毛玻璃设置';
    toggleBtn.setAttribute('aria-label', '背景与毛玻璃设置');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.innerHTML = TUNE_ICON;

    // 弹出面板
    popover = document.createElement('div');
    popover.className = 'dsh-bg-popover';

    var title = document.createElement('p');
    title.className = 'dsh-bg-title';
    title.textContent = '背景与玻璃';

    // 单图：添加背景图（与轮播二选一）
    singlePickBtn = document.createElement('button');
    singlePickBtn.type = 'button';
    singlePickBtn.className = 'dsh-bg-btn';
    singlePickBtn.innerHTML = IMG_ICON + '<span>添加背景图</span>';

    var fileSingle = document.createElement('input');
    fileSingle.type = 'file';
    fileSingle.accept = 'image/*';
    fileSingle.style.display = 'none';

    // 高级设置（折叠）：轮播背景
    var advHeader = document.createElement('button');
    advHeader.type = 'button';
    advHeader.className = 'dsh-bg-adv';
    advHeader.textContent = '▸ 高级设置';
    advHeader.setAttribute('aria-expanded', 'false');
    var advBody = document.createElement('div');
    advBody.className = 'dsh-bg-adv-body';

    rotatePickBtn = document.createElement('button');
    rotatePickBtn.type = 'button';
    rotatePickBtn.className = 'dsh-bg-btn';
    rotatePickBtn.innerHTML = IMG_ICON + '<span>轮播背景（可多选）</span>';

    var fileMulti = document.createElement('input');
    fileMulti.type = 'file';
    fileMulti.accept = 'image/*';
    fileMulti.multiple = true;
    fileMulti.style.display = 'none';

    var intervalRow = document.createElement('div');
    intervalRow.className = 'dsh-bg-row';
    var intervalKey = document.createElement('span');
    intervalKey.className = 'dsh-bg-key';
    intervalKey.textContent = '间隔';
    var intervalRange = document.createElement('input');
    intervalRange.type = 'range';
    intervalRange.className = 'dsh-bg-range';
    intervalRange.min = '5'; intervalRange.max = '120'; intervalRange.step = '5';
    intervalRange.title = '轮播切换间隔（隔多久切到下一张，秒）';
    var intervalLabel = document.createElement('span');
    intervalLabel.className = 'dsh-bg-label';
    intervalRow.appendChild(intervalKey);
    intervalRow.appendChild(intervalRange);
    intervalRow.appendChild(intervalLabel);

    advBody.appendChild(rotatePickBtn);
    advBody.appendChild(intervalRow);

    // 模糊滑块行
    var blurRow = document.createElement('div');
    blurRow.className = 'dsh-bg-row';
    var blurKey = document.createElement('span');
    blurKey.className = 'dsh-bg-key';
    blurKey.textContent = '模糊';
    var blurRange = document.createElement('input');
    blurRange.type = 'range';
    blurRange.className = 'dsh-bg-range';
    blurRange.min = '0'; blurRange.max = '40'; blurRange.step = '1';
    blurRange.title = '毛玻璃模糊强度';
    var blurLabel = document.createElement('span');
    blurLabel.className = 'dsh-bg-label';
    blurRow.appendChild(blurKey);
    blurRow.appendChild(blurRange);
    blurRow.appendChild(blurLabel);

    // 透明滑块行
    var alphaRow = document.createElement('div');
    alphaRow.className = 'dsh-bg-row';
    var alphaKey = document.createElement('span');
    alphaKey.className = 'dsh-bg-key';
    alphaKey.textContent = '透明';
    var alphaRange = document.createElement('input');
    alphaRange.type = 'range';
    alphaRange.className = 'dsh-bg-range';
    alphaRange.min = '5'; alphaRange.max = '70'; alphaRange.step = '1';
    alphaRange.title = '整体透明度（侧栏/对话框/气泡，往左更透，往右更实）';
    var alphaLabel = document.createElement('span');
    alphaLabel.className = 'dsh-bg-label';
    alphaRow.appendChild(alphaKey);
    alphaRow.appendChild(alphaRange);
    alphaRow.appendChild(alphaLabel);

    // 恢复默认
    resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'dsh-bg-reset';
    resetBtn.textContent = '恢复默认背景';
    resetBtn.style.display = 'none';

    // 任务完成提醒行
    var notifyRow = document.createElement('div');
    notifyRow.className = 'dsh-bg-notify';
    notifyRow.title = '任务完成后提示（浏览器在后台也会弹系统通知）';
    var notifyLabel = document.createElement('span');
    notifyLabel.className = 'dsh-bg-notify-label';
    notifyLabel.textContent = '🔔 任务完成提醒';
    notifySwitch = document.createElement('button');
    notifySwitch.type = 'button';
    notifySwitch.className = 'dsh-bg-switch';
    notifySwitch.setAttribute('aria-label', '任务完成提醒开关');
    notifyRow.appendChild(notifyLabel);
    notifyRow.appendChild(notifySwitch);
    notifyRow.addEventListener('click', notifyToggleClick);

    popover.appendChild(title);
    popover.appendChild(singlePickBtn);
    popover.appendChild(advHeader);
    popover.appendChild(advBody);
    popover.appendChild(blurRow);
    popover.appendChild(alphaRow);
    popover.appendChild(resetBtn);
    popover.appendChild(notifyRow);

    // 模糊：恢复上次值
    var initialBlur = 14;
    try { var sb = localStorage.getItem(KEY_BLUR); if (sb !== null) initialBlur = parseInt(sb, 10) || 14; } catch (e) {}
    blurRange.value = String(initialBlur);
    blurLabel.textContent = initialBlur + 'px';
    setBlur(initialBlur, true);
    blurRange.addEventListener('input', function () {
      blurLabel.textContent = blurRange.value + 'px';
      setBlur(parseInt(blurRange.value, 10), false);
    });

    // 透明：恢复上次值
    var initialAlpha = 28;
    try { var sa = localStorage.getItem(KEY_ALPHA); if (sa !== null) initialAlpha = parseInt(sa, 10) || 28; } catch (e) {}
    alphaRange.value = String(initialAlpha);
    alphaLabel.textContent = initialAlpha + '%';
    setAlpha(initialAlpha, true);
    alphaRange.addEventListener('input', function () {
      alphaLabel.textContent = alphaRange.value + '%';
      setAlpha(parseInt(alphaRange.value, 10), false);
    });

    // 交互
    toggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!open);
    });
    singlePickBtn.addEventListener('click', function () { fileSingle.click(); });
    rotatePickBtn.addEventListener('click', function () { fileMulti.click(); });
    advHeader.addEventListener('click', function () {
      var expanded = advBody.style.display !== 'none';
      advBody.style.display = expanded ? 'none' : 'flex';
      advHeader.textContent = expanded ? '▸ 高级设置' : '▾ 高级设置';
      advHeader.setAttribute('aria-expanded', String(!expanded));
    });
    resetBtn.addEventListener('click', function () { bgClear(); });
    intervalRange.addEventListener('input', function () {
      intervalLabel.textContent = intervalRange.value + '秒';
      bgIntervalSec = parseInt(intervalRange.value, 10);
      try { localStorage.setItem(KEY_BG_INTERVAL, String(bgIntervalSec)); } catch (e) {}
      if (bgMode === 'rotate') bgStartRotation();
    });
    fileSingle.addEventListener('change', function () {
      var f = fileSingle.files && fileSingle.files[0];
      if (f) {
        var reader = new FileReader();
        reader.onload = function (e) {
          downscale(e.target.result, function (url) { bgSetSingle(url); });
        };
        reader.readAsDataURL(f);
      }
      fileSingle.value = '';
    });
    fileMulti.addEventListener('change', function () {
      var files = fileMulti.files ? Array.prototype.slice.call(fileMulti.files) : [];
      if (files.length) {
        var results = [];
        var pending = files.length;
        files.forEach(function (f) {
          var reader = new FileReader();
          reader.onload = function (e) {
            downscale(e.target.result, function (url) {
              results.push(url);
              pending--;
              if (pending === 0) bgAddRotate(results);
            });
          };
          reader.readAsDataURL(f);
        });
      }
      fileMulti.value = '';
    });

    // 点面板外 / Esc 收起
    document.addEventListener('click', function (e) {
      if (open && !popover.contains(e.target) && !toggleBtn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });

    document.body.appendChild(toggleBtn);
    document.body.appendChild(popover);
    document.body.appendChild(fileSingle);
    document.body.appendChild(fileMulti);

    // 恢复背景（单图或轮播）+ 轮播间隔
    bgLoad();
    bgApplyCurrent();
    try { var si = localStorage.getItem(KEY_BG_INTERVAL); if (si !== null) bgIntervalSec = parseInt(si, 10) || 30; } catch (e) {}
    intervalRange.value = String(bgIntervalSec);
    intervalLabel.textContent = bgIntervalSec + '秒';
    updateBgUi();
    if (bgMode === 'rotate') bgStartRotation();

    // 恢复任务完成提醒状态（权限被拒也保持开启，仅页面内提示）
    try { notifyOn = localStorage.getItem(KEY_NOTIFY) === '1'; } catch (e) {}
    if (notifyOn) notifyHadStop = notifyHasStop();
    notifyPaint();

    // 监听工作状态：出现「停止生成」= 工作中，消失 = 完成
    var mo = new MutationObserver(notifyWatch);
    mo.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-label', 'disabled', 'class']
    });

    // 切回页面时：完成时若在后台且未发系统通知，只补一次提示（不重复弹）
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && notifyOn && notifyReturnToast) {
        notifyReturnToast = false;
        notifyToast('任务已完成 ✅ 可以回来看结果了');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
