# Incremental Emissions (committee tool)

`incremental-emissions/index.html`: a single self-contained page (no build step, no server, no external scripts except the Cloudflare analytics beacon) that puts the extra trucking after Arbor Hills closes beside the methane the proposed landfill north of Six Mile Road would release, year by year, with every assumption on the page and changeable. Sibling of `capacity/` (Landfill Space Left) and built on its CSS tokens, layout grammar, print stylesheet, dark mode and legal footer.

**Status: internal review draft.** The page carries the draft banner. It has not been through the project's refutation gate. Do not link it from `materials.html` or the Monitor until it has.

## What the page does

User picks (steps 1 to 3): landfill size (GFL filed 20.6M CY; A.1/A.2/B.1/B.2 upper-bound footprints 47.2/50.1/63.4/79.3M CY; Washtenaw-sized 10 or 20 years of 450,142 t/yr), opening year 2029 to 2032, whose waste (all Arbor Hills customers 1,938,469 t/yr or Washtenaw only), growth -2/0/+2%, tons per CY paired with MSW share (1.01/37%, 1.31/46.3%, 1.66/39%), gas model (EGLE LandGEM; GFL GHGRP x1.20 / x1.37; HH-1 modified bulk; two labelled bounds), capture 60 to 95% (presets 69.84, 75, 80.87, 85, 95; the on-hold 72.9% is not offered), oxidation 10/25%, collection end (never / federal removal test / 30 years after closure), GWP 28/84, NMOC 403/550/2,400 ppmv, closure scenario S1/S2/S3, Q1 placement variant (added-only / capacity-proportional / nearest net), payload 18 to 23 t, 5 to 6 mpg, horizon (FY2039 / FY2050 / lifetime) and an optional carry-forward of FY2039 trucking.

It shows (steps 4 to 7): four pinned tiles, a plain-English readout, an SVG chart by year, the per-ton table (same horizon, same GWP), the year-by-year comparison with cumulative row, three CSV downloads, the Q2 municipality x closure-event table and Q1 origin table for any FY2027 to FY2039, the closure sequence for the scenario, the landfill's gas every year (CH4 generated / captured / emitted, CO2e, NMOC, biogenic CO2 reported not counted), the 11 committee decisions with the live setting, and the big-levers table computed live from the current settings. "Save results and assumptions to PDF" prints settings, results, per-ton, year-by-year, closure sequence, decisions, levers and the How-this-works bullets.

The framing box ("Read this first": landfill methane is where the gas comes out, not whether; the incremental effect is the trucking plus or minus capture and collection-duration differences that the page does not estimate) sits at the top of step 4 and is reproduced in the PDF.

## Data provenance

All inputs come from the internal analysis folder `Lotext/documents/arbor-hills/analysis/haul-miles-after-closure-2026-12-02/` (not public; the page cites only the public sources behind it):

| Page constant | Built from | Notes |
|---|---|---|
| `Q1` (644 rows: scenario x year x origin) | `results/q1-arbor-hills-intake-incremental-miles.csv`, `waste_type=all`, `row_type=origin`, variants `nearest` and `proportional`, years with tons > 0 | per row: tons, miles to Arbor Hills, nearest-open miles new / incremental ton-miles / gross added ton-miles / destination, capacity-proportional miles new / incremental ton-miles / destination. MCW-only and `nearest_wmuni` rows are not embedded. |
| `Q2` (665 rows: scenario x year x municipality x closed destination) | `results/q2-washtenaw-incremental-miles.csv`, `waste_type=all`, `split=b_proximity`, `row_type=municipality_event` | split (a) population and MCW-only rows are not embedded. |
| `AHOPEN`, `WMOPEN` | `results/summary-by-year.csv` | open fraction per scenario-year. |
| `CLOSE` | `data/closure-sequence-by-scenario.csv` + `data/landfills.csv` | closure year and open fraction in that year for the 20 landfills, per scenario. |
| Gas model constants | `data/build_emissions.py` (ported to JS as `M`) and `data/emissions-parameters.csv` | LandGEM slice convention, HH-1, capture cases, oxidation, DE 0.99, NMOC 403 ppmv / 98% control, NSPS 34 Mg, GWP 28/84, trucking factor 10.21 x 2 / (mpg x payload). |
| `EXPECT` | `data/new-landfill-emissions.csv` (case `gfl_filed\|egle\|c75\|ox10`, 2030 to 2039) and `results/emissions-comparison.md` (S1 2030 to 2039 trucking totals) | self-test targets. |

Ton-miles are embedded as one-way incremental ton-miles so payload and mpg apply at run time. Truck miles shown are round trip = 2 x ton-miles / payload. The build script that produced the data block lives in the session scratchpad (`build_data.py`); re-running it against the analysis folder reproduces `<script id="data">` byte for byte apart from the comment lines.

## Validation (2026-12-02)

Node harness over the extracted `data` + `model` scripts (not committed; the page has the same self-test in `page.js`, console only, result in `window.IE_SELFTEST`):

- **Default case `gfl_filed|egle|c75|ox10`, CO2e (GWP100) every year 2030 to 2039: exact match to `new-landfill-emissions.csv`** (0.000% every year; 13,894.5 / 27,244.3 / 40,070.5 / 52,393.9 / 64,234.0 / 75,609.9 / 86,539.7 / 97,041.0 / 107,130.5 t for 2031 to 2039; 2030 = 0). NMOC and biogenic CO2 columns match to the CSV's 0.1 t rounding.
- **All 84 `|egle|` capacity x capture x oxidation cases in the CSV, every year (12,300 case-years): worst relative difference 0.049%** on any value above 100 t (CSV rounding).
- Windows and sensitivities: 2030 to 2039 default 564,158 t (CSV 564,158.3); c70 675,592; c95/ox25 114,045; GWP20 1,692,475; open-2032 359,987; HH-1 modified bulk 1,195,926; wash10 131,006; NSPS lifetime 8,398,756 and post-30 8,257,448 (both through the CSV's last year, 2160; shut-off 2072); A1 lifetime 11,242,838. All within 0.001%.
- Lifetime default: 4,897,409 t through 2160 (= CSV, which stops where generation falls below 1% of peak) and 4,932,975 t through 2300 (= EMISSIONS-NOTES' 4.93 Mt). The page uses the full sum (through 2300 or later) for "lifetime".
- **S1 trucking CO2, 2030 to 2039 cumulative (t CO2), page vs `emissions-comparison.md`:** Q2 AH+WM **13,674 vs 13,676** (0.012%); Q2 all events **15,071 vs 15,072**; Q1 added-only **59,185 vs 59,190**; Q1 capacity-proportional **169,617 vs 169,632** (0.009%). The differences come from the comparison script's rounded factor (0.1727) against the page's exact 10.21 x 2 / (5.5 x 21.5) = 0.17268, and from the summary CSV's rounded miles-per-ton. Pass at the 0.5% tolerance; no fudging.
- **Default view reproduces the README headline:** S1, GFL filed design, GWP100, through FY2039: landfill 564,158 t CO2e; Q2 AH+WM 13,674 t; per ton 0.66 kg (+3.83 mi) vs 29.1 kg in-window and 182.8 kg lifetime; breakeven 1,059 extra one-way miles. Big-levers table reproduces EMISSIONS-NOTES (183 to 548 GWP; 219 to 43 capture; 183 to 316 / 311 collection; 146 / 154 density pairs).
- Headless Chrome (separate profile, no window) rendered the default page and five setting variants (lifetime + NSPS + carry; S2 + proportional + 2050 + GWP84; S3 + net + wash10 + 2032 + HH-1 + 25% + 69.84%; B2 + post-30 + 1.66 + growth + 2,400 ppmv + 18 t / 5 mpg; A1 + Washtenaw waste + 2029 + AP-42 bound + 95%) with no console errors; self-test passed in each.
- Static checks: em-dash count 0 (grep for the U+2014 character and for `&mdash;`); HTML tag balance OK; `node --check` on each of the three scripts OK; `node test/footer-check.js` 152 passed; `node test/page-rules.test.js` and `node test/meeting-card.test.js` unchanged (this page is not in their page lists but follows the rules: referrer meta, one h1, no em-dash, no mailto, no first-person pronouns).
- Words checked absent from the page: "expansion", "consultant", the consultant's name, "we", "our". No other landfill's capture performance is named or compared. The 72.9% on-hold capture figure does not appear.

Not done: a real-browser acceptance walk-through by a person (sliders, PDF save, CSV downloads, dark mode toggle) and the Step 5/6 subagent reviews from `docs/overnight-coder.md`.

## Design notes

- Horizons: routing results end at FY2039. For FY2050 and lifetime, the trucking column stops at FY2039 unless "carry forward" is checked, in which case FY2039 is repeated through FY2050 or, for lifetime, through the landfill's last filling year. Stated on the page and in the year-by-year table.
- Q1 per-ton for "added hauls only" averages over the origins whose haul gets longer (not over all tons); net and proportional average over all tons. The per-ton table says which.
- Washtenaw-sized landfills are set in tons (4.5M / 9.0M), as in `build_emissions.py`, so the tons-per-CY control changes only the MSW share for them. Any size can be paired with either waste stream; the fill hint shows the consequence (for example, Washtenaw's waste alone fills the filed design in 60 years).
- The capture-vs-basis consistency note (69.84% is captured gas over EGLE's LandGEM) appears when 69.84% is paired with a non-EGLE model.
- S2 and S3 keep Arbor Hills open for part of FY2031; the year-by-year table shows the partial fraction in the closures column and step 5 reports the open fraction.

## Open questions

1. Should the two "bound only" gas-model options (HH-1 bulk on all tons, AP-42 on all tons) be offered at all, or only mentioned in the notes? They are labelled as beyond GFL's own filings.
2. Carry-forward of FY2039 trucking for the lifetime horizon runs through the landfill's last filling year. Is that the right convention, or should the lifetime horizon show trucking through FY2039 only?
3. The routing analysis's truck-mile tables use 21 t; the emissions comparison uses 21.5 t. The page uses one payload for both (default 21.5 t), so its truck-mile columns are 2.4% below the analysis README's tables at the default. Should the default be 21 t to match the routing tables, or should the README's truck-mile tables be re-cut at 21.5 t?
4. Pine Tree Acres' county-approved expansion is not in any scenario here (the closure analysis treats it as a toggle only). The capacity tool offers it; should this page?
5. The page is not linked from `materials.html`; add the link only after the refutation gate.

## Rebuild

Edit `index.html` directly (the data block is generated; if the analysis folder changes, regenerate the three `var` groups with the build script and replace `<script id="data">`). Gate before merging: `node test/footer-check.js`, an em-dash grep (U+2014) over `incremental-emissions/index.html` must return 0, open the page and confirm the console line `Incremental Emissions self-test: pass`.
