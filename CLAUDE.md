# CLAUDE.md — better-arbor-hills

## What this is

The resident letter-writing tool for Arbor Hills advocacy: a static page
(`index.html`) that lets a Washtenaw County resident send a letter to the county
commissioners and state legislators from their own email account. Self-owned,
zero-backend, deployed by GitHub Pages from `main` at the repo root, live at
**<https://policy.arborhillsmonitor.org/>**.

## Relationship to `arbor-hills-monitor` (read this)

This repo is **advocacy**. The `arbor-hills-monitor` repo/site is a deliberately
**neutral, factual** regulatory monitor. They are, and stay, **separate repos and
separate sites** — never merge them. As of 2026-08-31 (Trisha's two-site ruling) they
are **transparently cross-linked**: the Monitor homepage carries ONE clearly-labeled,
disclosed "Public comments and policy materials" box pointing to this repo's
`materials.html`, and this repo carries a reciprocal disclosure pointing to the Monitor.
As of 2026-11-12 (design handoff, Credibility header) each site's top bar also carries
one labeled cross-site link (Monitor -> "Resident's policy site", policy -> "Arbor Hills
Monitor"). **Never** an advocacy CTA on the monitor, and never anything that blurs the
evidence/advocacy line. Asking for questions is not advocacy (Trisha, 2026-11-12): the
Monitor may carry an "Ask a data scientist" button, and each answer is posted on the
site it belongs on, factual answers on the Monitor and policy answers here.
A sign-up is not advocacy either (Trisha, 2026-12-05): the "Volunteer or get updates"
button (the kunst.trisha Google Form, `signup.json`) sits on every content page here, and
on the Monitor's homepage and its visualizations (thermal map, wellfield explorer, SEM
exceedance map; NOT `thermal-map-embed`, which third parties iframe).
Data visualizations (thermal map, wellfield explorer) now live on the **Monitor**
(`arbor-hills-monitor/site/`); this repo's old `thermal-map/`, `thermal-map-embed/`, and
`wellfield-explorer/` are redirects there.

## Architecture

The letter tool lives entirely in `index.html` — HTML, inline CSS, and vanilla JS. A
small companion `materials.html` hub (links the public comments, the SET brief, and this
tool; it is the target of the Monitor's cross-link box) follows the same rules. **No
build step, no bundler, no framework, no dependencies, no external scripts or CDNs** (one exception: the Cloudflare
Web Analytics beacon, see Forbidden below; pages must still work if it fails to load). Keep
every page fully self-contained so it works on any static host and can never break from a
third-party outage. If you add a JS self-test, it may live under `test/` and run with
plain Node.

## Tests / the gate (there is no CI)

This repo has no `pytest`, no GitHub Actions CI. The equivalent-strength gate is:

1. A **JS self-test** (Node, no deps) over the pure functions (letter composition, the
   rotation picker, the active-issue filter, a grep-style check for the security rules
   below). It must pass.
2. **Legal footer check:** `node test/footer-check.js` must pass. Every page (except the
   redirect stubs) carries the legal footer built from `footer-canonical.json`, a vendored
   copy of the Monitor's `footer/canonical-footer.json`; the `footer-drift` workflow also
   fails if the two copies differ (on PRs and monthly). New pages need the footer.
   `node test/signup-button.test.js` checks that every content page carries the one
   sign-up block from `signup.json` (rebuild every page with `node tools/signup-button.js`;
   `--check` is the gate; a new page gets its block from the same command). Each page's
   link prefills the form's source question with `policy:<page>`; `node tools/signup-button.js
   --link <name>` prints the same kind of link for a wave or mailing (added 2026-12-05).
   `node test/meeting-card.test.js` and `node test/page-rules.test.js` cover the
   meeting card and the `<span data-next-meeting>` date mentions (configured once in
   `meeting-card.json`, a list of meetings; rebuild every page with
   `node tools/meeting-card.js`) and the page rules on `materials.html` and
   `mmpc/index.html`.
3. A **manual browser acceptance checklist** (documented per change).
4. The **Step 5 independent subagent review** and **Step 6 security subagent review**
   on the diff (see `docs/overnight-coder.md`).
These five together are the gate; a green self-test alone is not enough to merge.

## Content rule (CRITICAL — letters go to elected officials under residents' names)

Every factual claim in a letter (number, date, well ID, temperature, dollar figure)
**must trace to the primary regulatory record.** Never invent, extrapolate, or "improve"
a fact. New facts come only from Trisha or from already-verified content already in the
repo. If you cannot point to a source for a claim, drop it and flag it — never guess.

## Voice

User-visible text (letters and UI) follows the Arbor Hills voice guide: **no em-dashes**
(use commas, periods, or `--`), advocate-not-adversary tone, every figure traceable to
the record, no time-bound news hooks that expire.

**Section 12 waters are streams, never drains.** Never suggest that any water body on GFL-owned land north of Six Mile Road in Section 12, Salem Township (county parcel A-01-12-400-011 and neighbors; Streams S1 and S2, its wetlands and ponds) is, or could be, a "drain" under the Drain Code: not as a claim, not as a question to an agency ("stream or a drain?"), not as a hedge. S1 and S2 are streams. Allowed: the proper names Johnson Drain / Johnson Intercounty Drain, the drainage board, and water that "drains to" somewhere. (Trisha, 2026-11-24; applies to the Monitor, the policy site and Lotext.) Also in our own voice, call that land "GFL-owned land north of Six Mile Road", never a "tract" or a "parcel" (it is several parcels); use those words only inside a quote from GFL or a record.

## Security (resident free-text flows into URLs and the on-screen preview)

- **Always** `encodeURIComponent` every value that enters a `mailto:`/compose URL.
- **Never** use `innerHTML` (or equivalent) with resident input — build DOM with
  `textContent`/`value`, as the file already does.
- **Never** send a resident's email, name, or address anywhere except their own outbound
  letter — and, only on an opt-in they themselves trigger, a form/endpoint Trisha owns.

## Signup / storage ownership

Any email-signup list, Google Form, or storage for this tool is owned by the
**`kunst.trisha@gmail.com`** Google account — not the daily-driver Gmail, not a
`@trishakunst.com` alias. Ships dormant (no URL) until Trisha provides it. The coder
never provisions a backend or holds a secret.

## Deploy

Push to `main` → GitHub Pages redeploys the repo root. Verify live with
`curl -s -o /dev/null -w "%{http_code}" https://policy.arborhillsmonitor.org/`
(expect 200). Nothing under `docs/` or this `CLAUDE.md` affects the served page.

## Thermal map + embed — RETIRED (redirect to the Monitor)

The thermal map now lives on **Arbor Hills Monitor**. `thermal-map/index.html` and
`thermal-map-embed/index.html` are canonical + meta-refresh **redirects** to
`https://arborhillsmonitor.org/thermal-map/` and `/thermal-map-embed/`; the local
Leaflet assets (`leaflet.*`, `parcels.js`, `spatial-data.js`, `images/`) were removed.
Edit and rebuild the map in the `arbor-hills-monitor` repo (`site/thermal-map/`), not
here. (The wellfield explorer moved the same way — see the Monitor's `site/`.)

## Forbidden

- No backend code, secrets, or credentials committed.
- No analytics, trackers, or external JS/CSS/fonts (self-contained only), with one
  exception (Trisha, 2026-11-12): the Cloudflare Web Analytics beacon (cookieless; the
  Cloudflare site labeled `tkunst.github.io`, token `e2f695d2…`) on every content page.
  No other analytics or external scripts.
- No committing resident data or any real PII.
- No touching `arbor-hills-monitor`, and no advocacy CTA added to the monitor site.
