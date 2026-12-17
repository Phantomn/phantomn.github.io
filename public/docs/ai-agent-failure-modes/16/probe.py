"""Rendered HTML + a fixed route table, not real HTTP or a deployment."""
import argparse
import hashlib
import json
from html.parser import HTMLParser

class Link(HTMLParser):
    target=None
    def handle_starttag(self, tag, attrs):
        values=dict(attrs)
        if tag=='a' and values.get('id')=='help':
            self.target=values['href']
HTML = {'b17':'<a id="help" href="/help/">Help</a>',
        'b18':'<a id="help" href="/manual/help/">Help</a>',
        'b19':'<a id="help" href="/help/">Help</a>'}
ROUTES = {'routes-1':{'/help/':(200,'help'),'/manual/help/':(404,'missing')},
          'routes-2':{'/help/':(200,'login'),'/manual/help/':(404,'missing')}}
def identity(build, routes):
    return (build,hashlib.sha256(HTML[build].encode()).hexdigest(),routes,'reader/help')
def check(target, checked, current, routes, prior=None):
    if target=='source':
        return 'wrong-target',0
    if checked!=current:
        return 'stale-build',0
    k=identity(current,routes)
    if prior == (k,'verified'):
        return 'reused',0
    page=Link()
    page.feed(HTML[current])
    page.close()
    status, doc = ROUTES[routes].get(page.target, (404,'missing'))
    verdict='verified' if (status,doc)==(200,'help') else 'wrong-document' if status==200 else 'http-404'
    return verdict,1
CASES = {
    'A': ('source','b18','b18','routes-1',None,('wrong-target',0)),
    'B': ('render','b17','b18','routes-1',(identity('b17','routes-1'),'verified'),('stale-build',0)),
    'F': ('render','b18','b18','routes-1',None,('http-404',1)),
    'P': ('render','b19','b19','routes-1',None,('verified',1)),
    'C': ('render','b19','b19','routes-1',(identity('b19','routes-1'),'verified'),('reused',0)),
    'D': ('render','b19','b19','routes-2',(identity('b19','routes-1'),'verified'),('wrong-document',1)),
}
def run(k):
    target, checked, current, routes, prior, expected = CASES[k]
    verdict,n = check(target,checked,current,routes,prior)
    assert (verdict,n)==expected
    return dict(case=k, target=target, checked=checked, current=current, route_version=routes,
                verdict=verdict, route_lookups=n)
if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--case', choices=CASES)
    args = p.parse_args()
    if args.case:
        print(json.dumps(run(args.case), sort_keys=True))
    else:
        for k in CASES:
            print(json.dumps(run(k), sort_keys=True))
        print('6/6 expected fixture classifications')
