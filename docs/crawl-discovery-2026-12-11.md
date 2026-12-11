# Crawl discovery without layout changes — December 11, 2026

The user requires the existing page layout to stay unchanged. This change only adds XML sitemap partitions, advertises their index in robots.txt, and records a crawl audit. Existing HTML, CSS, JavaScript, record descriptions, media, translations, featured selections, canonical URLs and modification dates remain unchanged.

## Evidence

Search Console's page report still showed December 7 data: 5,620 discovered but not indexed. The CSV export provides 1,000 examples, not the complete population or a random sample. The export is preserved in `search-console-discovered-2026-12-11.json`. Its 1970-01-01 crawl dates are empty-date sentinels, not actual crawls.

The examples contain 997 record pages and three other pages (contact, disclaimer and the Dutch text archive). All 13 languages and eight releases appear. Of the record examples, 666 are PDF pages, 257 video pages, 52 image pages and 22 audio pages. All 1,000 have local self-canonicals, 14 language alternate declarations, indexable robots metadata and canonical sitemap coverage. This does not establish why Google has not crawled or indexed them. Counts by language/release are saved in `crawl-discovery-analysis-2026-12-11.json`.

The 90-day crawl report showed 6,586 requests, an average 80 ms response time and no host problems. It includes AdsBot (31%), resource loads and other crawler types, so it must not be described as a Googlebot Search-only crawl rate. Refresh accounted for 99% and discovery for less than 1% of that aggregate. Historical 404s accounted for 5%, while 5xx responses were under 1%; this does not prove a current host blockage. The 353 historical 404 examples were separately rechecked and all served their existing correct immediate redirects.

## Implementation

- Added one record sitemap per language (`sitemap-en.xml`, `sitemap-zh-Hans.xml`, etc.), each with exactly 521 canonical detail URLs.
- Added `sitemap-pages.xml` with the remaining 92 canonical URLs, including the existing text directories and homepages.
- Added `sitemap-index.xml`, referencing these 14 partitions and the existing video sitemap, and advertised it in robots.txt.
- Kept the original `sitemap.xml` available. The partition URL/date union exactly matches its 6,865 canonical URLs. Redirect routes, query variants and fragments are excluded. Original modification dates are preserved; no artificial freshness or priority values are added.

The purpose of partitioning is to make the crawl inventory explicit and allow per-language diagnosis in Search Console. Splitting a valid sitemap alone does not force Google to crawl or index more pages. Existing permanent text directories already link to all records; representative directory crawl requests can help Google revisit these entry points without adding visible modules.

`python3 scripts/check-crawl-discovery.py` verifies the complete partition union and byte-compares all generated HTML, existing CSS/JavaScript, original sitemaps and sitemap date state with HEAD. The original page layouts and source content are protected by those comparisons.

Sources: [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [crawl demand and capacity](https://developers.google.com/crawling/docs/crawl-budget), [Search Console example limits](https://support.google.com/webmasters/answer/7440203).
