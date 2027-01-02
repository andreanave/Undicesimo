"""Prova il segnapunti in Chromium con i soli file locali e la rosa di esempio."""
from os import getenv
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]


def local(route):
    path = urlsplit(route.request.url).path.lstrip('/')
    if path not in ('config.js', 'polso.html', 'polso.css', 'polso.mjs', 'polso-core.mjs', 'vendor/qrcode.mjs'):
        return route.abort()
    route.fulfill(path=root / path, content_type='text/javascript' if path.endswith(('.mjs','.js')) else None)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=getenv('CHROMIUM'))
    page = browser.new_page(is_mobile=True, has_touch=True)
    page.route('**/*', local)
    page.goto('https://polso.test/polso.html')

    def key(name):
        return page.locator(f'[data-key="{name}"]')

    score = page.locator('.score strong')
    for width, height in [(162, 145), (187, 165), (208, 248)]:
        page.set_viewport_size(dict(width=width, height=height))
        key('p0').tap()
        expect(page.locator('.return-note')).to_be_in_viewport(ratio=1)
        key('back').tap()
        expect(score).to_have_text('0 – 0')

    key('p0').tap()
    key('e0').tap()
    key('p1').tap()
    key('e3').tap()
    expect(score).to_have_text('1 – 0')
    key('undo').tap()
    expect(page.locator('.badge')).to_have_text('Assist · Max')
    expect(key('remove')).to_be_disabled()
    key('remove').evaluate('button => button.click()')
    key('back').tap()
    expect(key('undo')).to_contain_text('Assist · Max')
    key('undo').tap()
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    expect(key('undo')).to_contain_text('Assist · Max')
    key('undo').tap()
    key('remove').tap()
    page.reload()
    expect(key('undo')).to_contain_text('Gol · Leo')
    expect(score).to_have_text('1 – 0')
    key('summary').tap()
    key('reset').tap()
    expect(key('clear')).to_be_disabled()
    key('summary').tap()
    expect(score).to_have_text('1 – 0')
    key('reset').tap()
    key('clear').tap()
    page.reload()
    expect(score).to_have_text('0 – 0')
    expect(key('undo')).to_have_count(0)
    # Simula la sola lettura della formazione e cambia gara senza cambiare URL.
    data = dict(mid='x', date='2030-01-01', a=['u0','u1'], b=['u2','u3'], names=['Leo','Max','Gio','Eli'])
    response = data
    token = 'a' * 64

    def serve(route):
        assert route.request.method == 'POST'
        assert route.request.post_data_json == {'chiave': token}
        assert token not in route.request.url and 'authorization' not in route.request.headers
        if response == 'offline':
            return route.abort()
        route.fulfill(json=response, headers={'Access-Control-Allow-Origin': '*'})

    page.route('**/rest/v1/rpc/leggi_polso', serve)
    page.goto('https://polso.test/polso.html?v=15#gara/' + token)
    expect(key('p0')).to_have_text('Leo')
    key('p0').tap()
    key('e0').tap()
    page.reload()
    expect(score).to_have_text('1 – 0')
    page.locator('[data-key=summary]').tap()
    response = {**data, 'mid':'y'}
    key('reload').tap()
    expect(score).to_have_text('0 – 0')
    for response, text in [({'stato':'pausa'}, 'Nessuna gara'), ({'stato':'attesa'}, 'Squadre da preparare'),
                           ('offline','Verifica la rete'), ({'stato':'revocato'}, 'revocato')]:
        page.reload()
        expect(page.locator('h2')).to_contain_text(text)
        expect(page.locator('.player')).to_have_count(0)
    response = data
    key('reload').tap()
    expect(score).to_have_text('1 – 0')
    # A parità di rosa e ID gara, i dati di due gruppi devono restare distinti.
    page.goto('https://polso.test/polso.html?v=23&gruppo=2#gara/' + token)
    expect(score).to_have_text('0 – 0')
    page.goto('https://polso.test/polso.html?v=23#gara/' + token)
    expect(score).to_have_text('1 – 0')
    assert token not in page.evaluate('JSON.stringify(localStorage)')
    sent = []
    page.add_init_script('window.WebSocket = class { close(){} }')
    def relay(route):
        sent.append(route.request.post_data_json['messages'][0])
        route.fulfill(status=202,headers={'Access-Control-Allow-Origin': '*'})
    page.route('**/realtime/v1/api/broadcast',relay)
    page.goto('https://polso.test/polso.html?v=32#stadio/'+'a'*48+'/prova')
    key('stadium').tap()
    key('audio-start').tap()
    key('p0').tap()
    with page.expect_response('**/realtime/v1/api/broadcast'):
        key('e0').tap()
    assert [m['payload']['action'] for m in sent] == ['start','goal']
    assert sent[-1]['payload']['index'] == 0
    assert len(sent[-1]['payload']['score']) == 2
    assert 'Leo' not in str(sent)
    # Socket aperto senza conferma. La seconda via deve riusare l'identificativo.
    sent.clear()
    page.add_init_script("""window.framesSent=[];window.WebSocket=class {
      constructor(){window.ws=this;this.readyState=1;setTimeout(()=>this.onopen(),0)}
      close(){this.readyState=3}
      send(raw){
        const {event,payload,ref,topic}=JSON.parse(raw)
        if(event==='phx_join'){
          this.topic=topic
          this.onmessage({data:JSON.stringify({event:'phx_reply',payload:{status:'ok'},ref,topic})})
        }else if(event==='broadcast')framesSent.push(payload.payload)
      }
    }""")
    page.goto('https://polso.test/polso.html?v=38.1#stadio/'+'b'*48+'/prova')
    page.wait_for_function('window.framesSent.length>0')
    key('p0').tap()
    with page.expect_response('**/realtime/v1/api/broadcast',timeout=8000):
        key('e0').tap()
    goal = page.evaluate("framesSent.find(p=>p.action==='goal')")
    assert sent[-1]['payload'] == goal
    expect(score).to_have_text('1 – 0')
    key('p1').tap()
    key('e3').tap()
    page.evaluate("""()=>{
      const a=framesSent.find(p=>p.action==='assist')
      ws.onmessage({data:JSON.stringify({topic:ws.topic,event:'broadcast',payload:{event:'timer',
        payload:{at:Date.now(),ms:10000,running:true,ended:false,saved:a.log.rev,ack:a.at+'-'+a.seq}}})})
    }""")
    page.wait_for_timeout(2250)
    assert len(sent)==1
    expect(score).to_have_text('1 – 0')
    expect(page.locator('body')).not_to_contain_text('Da sincronizzare')
    browser.close()
    print('Segnapunti verificato su tre dimensioni simulate.')
