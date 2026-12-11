# Ordinary page indexing pilot — December 10, 2026

## Evidence and fixed cohort

The latest fully loaded Search Console page report was updated December 7: 956 indexed and 6,362 excluded URLs. Exclusions comprised 5,620 discovered but not indexed, 384 crawled but not indexed, 353 historical not-found examples, four redirects, and one alternate canonical. The earlier November 30 report briefly displayed while the browser refreshed; it is not the baseline for this pilot.

The exported 384 crawled examples are preserved in `search-console-crawled-2026-12-10.json`. Of these, 289 are record URLs, 94 are historical index URLs already covered by redirects, and one is the Arabic contact page. The original December 3 export contained 204 record URLs; the cohort was updated to the newer report rather than assuming all previous examples still had the same status.

`assets/indexing-pilot-2026-12-10.json` fixes 20 representative record URLs across nine available languages and all four media types. Selection includes one per language/type and then examples with short descriptions. Short text is a sampling criterion, not a diagnosis of why Google excluded a page.

All 20 public pages returned HTTP 200, declared self-canonical URLs, included all language alternates and the correct x-default, appeared in the sitemap, permitted indexing, and contained record descriptions. The before-change public HTML audit is preserved in `indexing-pilot-2026-12-10-before.json`.

Four Google URL Inspection observations are recorded separately in `indexing-pilot-2026-12-10-google.json`. Japanese, Portuguese, and Spanish examples showed successful mobile Googlebot fetches, allowed indexing, and Google's selected canonical matching the inspected URL. The English NASA example showed a successful fetch but no canonical/indexing-permission value in its historical report. Last-crawl dates ranged from July 28 to November 23. Cached crawled HTML was unavailable in these unindexed inspections; current public HTML must not be represented as Google's cached HTML.

No common robots/canonical exclusion was established. The data does not prove a specific Google quality assessment or explain every exclusion.

## Changes

- For the fixed 20 URLs, replaced generic search/heading descriptions with short, verbatim excerpts from each record's existing language description. Identifiers remain present, excerpts stop at paragraph boundaries, and no facts or padding are generated. The official full descriptions, timelines, dates, media sources, downloads, canonical URLs, and language alternate URLs are unchanged.
- Reused the already reviewed CIA-UAP-D027 Simplified and Traditional Chinese translation data as visible HTML on those two existing record URLs. Each includes all 11 pages in source order, page navigation, translation notices, notes explicitly separated from source text, the draft label, redactions, and the original struck-out sentence. Existing PDF downloads remain available.
- Added links from each Chinese CIA record's media actions to its own full-text section. Full text is server-rendered and readable without JavaScript; no duplicate translation URLs were created.
- Updated sitemap modification dates for the 22 pages with real content changes. Other page dates remain unchanged despite shared asset-version updates.

Validation: `check-indexing-content.js`, `check-indexing-pilot.py`, and `audit-indexing-pilot.py` passed checks for excerpts, escaping, page order, exact translation blocks/notes, original deleted text, canonical/language URLs, HTTP status, and unchanged original record/media content. Existing relation, official-download, media-schema, Dutch/Polish, loading, and service checks also passed. Both Chinese full-text reading sections were visually inspected in Chrome, including the Traditional Chinese page 9 deletion and constrained reading width.

## Deployment verification

Published commit `02304c67ba7c39f356e766e9e3644507880e3904`; GitHub Pages reported `built`. The interrupted session resumed on December 11 and verified all 22 changed pages, shared CSS, and sitemap against local bytes (24 resources), recorded in `indexing-pilot-2026-12-10-deployment.json`. The 20-page post-publication audit is saved in `indexing-pilot-2026-12-10-after.json`; all source hashes match regenerated local HTML and the official descriptions match the before-change audit. A query marker bypassed older CDN responses during deployment verification; canonical URLs remain unchanged.

On December 11, Search Console accepted indexing requests for both Chinese CIA-UAP-D027 pages and the Portuguese CIA-UAP-004 pilot page, explicitly confirming their addition to the priority crawl queue. The two Chinese URLs had been reported as unknown to Google; the Portuguese URL retained a July 28 crawl and a temporary sitemap-processing error in its historical inspection. The main sitemap was successfully resubmitted (submission date December 11); its last-read date still showed December 5, so new processing is not established. Results are saved in `indexing-pilot-2026-12-11-submissions.json`. Production Chinese full-text rendering was also verified in Chrome. No indexing increase has yet been measured.

This is a content/discovery experiment with a saved baseline. Neither a snippet update, valid markup, nor an accepted crawl request guarantees indexing. Indexing effects require a later Search Console comparison; no future monitoring schedule has been created.

References: [Google's snippet guidance](https://developers.google.com/search/docs/appearance/snippet), [canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [recrawl requests](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
