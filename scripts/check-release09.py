#!/usr/bin/env python3
"""Audit every Release 09 record and preserve the first eight releases."""
import collections
import csv
import hashlib
import html
import io
import json
import pathlib
import re
import subprocess
import urllib.parse
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASELINE = '093fcc50875'
LANGS = {'en': None, 'es': 'es', 'pt': 'pt', 'fr': 'fr', 'de': 'de', 'ru': 'ru', 'ar': 'ar',
         'nl': 'nl', 'pl': 'pl', 'ja': 'ja', 'ko': 'ko', 'zh-Hans': 'zh-cn', 'zh-Hant': 'zh-tw'}
SITE = 'https://uap-archives.org'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}


def previous(file):
    return subprocess.check_output(['git', 'show', BASELINE + ':' + file], cwd=ROOT, text=True)


def load(file):
    return json.loads((ROOT / file).read_text())


def slug(title):
    return re.sub('[^a-z0-9]+', '-', title.lower().replace('&', ' and ')).strip('-')


def normalize(value):
    return re.sub(r'\s+', ' ', value).strip()


rows = list(csv.DictReader((ROOT / 'assets/uap-data.csv').open(encoding='utf-8-sig')))
old = list(csv.DictReader(io.StringIO(previous('assets/uap-data.csv'))))
assert len(old) == 521 and rows[:521] == old and len(rows) == 602
new = rows[521:]
assert collections.Counter(row['Type'] for row in new) == {'PDF': 78, 'AUD': 3}
audit = load('docs/release-09-audit.json')
assert len(audit['pdfFiles']) == 78 and len(audit['audioFiles']) == 3
assert all(row['Release Date'] == '12/11/26' for row in new)
assert [{k: v for k, v in r.items() if k and v} for r in new] == audit['records']
dates = load('assets/record-detail-dates.json')['records']
old_dates = json.loads(previous('assets/record-detail-dates.json'))['records']
assert all(dates[k] == v for k, v in old_dates.items())
previews = load('assets/static-previews.json')
pdfs = {item['code']: item for item in audit['pdfFiles']}
audios = {item['dvidsId']: item for item in audit['audioFiles']}
relations = load('assets/record-relations.json')['records']
pages = 0
for lang, translation in LANGS.items():
    entries = load(f'assets/i18n-{translation}.json') if translation else None
    if entries:
        assert len(entries) == 602
        assert entries[:521] == json.loads(previous(f'assets/i18n-{translation}.json')), lang
    for index, row in enumerate(new, 521):
        title = normalize(row['Title'])
        code = re.match(r'[A-Z]+-UAP-[A-Z0-9]+', title)[0]
        path = ROOT / lang / 'records' / slug(title) / 'index.html'
        page = path.read_text()
        canonical = f'{SITE}/{lang}/records/{slug(title)}/'
        assert f'<link rel="canonical" href="{canonical}">' in page
        assert len(re.findall(r'<link rel="alternate" hreflang=', page)) == 14
        assert 'releaseDate=Release+09' in page and 'release=09#' in page
        assert 'media.uap-archives.org' not in page and 'ZXQ' not in page and 'undefined' not in page
        assert page.index('static-record-copy') < page.index('static-record-media') < page.index('class="static-preview')
        entry = previews[title]
        assert entry['release'] == '09' and entry['previewKind'] == 'official-thumbnail'
        assert entry['preview'] in page
        for image in entry['images']:
            data = (ROOT / image['url'].lstrip('/')).read_bytes()
            assert data.startswith(b'\xff\xd8\xff') and len(data) == image['size']
            assert hashlib.sha256(data).hexdigest() == image['sha256']
        raw_date = row['Incident Date'] if row['Type'] == 'PDF' else audios[row['DVIDS Video ID']]['dateTaken']
        assert dates[title]['value'] == raw_date
        assert f'data-record-date-raw="{raw_date}"' in page
        if row['Type'] == 'PDF':
            assert pdfs[code]['officialUrl'] == row['PDF | Image Link']
            assert html.escape(row['PDF | Image Link'], quote=True) in page
            assert entry['images'][0]['sourceUrl'] == row['Modal Image']
        else:
            source = audios[row['DVIDS Video ID']]['officialUrl']
            assert f'<source src="{source}" type="video/mp4">' in page
            assert f'data-download-url="{source}"' in page
            assert '<video class="static-video-preview" controls playsinline preload="none"' in page
            assert '"@type":"AudioObject"' in page
        if entries:
            item = entries[index]
            assert item['i'] == index and code in item['titleZh']
            for field, column in [('titleZh', 'Title'), ('descZh', 'Description Blurb'), ('locZh', 'Incident Location'), ('altZh', 'Image Alt Text')]:
                assert item[field].strip() or not row[column].strip(), (lang, code, field)
            assert not re.search(r'ZXQ\d*QXZ', str(item))
            if translation in ('pt', 'ja'):
                def numbers(value):
                    value = re.sub(r'(?<=\d),(?=\d{3}(?:\D|$))', '', value)
                    return collections.Counter(re.findall(r'\d+(?:[.,]\d+)?', value))
                assert not numbers(row['Description Blurb']) - numbers(item['descZh']), (lang, code, 'changed quantity')
            for identifier in re.findall(r'[A-Z]+-UAP-[A-Z0-9]+|\bF-\d+[A-Z]?\b|\bDC-\d+\b|\b\d{4}Z\b', row['Description Blurb']):
                assert identifier in item['descZh'], (lang, code, identifier)
        else:
            description = re.search(r'class="static-record-description"[^>]*>(.*?)</div>', page, re.S)[1]
            visible = html.unescape(re.sub('<[^>]+>', ' ', description))
            assert re.sub(r'\s+', '', visible).startswith(re.sub(r'\s+', '', row['Description Blurb'])), code
        # These are the exact explicit source pairings for this release. There
        # are no TAG pairings; do not invent topical or geographic relations.
        pairing = (row['Video Pairing'] + '|' + row['PDF Pairing']).strip('|')
        expected = []
        for target in pairing.split('|') if pairing else []:
            matches = [r for r in rows if re.match(re.escape(target.strip()) + r'(?:,|\s|$)', r['Title'])]
            assert len(matches) == 1
            expected.append(slug(matches[0]['Title']))
        actual = re.findall(r'class="static-related-link" href="\.\./([^/]+)/"', page)
        assert actual == expected, (lang, code, actual, expected)
        for url in re.findall(r'(?:href|src|poster)="([^"]+)"', page):
            parsed = urllib.parse.urlsplit(html.unescape(url))
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            target = ROOT / parsed.path.lstrip('/') if parsed.path.startswith('/') else path.parent / parsed.path
            assert target.resolve().exists(), (lang, code, url)
        pages += 1
    home = (ROOT / lang / 'index.html').read_text()
    assert 'id="hero-record-count">602<' in home and '[12 11 26]' in home
    assert '01–09' in home or '第1–9' in home or '第1〜9' in home or '1–9차' in home or '01 إلى 09' in home
    assert re.findall(r'<option value="RELEASE (\d{2})"', home) == [f'{n:02}' for n in range(1, 10)]
    assert home.count('role="tab"') == 9
    assert 'dow-uap-d276-smoke-object-aaro-memorandum-for-record-2026/' in re.search(r'id="showcase-summary">(.*?)</p>', home)[1]
    downloads = (ROOT / lang / 'downloads/index.html').read_text()
    assert downloads.count('class="release-download-card"') == 9
    assert 'release_09_documents.zip' in downloads and 'release_09_videos.zip' in downloads
    assert audit['mediaBundle']['url'] in downloads
    urls = ET.parse(ROOT / f'sitemap-{lang}.xml').findall('s:url', NS)
    assert len(urls) == 602
    assert len(list((ROOT / lang / 'records').glob('*/index.html'))) == 602
assert (ROOT / 'assets/style.css').read_text() == previous('assets/style.css'), 'Do not change the layout'
assert len(ET.parse(ROOT / 'sitemap.xml').findall('s:url', NS)) == 7918
print(f'PASS: 81 Release 09 records (78 PDF/3 audio), {pages} localized pages, exact source descriptions/dates/relations/downloads, 81 verified local previews; first 521 records/translations and layout preserved.')
