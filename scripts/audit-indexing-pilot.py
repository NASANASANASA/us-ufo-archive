#!/usr/bin/env python3
"""Audit a fixed, public URL cohort without assuming why Google excluded it."""
import argparse
import concurrent.futures
import hashlib
import html
import json
import pathlib
import re
import urllib.request
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://uap-archives.org'
CONFIG = json.loads((ROOT / 'assets/indexing-pilot-2026-12-10.json').read_text())
SITEMAP = (ROOT / 'sitemap.xml').read_text()

def extract(source, pattern):
    match = re.search(pattern, source, re.S)
    return html.unescape(match[1]) if match else ''

def inspect(path, live, cache_bust=''):
    url = SITE + path
    status = None
    headers = {}
    if live:
        request_url = url + ('?verify=' + cache_bust if cache_bust else '')
        with urllib.request.urlopen(request_url, timeout=40) as response:
            status = response.status
            headers = dict(response.headers.items())
            source = response.read().decode()
    else:
        source = (ROOT / path.strip('/') / 'index.html').read_text()
    description_html = extract(source, r'<div class="static-record-description"[^>]*>(.*?)</div>')
    description_text = re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', description_html)).strip()
    canonical = extract(source, r'<link rel="canonical" href="([^"]+)"')
    alternates = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', source))
    robots = re.findall(r'<meta name="(?:robots|googlebot)" content="([^"]+)"', source, re.I)
    response_robots = next((v for k,v in headers.items() if k.lower() == 'x-robots-tag'), '')
    media = re.findall(r'<(?:source|img|iframe)\b[^>]*\bsrc="([^"]+)"', source)
    assert canonical == url, ('Canonical mismatch', url, canonical)
    assert len(alternates) == 14, ('Missing language alternates', url)
    languages = 'en es pt fr de ru ar nl pl ja ko zh-Hans zh-Hant'.split()
    for lang in languages:
        assert html.unescape(alternates[lang]) == SITE + '/' + lang + '/' + '/'.join(path.strip('/').split('/')[1:]) + '/', ('Wrong language alternate',url,lang)
    assert html.unescape(alternates['x-default']) == alternates['en'], url
    assert '<loc>' + url + '</loc>' in SITEMAP, ('Missing from sitemap', url)
    assert not re.search(r'\b(?:noindex|none)\b', ','.join(robots + [response_robots]),re.I), url
    assert description_text, ('No official description', url)
    if live: assert status == 200, (url, status)
    return {
        'url':url, 'httpStatus':status, 'canonical':canonical,
        'htmlLanguage':extract(source, r'<html lang="([^"]+)"'),
        'alternateCount':len(alternates), 'inSitemap':True, 'indexingAllowed':True,
        'title':extract(source,r'<title>(.*?)</title>'),
        'metaDescription':extract(source,r'<meta name="description" content="([^"]+)"'),
        'officialDescriptionCharacters':len(description_text),
        'officialDescriptionSha256':hashlib.sha256(description_html.encode()).hexdigest(),
        'mediaSources':media,
        'sourceSha256':hashlib.sha256(source.encode()).hexdigest()
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live', action='store_true')
    parser.add_argument('--cache-bust', default='', help='Public cache verification marker')
    parser.add_argument('--output', type=pathlib.Path, required=True)
    args = parser.parse_args()
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        records = list(pool.map(lambda p:inspect(p,args.live,args.cache_bust), CONFIG['paths']))
    output = {'baselineExport':CONFIG['baselineExport'], 'reportUpdated':CONFIG['reportUpdated'],
              'mode':'live' if args.live else 'local', 'records':records,
              'interpretation':'These checks establish technical eligibility, not the reason for exclusion or a guarantee of indexing.'}
    args.output.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
    print(f'PASS: {len(records)} {output["mode"]} pilot pages: self canonicals, language alternates, sitemap inclusion, indexable robots settings and non-empty descriptions.')

if __name__ == '__main__': main()
