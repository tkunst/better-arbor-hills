// Capacity page check (Node, no deps): `node test/capacity-simple.test.js`.
// The page was built and refuted in Lotext (documents/arbor-hills/draft/capacity-simple-alternatives-2026-11-09, alt-A,
// refutation rounds 1-4). This test pins what must not drift on the public copy.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const MODEL_SHA = 'b2089218df04a6b8fee47faa296d82d363ca563c6990933a36e0d7f0fae41798';
const page = fs.readFileSync(path.join(__dirname, '..', 'capacity', 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (name, c) => { if (c) pass++; else { fail++; console.log('  FAIL  ' + name); } };
const block = id => { const m = page.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)<\\/script>')); return m && m[1]; };

// 1. The reviewed model block, byte for byte.
const ms = page.indexOf('<script id="model">'), me = page.indexOf('</script>', ms) + '</script>'.length;
ok('model block sha256 is the reviewed b2089218', crypto.createHash('sha256').update(page.slice(ms, me)).digest('hex') === MODEL_SHA);

// 2. The Nov 7 reproduction (52 miles, no expansion): 16.2 years, FY2036, FY2042. Today now includes the
//    Pine Tree Acres expansion (Naud Dec 9 deck, Trisha 12/14) and the page opens on SEMCOG: 19.8 years.
const ctx = {module: {exports: {}}, Math, JSON}; vm.createContext(ctx);
vm.runInContext(block('model'), ctx); vm.runInContext(block('simple'), ctx);
const S = ctx.module.exports.simple;
const noPta = S.simpleState('A'); noPta.pta = false; const a = S.answers(noPta);
ok('52 miles, no expansion = 16.2 years', a.left.toFixed(1) === '16.2');
ok('52 miles, no expansion falls below 5.5 years in FY2036', a.below === 2036);
ok('52 miles, no expansion runs out in FY2042', a.full === 2042);
const sem = S.simpleState('A'); sem.miles = 'semcog';
ok('Today includes the expansion', sem.pta === true);
ok('Today, SEMCOG = 19.8 years', S.answers(sem).left.toFixed(1) === '19.8');
const r35 = S.simpleState('A'); r35.miles = 35; r35.pta = false;
const r35on = S.simpleState('A'); r35on.miles = 35;
ok('expansion ignored at 35 miles', S.answers(r35).left === S.answers(r35on).left);
ok('page opens on Today at SEMCOG', /var state = simpleState\('A'\); state\.miles = 'semcog';/.test(page));
ok('no Pine Tree Acres preset button', !/data-p="C"/.test(page));

// 3. Publication hygiene.
ok('no draft banner', !/class="draft">/.test(page));
ok('legal footer present', /<footer class="legal-footer"/.test(page));
ok('no em or en dashes', !/[–—]/.test(page));
// The only allowed external script is the policy site's Cloudflare Web Analytics
// beacon (Trisha 11/12; same snippet and token as the other policy pages).
const BEACON = /<script type='module' src='https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js' data-cf-beacon='\{"token": "e2f695d2d7d14823ae0e87745a56a750"\}'><\/script>/;
const withoutBeacon = page.replace(BEACON, '');
ok('self-contained: no external scripts or stylesheets (except the analytics beacon)',
  !/<script[^>]+src=|<link[^>]+stylesheet/i.test(withoutBeacon));

console.log((fail ? 'FAIL' : 'PASS') + ': ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
