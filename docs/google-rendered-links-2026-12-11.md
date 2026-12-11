# Google-rendered content and existing navigation links — December 11, 2026

The user authorized checking Google's actual page fetches and improving existing controls without changing page layout, styling values, visible text, selections or normal interaction.

## Live URL test

Search Console's live test for the Japanese DOW-UAP-D075 PDF record displayed test time December 11 at 20:44 (browser locale) and reported that the URL can be indexed. This is a live eligibility result, not an indexing result; the historical report remained crawled but not indexed with a November 23 crawl.

The tested-page HTML viewer was inspected directly. The head contained `lang="ja"`, the Japanese title and source-based description, the correct self-canonical, and matching language alternates. Searching the viewer for `static-record-description` exposed the actual body: the Japanese H1, full MISREP explanation, July 14, 2024 narrative, caution about subjective estimates, redaction notice and metadata were readable. These are observations of Google's live-fetched HTML, not a local HTTP response or Google's historical cached crawl. No common indexing blocker can be inferred from this one representative test.

The English NASA-UAP-D003 live test at 21:01 also reported indexable and HTTP 200. Its English title, self-canonical, language alternates, Gemini 7 description, historical date, location and metadata were readable in Google's tested HTML. Four of 32 resource failures were third-party advertising requests; no origin-resource failure or JavaScript console error was shown for that sample. The Japanese test had seven failures of 33 resources: six advertising resources and one unspecified `record-format.js` fetch failure. That script's public URL was separately verified as HTTP 200 with JavaScript content type; this does not prove why Google's one request failed.

The Simplified Chinese homepage live test at 21:02 returned HTTP 200 and indexable, but its tested HTML still contained the loading placeholder and empty carousel containers. The four failed resources were the origin's `archive-filters.js`, `db-data.js`, `site-services.js` and `site.js`, all reported as unspecified resource errors. No JavaScript console messages were shown. This established an actual rendering gap in that live test; it did not establish a persistent network failure or the cause of all unindexed pages.

## Existing navigation audit and change

The archive table already renders real record anchors; all 13 existing text directories link to their 521 detail pages, and the official related-record lists already use real links. Search/filter, pagination and previous/next carousel controls operate on the current page and remain buttons.

The carousel's release selectors, non-active preview cards and 40 navigation markers previously depended on script events. They now include canonical record `href` values while retaining their classes, positions and labels. Ordinary clicks still switch the carousel, Space activation is retained, and modified or middle clicks can follow the record URL normally. The active preview still opens its detail page. All 40 original selections and their order are unchanged; no new section or directory is added.

Existing button CSS selectors were extended to cover their corresponding anchors with the same declarations. Only block display and removal of default link underlines were added to the converted empty markers/release controls. No size, spacing, font, color, image, breakpoint or layout values changed. `check-showcase-links.js` compares rendered control classes, image paths and visible text against the previous implementation, verifies real canonical destinations and tests normal/modified/middle clicks and keyboard activation.

To address the observed rendering gap, all 13 homepages now pre-render the existing carousel's eight release selectors, five preview cards, summary and 40 navigation markers. These are the same slots and original selections displayed after ordinary script initialization; no interface section is added. Ordinary clicks retain their behavior when scripts load, and the real anchors remain usable if initialization is delayed or fails. Static markup is tested against the runtime output. The existing script replaces slot contents rather than appending, and repeated builds are byte-stable.

All existing HTML structure/content outside those slots remains identical after stripping asset cache-version query strings. Record descriptions, media, translations and all 6,773 record modification dates remain unchanged. Only the 13 homepages receive genuine modification-date updates. The existing carousel was visually inspected in Chrome, including switching to Release 07's original D174 selection. Network/loading, old-route, video/schema, language, service and earlier indexing-pilot checks also passed.

Further Google live-test observations and post-publication verification will be recorded below; accepted live tests or valid links do not establish any increase in indexing.
