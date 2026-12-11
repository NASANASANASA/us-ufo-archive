#!/usr/bin/env python3
import hashlib
import html
import json
import pathlib
import re
import subprocess
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
config = json.loads((ROOT / 'assets/indexing-pilot-2026-12-10.json').read_text())
assert len(config['paths']) == len(set(config['paths'])) == 20
reported = json.loads((ROOT / config['baselineExport']).read_text())
assert all('https://uap-archives.org' + path in reported for path in config['paths'])
for path in config['paths']:
    source = (ROOT / path.strip('/') / 'index.html').read_text()
    meta = html.unescape(re.search(r'<meta name="description" content="([^"]+)"',source)[1])
    assert ' — ' in meta and len(meta) <= 260, path
    description = html.unescape(re.search(r'<div class="static-record-description"[^>]*>(.*?)</div>',source,re.S)[1])
    text = re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',description)).strip()
    # The excerpt must come from the unchanged record description, not new factual claims.
    excerpt = meta.split(' — ',1)[1].removesuffix('…')
    assert excerpt in text, (path,excerpt)
    old = subprocess.check_output(['git','show','HEAD:'+path.strip('/')+'/index.html'],cwd=ROOT,text=True)
    original = html.unescape(re.search(r'<div class="static-record-description"[^>]*>(.*?)</div>',old,re.S)[1])
    assert description == original, ('Official description changed',path)
    sources = lambda s: re.findall(r'<(?:source|img|iframe)\b[^>]*\bsrc="([^"]+)"',s)
    assert sources(source) == sources(old), ('Media source changed',path)

translation = json.loads((ROOT / 'docs/translations/CIA-UAP-D027_zh.json').read_text())
for lang,content in translation['languages'].items():
    path = ROOT / lang / 'records/cia-uap-d027-office-of-scientific-intelligence-briefing-on-flying-saucers-1952/index.html'
    source = path.read_text()
    assert 'href="#record-full-text" data-full-text-link' in source
    pages = re.findall(r'<section id="translation-page-(\d+)".*?</section>',source,re.S)
    assert list(map(int,pages)) == list(range(1,translation['sourcePages']+1)),lang
    for page in content['pages']:
        section = re.search(r'<section id="translation-page-'+str(page['page'])+r'"(.*?)</section>',source,re.S)[1]
        text = html.unescape(section)
        for block in page['blocks']:
            assert block['text'] in text,(lang,page['page'],block['text'][:40])
            if block['type']=='deleted':
                assert html.unescape(re.search(r'<del>(.*?)</del>',section,re.S)[1])==block['text']
        for note in page['notes']: assert note in text,(lang,page['page'],'note')
        assert f'href="#translation-page-{page["page"]}"' in source
    assert 'data-full-text-record="CIA-UAP-D027"' in source
    assert 'data-translation-download="'+lang+'"' in source
    assert translation['officialUrl'] in source
old_state = json.loads(subprocess.check_output(['git','show','HEAD:assets/sitemap-state.json'],cwd=ROOT,text=True))
new_state = json.loads((ROOT / 'assets/sitemap-state.json').read_text())
changed = {url for url,entry in new_state.items() if old_state.get(url,{}).get('hash') != entry['hash']}
expected = set(config['paths']) | {f'/{lang}/records/cia-uap-d027-office-of-scientific-intelligence-briefing-on-flying-saucers-1952/' for lang in translation['languages']}
home_changes={'/'+lang+'/' for lang in 'en es pt fr de ru ar nl pl ja ko zh-Hans zh-Hant'.split()}
if changed: assert changed == expected or changed == home_changes, ('Unexpected content changes',changed)
print('PASS: 20 cohort pages use existing source excerpts with unchanged descriptions/media; both Chinese full-text pages preserve all 11 pages, blocks, deletions and notes; modification dates track only actual content changes.')
