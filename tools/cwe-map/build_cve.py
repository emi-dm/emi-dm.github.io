#!/usr/bin/env python3
"""Builds www/personal/cwe-map/cve.json: CVEs by weakness and year of publication.

Usage: build_cve.py cwe.json cve.json FEEDS_DIR
FEEDS_DIR holds the CVE-<year>.json.xz files of the NVD mirror
https://github.com/fkie-cad/nvd-json-data-feeds (see README.md).

Rejected CVEs are left out. A CVE counts once for each weakness the NVD record
assigns to it, whoever assigned it. The NVD barely assigned CWEs before 2008.
Output: {updated, years, published, mapped, counts: {node index: [per year]}}
"""
import json
import lzma
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

FIRST = 2008


def read(path):
    feed = json.load(lzma.open(path))
    records = []
    for cve in feed['cve_items']:
        if cve.get('vulnStatus') != 'Rejected':
            ids = {d['value'] for w in cve.get('weaknesses', []) for d in w['description']}
            records.append((int(cve['published'][:4]), sorted(ids)))
    return feed['timestamp'][:10], records


def main():
    nodes = json.load(open(sys.argv[1], encoding='utf-8'))['nodes']
    index = {f'CWE-{n[0]}': i for i, n in enumerate(nodes)}
    published, mapped, counts, updated = Counter(), Counter(), Counter(), ''
    with ProcessPoolExecutor(4) as pool:
        for day, records in pool.map(read, sorted(Path(sys.argv[3]).glob('CVE-*.json.xz'))):
            updated = max(updated, day)
            for year, ids in records:
                found = [index[i] for i in ids if i in index]
                published[year] += 1
                mapped[year] += bool(found)
                for i in found:
                    counts[i, year] += 1
    years = list(range(FIRST, int(updated[:4])))  # Only complete years
    rows = {i: [counts[i, y] for y in years] for i in range(len(nodes))}
    json.dump({
        'updated': updated,
        'years': years,
        'published': [published[y] for y in years],
        'mapped': [mapped[y] for y in years],
        'counts': {i: row for i, row in rows.items() if any(row)},
    }, open(sys.argv[2], 'w', encoding='utf-8'), separators=(',', ':'))
    print(updated, {y: (published[y], mapped[y]) for y in years})


if __name__ == '__main__':
    main()
