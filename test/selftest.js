// Self-test for the letter tool (Node, no deps, NO code execution): `node test/selftest.js`.
// Verifies the letter composition and the security/voice invariants from CLAUDE.md by
// reading index.html as text. This is the repo's gate (there is no CI); see docs/overnight-coder.md.
'use strict';
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
// index.html with /* */ block comments stripped, so content checks validate LIVE code, not
// the preserved PHASE 2 comment (which contains the original issue text verbatim).
const htmlNB = html.replace(/\/\*[\s\S]*?\*\//g, '');

let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log('  ok    ' + name); }
  else { fail++; console.log('  FAIL  ' + name); }
}

// --- Composition: single fixed letter, no rotation (Trisha, 2026-08-24) ---
ok('LETTER_SUBJECT and LETTER_TEXT are defined',
   /var LETTER_SUBJECT\s*=/.test(htmlNB) && /var LETTER_TEXT\s*=/.test(htmlNB));
ok('no rotation/issue-picker identifiers remain live',
   !/\b(OPEN|FIRE|ISSUES|applyRotation|initialRotation|shuffleRotation|curRot)\b/.test(htmlNB));

// --- Paragraph content (traceable-to-record anchors; letter rewritten 2026-12-05) ---
ok('leads with: a count of violation notices does not measure compliance',
   html.includes('A count of violation notices does not measure compliance'));
ok('quotes the Nov 6, 2026 AG office letter verbatim (5.12 noncompliance + monitoring results)',
   html.includes('November 6, 2026') &&
   html.includes('EGLE is aware that Arbor Hills has not obtained compliance with Paragraph 5.12') &&
   html.includes('EGLE uses the monitoring results that record methane exceedances to track and document'));
ok('opens the methane facts with GMW-15R2, 82.9% on June 12, 2026',
   html.includes('GMW-15R2, methane read 82.9% on June 12, 2026'));
ok('uses the sideways-under-Napier wording, never "boundary probe"',
   html.includes('moved sideways underground, under Napier Road, into the soil across the street') &&
   !/boundary probe/i.test(htmlNB));
ok('names the untreated passive vents and the TGP-18D chloroform result',
   html.includes('two passive vents') && html.includes('chloroform at about 70 times'));
ok('cites TGP-17D 24.9% and the public-data ask',
   html.includes('24.9% methane on September 29') && html.includes('posted publicly within days'));
ok('names both elementary schools with the 852 headcount',
   html.includes('852 children attend Salem Elementary and Ridge Wood Elementary'));
ok('names the minimum siting criteria lever and MCL 324.11585',
   html.includes('minimum siting criteria') && html.includes('MCL 324.11585'));
ok('links the fact check, proposed-protections page and the minimum-criteria brief',
   html.includes('https://arborhillsmonitor.org/fact-check-2026-11-18-mmpc/') &&
   html.includes('https://policy.arborhillsmonitor.org/proposed-protections/') &&
   html.includes('https://policy.arborhillsmonitor.org/mmp-minimum-criteria-brief.html'));
ok('no stale "December 9 plan vote" claim', !/December 9/.test(html));

// --- Loader: the single letter is wired at load ---
ok('loadLetter() sets subject + boiler from the fixed constants',
   /function loadLetter\(\)\{[\s\S]*?LETTER_SUBJECT[\s\S]*?LETTER_TEXT[\s\S]*?\}/.test(htmlNB));
ok('loadLetter is called at load', /\bloadLetter\(\);/.test(htmlNB));
ok('no shuffle control remains', !/btn-shuffle/.test(html));

// --- Security invariants (CLAUDE.md) ---
ok('compose URLs encodeURIComponent the subject and body',
   html.includes('encodeURIComponent(subject())') && html.includes('encodeURIComponent(body())'));
ok('no innerHTML assignment anywhere', !/\.innerHTML\s*=/.test(html));
ok('no insertAdjacentHTML / document.write', !/insertAdjacentHTML|document\.write/.test(html));
ok('DOM text set via textContent (not raw HTML)', /\.textContent\s*=/.test(html));

// --- Voice: no em-dash in user-visible text (block comments already stripped; drop // lines too) ---
const visibleEmDash = htmlNB.split('\n').some(l => /—|&mdash;/.test(l) && !/^\s*\/\//.test(l));
ok('no em-dash in user-visible text', !visibleEmDash);

// --- Signup is empty (dormant) or a valid https Google Form URL; email field was removed ---
ok('SIGNUP_FORM_URL is empty or a valid https Google Form URL',
   /var SIGNUP_FORM_URL = "(|https:\/\/(forms\.gle|docs\.google\.com\/forms)\/[^"]+)";/.test(html));
ok('the unused "Your email" field is gone', !/id="email"/.test(html));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
