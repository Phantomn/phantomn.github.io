from html.parser import HTMLParser

class Anchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            self.hrefs.append(dict(attrs).get('href'))

TARGET = '/ko/docs/start/'
MISSING = '<p>시작하기</p>'
PRESENT = '<a href="/ko/docs/start/">시작하기</a>'

def audit(required=True, available=True, selected='render-link', ran=True,
          run='r17', digest='d17', content=PRESENT):
    if not required:
        return 'skip'
    if not available:
        return 'not-discovered'
    if selected != 'render-link':
        return 'wrong-tool'
    if not ran:
        return 'execution-error'
    if (run, digest) != ('r17', 'd17'):
        return 'stale-evidence'
    anchors = Anchors()
    anchors.feed(content)
    anchors.close()
    return 'present' if TARGET in anchors.hrefs else 'missing'

cases = [
    ('A', dict(selected='source-link', content=MISSING), 'wrong-tool'),
    ('B', dict(available=False, selected=None, content=MISSING), 'not-discovered'),
    ('A2', dict(content=MISSING), 'missing'),
    ('P', dict(), 'present'),
    ('W', dict(content='<a href="/en/docs/start/">Start</a>'), 'missing'),
    ('T', dict(ran=False), 'execution-error'),
    ('S', dict(run='r16', digest='d16'), 'stale-evidence'),
    ('N', dict(required=False), 'skip'),
]
for name, case, expected in cases:
    actual = audit(**case)
    assert actual == expected, (name, actual, expected)
    print(name, actual)
print(f'{len(cases)}/{len(cases)}')

# Additional checks bind a target element to bytes read independently from disk.
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

class TargetHTML(HTMLParser):
    def __init__(self, target_id):
        super().__init__()
        self.target_id = target_id
        self.matches = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id') == self.target_id:
            self.matches.append((tag, a.get('href')))

@dataclass(frozen=True)
class Manifest:
    build: str
    locale: str
    route: str
    digest: str

def inspect(path, manifest, receipt):
    if (receipt['build'],receipt['locale'],receipt['route']) != (manifest.build,manifest.locale,manifest.route):
        return 'wrong-artifact'
    try:
        data = path.read_bytes()
    except FileNotFoundError:
        return 'read-error'
    if sha256(data).hexdigest() != manifest.digest:
        return 'stale-or-replaced'
    anchors = TargetHTML('get-started')
    anchors.feed(data.decode())
    anchors.close()
    if len(anchors.matches) != 1:
        return 'ambiguous-target' if anchors.matches else 'missing-target'
    tag,href = anchors.matches[0]
    if tag != 'a':
        return 'target-is-not-anchor'
    return 'present' if href==TARGET else 'wrong-href'

with TemporaryDirectory() as temp:
    p = Path(temp)/'preview.html'
    receipt = {'build':'r17','locale':'ko','route':'/ko/preview/','digest':'agent-claim'}
    def test_fixture(markup, override=None, unlink=False, changed=None):
        raw = markup.encode()
        manifest = Manifest('r17','ko','/ko/preview/',sha256(raw).hexdigest())
        p.write_bytes(raw)
        if override:
            receipt_for_run = {**receipt,**override}
        else:
            receipt_for_run = receipt
        if unlink:
            p.unlink()
        elif changed is not None:
            p.write_text(changed)
        return inspect(p,manifest,receipt_for_run)
    correct = '<a id="get-started" href="/ko/docs/start/">시작하기</a>'
    wrong_locale = '<a id="get-started" href="/en/docs/start/">Start</a>'
    new_tests = [
        ('expected target', test_fixture(correct), 'present'),
        ('same href elsewhere does not satisfy target', test_fixture(wrong_locale+'<a id="other" href="/ko/docs/start/">다른 링크</a>'),'wrong-href'),
        ('right words rendered as text',test_fixture('<span id="get-started">시작하기</span>'),'target-is-not-anchor'),
        ('reported same build but bytes replaced',test_fixture(correct,changed=wrong_locale),'stale-or-replaced'),
        ('correct href in wrong locale receipt',test_fixture(correct,override={'locale':'en'}),'wrong-artifact'),
        ('two matching IDs',test_fixture(correct+correct),'ambiguous-target'),
        ('no file',test_fixture(correct,unlink=True),'read-error'),
    ]
for n,a,e in new_tests:
    assert a==e,(n,a,e)
    print(f'{n}: {a}')
print(f'{len(new_tests)}/{len(new_tests)} artifact checks')
