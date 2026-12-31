"""Run offline with python -B -m unittest discover -s tests."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / 'recall-leaf'
sys.path.insert(0,str(SKILL/'scripts'))
from leaf.compiler import render
from leaf.course import deck_from
from leaf.guards import url
from leaf.candidates import candidates
from leaf.media import image_data
from leaf.lesson import parse_item

DECKS = [ROOT/'demo'/name for name in ('deck.json','geography/deck.json','computing/deck.json')]
SAMPLE = SKILL/'references'/'example.json'


class Tests(unittest.TestCase):
    def test_demo(self):
        for fn,count,blanks in zip(DECKS,[10,1,1],[45,3,5]):
            deck = deck_from(fn)
            self.assertEqual(len(deck['items']),count)
            self.assertEqual(sum(len(q['blanks']) for q in deck['items']),blanks)
            for q in deck['items']:
                self.assertTrue(any(c.get('image') for c in q['cards']))
                s = q.get('prefix','')
                for part,b in zip(q['parts'],q['blanks']):
                    s += part + b['text']
                self.assertEqual(s + q['parts'][-1],q['answer'])
        self.assertEqual(render(DECKS,ROOT/'index.html',True),(ROOT/'index.html').read_text(encoding='utf8'))

    def test_multibook_is_offline(self):
        html = render([DECKS[1],SAMPLE],Path('local.html'))
        for forbidden in ['src="http','<script src=','<link rel="stylesheet"']:
            self.assertNotIn(forbidden,html)
        for keyword in ['data:image/jpeg;base64,','牛顿第一定律','公转']:
            self.assertIn(keyword,html)
        with self.assertRaises(ValueError):
            render([SAMPLE,SAMPLE],Path('local.html'))

    def test_bad_item(self):
        q = json.loads(SAMPLE.read_bytes())['items'][0]
        q['kind']='原文'
        for bad in [None,False,0,-1,'','  ']:
            q['page']=bad
            with self.assertRaises(ValueError):
                parse_item(q,1,{})
        q['page']=12
        for field,value in [('prefix','错签'),('blanks',q['blanks'][:1]),('visualNote',''),('strict','false')]:
            with self.assertRaises(ValueError):
                parse_item(dict(q,**{field:value}),1,{})
        for field,value in [('text','擅自改写'),('wrong',['相同','相同']),('at',901)]:
            b=copy.deepcopy(q)
            b['blanks'][0][field]=value
            with self.assertRaises(ValueError):
                parse_item(b,1,{})

    def test_image_validation(self):
        meta = json.loads(DECKS[1].read_bytes())['images']['rotation']
        with tempfile.TemporaryDirectory() as name:
            folder = Path(name).resolve()
            for broken in [b'\x89PNG\r\n\x1a\n'+bytes(80),(DECKS[1].parent/'orbit.jpg').read_bytes()]:
                (folder/'bad.png').write_bytes(broken)
                with self.assertRaises(ValueError):
                    image_data(dict(meta,src='bad.png'),folder,'sample',None)
            with self.assertRaises(ValueError):
                image_data(dict(meta,src='../test.png'),folder,'sample',None)

    def test_unsafe_links(self):
        for bad in ['javascript:alert(1)','http://example.org','https://a:b@example.com/',
                    'https://localhost:1234/','https://127.0.0.1/','https://example.org/?access_token=123']:
            with self.assertRaises(ValueError):
                url(bad,'test')

    def test_extract_candidates_and_escaping(self):
        sample = '简述甲。\n原文甲：第一、\n第二。\n记忆口诀：甲乙。\n问题：简述乙。\n答：丙和丁。'
        rows = list(candidates(sample))
        self.assertEqual([t['answerLines'] for t in rows],['甲：第一、\n第二。','丙和丁。'])
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp)/'course.json'
            data = json.loads(SAMPLE.read_bytes())
            data['items'][0]['scene'] = '</script><script>INVALID</script>'
            path.write_bytes(json.dumps(data).encode())
            html = render([path],path.with_suffix('.html'))
            self.assertNotIn('<script>INVALID',html)
            self.assertIn(r'\u003c/script\u003e',html)


if __name__ == '__main__':
    unittest.main()
