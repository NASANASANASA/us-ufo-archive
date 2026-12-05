# Search Console review — December 3, 2026

## Observed reports

The domain property `sc-domain:uap-archives.org` was inspected in the signed-in Chrome session. Report dates differ; these are Google's delayed reports, not live counts of the website.

- Page indexing, updated November 27: 1,040 indexed; 5,046 excluded. Reasons: 4,391 discovered but not indexed, 297 crawled but not indexed, 353 not found, four redirects, and one alternate canonical.
- Web text search, November 3–30: 25 clicks, 77 impressions, 32.5% CTR, average position 7.6. The three-month view showed 28 clicks and 157 impressions; the small sample does not support reliable ranking forecasts.
- Main sitemap: successful, last read November 28, 6,865 discovered pages. Video sitemap: successful, last read December 1, 1,781 pages/videos.
- Video indexing, updated November 30: 27 indexed; 308 excluded because Google did not classify their pages as watch pages. Comparing all exported examples with the current website identified 237 actual video records and 71 other record types. This is separate from normal page indexing and valid VideoObject markup. Do not label all 308 exclusions as broken video files or mark the entire group fixed.
- Video structured data, updated December 1: the missing-thumbnail validation passed November 21. Its remaining example was the English PR055 page last crawled November 17. Both uploadDate warnings pointed to that same historical crawl. The live page now contains the local thumbnail and `2026-05-22T07:30:00-04:00`. Both date-warning validations were requested and visibly showed started on December 3; this is not a completed validation.
- HTTPS, updated December 2: zero non-HTTPS issues; Google reported no issues during the past 90 days.

The latest 353 not-found examples are preserved in `search-console-404-2026-12-03.json`. Every URL was checked against the production website: all 353 returned HTTP 200 with the existing immediate meta refresh to the exact correct archive/filter target. These are not HTTP 301 redirects. Their November crawl dates precede or coincide with the earlier deployment; the ongoing November 20 validation must not be described as completed.

The 297 crawled examples are preserved in `search-console-crawled-2026-12-03.json`: 204 are record pages and 93 are historical index URLs already covered by redirects. Normal exclusion of those redirected URLs should not be treated as failure to index current records.

URL Inspection of `/zh-Hans/archive-text/` showed discovered but not indexed, no previous crawl, and no detected referring page. The directory was present in the sitemap, but its previous homepage entry disappeared after interactive initialization.

## Implemented changes

- Corrected an actual localization bug: structured summaries in Portuguese, French, German, Russian, Korean, and Arabic fell through to Simplified Chinese. All 521 records in each of those six languages now use their own language, covering 3,126 pages. Missing future language implementations now fail the build instead of silently emitting Chinese.
- Added a permanent same-language link to the complete archive in every generated page footer. Visitors and crawlers can reach all 521 records through HTML anchors without loading JavaScript data or triggering a failed-load fallback.
- Organized each of the 13 complete archive directories into eight release sections with direct fragment links, record counts, and file types. Added CollectionPage/ItemList and breadcrumb metadata consistent with the visible directory.
- Retained the requested record-page media layout and official descriptions, dates, media URLs, and download destinations.

Validation is implemented by `scripts/check-search-console-repairs.py` alongside the existing link, network-loading, relation, media-schema, download, and language checks. Improving internal discovery and language consistency does not guarantee Google's indexing decisions or an immediate report update.

References: [crawlable HTML links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [video indexing](https://developers.google.com/search/docs/appearance/video).

## Completion after interruption — December 5

The website change was deployed as commit `374e1861e071fa7f4002cfbfe84d1fbe88b9e0de`. GitHub Pages reported the deployment built successfully. A production comparison checked 37 resources byte for byte against the validated local files: all 13 homepages, all 13 complete directories, six corrected-language record samples, both sitemaps, stylesheet, data version, and PR055.

On December 5, Search Console accepted the main sitemap resubmission and displayed the submission date as December 5. URL Inspection accepted the indexing request for `/zh-Hans/archive-text/` and confirmed that it was added to the priority crawl queue. These confirmations do not mean the directory is already indexed. The unchanged video sitemap remained successful, with a December 1 last-read date.

A fresh page report still showed the November 27 figures above. The updated 28-day web text performance period, November 5–December 2, showed 26 clicks, 84 impressions, 31% CTR, and average position 9.3. This overlaps the earlier window and must not be presented as a measured effect of the changes.
