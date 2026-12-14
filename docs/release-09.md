# Release 09 mirror and audit

Official publication: **December 11, 2026**. Mirror update: December 14, 2026.

- Added 81 records: 78 PDFs and three General Samford press-conference audio recordings, across all 13 existing languages. The archive now contains 602 records and 7,826 localized record pages.
- Imported the CSV actually referenced by the official page (`uap-data.csv?release=9v4`). Its SHA-256 and the complete new source rows are in `release-09-audit.json`. The unversioned CSV still returned the old 478-record dataset during the audit.
- Appended records after the existing 521 rows. Previous translations and record metadata retain their original indices. Existing related-media ordering was reconciled with the new official CSV without changing the earlier pairings.
- Verified all 78 document URLs against the exact filenames in the official ZIP, read every member to check CRC/PDF signatures, and recorded individual sizes and SHA-256 hashes. The official ZIP is 387,451,933 bytes.
- Retained all 78 official thumbnail images byte for byte from Chrome's saved review page. Three audio posters come from the corresponding public DVIDS source pages. All 81 previews are served as website static files; the manifest records URLs, sizes and SHA-256 hashes.
- Confirmed the media ZIP contains the three matching DVIDS MP4 filenames, with valid CRCs. All three official playback URLs support HTTP range requests. The first recording was played in Chrome through the website player; the screenshot showed playback at 0:18 of 29:21. The player remains in the existing right-hand media column.
- Individual downloads, document bundles, media bundles and playback use official sources. No R2 storage or paid service was added. Download identifiers retain `release_09_documents.zip` and `release_09_videos.zip`.
- Added localized names for the FAA and NARA. Updated the existing release selector, downloads, carousel, record count, archive text index, structured data and sitemap partitions. No CSS or page layout changes.
- The five carousel choices are D276 (default), NARA-D001, D250, D267 and FAA-D003. They cover the smoke-object witness debrief, the secondhand Minot recovery claim, a radar/visual case file, the Samford transcript and a recurring aviation incident report. Earlier batch selections are unchanged. These are editorial selections, not factual findings about the reported phenomena.
- Preserved source date precision and localized its display. Added shared year extraction for two-digit CSV years, so `7/20/52` is included under 1952 rather than the undated filter.
- Reviewed translated identifiers, units and quantities. Corrected Chinese aviation terms, altitude/time interpretation, a cross-midnight observation and the attribution of informal NARA correspondence. Japanese and Portuguese descriptions were regenerated with protected quantities and units after detecting unwanted conversion. All numeric source literals are checked in those two languages; selected manual corrections are retained in `release-09-translation-repairs.json`.

## Official inconsistencies retained

D276's official title/description say 2026, but its CSV incident date is `7/18/05`. Both values are preserved rather than inferring a correction. D261's title and description concern Virginia, while its incident-location field says Washington, D.C.; this field is also retained. D277's official title uses a filename-style form. These are source inconsistencies, not changes made by the mirror.

## Validation

`check-release09.py` checks all 1,053 new localized pages, exact original English descriptions, source dates, explicit related-media links, downloads, previews, internal references, old data/translation preservation and unchanged CSS. Regression checks cover prior releases, all static media, source scoping, Dutch/Polish coverage, date formatting/year filters, carousel links/interactions, all 17 bundle links, official relation lists, network fallbacks and sitemap discovery. Live publication verification is recorded separately after deployment.
