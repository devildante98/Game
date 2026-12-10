# (9.35) Novedades para la web (pokegachaonline.es/web/): en cada compilación se copia la lista NEWS del juego a
# web/novedades.json, que la página lee al abrirse. Así la web está siempre al día sin tocarla a mano.
# Se ejecuta desde assemble.py con H (el HTML ya montado) y W (la carpeta src/).
import json as _j, subprocess as _sp, os as _os
def _news_json(H):
    i = H.index('const NEWS=[') + len('const NEWS=')
    d = 0; q = False; e = False
    for k in range(i, len(H)):
        c = H[k]
        if q:
            if e: e = False
            elif c == '\\': e = True
            elif c == '"': q = False
        elif c == '"': q = True
        elif c == '[': d += 1
        elif c == ']':
            d -= 1
            if d == 0: return H[i:k+1]
    raise ValueError('NEWS sin cerrar')
try:
    _lit = _news_json(H)
    _out = _sp.run(['node', '-e', 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.stringify((0,eval)("("+s+")"))))'],
                   input=_lit, capture_output=True, text=True, check=True).stdout
    _L = _j.loads(_out)
    _keep = [{k: n.get(k) for k in ('ver', 'at', 't', 'tt', 'l') if n.get(k) is not None} for n in _L[:80]]
    _ver = re.search(r'const GAME_VER="([^"]+)"', H).group(1)
    _p = _os.path.join(W, '..', 'web', 'novedades.json')
    open(_p, 'w', encoding='utf-8').write(_j.dumps({'ver': _ver, 'n': _keep}, ensure_ascii=False, separators=(',', ':')))
    print('web/novedades.json:', len(_keep), 'novedades, versión', _ver)
except Exception as _x:
    print('AVISO: no se pudo crear web/novedades.json:', _x)
