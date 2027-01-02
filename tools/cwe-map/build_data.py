#!/usr/bin/env python3
"""Builds www/personal/cwe-map/cwe.json from MITRE's CWE XML catalog.

Usage: build_data.py cwec_vX.Y.xml cwe.json
Each node is [id, name, level, parent index, search text, description].
Nodes are in depth-first order, so a parent always precedes its children and
a subtree is a contiguous range. The Blood engine relies on that order.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET

root = ET.parse(sys.argv[1]).getroot()
ns = {'c': root.tag[1:].split('}')[0]}
LEVELS = ['Pillar', 'Class', 'Base', 'Variant', 'Compound']


def text(el):
    return re.sub(r'\s+', ' ', ''.join(el.itertext())).strip() if el is not None else ''


weaknesses = {}
for w in root.find('c:Weaknesses', ns):
    if w.get('Status') == 'Deprecated':
        continue
    parents = [
        (r.get('Ordinal') != 'Primary', int(r.get('CWE_ID')))
        for r in w.findall('c:Related_Weaknesses/c:Related_Weakness', ns)
        if r.get('Nature') == 'ChildOf' and r.get('View_ID') == '1000'
    ]
    weaknesses[int(w.get('ID'))] = {
        'name': w.get('Name'),
        'level': LEVELS.index(w.get('Abstraction')),
        'parents': [p for _, p in sorted(parents, key=lambda t: t[0])],
        'terms': [text(t) for t in w.findall('c:Alternate_Terms/c:Alternate_Term/c:Term', ns)],
        'description': text(w.find('c:Description', ns)),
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
    nodes.append([i, w['name'], w['level'], parent, search_text(w), w['description']])
    for c in sorted(children.get(i, [])):
        visit(c, index[i])


for top in sorted(children[None]):
    visit(top, -1)
assert len(nodes) == len(weaknesses), 'some weaknesses are not reachable from a pillar'

with open(sys.argv[2], 'w', encoding='utf-8') as f:
    json.dump({'version': root.get('Version'), 'nodes': nodes}, f, ensure_ascii=False, separators=(',', ':'))
print(f"CWE {root.get('Version')}: {len(nodes)} weaknesses")
