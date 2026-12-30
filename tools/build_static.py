#!/usr/bin/env python3
"""Export the TLLC Claude Design canvas (proj/*.dc.html) to a static, clean-URL site.

Usage: python3 build_static.py <proj_dir> <blobs_dir> <out_dir>

Each page becomes <route>/index.html with:
  - pre-parsed JSON templates (<script type="application/x-tllc-template" data-dc="Name">)
  - each component's logic wrapped in TLLC.define("Name", function (DCLogic) { ... return Component; })
  - /_blob/<id> rewritten to /assets/<id>.<ext>; Name.dc.html links rewritten to clean routes
"""
import html, json, os, re, shutil, sys
from html.parser import HTMLParser

PROJ, BLOBS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SITE = 'https://thelittlelettersclub.org'
YEAR_NOTE = '2027'

# route, component, title, description
PAGES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pages.json')))
import subprocess
_camps = json.loads(subprocess.check_output(['node', '-e',
    "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.TLLC_DATA.CAMPAIGNS.map(c=>({slug:c.slug,title:c.title,excerpt:c.excerpt}))))",
    os.path.abspath(os.path.join(PROJ, 'campaigns.js'))]))
for _c in _camps:
    PAGES.append(dict(route='/campaigns/%s/' % _c['slug'], component='Campaign', detail=True,
                      title='%s · Campaigns · The Little Letters Club' % _c['title'], description=_c['excerpt']))
if os.path.exists(os.path.join(PROJ, 'journal.js')):
    _arts = json.loads(subprocess.check_output(['node', '-e',
        "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.TLLC_JOURNAL.ARTICLES.map(c=>({slug:c.slug,title:c.title,excerpt:c.excerpt}))))",
        os.path.abspath(os.path.join(PROJ, 'journal.js'))]))
    for _c in _arts:
        PAGES.append(dict(route='/journal/%s/' % _c['slug'], component='JournalArticle', detail=True,
                          title='%s · The Kindness Journal · The Little Letters Club' % _c['title'], description=_c['excerpt']))
ROUTE = {p['component']: p['route'] for p in PAGES if not p.get('detail')}
# Components that are not pages but have a canonical address anyway
ROUTE.setdefault('Mobile-Home', '/')
ROUTE.setdefault('Mobile-Letterbox', '/letterbox/')

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}

blob_ext = {}
for f in os.listdir(BLOBS):
    i, e = os.path.splitext(f)
    blob_ext[i] = e

used_blobs = set()


def fix_blob(s):
    def r(m):
        i = m.group(1)
        if i not in blob_ext:
            print('  ! missing asset', i)
            return '/assets/' + i + '.png'
        used_blobs.add(i)
        return '/assets/' + i + blob_ext[i]
    return re.sub(r'/_blob/([0-9a-f]{32})', r, s)


def fix_links(s):
    def r(m):
        name, rest = m.group(1), m.group(2) or ''
        if name == 'JournalArticle' and len(rest) > 1:
            return '/journal/' + rest[1:] + '/'
        if name not in ROUTE:
            if not os.path.exists(os.path.join(PROJ, name + '.dc.html')):
                print('  ! link to unknown page', name)
            return m.group(0)
        return ROUTE[name] + rest
    return re.sub(r'(?<![\w/.-])([A-Z][A-Za-z-]*)\.dc\.html(#[\w-]*)?', r, s)


def fix_dynamic(s):
    # Addresses the scripts assemble at run time, which the plain rewrites below can't see.
    if "'/_blob/' + " in s:
        def bare(m):
            i = m.group(1)
            if i not in blob_ext:
                return m.group(0)
            used_blobs.add(i)
            return "'/assets/" + i + blob_ext[i] + "'"
        s = re.sub(r"'([0-9a-f]{32})'", bare, s).replace("'/_blob/' + ", '')
    return re.sub(r"'JournalArticle\.dc\.html#' \+ ([\w.]+)", r"'/journal/' + \1 + '/'", s)


def fix(s):
    return fix_links(fix_blob(fix_dynamic(s)))


ATTR = re.compile(r'''([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?''')


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = []
        self.stack = [('#root', self.root)]

    def _attrs(self):
        raw = self.get_starttag_text()
        m = re.match(r'<\s*([^\s/>]+)', raw)
        tag = m.group(1)
        body = raw[m.end():].rstrip('>').rstrip()
        if body.endswith('/'):
            body = body[:-1]
        out = {}
        for a in ATTR.finditer(body):
            k = a.group(1)
            v = a.group(2) if a.group(2) is not None else a.group(3) if a.group(3) is not None else a.group(4)
            if k[:2] == 'on' and len(k) > 2:
                k = k.lower()
            out[k] = fix(html.unescape(v)) if v is not None else ''
        return tag, out

    def handle_starttag(self, t, attrs):
        tag, a = self._attrs()
        node = [tag, a, []]
        self.stack[-1][1].append(node)
        if t not in VOID:
            self.stack.append((t, node[2]))

    def handle_startendtag(self, t, attrs):
        tag, a = self._attrs()
        self.stack[-1][1].append([tag, a, []])

    def handle_endtag(self, t):
        for k in range(len(self.stack) - 1, 0, -1):
            if self.stack[k][0] == t:
                del self.stack[k:]
                return

    def handle_data(self, d):
        if d:
            self.stack[-1][1].append(fix(d))


def load(name):
    src = open(os.path.join(PROJ, name + '.dc.html'), encoding='utf-8').read()
    head = src.split('<body', 1)[0]
    m = re.search(r'<x-dc>(.*)</x-dc>', src, re.S)
    body = m.group(1)
    helmet = ''
    hm = re.search(r'<helmet>(.*?)</helmet>', body, re.S)
    if hm:
        helmet = hm.group(1)
        body = body[:hm.start()] + body[hm.end():]
    p = Tree()
    p.feed(body)
    p.close()
    sm = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S)
    code = sm.group(1) if sm else ''
    imports = set(re.findall(r'<dc-import name="([A-Za-z-]+)"', body))
    scripts = [s for s in re.findall(r'<script src="([^"]+)"', head) if 'support.js' not in s]
    styles = re.findall(r'<link rel="stylesheet" href="([^"]+)"', head)
    return dict(tree=p.root, code=code, imports=imports, scripts=scripts, styles=styles, helmet=helmet)


cache = {}


def comp(name):
    if name not in cache:
        cache[name] = load(name)
    return cache[name]


def deps(root):
    order, seen = [], set()

    def walk(n):
        if n in seen:
            return
        seen.add(n)
        for d in sorted(comp(n)['imports']):
            walk(d)
        order.append(n)
    walk(root)
    return order


DEFAULT_CODE = 'class Component extends DCLogic {\n  renderVals() { return Object.assign({}, this.props); }\n}\n'

FONT = ('https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&amp;family=Fraunces:opsz,wght@9..144,400..700'
        '&amp;family=Inter:wght@400;500;600&amp;display=swap')


def esc(s):
    return html.escape(s, quote=True)


OPENING = ''


# Vercel Web Analytics (cookieless page views). Collects only once enabled in the Vercel project.
ANALYTICS = ['<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};</script>',
             '<script defer src="/_vercel/insights/script.js"></script>']


def page_html(p, order):
    css, js, helm = [], [], []
    for n in order:
        c = comp(n)
        for s in c['styles']:
            if s.startswith('http'):
                continue
            u = '/' + s.lstrip('./')
            if u not in css:
                css.append(u)
        for s in c['scripts']:
            u = '/js/' + os.path.basename(s)
            if u not in js:
                js.append(u)
        h = re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>', '', c['helmet'])
        h = re.sub(r'<style>\s*body\{margin:0\}\s*</style>', '', h).strip()
        if h and h not in helm:
            helm.append(fix(h))
    url = SITE + p['route']
    og_img = SITE + '/assets/og-card.png'
    lines = [
        '<!doctype html>', '<html lang="en-SG">', '<head>', '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<title>%s</title>' % esc(p['title']),
        '<meta name="description" content="%s">' % esc(p['description']),
        '<link rel="canonical" href="%s">' % url,
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="The Little Letters Club">',
        '<meta property="og:title" content="%s">' % esc(p['title']),
        '<meta property="og:description" content="%s">' % esc(p['description']),
        '<meta property="og:url" content="%s">' % url,
        '<meta property="og:image" content="%s">' % og_img,
        '<meta property="og:image:alt" content="The Little Letters Club: little creations, lasting connections.">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="theme-color" content="#FFF9F0">',
    ]
    if p.get('noindex'):
        lines.append('<meta name="robots" content="noindex">')
    lines += [
        '<link rel="icon" href="/assets/8bda083cb5af8508bbc9696637fdb16f.png">',
        '<link rel="preconnect" href="https://fonts.googleapis.com">',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '<link rel="stylesheet" href="%s">' % FONT,
    ]
    lines += ['<link rel="stylesheet" href="%s">' % u for u in css]
    lines += helm
    lines.append('<link rel="stylesheet" href="/loading-screen.css">')
    lines.append('<style>body{margin:0}</style>')
    lines += ANALYTICS
    lines += ['</head>', '<body>', OPENING, '<script src="/js/loading-screen.js"></script>', '<div id="app"></div>']
    lines += ['<script src="/js/preact.min.js"></script>', '<script src="/js/tllc-runtime.js"></script>',
              '<script src="/js/asset-ext.js"></script>', '<script src="/js/forms.js"></script>']
    lines += ['<script src="%s"></script>' % u for u in js if u != '/js/forms.js']
    lines += [
              '<noscript><p style="font-family:sans-serif;padding:24px">The Little Letters Club website needs JavaScript turned on. '
              'You can also write to us at <a href="mailto:office@thelittlelettersclubsg.com">office@thelittlelettersclubsg.com</a>.</p></noscript>']
    for n in reversed(order):
        j = json.dumps(comp(n)['tree'], ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
        lines.append('<script type="application/x-tllc-template" data-dc="%s">%s</script>' % (n, j))
    lines.append('<script>')
    for n in order:
        code = comp(n)['code'].strip('\n') or DEFAULT_CODE
        code = fix(code).replace('</script', '<\\/script')
        lines.append('TLLC.define(%s, function (DCLogic) {\n%s\nreturn Component;\n});' % (json.dumps(n), code))
    lines.append('TLLC.start(%s, document.getElementById(\'app\'));' % json.dumps(p['component']))
    lines.append('if (window.TLLCOpening) window.TLLCOpening.ready();')
    lines += ['</script>', '</body>', '</html>', '']
    return '\n'.join(lines)


def main():
    global OPENING
    OPENING = fix(open(os.path.join(PROJ, 'opening.html'), encoding='utf-8').read().strip())
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    for p in PAGES:
        print(p['route'], p['component'])
        order = deps(p['component'])
        d = os.path.join(OUT, p['route'].strip('/'))
        os.makedirs(d, exist_ok=True)
        fn = os.path.join(d, 'index.html') if p['route'] != '/404' else os.path.join(OUT, '404.html')
        if p['route'] == '/404':
            shutil.rmtree(d, ignore_errors=True)
        with open(fn, 'w', encoding='utf-8') as f:
            f.write(page_html(p, order))
    # shared css/js
    for f in ['tokens.css', 'site.css', 'motion.css', 'scrapbook.css', 'letterbox.css', 'rf.css', 'calendar.css', 'loading-screen.css']:
        if os.path.exists(os.path.join(PROJ, f)):
            open(os.path.join(OUT, f), 'w').write(fix_blob(open(os.path.join(PROJ, f)).read()))
    os.makedirs(os.path.join(OUT, 'ds/llc/components'), exist_ok=True)
    open(os.path.join(OUT, 'ds/llc/components/bundle.css'), 'w').write(fix_blob(open(os.path.join(PROJ, 'ds/llc/components/bundle.css')).read()))
    os.makedirs(os.path.join(OUT, 'js'), exist_ok=True)
    for f in ['motion.js', 'letterbox-model.js', 'loading-screen.js']:
        if os.path.exists(os.path.join(PROJ, f)):
            open(os.path.join(OUT, 'js', f), 'w').write(fix_blob(open(os.path.join(PROJ, f)).read()))
    for f in ['forms.js', 'campaigns.js', 'journal.js', 'impact.js', 'calendar.js', 'newsletter.js']:
        if os.path.exists(os.path.join(PROJ, f)):
            open(os.path.join(OUT, 'js', f), 'w').write(fix(open(os.path.join(PROJ, f)).read()))
    reg = open(os.path.join(PROJ, 'letterbox-registry.js')).read()
    reg = reg.replace("return '/_blob/' + id; };", "return '/assets/' + id + ((window.TLLC_ASSET_EXT || {})[id] || '.png'); };")
    ids = set(re.findall(r'[0-9a-f]{32}', reg))
    used_blobs.update(i for i in ids if i in blob_ext)
    open(os.path.join(OUT, 'js', 'letterbox-registry.js'), 'w').write(reg)
    # assets
    os.makedirs(os.path.join(OUT, 'assets'), exist_ok=True)
    for i in sorted(used_blobs):
        shutil.copy(os.path.join(BLOBS, i + blob_ext[i]), os.path.join(OUT, 'assets', i + blob_ext[i]))
    og = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'og-card.png')
    if os.path.exists(og):
        shutil.copy(og, os.path.join(OUT, 'assets', 'og-card.png'))
    ext = {i: blob_ext[i] for i in sorted(used_blobs)}
    open(os.path.join(OUT, 'js', 'asset-ext.js'), 'w').write('window.TLLC_ASSET_EXT = %s;\n' % json.dumps(ext))
    # sitemap
    urls = [p for p in PAGES if p['route'] != '/404' and not p.get('noindex')]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += ['  <url><loc>%s%s</loc></url>' % (SITE, p['route']) for p in urls]
    sm.append('</urlset>')
    open(os.path.join(OUT, 'sitemap.xml'), 'w').write('\n'.join(sm) + '\n')
    open(os.path.join(OUT, 'robots.txt'), 'w').write('User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n' % SITE)
    # vercel.json: clean URLs, legacy .html redirects, aliases for moved pages, headers
    redirects = []
    for p in PAGES:
        r = p['route']
        if r in ('/', '/404') or p.get('detail'):
            continue
        redirects.append({'source': r.rstrip('/') + '.html', 'destination': r, 'permanent': True})
    for old in ['about', 'article', 'chapters', 'collection', 'contact', 'creators', 'event', 'events', 'exco', 'gallery', 'getinvolved', 'harman',
                'india', 'journal', 'kafia', 'kym', 'laks', 'letterbox', 'letterpreview', 'lynn', 'meitong', 'programmes', 'remote', 'sitemap',
                'support', 'supportus', 'team', 'volunteer']:
        src = '/%s.html' % old
        if not any(x['source'] == src for x in redirects):
            redirects.append({'source': src, 'destination': '/%s/' % old, 'permanent': True})
    redirects += [
        {'source': '/index.html', 'destination': '/', 'permanent': True},
        {'source': '/opportunities.html', 'destination': '/campaigns/', 'permanent': False},
        {'source': '/opportunities', 'destination': '/campaigns/', 'permanent': False},
        {'source': '/opportunities/', 'destination': '/campaigns/', 'permanent': False},
        {'source': '/opportunities/:slug', 'destination': '/campaigns/:slug/', 'permanent': False},
        {'source': '/community.html', 'destination': '/collaborate/', 'permanent': False},
        {'source': '/community', 'destination': '/collaborate/', 'permanent': False},
        {'source': '/community/', 'destination': '/collaborate/', 'permanent': False},
        {'source': '/join', 'destination': '/volunteer/#join', 'permanent': False},
        {'source': '/join/', 'destination': '/volunteer/#join', 'permanent': False},
        {'source': '/programmes/little-library.html', 'destination': '/programmes/little-library/', 'permanent': True},
    ]
    vj = {'trailingSlash': True, 'redirects': redirects, 'headers': [
        {'source': '/assets/(.*)', 'headers': [{'key': 'Cache-Control', 'value': 'public, max-age=31536000, immutable'}]},
        {'source': '/(.*)', 'headers': [
            {'key': 'X-Content-Type-Options', 'value': 'nosniff'},
            {'key': 'Referrer-Policy', 'value': 'strict-origin-when-cross-origin'},
            {'key': 'X-Frame-Options', 'value': 'SAMEORIGIN'},
            {'key': 'Permissions-Policy', 'value': 'camera=(), microphone=(), geolocation=()'}]}]}
    open(os.path.join(OUT, 'vercel.json'), 'w').write(json.dumps(vj, indent=2) + '\n')
    print('pages', len(PAGES), 'assets', len(used_blobs))


main()
