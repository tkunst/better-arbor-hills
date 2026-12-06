// Sign-up button gate (Node, no deps): `node test/signup-button.test.js`.
// Every content page (every .html that is not a redirect stub) carries exactly one
// sign-up block, the block matches signup.json as tools/signup-button.js renders it
// today, and the block obeys the page rules (arrow aria-hidden, no em-dash, https,
// noopener on the new-tab link). Trisha, 2026-12-05.
'use strict';
const fs = require('fs');
const path = require('path');
const sb = require('../tools/signup-button.js');

const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; } else { fail++; console.log('  FAIL  ' + name + (extra ? ': ' + extra : '')); }
}

const cfg = sb.loadConfig();
const pages = sb.contentPages();
const block = sb.render(cfg, sb.pageSource(cfg, 'materials.html'));

ok('at least 15 content pages found', pages.length >= 15, String(pages.length));
ok('redirect stubs are skipped', !pages.some((p) => /^(thermal-map|thermal-map-embed|wellfield-explorer)\//.test(p)),
  pages.filter((p) => /^(thermal-map|thermal-map-embed|wellfield-explorer)\//.test(p)).join(' '));
ok('the letter tool and the materials hub are content pages', pages.includes('index.html') && pages.includes('materials.html'));

ok('block links the configured form over https', block.includes('href="https://') && block.includes(cfg.url));
ok('block prefills the source question with the page', block.includes(cfg.source_entry + '=policy%3Amaterials.html'));
ok('pageSource drops index.html and keeps the folder', sb.pageSource(cfg, 'capacity/index.html') === 'policy:capacity/'
  && sb.pageSource(cfg, 'new-landfill/questions.html') === 'policy:new-landfill/questions.html');
ok('--link style source is URL-encoded', sb.formLink(cfg, 'wave 1/orgs').endsWith('=wave%201%2Forgs'));
ok('block opens in a new tab with noopener noreferrer', /target="_blank" rel="noopener noreferrer"/.test(block));
ok('block has the label and the lead', block.includes(cfg.label) && block.includes(cfg.lead));
ok('arrow is inside an aria-hidden span', /<span aria-hidden="true">&rarr;<\/span>/.test(block));
ok('no em-dash in the block', !/—|&mdash;/.test(block));
ok('no pronoun in the block text', !/\b(we|our|ours|us|i|me|my|mine|you|your|yours)\b/i.test(cfg.lead + ' ' + cfg.label));

for (const rel of pages) {
  const html = fs.readFileSync(path.join(root, rel), 'utf8');
  const starts = html.split(sb.START).length - 1;
  ok(rel + ': exactly one sign-up block', starts === 1, starts + ' found');
  ok(rel + ': block is current, with its own source', html.includes(sb.render(cfg, sb.pageSource(cfg, rel))));
  const bodyAt = html.search(/<body[^>]*>/);
  ok(rel + ': block sits in the body, before the first h1', bodyAt !== -1 && html.indexOf(sb.START) > bodyAt
    && html.indexOf(sb.START) < html.search(/<h1[\s>]/));
}

// Idempotent: applying the renderer to a current page changes nothing; applying it to a
// page with a stale block replaces only the block.
{
  const html = fs.readFileSync(path.join(root, 'materials.html'), 'utf8');
  ok('apply() is a no-op on a current page', sb.apply(html, block) === html);
  const stale = html.replace(cfg.label, 'Old label');
  ok('apply() refreshes a stale block', sb.apply(stale, block) === html);
  const bare = html.replace(block + '\n', '');
  ok('apply() inserts into a page without a block, in the same place', sb.apply(bare, block) === html);
  let threw = false;
  try { sb.apply(html + sb.START, block); } catch (e) { threw = true; }
  ok('apply() refuses a second block', threw);
}
ok('a redirect stub is detected', sb.isStub('<meta http-equiv="refresh" content="0; url=x">'));

console.log('signup-button: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
