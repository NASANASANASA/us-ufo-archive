#!/usr/bin/env python3
"""Check the real URL samples exported from Search Console and archive crawl paths."""
import html
import json
import pathlib
import re
from urllib.parse import urljoin, urlsplit

root = pathlib.Path(__file__).resolve().parent.parent
site = 'https://uap-archives.org'
langs = 'en es pt fr de ru ar nl pl ja ko zh-Hans zh-Hant'.split()
routes = json.loads((root / 'assets/legacy-archive-routes.json').read_text())
reported = json.loads((root / 'docs/search-console-404-2026-12-03.json').read_text())
crawled = json.loads((root / 'docs/search-console-crawled-2026-12-03.json').read_text())
assert len(reported) == 353
assert len(crawled) == 297
for url in reported:
    path = urlsplit(url).path
    assert path in routes, url
    source = (root / path.strip('/') / 'index.html').read_text()
    refresh = re.search(r'<meta http-equiv="refresh" content="([^"]+)"', source)
    assert refresh and html.unescape(refresh[1]) == '0; url=' + site + routes[path], url
for url in crawled:
    source = (root / urlsplit(url).path.strip('/') / 'index.html').read_text()
    if '/records/' in url:
        assert '<link rel="canonical" href="' + url + '"' in source, url
        assert not re.search(r'<meta\b[^>]*name="robots"[^>]*noindex', source), url
    else:
        assert urlsplit(url).path in routes, url

checked = 0
localized = 0
for lang in langs:
    archive_path = f'/{lang}/archive-text/'
    archive = (root / lang / 'archive-text/index.html').read_text()
    sections = re.findall(r'<section id="(release-\d+)" class="text-archive-release">(.*?)</section>', archive, re.S)
    assert len(sections) == 8, lang
    for section_id, section in sections:
        assert f'href="#{section_id}"' in archive, (lang, section_id)
        count = int(re.search(r'<h2>.*? · (\d+)</h2>', section)[1])
        assert count == len(re.findall(r'class="static-row"', section)), (lang, section_id)
    assert len(re.findall(r'class="static-row"', archive)) == 521, lang
    schemas = [json.loads(s) for s in re.findall(r'<script type="application/ld\+json">(.*?)</script>', archive)]
    assert any(s.get('@type') == 'CollectionPage' and s['mainEntity']['numberOfItems'] == 521 for s in schemas), lang
    assert any(s.get('@type') == 'BreadcrumbList' for s in schemas), lang
    for page in [root / lang / 'index.html', *(root / lang / 'records').glob('*/index.html')]:
        source = page.read_text()
        footer = re.search(r'<footer>(.*?)</footer>', source, re.S)[1]
        footer_links = [html.unescape(href) for href in re.findall(r'href="([^"]+)"', footer)]
        url = site + '/' + page.relative_to(root).as_posix().removesuffix('index.html')
        assert any(urlsplit(urljoin(url, link)).path == archive_path for link in footer_links), page
        if '/records/' in page.as_posix():
            checked += 1
            if lang in ['pt','fr','de','ru','ko','ar']:
                summary = re.search(r'<article class="static-panel static-record-copy">\s*<h2>[^<]+</h2>\s*<p>(.*?)</p>', source, re.S)[1]
                assert not re.search('公开的|本页保留|主要元数据|事件地点', summary), page
                if lang == 'ru': assert re.search('[А-Яа-я]', summary), page
                if lang == 'ko': assert re.search('[가-힣]', summary), page
                if lang == 'ar': assert re.search('[\u0600-\u06ff]', summary), page
                localized += 1
print(f'PASS: 353 reported 404s, 297 crawled samples, {checked} permanent directory links, 13 complete release indexes and {localized} corrected language summaries.')
