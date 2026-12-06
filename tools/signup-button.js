// Sign-up button on every content page (Node, no deps).
//
//   node tools/signup-button.js          write or refresh the button block in every page
//   node tools/signup-button.js --check  exit 1 if any page is missing it or out of date
//   node tools/signup-button.js --link wave1-orgs   print a prefilled link for a mailing or post
//
// Configured in ONE place, signup.json (url, source_entry, source_prefix, lead, label).
// Every page's link prefills the form's "Where did you find this form?" question with
// `policy:<page path>` (Google Forms prefilled links: ?usp=pp_url&entry.N=value), so a
// sign-up can be traced to the page it came from; --link makes the same kind of link for
// a wave or an email (source = whatever you pass). Trisha, 2026-12-05: the
// "Volunteer or get updates" button goes on every page of this site (the Monitor carries
// its own copy on the homepage and the visualizations). The block is written between
// <!-- signup:start --> and <!-- signup:end -->, right after the first <div class="wrap">
// (or <main>, or <body> when a page has neither), so a page needs no CSS change: the
// block is fully inline-styled and reads in light and dark mode. Redirect stubs
// (<meta http-equiv="refresh">) are skipped. The arrow sits in an aria-hidden span and
// the text has no pronoun, so test/page-rules.test.js stays green.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CONFIG = path.join(ROOT, 'signup.json');
const START = '<!-- signup:start -->';
const END = '<!-- signup:end -->';
const SKIP_DIRS = new Set(['.git', 'node_modules', 'test', 'tools', 'docs', 'img', 'handouts']);

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadConfig() {
  const cfg = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  for (const k of ['url', 'source_entry', 'source_prefix', 'lead', 'label']) {
    if (typeof cfg[k] !== 'string' || !cfg[k].trim()) throw new Error('signup.json: missing ' + k);
  }
  if (!/^https:\/\//.test(cfg.url)) throw new Error('signup.json: url must be https');
  if (!/^entry\.\d+$/.test(cfg.source_entry)) throw new Error('signup.json: source_entry must look like entry.123');
  if (/—/.test(cfg.lead + cfg.label)) throw new Error('signup.json: no em-dashes');
  return cfg;
}

// The block. Inline styles only, so it drops into any page unchanged. The tint is the
// site's orange at low alpha (reads on light and dark backgrounds); the button is the
// same orange with near-black text (contrast about 8:1).
// The form link with the source prefilled. `source` is free text (a page path or a wave
// name); it is URL-encoded, and the value lands in the form's source question.
function formLink(cfg, source) {
  return cfg.url + '?usp=pp_url&' + cfg.source_entry + '=' + encodeURIComponent(source);
}

function render(cfg, source) {
  const bar = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;'
    + 'gap:8px 16px;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;'
    + 'font-size:.9rem;line-height:1.5;padding:.55rem .9rem;border-radius:8px;margin:0 0 1rem;'
    + 'background:rgba(240,147,43,.14)';
  const btn = 'display:inline-flex;align-items:center;gap:.3rem;min-height:44px;padding:0 1rem;'
    + 'border-radius:8px;background:#f0932b;color:#1a1a1a;font-weight:700;text-decoration:none;'
    + 'white-space:nowrap';
  return START + '\n'
    + '<div class="signup-bar" style="' + bar + '"><span>' + esc(cfg.lead) + '</span>'
    + '<a href="' + esc(formLink(cfg, source)) + '" target="_blank" rel="noopener noreferrer" style="' + btn + '">'
    + esc(cfg.label) + ' <span aria-hidden="true">&rarr;</span></a></div>\n'
    + END;
}

function isStub(html) {
  return /<meta\s+http-equiv=["']refresh["']/i.test(html);
}

// Every .html under the repo root that is not a redirect stub, as repo-relative paths.
function contentPages() {
  const out = [];
  (function walk(dir) {
    for (const name of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, name);
      const st = fs.statSync(full);
      if (st.isDirectory()) { if (!SKIP_DIRS.has(name)) walk(full); continue; }
      if (!name.endsWith('.html')) continue;
      if (isStub(fs.readFileSync(full, 'utf8'))) continue;
      out.push(path.relative(ROOT, full).split(path.sep).join('/'));
    }
  })(ROOT);
  return out;
}

// Where the block goes when a page does not have one yet: the end of the line holding
// the first <div class="wrap">, else the first <main>, else the <body> tag.
function insertionPoint(html) {
  for (const re of [/<div class="wrap"[^>]*>[^\n]*\n/, /<main[^>]*>[^\n]*\n/, /<body[^>]*>[^\n]*\n/]) {
    const m = re.exec(html);
    if (m) return m.index + m[0].length;
  }
  throw new Error('no <div class="wrap">, <main> or <body> to anchor the sign-up block');
}

function apply(html, block) {
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a !== -1 && b !== -1 && b > a) {
    if (html.indexOf(START, a + 1) !== -1) throw new Error('more than one sign-up block');
    return html.slice(0, a) + block + html.slice(b + END.length);
  }
  if (a !== -1 || b !== -1) throw new Error('unpaired sign-up markers');
  const at = insertionPoint(html);
  return html.slice(0, at) + block + '\n' + html.slice(at);
}

// A page's source value: the prefix + its path without index.html ("policy:capacity/").
function pageSource(cfg, rel) {
  return cfg.source_prefix + rel.replace(/(^|\/)index\.html$/, '$1');
}

function main(argv) {
  const check = argv.includes('--check');
  const cfg = loadConfig();
  const linkAt = argv.indexOf('--link');
  if (linkAt !== -1) {
    const source = argv[linkAt + 1];
    if (!source) throw new Error('--link needs a source name, e.g. --link wave1-orgs');
    console.log(formLink(cfg, source));
    return 0;
  }
  let stale = 0;
  for (const rel of contentPages()) {
    const full = path.join(ROOT, rel);
    const html = fs.readFileSync(full, 'utf8');
    const next = apply(html, render(cfg, pageSource(cfg, rel)));
    if (next === html) continue;
    if (check) { stale++; console.log('  OUT OF DATE  ' + rel); continue; }
    fs.writeFileSync(full, next);
    console.log('  wrote  ' + rel);
  }
  if (check) {
    console.log(stale ? 'signup-button: ' + stale + ' page(s) out of date' : 'signup-button: every page current');
    return stale ? 1 : 0;
  }
  return 0;
}

module.exports = { render, apply, contentPages, insertionPoint, isStub, loadConfig, formLink, pageSource, START, END };

if (require.main === module) process.exit(main(process.argv.slice(2)));
