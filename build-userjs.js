#!/usr/bin/env node
/*
 * 从 glass-theme.css / background-picker.js 重新生成 dsh-glass-theme.user.js
 * 用法：node build-userjs.js
 * 改完主题文件后重跑一次，重新导入油猴脚本即可生效（无需清浏览器缓存）。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const HERE = __dirname;

function toJsString(s) {
  return '"' + s
    .replace(/\r\n/g, '\n')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n') + '"';
}

const css = fs.readFileSync(path.join(HERE, 'glass-theme.css'), 'utf8');
const picker = fs.readFileSync(path.join(HERE, 'background-picker.js'), 'utf8');
const cssStr = toJsString(css);
const jsStr = toJsString(picker);

const out = `// ==UserScript==
// @name         DSH 毛玻璃主题
// @namespace    dsh-glass-theme
// @version      1.0.0
// @description  给 DSH Web GUI 换上苹果风毛玻璃主题：半透明玻璃面板 + 背景模糊 + 单图/多图轮播背景 + 任务完成提醒。纯前端注入，不修改 DSH 任何文件；删除本脚本即完全卸载。
// @author       dsh-glass-theme
// @match        http://127.0.0.1:3080/*
// @match        http://localhost:3080/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

/* 使用说明
 * 1) 浏览器安装 Tampermonkey 或 Violentmonkey 扩展
 * 2) 把本文件拖入扩展页导入（或新建脚本粘贴全部内容）
 * 3) 打开 DSH Web GUI 即生效；控制面板在右下角圆形按钮
 * 4) 卸载：在扩展里删除本脚本即可，不留任何痕迹（不修改 DSH 任何文件）
 * 如果 DSH 用的端口不是 3080，请修改上面的 @match 行。
 * 如果页面已通过 index.html 文件方式装过本主题（assets/glass-theme.css），面板 JS 会自动跳过，避免双份注入。
 */
(function () {
  'use strict';

  // 1) 注入主题 CSS（document-start 立即注入，避免页面闪烁）
  var style = document.createElement('style');
  style.id = 'dsh-glass-theme-style';
  style.textContent = ${cssStr};
  (document.head || document.documentElement).appendChild(style);

  // 2) 注入控制面板 JS（DOM 就绪后再注入；已用文件方式装过则跳过，避免双份）
  function injectPicker() {
    if (document.querySelector('link[href*="glass-theme.css"]')) return;
    if (window.__dshGlassThemeLoaded) return;
    window.__dshGlassThemeLoaded = true;
    var script = document.createElement('script');
    script.textContent = ${jsStr};
    document.head.appendChild(script);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectPicker);
  } else {
    injectPicker();
  }
})();
`;

const outPath = path.join(HERE, 'dsh-glass-theme.user.js');
fs.writeFileSync(outPath, out, 'utf8');
console.log('已生成：' + outPath);

// 验证：把两个字符串字面量放进一个临时 JS 里执行，还原后与源文件逐字对比
const testFile = path.join(HERE, '.verify-tmp.js');
fs.writeFileSync(testFile, 'module.exports = [' + cssStr + ', ' + jsStr + '];', 'utf8');
try {
  const back = require(testFile);
  if (back[0] === css && back[1] === picker) {
    console.log('验证通过：嵌入内容与源文件完全一致。');
  } else {
    console.error('验证失败：还原内容与源文件不一致！');
    process.exit(1);
  }
} finally {
  fs.unlinkSync(testFile);
}
