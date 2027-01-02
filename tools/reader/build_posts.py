#!/usr/bin/env python3
"""Collects the posts and their words in www/personal/reader/posts.json.

The blog index says which posts exist, so a new entry only has to be there.
"""
import collections
import html
import json
import pathlib
import re

WWW = pathlib.Path(__file__).resolve().parents[2] / 'www'
STOP = {
    'en': '''a about above actually after again all alone already also always am an and another any anybody anything are around as ask at away back be
because been before behind being below best better between big both but by call called came can cannot careful change chose choose come comes could
day did different do does doing done down each easy either else end enough even ever every everybody everything exactly example fact far few find first
five for found four free from full get gets give gives go goes going good got great had half happens hard has have having he help here how however i if in
inside instead into is it its itself just keep know last later least less let like line list little long look looks lot made make makes many matter may me
mean means might mine minute minutes more most much must my name need needs never new next no nobody none not nothing now of off often ok on once one only
open or other others our out outside over own part people piece place please point press put question quick read reading real really reason right run
running runs said same say says second see set several she short should show side simple since small so some somebody something sometimes start still stop
such sure take takes tell than thank thanks that the their them then there these they thing things think this those three through time to together too
took top toward true try turn two under until up us use used useful uses using usual usually version very want wants was way we week well went were what
when where whether which while who whole why will with without word work works would write writes writing written year yes yet you your yours''',
    'es': '''a abajo además adiós ahí ahora al algo alguien algún alguna algunas algunos allí antes aquel aquello aquí arriba así aun aunque aún bien
bueno buena buen busca cada caja casi caso cierto cinco claro como con contra corto cosa cosas cual cualquier cualquiera cuando cuanto cuatro cuál cuánto
cuándo cómo da dar de debe decir deja dejar del demás dentro desde después detrás dice día días distinto distintos donde dos durante dónde e el ella ellas
ellos empezar en encima entonces entre era eran eres es esa esas ese eso esos esta estaba estado estar estas este esto estos está están estás etc falta fin
forma fue fuera fueron gracias gran grande ha haber había hace hacen hacer hacia han hasta hay haz he hecho hora hoy igual incluso ir justo la lado las le
lee leer lo los luego línea línea lista mal manera mano más me mejor menos mi mientras mil minuto minutos mira mis misma mismas mismo mismos momento mucha
muchas mucho muchos muy más nada nadie necesita necesitas ni ninguna ninguno ningún no nombre nos nosotros nuestra nuestro nuestros nueva nuevo nuevos nunca
o otra otras otro otros para parte pasa pasar paso pequeña pequeño pero persona personas poco pocos poder pon poner por porque primer primera primero propia
propio prueba pueda puede pueden puedes pues punto pásate qué que queda quedan quien quién quiera quiere quieres quieren razón real resto sabe saber sacar
sale salir se sea segundo segundos seguir según ser si sido siempre siguiente sigue simple sin sino sitio sobre sola solo son su sus suya sí tal también
tampoco tan tanto te ten tener tenía tercer ti tiene tienen tienes toca toda todas todavía todo todos trabajo tras tres tu tus tuya tú un una unas uno unos
usa usan usar uso va vale vamos van varias varios vas veces ver verdad vez vida viene visto vistazo voy vuelve vuelta y ya yo él lleva llevan llega''',
}
TERMS = 60
# Tags are in English: how the Spanish text says them
SPANISH = {
    'agent': 'agente', 'agents': 'agente', 'code': 'código', 'development': 'desarrollo', 'generation': 'generación',
    'productivity': 'productividad', 'research': 'investigación', 'resources': 'recursos', 'security': 'seguridad',
    'specification': 'especificación', 'spec': 'especificación', 'evaluation': 'evaluación', 'evals': 'evaluación',
}
# Words of titles and tags that do not name a topic
VAGUE = set('''accepted aceptado case nobody hurt heridos habido metido handing handed laptop portátil suelta entregarle loose letting package empaquetar
catalog catálogo needed necesitabas exprimir herramienta standard única idea estandarizar understanding importa guiado driven didactic local resources recursos
level proper abstraction assessing paper our nuestro artículo conocimiento knowledge website site blog google from source find open single usando using post kit workload
'''.split())


TOPICS = {'en': set(), 'es': set()}


def text(fragment):
    return html.unescape(re.sub(r'<[^>]+>', ' ', fragment)).strip()


def one_line(fragment):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', fragment))).strip()


def section(page, lang):
    found = re.search(rf'<section data-lang="{lang}">(.*?)</section>', page, re.S)
    if not found:
        raise SystemExit(f'No section in {lang}')
    return found[1]


def words(page, lang):
    """How often each word appears, without code. Tags count more."""
    body = section(page, lang)
    prose = re.sub(r'<(pre|svg|script|figcaption)\b.*?</\1>', ' ', body[body.index('class="post-prose"') + 20:], flags=re.S)
    stop = set(STOP[lang].split())
    count = collections.Counter(w for w in re.findall(r'[a-záéíóúüñ]{3,}', text(prose).lower()) if w not in stop)
    for tag in re.findall(r'class="post-tag">([^<]+)<', body):
        for word in re.findall(r'[a-z]{3,}', tag.lower()):
            word = SPANISH.get(word, word) if lang == 'es' else word
            if word not in stop:
                count[word] += 5
                TOPICS[lang].add(word)
    for plural in list(count):
        for single in (plural[:-1], plural[:-2] if plural.endswith('es') else ''):
            if plural.endswith('s') and len(single) > 2 and count[single]:
                count[single] += count.pop(plural)
                break
    return count


def main():
    index = (WWW / 'blog/index.html').read_text()
    posts = {}
    for lang in ('en', 'es'):
        for item in re.findall(r'<li\b.*?</li>', section(index, lang), re.S):
            slug = re.search(r'href="/blog/([^"/]+)/"[^>]*>(.*?)</a>', item, re.S)
            post = posts.setdefault(slug[1], {'slug': slug[1], 'title': {}})
            post['title'][lang] = one_line(slug[2])
            TOPICS[lang].update(re.findall(r'[a-záéíóúüñ]{3,}', post['title'][lang].lower()))
            badge = re.search(r'blog-list__badge[^>]*>(.*?)</span>', item, re.S)
            post['topic'] = one_line(badge[1]) if badge else post['title'][lang]
            for key in ('cover', 'emblem'):
                value = re.search(rf'data-{key}="([^"]*)"', item)
                if value:
                    post[key] = html.unescape(value[1])
    posts = list(posts.values())
    terms = {}
    for lang in ('en', 'es'):
        counts = [words((WWW / 'blog' / p['slug'] / 'index.html').read_text(), lang) for p in posts]
        kept = [dict(sorted(c.items(), key=lambda x: (-x[1], x[0]))[:TERMS]) for c in counts]
        names = sorted({w for c in kept for w in c})
        topics = {w for w in TOPICS[lang] | {t[:-k] for t in TOPICS[lang] for k in (1, 2) if t.endswith('s')}
                  if w not in VAGUE and (lang, w) != ('es', 'code')}
        kept = [{w: n * 3 if w in topics else n for w, n in c.items()} for c in kept]
        terms[lang] = {'names': names, 'topics': [i for i, w in enumerate(names) if w in topics], 'counts': [[x for w in sorted(c) for x in (names.index(w), c[w])] for c in kept]}
    out = WWW / 'personal/reader/posts.json'
    out.write_text(json.dumps({'posts': posts, 'terms': terms}, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'{len(posts)} posts, {out.stat().st_size} bytes')


if __name__ == '__main__':
    main()
