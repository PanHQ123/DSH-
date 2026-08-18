#!/usr/bin/env node
/*
 * DSH 毛玻璃主题 —— 一键安装 / 检查 / 卸载
 * ----------------------------------------------------------------------------
 * 用法：
 *   node install.js               自动定位 DSH 的 dist 目录并安装
 *   node install.js <dist路径>    手动指定 dist 目录（含 index.html 的那个目录）
 *   node install.js --check       只检查状态，不做任何修改
 *   node install.js --uninstall   卸载（移除 index.html 标签 + 删除主题文件）
 *
 * 安装做的事：
 *   1) 把 glass-theme.css、background-picker.js 复制到 <dist>/assets/
 *   2) 在 <dist>/index.html 注入 <link> 和 <script> 标签（幂等，重复执行不会叠加；
 *      主题文件更新后重跑会自动刷新版本号，浏览器会强制重新加载）
 *
 * 兼容性：主题用到的样式类名（uV2eYG_card 等）是 DSH 前端构建产物（运行时生成），
 *         不同版本 DSH 类名可能不同。脚本会读取目标 DSH 的版本号并与主题基于的版本对比，
 *         不一致时给出提示。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const HERE = __dirname;
const CSS_FILE = 'glass-theme.css';
const JS_FILE = 'background-picker.js';
const CSS_RE = /<link rel="stylesheet" href="\/assets\/glass-theme\.css[^"]*">/;
const JS_RE = /<script src="\/assets\/background-picker\.js[^"]*" defer><\/script>/;
// 本主题基于的 dsh-web-frontend 版本（主题选择器里的类名与该版本构建配套）
const EXPECT_VERSION = '0.1.0-rc.6';

function ok(msg)   { console.log('  [OK]   ' + msg); }
function warn(msg) { console.log('  [WARN] ' + msg); }

function findDist(explicit) {
  if (explicit && !explicit.startsWith('--')) {
    const p = path.resolve(explicit);
    if (fs.existsSync(path.join(p, 'index.html'))) return p;
    console.error('! 指定的路径里没有 index.html，请确认是 DSH 的 dist 目录：' + p);
    process.exit(1);
  }
  if (process.env.DSH_DIST && fs.existsSync(path.join(process.env.DSH_DIST, 'index.html'))) {
    return process.env.DSH_DIST;
  }
  try {
    const g = execSync('npm root -g', { encoding: 'utf8' }).trim();
    const candidates = [
      path.join(g, '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-web-frontend', 'dist'),
      path.join(g, '@deepseek-ai', 'dsh', 'dist'),
      path.join(g, '@deepseek-ai', 'dsh-web-frontend', 'dist')
    ];
    for (const c of candidates) {
      if (fs.existsSync(path.join(c, 'index.html'))) return c;
    }
    console.error('! 在全局 node_modules 里没找到 dsh 的 dist（尝试了 ' + candidates.length + ' 个候选路径）。');
  } catch (e) {
    console.error('! 无法执行 npm root -g（' + e.message + '）。');
  }
  console.error('! 请手动指定 dist 路径：node install.js <dist路径>');
  process.exit(1);
}

function versionOf(dist, file) {
  try {
    const st = fs.statSync(path.join(dist, 'assets', file));
    return '?v=' + Math.floor(st.mtimeMs / 1000);
  } catch (e) {
    return '';
  }
}

function checkCompat(dist) {
  // 从 dist 逐级向上找 package.json，读取 dsh-web-frontend 版本号
  let found = null;
  let up = path.resolve(dist);
  for (let i = 0; i < 4; i++) {
    up = path.dirname(up);
    try {
      const raw = fs.readFileSync(path.join(up, 'package.json'), 'utf8').replace(/^\uFEFF/, '');
      const j = JSON.parse(raw);
      if (j && j.version) { found = j.version; break; }
    } catch (e) { /* 继续向上找 */ }
  }
  if (found === EXPECT_VERSION) {
    ok('版本匹配：dsh-web-frontend ' + found + '，与本主题基于的版本一致。');
  } else {
    warn('版本提示：本主题基于 dsh-web-frontend ' + EXPECT_VERSION + '，当前安装的是 ' + (found || '未知') + '。');
    warn('主题选择器里的样式类名是构建产物，版本不同可能失效；若安装后界面没变毛玻璃，说明版本不配套。');
  }
}

function install(dist) {
  console.log('==> 安装，目标目录：' + dist);
  if (!fs.existsSync(path.join(dist, 'index.html'))) {
    console.error('! 错误：该目录里没有 index.html，不是有效的 dist。');
    process.exit(1);
  }

  // 1) 复制主题文件
  const assets = path.join(dist, 'assets');
  fs.mkdirSync(assets, { recursive: true });
  [CSS_FILE, JS_FILE].forEach(function (f) {
    const src = path.join(HERE, f);
    if (!fs.existsSync(src)) {
      console.error('! 缺少主题文件：' + src + '（请把 install.js 与两个主题文件放在同一文件夹）');
      process.exit(1);
    }
    fs.copyFileSync(src, path.join(assets, f));
    ok('已复制 ' + f + ' -> assets/' + f);
  });

  // 2) 注入 index.html 标签（幂等，重复执行只刷新版本号）
  const htmlPath = path.join(dist, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  const cssTag = '<link rel="stylesheet" href="/assets/glass-theme.css' + versionOf(dist, CSS_FILE) + '">';
  const jsTag = '<script src="/assets/background-picker.js' + versionOf(dist, JS_FILE) + '" defer></script>';
  let changed = false;

  if (CSS_RE.test(html)) {
    html = html.replace(CSS_RE, cssTag);
    changed = true;
    ok('index.html 已有主题 CSS 引用，已刷新缓存版本号。');
  } else if (html.indexOf('</head>') !== -1) {
    html = html.replace('</head>', '    ' + cssTag + '\n  </head>');
    changed = true;
    ok('已注入主题 CSS 引用。');
  } else {
    html += '\n' + cssTag + '\n';
    changed = true;
    ok('已注入主题 CSS 引用（未找到 </head>，追加到文件末尾）。');
  }

  if (JS_RE.test(html)) {
    html = html.replace(JS_RE, jsTag);
    changed = true;
    ok('index.html 已有主题 JS 引用，已刷新缓存版本号。');
  } else if (html.indexOf('</body>') !== -1) {
    html = html.replace('</body>', '    ' + jsTag + '\n  </body>');
    changed = true;
    ok('已注入主题 JS 引用。');
  } else {
    html += '\n' + jsTag + '\n';
    changed = true;
    ok('已注入主题 JS 引用（未找到 </body>，追加到文件末尾）。');
  }

  if (changed) fs.writeFileSync(htmlPath, html, 'utf8');
  checkCompat(dist);
  console.log('==> 完成！重启 DSH，然后浏览器强制刷新（Ctrl+Shift+R）即可看到毛玻璃主题。');
}

function uninstall(dist) {
  console.log('==> 卸载，目标目录：' + dist);
  const htmlPath = path.join(dist, 'index.html');
  let html = '';
  try { html = fs.readFileSync(htmlPath, 'utf8'); } catch (e) { /* 文件不存在 */ }
  const before = html;
  html = html.replace(CSS_RE, '').replace(JS_RE, '');
  if (html !== before) {
    fs.writeFileSync(htmlPath, html, 'utf8');
    ok('已移除 index.html 中的主题标签。');
  } else {
    warn('index.html 中没有发现主题标签。');
  }
  [CSS_FILE, JS_FILE].forEach(function (f) {
    const p = path.join(dist, 'assets', f);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
      ok('已删除 assets/' + f);
    }
  });
  console.log('==> 卸载完成。刷新浏览器即可恢复默认外观。');
}

function check(dist) {
  console.log('==> 检查，目标目录：' + dist);
  let html = '';
  try { html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8'); } catch (e) { /* 文件不存在 */ }
  ok('index.html 存在：' + (html !== ''));
  ok('主题 CSS 引用：' + (CSS_RE.test(html) ? '已注入' : '未注入'));
  ok('主题 JS 引用：' + (JS_RE.test(html) ? '已注入' : '未注入'));
  [CSS_FILE, JS_FILE].forEach(function (f) {
    ok('assets/' + f + '：' + (fs.existsSync(path.join(dist, 'assets', f)) ? '存在' : '不存在'));
  });
  checkCompat(dist);
}

const arg = process.argv[2] || '';
if (arg === '--uninstall') {
  uninstall(findDist(process.argv[3]));
} else if (arg === '--check') {
  check(findDist(process.argv[3]));
} else {
  install(findDist(arg));
}
