"""Visible end-to-end acceptance for the three-subject demo. No credentials needed."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DECKS = [json.loads((ROOT / 'demo' / path).read_bytes())
         for path in ['deck.json','geography/deck.json','computing/deck.json']]


def click(page, name, parent=''):
    page.locator(parent+' [data-do="'+name+'"]').first.click()


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")


def verify(page, url):
    page.goto(url + '#q08')
    page.wait_for_selector('.picture')
    assert page.locator('#title').inner_text() == '腹部检查'
    click(page,'zoom')
    assert page.locator('dialog img').evaluate('im=>im.naturalWidth>0')
    page.keyboard.press('Escape')
    click(page,'sources')
    assert page.locator('dialog a').count() >= 6
    click(page,'close')
    click(page,'hide')
    assert page.locator('.copy').count()==0
    click(page,'hide')
    count=0
    for k, d in enumerate(DECKS):
        click(page,'directory','.nav')
        page.locator('select').select_option(str(k))
        page.locator('.directory-btn').first.click()
        for j,q in enumerate(d['items']):
            if j: click(page,'next','.nav')
            page.locator('#switch button').first.click()
            assert page.locator('#subject').text_content()==d['title']
            assert page.locator('#question').text_content()==q['question']
            assert page.locator('.copy').text_content()==q['answer']
            assert not overflow(page), (k,j,'图解')
            assert page.locator('.picture').count()==len(q['cards'])
            page.evaluate('()=>Promise.all([...document.images].map(i=>i.decode()))')
            click(page,'mode','.leaf')
            assert page.locator('.slot').count()==len(q['blanks'])
            if j==0:
                page.locator('.slot').nth(1).click()
                assert page.locator('.cue').text_content()==q['blanks'][1]['cue']
                page.locator('.slot').first.click()
                page.locator('.choice').filter(has_text=q['blanks'][0]['wrong'][0]).first.click()
                assert page.locator('.wrong-choice').count()==1
                assert q['blanks'][0]['tip'] in page.locator('.tip').text_content()
                old = page.locator('.choice').all_text_contents()
                page.reload()
                assert page.locator('.choice').all_text_contents()==old
            for i,b in enumerate(q['blanks']):
                assert page.locator('.cue').text_content() == b['cue'],(j,i)
                opts = [s[1:] for s in page.locator('.choice').all_text_contents()]
                assert sorted(opts)==sorted([b['text'],*b['wrong']])
                if i%2==0: page.locator('.choice').nth(opts.index(b['text'])).click()
                else: page.keyboard.press(str(1+opts.index(b['text'])))
                assert not overflow(page),(k,j,'填空',i)
                count+=1
            assert page.locator('.blanked').text_content()==q['answer']
            if j==0:
                click(page,'retryMissed')
                assert page.locator('.slot:not(.filled)').count()==1
                page.locator('.choice').filter(has_text=q['blanks'][0]['text']).click()
            click(page,'mode','.leaf')
            assert page.locator('[data-do=compare]').is_disabled()
            click(page,'hint')
            assert page.locator('.memory p').text_content()==q['memory']
            assert page.locator('.copy').count()==0
            answer = q['answer'].removeprefix(q.get('prefix',''))
            bad = answer.replace(q['blanks'][0]['text'],'错字',1)
            page.locator('textarea').fill(bad)
            if j==0:
                page.reload()
                assert page.locator('textarea').input_value()==bad
            click(page,'compare')
            assert page.locator('mark').count() and page.locator('del').count()
            assert page.locator('.missing').count()>=1
            page.locator('textarea').fill(q['answer'] if j%2 else answer.replace('、',' ').rstrip('。'))
            page.locator('textarea').press('Control+Enter')
            assert '与答案一致' in page.locator('.result').inner_text(), (q['title'],page.locator('.result').inner_text())
            assert not overflow(page), (k,j,'默写')
            if j==0:
                click(page,'rewrite')
                assert page.locator('textarea').input_value()==''
            print('ok', d['title'],j+1,flush=True)
    print('completed',count,'blanks',flush=True)
    assert count==53


def run():
    parser=argparse.ArgumentParser()
    parser.add_argument('path',type=Path,default=ROOT/'index.html',nargs='?')
    parser.add_argument('--port',type=int,default=0,help='Optional debugging port in the isolated test browser')
    args=parser.parse_args()
    uri=args.path.resolve().as_uri()
    with sync_playwright() as p:
        errors=[]
        flags=['--remote-debugging-address=127.0.0.1','--remote-debugging-port='+str(args.port)] if args.port else []
        browser=p.chromium.launch(channel='msedge',headless=False,args=flags)
        try:
            for width in (1280,390):
                page=browser.new_page(viewport={'width':width,'height':844},is_mobile=width<600,has_touch=width<600)
                page.set_default_timeout(5000)
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('request',lambda req:errors.append(req.url) if req.url.startswith(('http:','https:')) else None)
                page.context.set_offline(True)
                verify(page,uri)
                page.close()
            assert not errors, errors
        finally:
            browser.close()


if __name__=='__main__':
    run()
