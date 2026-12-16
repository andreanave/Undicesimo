"""Prova il segnapunti in Chromium con i soli file locali e la rosa di esempio."""
from os import getenv
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]


def local(route):
    path = urlsplit(route.request.url).path.lstrip('/')
    if path not in ('polso.html', 'polso.css', 'polso.mjs', 'polso-core.mjs', 'vendor/qrcode.mjs'):
        return route.abort()
    route.fulfill(path=root / path, content_type='text/javascript' if path.endswith('.mjs') else None)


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
    browser.close()
    print('Segnapunti verificato su tre dimensioni simulate.')
