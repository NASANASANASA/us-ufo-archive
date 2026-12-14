#!/usr/bin/env python3
"""Verify the downloaded official bundle and import Release 09 source metadata.

The CSV, ZIP and preview MHTML are saved from the official site in Chrome;
DVIDS pages are public source pages, not locally inferred media metadata.
Existing record and translation indices remain unchanged.
"""
import argparse
import csv
import datetime as dt
import email
import hashlib
import html
import json
import pathlib
import re
import urllib.parse
import urllib.request
import zipfile
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
CSV_URL = 'https://www.war.gov/Portals/1/Interactive/2026/UFO/uap-data.csv?release=9v4'
BUNDLE_URL = 'https://www.war.gov/medialink/ufo/121126/release-09/documents_release09_dec-11.zip'


def read(name):
    return json.loads((ROOT / name).read_text())


def write(name, value):
    (ROOT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def key(value):
    return re.sub(r'\s+', ' ', value.replace('\xa0', ' ')).strip()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-csv', type=pathlib.Path, required=True)
    parser.add_argument('--bundle', type=pathlib.Path, required=True)
    parser.add_argument('--previews-mhtml', type=pathlib.Path, required=True)
    parser.add_argument('--dvids-pages', type=pathlib.Path, default=pathlib.Path('/tmp'))
    args = parser.parse_args()
    source = list(csv.DictReader(args.source_csv.open(encoding='utf-8-sig')))
    rows = list(csv.DictReader((ROOT / 'assets/uap-data.csv').open(encoding='utf-8-sig')))
    new = rows[521:]
    assert len(new) == 81 and all(r['Release Date'] == '12/11/26' for r in new)
    assert [key(r['Title']) for r in new] == [key(r['Title']) for r in source if r['Release Date'] == '12/11/26']
    audit = read('docs/release-09-audit.json')
    audit['officialCsv']['url'] = CSV_URL
    audit['pdfFiles'], audit['audioFiles'] = [], []
    with zipfile.ZipFile(args.bundle) as archive:
        assert len(archive.namelist()) == 78
        for row in new:
            if row['Type'] != 'PDF':
                continue
            filename = urllib.parse.unquote(row['PDF | Image Link'].rsplit('/', 1)[-1])
            matches = [name for name in archive.namelist() if pathlib.Path(name).name == filename]
            assert len(matches) == 1, filename
            data = archive.read(matches[0])  # verifies each ZIP member CRC
            assert data.startswith(b'%PDF-'), filename
            audit['pdfFiles'].append({'code': re.match(r'[A-Z]+-UAP-[A-Z0-9]+', row['Title'])[0],
                                     'filename': filename, 'size': len(data),
                                     'sha256': hashlib.sha256(data).hexdigest(),
                                     'officialUrl': row['PDF | Image Link']})
    bundles = read('assets/release-document-bundles.json')
    bundles['09'] = {'url': BUNDLE_URL, 'filename': 'release_09_documents.zip',
                     'sourceFilename': args.bundle.name, 'size': args.bundle.stat().st_size,
                     'sha256': hashlib.sha256(args.bundle.read_bytes()).hexdigest(),
                     'officialSourceUrl': BUNDLE_URL, 'downloadSource': 'official'}
    write('assets/release-document-bundles.json', bundles)
    relations = read('assets/record-relations.json')
    order = {key(row['Title']): (index, row) for index, row in enumerate(source)}
    for row in rows:
        match = order.get(key(row['Title']))
        if match is None:
            code = row['Title'].split(',')[0]
            matches = [(i, r) for i, r in enumerate(source)
                       if r['Title'].split(',')[0] == code and r['Type'] == row['Type']]
            assert len(matches) == 1, row['Title']
            match = matches[0]
        index, official = match
        if row in rows[:521]:
            relations['records'][key(row['Title'])]['order'] = index
            continue
        relations['records'][key(row['Title'])] = {
            'title': official['Title'], 'documentUrl': official['PDF | Image Link'],
            'videoUrl': official.get('Video URL', ''), 'videoPairing': official['Video Pairing'],
            'pdfPairing': official['PDF Pairing'], 'order': index}
    relations.update(sourceUrl=CSV_URL, sourceSha256=audit['officialCsv']['sha256'])
    write('assets/record-relations.json', relations)
    dates = read('assets/record-detail-dates.json')
    metadata = read('assets/video-source-metadata.json')
    durations = read('assets/dvids-meta.json')
    downloads = read('assets/official-video-downloads.json')
    previews = read('assets/static-previews.json')
    saved = email.message_from_bytes(args.previews_mhtml.read_bytes())
    images = {urllib.parse.unquote(part.get('Content-Location', '')): part for part in saved.walk()}
    for row in new:
        title = key(row['Title'])
        date = {'kind': 'incidentDate', 'value': row['Incident Date'].strip() or 'N/A',
                'officialTitle': row['Title'], 'sourceUrl': CSV_URL}
        if row['Type'] == 'PDF':
            data = images[urllib.parse.unquote(row['Modal Image'])].get_payload(decode=True)
            assert data.startswith(b'\xff\xd8\xff'), title
            digest = hashlib.sha256(data).hexdigest()
            target = ROOT / 'assets/mirror/release-09/previews' / (digest[:16] + '.jpg')
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            url = '/' + str(target.relative_to(ROOT))
            previews[title] = {'release': '09', 'previewKind': 'official-thumbnail', 'preview': url,
                                'images': [{'sourceUrl': row['Modal Image'], 'url': url, 'release': 9,
                                            'sha256': digest, 'size': len(data)}]}
        if row['Type'] == 'AUD':
            identifier = row['DVIDS Video ID']
            page = (args.dvids_pages / f'uap09-{identifier}.html').read_text()
            fields = {label: html.unescape(re.sub('<[^>]+>', '', value)).strip()
                      for label, value in re.findall(r'<td>([^<]+):</td>\s*<td>(.*?)</td>', page, re.S)}
            taken = dt.datetime.strptime(fields['Date Taken'], '%m.%d.%Y').date().isoformat()
            date.update(kind='dateTaken', value=taken, dvidsId=identifier,
                        sourceUrl=f'https://www.dvidshub.net/video/{identifier}', sourceDateText=fields['Date Taken'])
            poster = html.unescape(re.search(r'<meta property="og:image" content="([^"]+)"', page)[1])
            mp4 = re.search(r'https://d34w7g4gy10iej.cloudfront.net/[^\s\"\'<>]+\.mp4', page)[0]
            posted = dt.datetime.strptime(fields['Date Posted'], '%m.%d.%Y %H:%M').replace(tzinfo=ZoneInfo('America/New_York'))
            metadata['records'][identifier] = {'thumbnailUrl': poster, 'uploadDate': posted.isoformat(),
                                                'datePostedRaw': fields['Date Posted'], 'sourceUrl': date['sourceUrl']}
            h, m, s = map(int, fields['Length'].split(':'))
            durations[identifier] = {'date': taken + 'T00:00:00Z', 'category': fields['Category'],
                                     'duration': h * 3600 + m * 60 + s, 'country': fields['Location']}
            downloads[identifier] = mp4
            with urllib.request.urlopen(poster, timeout=60) as response:
                data = response.read()
            assert data.startswith(b'\xff\xd8\xff')
            digest = hashlib.sha256(data).hexdigest()
            target = ROOT / 'assets/mirror/release-09/previews' / (digest[:16] + '.jpg')
            target.write_bytes(data)
            url = '/' + str(target.relative_to(ROOT))
            previews[title] = {'release': '09', 'previewKind': 'official-thumbnail', 'preview': url,
                                'images': [{'sourceUrl': poster, 'url': url, 'release': 9,
                                            'sha256': digest, 'size': len(data)}]}
            audit['audioFiles'].append({'code': row['Title'].split(',')[0], 'dvidsId': identifier,
                                       'officialUrl': mp4, 'thumbnailUrl': poster,
                                       'dateTaken': taken, 'duration': h * 3600 + m * 60 + s})
        dates['records'][title] = date
    dates['release09Source'] = {**audit['officialCsv'], 'records': len(new)}
    write('assets/record-detail-dates.json', dates)
    write('assets/video-source-metadata.json', metadata)
    write('assets/dvids-meta.json', durations)
    write('assets/official-video-downloads.json', downloads)
    write('assets/static-previews.json', previews)
    audit['sourceDiscrepancies'] = [{'code': 'DOW-UAP-D276', 'field': 'Incident Date',
                                    'officialValue': '7/18/05', 'titleYear': '2026',
                                    'resolution': 'Retain the official CSV value; do not infer a replacement date.'}]
    write('docs/release-09-audit.json', audit)
    print('Verified 78 PDF originals; imported 81 dates/relations/previews and 3 official audio sources.')


if __name__ == '__main__':
    main()
