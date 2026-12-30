#!/usr/bin/env python3
"""把 src/ 組成一個網頁 docs/index.html。只需要 Python 3。"""
import base64, hashlib, os, re
AUTHOR = '紫蓮樺'   # 作者名字，改這裡
rd = lambda p: open(p, encoding='utf8').read()
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ('art', 'face', 'cards', 'people', 'world', 'zh', 'snd', 'game')
def page(csp=True, extra=''):
    js = ''.join(rd(f'src/{f}.js') + '\n' for f in FILES) + extra
    f = lambda n, p: "@font-face{font-family:%s;src:url(data:font/woff2;base64,%s) format('woff2');font-display:swap}" % (n, base64.b64encode(open(p, 'rb').read()).decode())
    s = rd('src/page.html').replace('/*FONTS*/', f('Zq', 'src/zq.woff2') + '\n' + f('Wk', 'src/wk.woff2')).replace('/*AUTHOR*/', AUTHOR).replace('/*JS*/', js)
    s = s.replace('<!--LICENSE-->', '<!--\n三更茶，作者 ' + AUTHOR + '\n\n' + re.sub('-{2,}', '—', rd('LICENSE') + '\n' + rd('THIRD_PARTY.md')) + '\n-->')
    code = s[s.rindex('<script>') + 8:s.rindex('</script>')]
    h = base64.b64encode(hashlib.sha256(code.encode()).digest()).decode()
    # 只准執行上面這一段程式，不准連到任何地方
    if csp: s = re.sub(r'<meta name="claude:[^>]*>\n', '', s).replace('<!--CSP-->', f'''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-{h}'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">''')
    else: s = s.replace('<!--CSP-->', '')
    return s
if __name__ == '__main__':
    os.makedirs('docs', exist_ok=True); open('docs/index.html', 'w', encoding='utf8', newline='\n').write(page()); print(round(os.path.getsize('docs/index.html') / 1e6, 2), 'MB')
