// node tests/security.test.mjs で実行する
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const csp = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")).headers.flatMap((h) => h.headers).find((h) => h.key === "Content-Security-Policy").value;
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const meta = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
assert.equal(meta + "; frame-ancestors 'none'", csp, "index.html と vercel.json の CSP がずれている");
const connect = csp.match(/connect-src ([^;]+)/)[1];
// Service Worker が取りに行くフォントは connect-src で許可しないと、2回目の表示から消える
for (const host of ["https://fonts.googleapis.com", "https://fonts.gstatic.com"]) assert.ok(connect.includes(host), host);

assert.ok(connect.includes('https://api.mymemory.translated.net'));

// 連続日数は、保存データに何が入っていても数値になる
const src = html.match(/function getStreak\(\)\{[\s\S]*?\n\}/)[0];
const streak = (count) => new Function('localStorage', 'STREAK_KEY', 'todayStr', 'yesterdayStr', src + '; return getStreak().count;')(
  { getItem: () => JSON.stringify({ last: 'd', count }) }, 'k', () => 'd', () => 'y');
assert.equal(streak('<img src=x onerror=alert(1)>'), 0);
assert.equal(streak(7), 7);

// 保存データの値を、そのまま属性に書かない
assert.doesNotMatch(html, /(src|data-id)="\$\{[fw]\.\w+\}"/);

console.log('すべてのテストに通りました');
