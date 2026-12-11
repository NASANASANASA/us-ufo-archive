# Google-rendered content and existing navigation links — December 11, 2026

The user authorized checking Google's actual page fetches and improving existing controls without changing page layout, styling values, visible text, selections or normal interaction.

## Live URL test

Search Console's live test for the Japanese DOW-UAP-D075 PDF record displayed test time December 11 at 20:44 (browser locale) and reported that the URL can be indexed. This is a live eligibility result, not an indexing result; the historical report remained crawled but not indexed with a November 23 crawl.

The tested-page HTML viewer was inspected directly. The head contained `lang="ja"`, the Japanese title and source-based description, the correct self-canonical, and matching language alternates. Searching the viewer for `static-record-description` exposed the actual body: the Japanese H1, full MISREP explanation, July 14, 2024 narrative, caution about subjective estimates, redaction notice and metadata were readable. These are observations of Google's live-fetched HTML, not a local HTTP response or Google's historical cached crawl. No common indexing blocker can be inferred from this one representative test.

## Existing navigation audit and change

The archive table already renders real record anchors; all 13 existing text directories link to their 521 detail pages, and the official related-record lists already use real links. Search/filter, pagination and previous/next carousel controls operate on the current page and remain buttons.

The carousel's release selectors, non-active preview cards and 40 navigation markers previously depended on script events. They now include canonical record `href` values while retaining their classes, positions and labels. Ordinary clicks still switch the carousel, Space activation is retained, and modified or middle clicks can follow the record URL normally. The active preview still opens its detail page. All 40 original selections and their order are unchanged; no new section or directory is added.

Existing button CSS selectors were extended to cover their corresponding anchors with the same declarations. Only block display and removal of default link underlines were added to the converted empty markers/release controls. No size, spacing, font, color, image, breakpoint or layout values changed. `check-showcase-links.js` compares rendered control classes, image paths and visible text against the previous implementation, verifies real canonical destinations and tests normal/modified/middle clicks and keyboard activation.

All existing HTML structures and content remain identical after stripping asset cache-version query strings. Record descriptions, media, translations, original sitemaps and modification dates remain unchanged. Network/loading, old-route, video/schema, language, service and earlier indexing-pilot checks also passed.

Further Google live-test observations and post-publication verification will be recorded below; accepted live tests or valid links do not establish any increase in indexing.
