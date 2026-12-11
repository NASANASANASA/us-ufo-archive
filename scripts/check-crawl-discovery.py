#!/usr/bin/env python3
"""Verify sitemap discovery without changing the existing page layout/content."""
import json
import pathlib
import subprocess
import tarfile
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://uap-archives.org'
LANGS = 'en es pt fr de ru ar nl pl ja ko zh-Hans zh-Hant'.split()
NS = {'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
main = {entry.findtext('s:loc',namespaces=NS):entry.findtext('s:lastmod',namespaces=NS) for entry in ET.parse(ROOT/'sitemap.xml').findall('s:url',NS)}
index = ET.parse(ROOT/'sitemap-index.xml').findall('s:sitemap',NS)
assert len(index) == 15
parts = {}
for entry in index:
    assert entry.find('s:lastmod',NS) is None, 'Do not invent index modification dates'
    file = urlsplit(entry.findtext('s:loc',namespaces=NS)).path.lstrip('/')
    assert (ROOT/file).exists(),file
    if file == 'video-sitemap.xml': continue
    entries = ET.parse(ROOT/file).findall('s:url',NS)
    assert len(entries) == (92 if file == 'sitemap-pages.xml' else 521),file
    for item in entries:
        url = item.findtext('s:loc',namespaces=NS)
        assert url not in parts,('Duplicate partition entry',url)
        parts[url] = item.findtext('s:lastmod',namespaces=NS)
        if file != 'sitemap-pages.xml': assert url.startswith(SITE+'/'+file[8:-4]+'/records/'),(file,url)
assert parts == main, 'Partitions must exactly preserve existing canonical URLs and dates'
assert len(parts) == 6865
assert 'Sitemap: '+SITE+'/sitemap-index.xml' in (ROOT/'robots.txt').read_text()
for unchanged in ['sitemap.xml','video-sitemap.xml','assets/sitemap-state.json']:
    assert (ROOT/unchanged).read_bytes() == subprocess.check_output(['git','show','HEAD:'+unchanged],cwd=ROOT),unchanged

# Protect the user's existing layout, descriptions, media, translations and selections.
process = subprocess.Popen(['git','archive','HEAD',*LANGS],cwd=ROOT,stdout=subprocess.PIPE)
compared = 0
with tarfile.open(fileobj=process.stdout,mode='r|') as archive:
    for member in archive:
        if member.isfile() and member.name.endswith('/index.html'):
            old = archive.extractfile(member).read()
            # Cache versions may change when existing interactions are improved.
            import re
            normalize = lambda body: re.sub(rb'\?v=[^"\s<>]+',b'?v=VERSION',body)
            assert normalize(old) == normalize((ROOT/member.name).read_bytes()),('Existing HTML layout/content changed',member.name)
            compared += 1
assert process.wait() == 0 and compared >= 6773
sample = json.loads((ROOT/'docs/search-console-discovered-2026-12-11.json').read_text())
assert sample['exportedExamples'] == len(sample['urls']) == 1000
for url in sample['urls']:
    source = (ROOT/urlsplit(url).path.strip('/')/'index.html').read_text()
    assert '<link rel="canonical" href="'+url+'"' in source,url
    assert url in main,url
print(f'PASS: 14 sitemap partitions cover all 6,865 canonicals with original dates; all {compared} existing HTML layouts/content are preserved apart from cache versions; original sitemaps unchanged; all 1,000 exported samples have canonical sitemap coverage. CSS and interaction parity are checked by check-showcase-links.js.')
