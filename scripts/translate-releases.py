#!/usr/bin/env python3
"""Translate selected releases, preserving existing CSV-indexed translations.

Usage: python3 scripts/translate-releases.py --dates 9/18/2026 10/23/2026
Uses the same public Google translation endpoint as translate-release04-google.js.
Completed records are saved incrementally so interrupted runs can be resumed.
"""
import argparse
import concurrent.futures
import csv
import json
import pathlib
import re
import threading
import time
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
TARGETS = {'zh-cn': 'zh-CN', 'zh-tw': 'zh-TW', 'pl': 'pl', 'nl': 'nl', 'ja': 'ja', 'es': 'es',
           'pt': 'pt', 'ru': 'ru', 'fr': 'fr', 'de': 'de', 'ko': 'ko', 'ar': 'ar'}
FIELDS = {'titleZh': 'Title', 'descZh': 'Description Blurb',
          'locZh': 'Incident Location', 'altZh': 'Image Alt Text'}
CACHE = {}
CACHE_LOCK = threading.Lock()



def protect_translation_literals(text, target='nl'):
    """Keep source identifiers, timecodes and measurements out of unit conversion."""
    protected = {}
    units = {'miles per hour': 'mijl per uur', 'nautical miles': 'zeemijl',
             'nautical mile': 'zeemijl', 'square miles': 'vierkante mijl',
             'mph': 'mijl per uur', 'miles': 'mijl', 'mile': 'mijl',
             'feet': 'voet', 'foot': 'voet', 'yards': 'yard', 'yard': 'yard',
             'knots': 'knopen', 'knot': 'knoop', 'pounds': 'pond', 'pound': 'pond', 'inches': 'inch'}

    if target == 'pl':
        units = {'miles per hour':'mil/h','nautical miles':'mil morskich','nautical mile':'mila morska','square miles':'mil kwadratowych','mph':'mil/h','miles':'mil','mile':'mila','feet':'stóp','foot':'stopa','yards':'jardów','yard':'jard','knots':'węzłów','knot':'węzeł','pounds':'funtów','pound':'funt','inches':'cali'}
    if target == 'pt':
        units = {'miles per hour':'milhas por hora','nautical miles':'milhas náuticas','nautical mile':'milha náutica','square miles':'milhas quadradas','mph':'milhas por hora','miles':'milhas','mile':'milha','feet':'pés','foot':'pé','yards':'jardas','yard':'jarda','knots':'nós','knot':'nó','pounds':'libras','pound':'libra','inches':'polegadas'}
    if target == 'ja':
        units = {'miles per hour':'マイル毎時','nautical miles':'海里','nautical mile':'海里','square miles':'平方マイル','mph':'マイル毎時','miles':'マイル','mile':'マイル','feet':'フィート','foot':'フィート','yards':'ヤード','yard':'ヤード','knots':'ノット','knot':'ノット','pounds':'ポンド','pound':'ポンド','inches':'インチ'}

    def save(value):
        token = f'ZXQ{len(protected)}QXZ'
        protected[token] = value
        return token

    text = re.sub(r'\b(?:miles per hour|nautical miles?|square miles|mph|miles?|feet|foot|yards?|knots?|pounds?|inches)\b',
                  lambda m: save(units[m[0].lower()]), text, flags=re.I)
    text = re.sub(r'https?://[^\s<>]+|\b(?:DOW|NASA|CIA|FBI|DOE|DOS|ODNI|NSA|NARA)-[A-Z0-9-]+|'
                  r'\b\d{1,2}:\d{2}(?::\d{2})?(?:\s*[-–—]\s*\d{1,2}:\d{2}(?::\d{2})?)?|'
                  r'\b\d{4}Z\b|\b\d+(?:[.,]\d+)?\b', lambda m: save(m[0]), text)

    def restore(translated):
        for token, original in protected.items():
            if len(re.findall(re.escape(token), translated, flags=re.I)) != 1:
                raise ValueError('Translation changed or omitted a protected source literal')
        return re.sub(r'ZXQ\d+QXZ', lambda m: protected[m[0].upper()], translated, flags=re.I)

    return text, restore


def translate(value, target):
    if not value.strip():
        return ''
    # Keep paragraph boundaries and requests below URL length limits.
    paragraphs = re.split(r'\n\s*\n', value.strip())
    output = []
    for paragraph in paragraphs:
        chunks = re.findall(r'.{1,2400}(?:\s|$)|.{1,2400}', paragraph, re.S)
        translated = []
        for chunk in chunks:
            cache_key = (target, chunk)
            with CACHE_LOCK:
                cached = CACHE.get(cache_key)
            if cached is not None:
                translated.append(cached)
                continue
            if target in ('nl', 'pl', 'pt', 'ja'):
                request_text, restore = protect_translation_literals(chunk, target)
            else:
                # Agency/record identifiers are links between the translated
                # catalogue and the originals, and must never be translated.
                literals = {}
                def save_literal(match):
                    token = f'ZXQ{len(literals)}QXZ'
                    literals[token] = match[0]
                    return token
                request_text = re.sub(r'\b[A-Z]+-UAP-[A-Z0-9]+|\bF-\d+[A-Z]?\b|\b\d{4}Z\b', save_literal, chunk)
                def restore(value):
                    for token in literals:
                        if len(re.findall(token, value, re.I)) != 1:
                            raise ValueError('Translation changed a protected identifier')
                    return re.sub(r'ZXQ\d+QXZ', lambda m: literals[m[0].upper()], value, flags=re.I)
            query = urllib.parse.urlencode({'client': 'dict-chrome-ex', 'sl': 'en', 'tl': target,
                                            'dt': 't', 'q': request_text})
            for attempt in range(6):
                try:
                    req = urllib.request.Request('https://translate.googleapis.com/translate_a/single?' + query,
                                                 headers={'User-Agent': 'Mozilla/5.0'})
                    with urllib.request.urlopen(req, timeout=60) as response:
                        result = json.load(response)
                    value = restore(''.join(part[0] or '' for part in result[0]))
                    translated.append(value)
                    with CACHE_LOCK:
                        CACHE[cache_key] = value
                    time.sleep(0.6)
                    break
                except ValueError:
                    # A long result can omit a placeholder. Retry smaller
                    # sentence groups instead of accepting changed quantities.
                    boundaries = [m.end() for m in re.finditer(r'(?<=[.!?])\s+(?=[A-Z])', chunk)]
                    if len(chunk) > 400 and boundaries:
                        split = min(boundaries, key=lambda n: abs(n - len(chunk) / 2))
                        translated.append(translate(chunk[:split], target) + ' ' + translate(chunk[split:], target))
                        break
                    if attempt == 5:
                        raise
                    time.sleep(2 ** attempt)
                except Exception:
                    if attempt == 5:
                        raise
                    time.sleep(2 ** attempt)
        output.append(' '.join(translated))
    return '\n\n'.join(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dates', nargs='+', required=True)
    parser.add_argument('--workers', type=int, default=8)
    args = parser.parse_args()
    records = list(csv.DictReader((ROOT / 'assets/uap-data.csv').open(encoding='utf-8-sig')))
    lock = threading.Lock()
    datasets = {}
    for name in TARGETS:
        file = ROOT / f'assets/i18n-{name}.json'
        datasets[name] = json.loads(file.read_text())
        while len(datasets[name]) < len(records):
            datasets[name].append(None)

    def work(task):
        name, index, row = task
        entry = {'i': index, 'videoLengthRaw': ''}
        for field, source in FIELDS.items():
            entry[field] = translate(row[source], TARGETS[name])
        with lock:
            datasets[name][index] = entry
            file = ROOT / f'assets/i18n-{name}.json'
            file.write_text(json.dumps(datasets[name], ensure_ascii=False, indent=1) + '\n')
            print(f'{name} {index}: {row["Title"].split(",")[0]}', flush=True)

    tasks = [(name, index, row) for name in TARGETS for index, row in enumerate(records)
             if row['Release Date'] in args.dates and not datasets[name][index]]
    print(f'Translating {len(tasks)} records', flush=True)
    failures = []
    def attempt(task):
        try:
            work(task)
        except Exception as error:
            name, index, _ = task
            with lock:
                failures.append((name, index))
                print(f'FAILED {name} {index}: {type(error).__name__}: {error}', flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
        for result in executor.map(attempt, tasks):
            pass
    if failures:
        raise SystemExit(f'{len(failures)} records need a retry: {failures}')


if __name__ == '__main__':
    main()
