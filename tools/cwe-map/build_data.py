#!/usr/bin/env python3
"""Builds www/personal/cwe-map/cwe.json with cwe-explorer (pip install cwe-explorer).

Usage: build_data.py OUTPUT [CATALOG]
CATALOG is a local .xml or .zip from MITRE. Without it, cwe-explorer downloads
the latest one.

Each node is [id, name, level, parent index, search text, description,
other parents' indices, status, mapping mark, year of publication].
Nodes are in depth-first order, so a parent always precedes its children and
a subtree is a contiguous range. The Blood engine relies on that order.
"""
import json
import re
import sys

from cwe_explorer.data import load_catalog
from cwe_explorer.details import load_details

output = sys.argv[1]
source = sys.argv[2] if len(sys.argv) > 2 else None
# Without a local file, refresh: the cached catalog could be an old one
catalog = load_catalog(source, refresh=source is None)
details = load_details(catalog['version'], catalog['date'], source)
STATUSES = ['Stable', 'Usable', 'Draft', 'Incomplete']
# The marks cwex prints: whether MITRE advises against using an entry to classify
MARKS = {'Prohibited': '✗', 'Discouraged': '!', 'Allowed-with-Review': '?'}
LEVELS = ['Pillar', 'Class', 'Base', 'Variant', 'Compound']


def alternate_terms(i):
    return [item['head'] for section in details.get(i, []) if section['key'] == 'Alternate_Terms'
            for item in section['items']]


weaknesses = {
    int(i): {
        'name': w['name'],
        'level': LEVELS.index(w['abstraction']),
        'parents': w['parents'],
        'terms': alternate_terms(i),
        'description': w['description'],
        'status': STATUSES.index(w['status']),
        'mark': MARKS.get(w['mapping'].get('usage'), ''),
        'year': int(w['published'][:4] or 0),
    }
    for i, w in catalog['weaknesses'].items() if w['status'] != 'Deprecated'
}

children = {}
for i, w in weaknesses.items():
    parent = next((p for p in w['parents'] if p in weaknesses), None)
    children.setdefault(parent, []).append(i)

nodes, index = [], {}


def search_text(w):
    """Common names first ("XSS", "SQL Injection"): the engine ranks early words higher."""
    nick = re.search(r"\('?(.+?)'?\)$", w['name'])
    return ' '.join(w['terms'] + ([nick[1]] if nick else []) + [w['name']]).lower()


def visit(i, parent):
    w = weaknesses[i]
    index[i] = len(nodes)
    nodes.append([i, w['name'], w['level'], parent, search_text(w), w['description'],
                  None, w['status'], w['mark'], w['year']])
    for c in sorted(children.get(i, [])):
        visit(c, index[i])


for top in sorted(children[None]):
    visit(top, -1)
for i, w in weaknesses.items():
    # The first parent is the one drawn
    nodes[index[i]][6] = [index[p] for p in w['parents'] if p in weaknesses][1:]
assert len(nodes) == len(weaknesses), 'some weaknesses are not reachable from a pillar'

with open(output, 'w', encoding='utf-8') as f:
    json.dump({'version': catalog['version'], 'nodes': nodes}, f, ensure_ascii=False, separators=(',', ':'))
print(f"CWE {catalog['version']}: {len(nodes)} weaknesses")
