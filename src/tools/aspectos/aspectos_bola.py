# Genera src/p_skins.css: los aspectos de la Poké Ball grande del gacha (Aspectos para la Poké Ball, versión 8.0).
# Cada aspecto es un dibujo SVG con la misma forma que la Poké Ball normal (ball_svg.py), más un efecto animado en CSS.
# Uso:  python3 src/tools/aspectos/aspectos_bola.py
import os, urllib.parse
AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, '..', '..', 'p_skins.css')

def svg(top, bot=None, band='#3c4444', ring='#313131', btn=('#313131', '#decef7', '#ffffff'), deco='', deco_bot='', glint='#ffffff', gop='.6'):
    hi, base, sh, dk = top
    b = bot or ('#ffffff', '#ece4fb', '#c4bede', '#9d9abb')
    top_clip = 'M6 54 A44 44 0 0 1 94 54 Q50 64 6 54Z'
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><radialGradient id="t" cx="34%" cy="26%" r="78%"><stop offset="0" stop-color="{hi}"/><stop offset=".45" stop-color="{base}"/><stop offset=".8" stop-color="{sh}"/><stop offset="1" stop-color="{dk}"/></radialGradient>
<linearGradient id="b" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="{b[0]}"/><stop offset=".45" stop-color="{b[1]}"/><stop offset=".8" stop-color="{b[2]}"/><stop offset="1" stop-color="{b[3]}"/></linearGradient>
<clipPath id="c"><path d="{top_clip}"/></clipPath><clipPath id="d"><path d="M6 54 Q50 64 94 54 A44 44 0 0 1 6 54Z"/></clipPath></defs>
<circle cx="50" cy="50" r="44" fill="url(#b)"/>
<g clip-path="url(#d)">{deco_bot}</g>
<g clip-path="url(#c)"><circle cx="50" cy="50" r="44" fill="url(#t)"/>{deco}</g>
<path d="M6 54 Q50 64 94 54 L94 60 Q50 71 6 60Z" fill="{band}"/>
<ellipse cx="33" cy="22" rx="9" ry="6" fill="{glint}" opacity="{gop}" transform="rotate(-30 33 22)"/>
<ellipse cx="29" cy="19" rx="4" ry="2.6" fill="#ffffff" opacity=".85" transform="rotate(-30 29 19)"/>
<circle cx="40" cy="61" r="12.5" fill="{btn[0]}"/><circle cx="40" cy="61" r="8.5" fill="{btn[1]}"/><circle cx="39" cy="60" r="5.5" fill="{btn[2]}"/><circle cx="37.5" cy="58.5" r="1.8" fill="#ffffff" opacity=".9"/>
<ellipse cx="66" cy="80" rx="14" ry="5" fill="#ffffff" opacity=".3" transform="rotate(-18 66 80)"/>
<circle cx="50" cy="50" r="44" fill="none" stroke="{ring}" stroke-width="5"/>
</svg>'''
    return "url('data:image/svg+xml," + urllib.parse.quote(' '.join(s.split()), safe=':/=;, ') + "')"

stars = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity="{o}"/>' for x, y, r, o in
                [(20, 40, 1.2, .9), (30, 18, .9, .8), (45, 28, 1.5, 1), (60, 14, .8, .7), (72, 30, 1.1, .9), (84, 42, .9, .8), (55, 44, .7, .6), (38, 46, 1, .8), (66, 46, 1.3, .9)])
SK = {
    'great': svg(('#6fc0ff', '#3a8cf0', '#2a5fc8', '#1c3d8a'), deco='<path d="M12 30 Q22 16 34 12 L40 22 Q28 26 20 38Z" fill="#e2403a"/><path d="M88 30 Q78 16 66 12 L60 22 Q72 26 80 38Z" fill="#c33434"/>'),
    'ultra': svg(('#5a6470', '#3a434c', '#262d34', '#14191e'), deco='<path d="M30 9 L30 56 L44 59 L44 30 L58 30 L58 59 L70 57 L70 11 Q60 7 58 8 L58 20 L44 20 L44 7 Q36 7 30 9Z" fill="#ffd63a"/><path d="M30 9 L30 56 L34 57 L34 10Z" fill="#fff36a"/>'),
    'luxury': svg(('#4a4a52', '#2a2a30', '#18181c', '#0a0a0c'), bot=('#3a3a40', '#26262a', '#1a1a1e', '#0e0e10'), band='#d8a530', btn=('#d8a530', '#f0e0a0', '#ffffff'),
                  deco='<path d="M6 40 Q50 52 94 40 L94 44 Q50 57 6 44Z" fill="#e8b33a"/><path d="M6 46 Q50 59 94 46 L94 49 Q50 62 6 49Z" fill="#d23a3a"/>', glint='#fff2c0'),
    'ice': svg(('#e8fbff', '#9fe3ff', '#5fb8e8', '#3a7fb8'), bot=('#ffffff', '#e8f8ff', '#bfe6f6', '#8fc8e0'), band='#4a8ab0', ring='#2f5f80', btn=('#2f5f80', '#d8f4ff', '#ffffff'),
               deco='<path d="M50 14 L50 50 M32 22 L68 46 M68 22 L32 46" stroke="#ffffff" stroke-width="2" opacity=".75"/><path d="M50 14 L46 20 M50 14 L54 20 M50 50 L46 44 M50 50 L54 44" stroke="#fff" stroke-width="1.6" opacity=".8"/>',
               deco_bot='<path d="M20 66 L26 74 L22 82 M78 66 L72 74 L76 82" stroke="#bfe6f6" stroke-width="2" fill="none"/>', glint='#ffffff', gop='.9'),
    'gold': svg(('#fff4b0', '#f2c230', '#c88a10', '#7a5206'), bot=('#fff8d0', '#f6dc80', '#d8b040', '#a07818'), band='#7a5206', ring='#6a4604', btn=('#6a4604', '#fff0a0', '#fffbe0'), glint='#ffffff', gop='.95'),
    'galaxy': svg(('#8a5cff', '#4a2ab8', '#22106a', '#0c0630'), bot=('#4a3a9a', '#2a1f6a', '#181040', '#0a0620'), band='#1a1040', ring='#120a30', btn=('#120a30', '#b8a0ff', '#ffffff'),
                  deco=stars + '<ellipse cx="50" cy="34" rx="30" ry="6" fill="#ff8af0" opacity=".25" transform="rotate(-12 50 34)"/>', deco_bot=stars.replace('cy="', 'cy="4'), glint='#d8c8ff'),
    'magma': svg(('#ff9a4a', '#d84a1a', '#8a2a10', '#401008'), bot=('#5a4a44', '#3a302c', '#2a2220', '#18120f'), band='#ff7a1a', ring='#2a1208', btn=('#2a1208', '#ffb060', '#fff0c0'),
                 deco='<path d="M14 40 L24 30 L30 36 L40 24 L46 32" stroke="#ffd060" stroke-width="2" fill="none"/><path d="M58 20 L64 30 L72 26 L80 38" stroke="#ffd060" stroke-width="2" fill="none"/>',
                 deco_bot='<path d="M18 70 L28 76 L34 70 L44 82 M60 86 L68 76 L78 80" stroke="#ff8a2a" stroke-width="2.2" fill="none"/>', glint='#ffe0a0'),
    'ghost': svg(('#c8a0ff', '#8a5cd8', '#5a3aa0', '#2a1a5a'), bot=('#e8e0ff', '#c8bcf0', '#9a8cd0', '#6a5ca8'), band='#3a2a6a', ring='#2a1a4a', btn=('#2a1a4a', '#e0d0ff', '#ffffff'),
                 deco='<circle cx="38" cy="32" r="5" fill="#2a1a4a"/><circle cx="62" cy="32" r="5" fill="#2a1a4a"/><path d="M40 44 Q50 50 60 44" stroke="#2a1a4a" stroke-width="2.4" fill="none"/>', glint='#f0e0ff'),
    'leaf': svg(('#a8f07a', '#4cbc3a', '#2a8a2a', '#165416'), bot=('#f8f0d0', '#ece0b0', '#d0c088', '#a89460'), band='#6a4a2a', ring='#2a3a18', btn=('#2a3a18', '#d8f0b0', '#ffffff'),
                deco='<path d="M24 40 Q30 20 48 18 Q42 34 24 40Z" fill="#7ad85a"/><path d="M24 40 Q36 28 48 18" stroke="#2a7a2a" stroke-width="1.4" fill="none"/><path d="M76 42 Q70 24 54 22 Q60 36 76 42Z" fill="#6ac84a"/>'),
    'thunder': svg(('#fff36a', '#ffd21a', '#d8a010', '#8a6406'), bot=('#4a4a5a', '#30303a', '#22222a', '#141418'), band='#1a1a22', ring='#1a1a22', btn=('#1a1a22', '#fff36a', '#ffffff'),
                   deco='<path d="M44 12 L34 36 L46 36 L38 56 L64 28 L50 28 L58 12Z" fill="#1a1a22" opacity=".85"/>', glint='#ffffff'),
    'rainbow': svg(('#ff7ad0', '#ff5a5a', '#ffb02a', '#5ac8ff'), deco='<path d="M6 30 Q50 6 94 30 L94 36 Q50 12 6 36Z" fill="#ffe23a"/><path d="M6 36 Q50 12 94 36 L94 42 Q50 18 6 42Z" fill="#5ae07a"/><path d="M6 42 Q50 18 94 42 L94 48 Q50 24 6 48Z" fill="#4aa8ff"/><path d="M6 48 Q50 24 94 48 L94 54 Q50 30 6 54Z" fill="#a46aff"/>'),
}

# ---- aspectos de temporada (9.27): se recogen gratis mientras dura cada evento ----
def heart(cx, cy, r, fill, op='1'):
    return (f'<path d="M{cx} {cy + r * .9:.1f} C{cx - r * 1.6:.1f} {cy - r * .1:.1f} {cx - r * .8:.1f} {cy - r * 1.3:.1f} {cx} {cy - r * .45:.1f} '
            f'C{cx + r * .8:.1f} {cy - r * 1.3:.1f} {cx + r * 1.6:.1f} {cy - r * .1:.1f} {cx} {cy + r * .9:.1f}Z" fill="{fill}" opacity="{op}"/>')
def flor(cx, cy, r, c):
    import math
    p = ''.join(f'<circle cx="{cx + r * math.cos(a * 1.2566):.1f}" cy="{cy + r * math.sin(a * 1.2566):.1f}" r="{r * .8:.1f}" fill="{c}"/>' for a in range(5))
    return p + f'<circle cx="{cx}" cy="{cy}" r="{r * .6:.1f}" fill="#ffd23a"/>'
def murcielago(x, y, k=1):
    return (f'<path d="M{x - 6 * k} {y} Q{x - 3 * k} {y - 3 * k} {x} {y} Q{x + 3 * k} {y - 3 * k} {x + 6 * k} {y} Q{x + 3 * k} {y + 1 * k} {x + 2 * k} {y + 3 * k} '
            f'Q{x} {y + 1 * k} {x - 2 * k} {y + 3 * k} Q{x - 3 * k} {y + 1 * k} {x - 6 * k} {y}Z" fill="#14081f"/>')
def estallido(cx, cy, r, c):
    import math
    L = ''.join(f'<path d="M{cx + r * .3 * math.cos(a * .7854):.1f} {cy + r * .3 * math.sin(a * .7854):.1f} L{cx + r * math.cos(a * .7854):.1f} {cy + r * math.sin(a * .7854):.1f}" stroke="{c}" stroke-width="1.6" stroke-linecap="round"/>' for a in range(8))
    return L + ''.join(f'<circle cx="{cx + r * 1.2 * math.cos(a * .7854 + .39):.1f}" cy="{cy + r * 1.2 * math.sin(a * .7854 + .39):.1f}" r=".9" fill="{c}"/>' for a in range(8))
copo = lambda x, y, c='#ffffff', o='.85': f'<path d="M{x} {y - 3} L{x} {y + 3} M{x - 2.6} {y - 1.5} L{x + 2.6} {y + 1.5} M{x + 2.6} {y - 1.5} L{x - 2.6} {y + 1.5}" stroke="{c}" stroke-width="1" opacity="{o}" stroke-linecap="round"/>'
SK.update({
    # Navidad: gorro de Papá Noel (rojo con ribete blanco), acebo y copos
    'xmas': svg(('#ff7a7a', '#e02a2a', '#a81414', '#5a0606'), bot=('#ffffff', '#f2f7ff', '#cfe0f0', '#9fb8d0'), band='#1f7a3a', ring='#3a0a0a', btn=('#1f7a3a', '#ffe48a', '#fffbe6'),
                deco='<path d="M6 46 Q12 40 18 45 Q24 39 30 45 Q36 39 42 45 Q48 39 54 45 Q60 39 66 45 Q72 39 78 45 Q84 39 90 45 Q93 42 94 46 L94 54 Q50 64 6 54Z" fill="#ffffff"/>'
                     '<path d="M50 16 Q40 10 34 18 Q42 18 44 24 Q46 18 50 16Z" fill="#2f9e4a"/><path d="M50 16 Q60 10 66 18 Q58 18 56 24 Q54 18 50 16Z" fill="#268a3e"/>'
                     '<circle cx="47" cy="19" r="2.6" fill="#ff3a3a" stroke="#7a0a0a" stroke-width=".6"/><circle cx="53" cy="19" r="2.6" fill="#ff3a3a" stroke="#7a0a0a" stroke-width=".6"/><circle cx="50" cy="15" r="2.6" fill="#ff4a4a" stroke="#7a0a0a" stroke-width=".6"/>'
                     + copo(22, 30) + copo(76, 32) + copo(32, 38, o='.6') + copo(68, 40, o='.6'),
                deco_bot=copo(24, 72, '#7aa8d8') + copo(74, 70, '#7aa8d8') + copo(58, 86, '#9ac0e0') + copo(36, 84, '#9ac0e0'), glint='#ffd0d0'),
    # Año Nuevo: cielo de medianoche con fuegos artificiales dorados
    'newyear': svg(('#5a5a9a', '#2a2a5a', '#14143a', '#06061a'), bot=('#fff6d8', '#f6e2a0', '#d8b860', '#a07c28'), band='#e0b030', ring='#1a1430', btn=('#1a1430', '#ffe27a', '#fffbe0'),
                   deco=estallido(30, 30, 9, '#ffd23a') + estallido(66, 24, 7, '#ff8ad8') + estallido(58, 44, 5, '#7ae0ff') + '<circle cx="18" cy="44" r="1" fill="#fff"/><circle cx="44" cy="14" r="1" fill="#fff"/><circle cx="82" cy="40" r="1.2" fill="#fff"/>',
                   deco_bot='<circle cx="22" cy="70" r="1.4" fill="#fff8c0"/><circle cx="70" cy="74" r="1.6" fill="#fff8c0"/><circle cx="50" cy="86" r="1.2" fill="#fff8c0"/><circle cx="34" cy="80" r="1" fill="#fff"/>', glint='#e0d8ff'),
    # Halloween: calabaza tallada con murciélagos
    'pumpkin': svg(('#ffc078', '#ff8a1a', '#d0560a', '#6a2a04'), bot=('#7a5a9a', '#4f346e', '#2f1a4a', '#160a26'), band='#2f7a1a', ring='#2a1204', btn=('#2a1204', '#ffd23a', '#fff6c0'),
                   deco='<path d="M30 12 Q22 32 26 54 M50 6 L50 56 M70 12 Q78 32 74 54" stroke="#c0500a" stroke-width="2.2" fill="none" opacity=".7"/>'
                        '<path d="M28 34 L37 20 L45 34Z" fill="#3a1604"/><path d="M55 34 L63 20 L72 34Z" fill="#3a1604"/><path d="M31 32.5 L37 23.5 L42 32.5Z" fill="#ffd23a"/><path d="M58 32.5 L63 23.5 L69 32.5Z" fill="#ffd23a"/>'
                        '<path d="M24 38 L31 44 L37 39 L44 46 L50 40 L56 46 L63 39 L69 44 L76 38 Q50 58 24 38Z" fill="#3a1604"/><path d="M28 40.5 L31 43 L37 41 L44 47.5 L50 42 L56 47.5 L63 41 L69 43 L72 40.5 Q50 54 28 40.5Z" fill="#ffd23a"/>',
                   deco_bot=murcielago(26, 72) + murcielago(70, 76, 1.2) + murcielago(48, 86, .8) + '<circle cx="78" cy="66" r="4" fill="#fff6c0" opacity=".85"/>', glint='#fff0c0'),
    # San Valentín: corazones
    'valentine': svg(('#ffc8dc', '#ff6fa8', '#e0367a', '#7a0f3c'), bot=('#ffffff', '#fff0f5', '#f8cadb', '#e09ab4'), band='#c0205a', ring='#5a0a2a', btn=('#5a0a2a', '#ffd0e0', '#ffffff'),
                     deco=heart(30, 30, 7, '#ffffff', '.95') + heart(64, 22, 5, '#ffe0ec', '.9') + heart(70, 42, 4, '#ff2a6a') + heart(46, 44, 3.5, '#ffffff', '.8') + heart(18, 46, 3, '#ff2a6a', '.9'),
                     deco_bot=heart(26, 74, 4, '#ff6fa8', '.8') + heart(72, 72, 5, '#ff4a8a', '.8') + heart(52, 86, 3.5, '#ff8ab8', '.8'), glint='#ffffff', gop='.85'),
    # Primavera: flores sobre la hierba
    'spring': svg(('#fff0f8', '#ffb6dc', '#f08abc', '#a84a7c'), bot=('#e8ffd8', '#c0f0a0', '#8ad070', '#4e9a3a'), band='#5aa83a', ring='#2a4a1a', btn=('#2a4a1a', '#fff0a0', '#ffffff'),
                  deco=flor(28, 30, 4, '#ffffff') + flor(64, 22, 3.4, '#fff6fb') + flor(70, 44, 3, '#ffe0f0') + flor(44, 44, 2.6, '#ffffff'),
                  deco_bot='<path d="M14 80 L17 70 L20 80 M30 88 L33 76 L36 88 M62 90 L65 78 L68 90 M80 78 L83 68 L86 78" stroke="#3a8a2a" stroke-width="2" fill="none" stroke-linecap="round"/>' + flor(48, 78, 2.6, '#ffd0e8'), glint='#ffffff', gop='.8'),
    # Verano: sol y cielo arriba, olas y arena abajo
    'summer': svg(('#c8f4ff', '#4cc8f0', '#1a8ad0', '#0c4a80'), bot=('#fff8dc', '#f8e2a4', '#e8c272', '#b88a40'), band='#ff7a3a', ring='#0c3a60', btn=('#0c3a60', '#ffe27a', '#ffffff'),
                  deco='<circle cx="64" cy="26" r="9" fill="#ffd23a"/><circle cx="64" cy="26" r="6" fill="#ffe680"/>' + ''.join(f'<path d="M{64 + 12 * c:.1f} {26 + 12 * s:.1f} L{64 + 16 * c:.1f} {26 + 16 * s:.1f}" stroke="#ffd23a" stroke-width="2" stroke-linecap="round"/>' for c, s in [(1, 0), (.707, .707), (0, 1), (-.707, .707), (-1, 0), (-.707, -.707), (0, -1), (.707, -.707)]) +
                       '<path d="M6 46 Q14 40 22 46 Q30 52 38 46 Q46 40 54 46 Q62 52 70 46 Q78 40 86 46 Q90 49 94 46 L94 54 Q50 64 6 54Z" fill="#ffffff" opacity=".55"/><path d="M22 26 Q25 23 28 26 Q31 23 34 26" stroke="#fff" stroke-width="1.4" fill="none"/>',
                  deco_bot='<circle cx="26" cy="74" r="1.2" fill="#c89a50"/><circle cx="40" cy="84" r="1" fill="#c89a50"/><circle cx="66" cy="80" r="1.3" fill="#c89a50"/><path d="M70 70 l3 -4 l3 4 l-3 4z" fill="#ff8a6a"/>', glint='#ffffff', gop='.9'),
})
# (9.28) Pascua y Carnaval
def confeti(pts):
    C = ['#ff4a6a', '#ffd23a', '#3ad0ff', '#7aff6a', '#ff8ad8', '#ffffff']
    return ''.join(f'<rect x="{x}" y="{y}" width="3" height="1.6" rx=".5" fill="{C[i % len(C)]}" transform="rotate({(i * 47) % 180} {x + 1.5} {y + .8})"/>' for i, (x, y) in enumerate(pts))
SK.update({
    # Pascua: huevo pintado con zigzag, ondas y lunares
    'easter': svg(('#fffbe0', '#ffe98a', '#f6cc5a', '#c89a30'), bot=('#f6eeff', '#e2d2ff', '#c4acf0', '#9a80d0'), band='#6cc8a8', ring='#5a4a7a', btn=('#5a4a7a', '#d8fff0', '#ffffff'),
                  deco='<path d="M6 24 L14 18 L22 24 L30 18 L38 24 L46 18 L54 24 L62 18 L70 24 L78 18 L86 24 L94 18 L94 23 L86 29 L78 23 L70 29 L62 23 L54 29 L46 23 L38 29 L30 23 L22 29 L14 23 L6 29Z" fill="#ff8ab8"/>'
                       '<path d="M6 40 Q14 34 22 40 Q30 46 38 40 Q46 34 54 40 Q62 46 70 40 Q78 34 86 40 Q90 43 94 40 L94 45 Q90 48 86 45 Q78 39 70 45 Q62 51 54 45 Q46 39 38 45 Q30 51 22 45 Q14 39 6 45Z" fill="#6ab8ff"/>'
                       '<circle cx="24" cy="33" r="2" fill="#6cc8a8"/><circle cx="44" cy="32" r="2" fill="#b08aff"/><circle cx="64" cy="33" r="2" fill="#6cc8a8"/><circle cx="80" cy="32" r="1.8" fill="#b08aff"/><circle cx="50" cy="12" r="1.8" fill="#6ab8ff"/>',
                  deco_bot='<circle cx="22" cy="72" r="2.2" fill="#ffe98a"/><circle cx="34" cy="84" r="2" fill="#ff8ab8"/><circle cx="58" cy="78" r="2.4" fill="#6cc8a8"/><circle cx="72" cy="88" r="2" fill="#ffe98a"/><circle cx="80" cy="70" r="1.8" fill="#ff8ab8"/>', glint='#ffffff', gop='.85'),
    # Carnaval: antifaz dorado con plumas, confeti y serpentinas
    'carnival': svg(('#e07aff', '#a03ad8', '#6a1aa0', '#2e0850'), bot=('#ffffff', '#fff2f8', '#f2d4ea', '#d8a8cc'), band='#f0c030', ring='#2e0850', btn=('#2e0850', '#ffd23a', '#fff8d0'),
                    deco='<path d="M64 26 Q70 8 84 10 Q74 16 70 26Z" fill="#3ad0ff"/><path d="M66 26 Q78 14 90 20 Q78 22 70 28Z" fill="#ff4a6a"/><path d="M62 25 Q62 10 72 4 Q68 14 67 25Z" fill="#7aff6a"/>'
                         '<path d="M24 32 Q28 22 39 24 Q46 25 50 29 Q54 25 61 24 Q72 22 76 32 Q74 43 63 43 Q55 43 50 37 Q45 43 37 43 Q26 43 24 32Z" fill="#ffd23a" stroke="#a87800" stroke-width="1.2"/>'
                         '<ellipse cx="38" cy="33" rx="5.5" ry="3.4" fill="#2e0850" transform="rotate(-8 38 33)"/><ellipse cx="62" cy="33" rx="5.5" ry="3.4" fill="#2e0850" transform="rotate(8 62 33)"/>'
                         '<circle cx="50" cy="31" r="1.6" fill="#ff4a6a"/><circle cx="29" cy="35" r="1" fill="#fff6c0"/><circle cx="71" cy="35" r="1" fill="#fff6c0"/>'
                         + confeti([(16, 22), (30, 14), (44, 16), (20, 46), (84, 40), (56, 12), (12, 34), (80, 28)]),
                    deco_bot='<path d="M16 66 Q22 72 18 78 Q14 84 22 88" stroke="#ff4a6a" stroke-width="1.8" fill="none"/><path d="M70 68 Q64 74 70 80 Q76 86 68 90" stroke="#3ad0ff" stroke-width="1.8" fill="none"/>'
                             + confeti([(30, 74), (44, 86), (56, 72), (60, 88), (82, 78), (26, 84)]), glint='#ffd8ff'),
})
css = ['/* aspectos de la Poké Ball (generado por src/tools/aspectos/aspectos_bola.py; no editar a mano) */']
for k, url in SK.items():
    css.append(f'.bigball.bs-{k}{{background:{url} center/100% 100% no-repeat!important}}')
# efectos animados
css.append('.bigball[class*="bs-"]{overflow:visible}')
css.append('.bigball.bs-gold{filter:drop-shadow(0 0 14px rgba(255,200,60,.65))}')
css.append('.bigball.bs-galaxy{animation:bsGal 12s linear infinite}@keyframes bsGal{to{filter:hue-rotate(40deg) drop-shadow(0 0 16px rgba(140,90,255,.6))}}')
css.append('.bigball.bs-ghost{animation:bsGho 3s ease-in-out infinite}@keyframes bsGho{50%{opacity:.75;filter:drop-shadow(0 0 18px rgba(160,110,255,.8))}}')
css.append('.bigball.bs-thunder{animation:bsThu 2.4s steps(1) infinite}@keyframes bsThu{0%,86%,100%{filter:none}88%,92%{filter:brightness(1.45) drop-shadow(0 0 16px #fff36a)}}')
css.append('.bigball.bs-rainbow{animation:bsRai 6s linear infinite}@keyframes bsRai{to{filter:hue-rotate(360deg)}}')
css.append('.bigball.bs-magma{animation:bsMag 2s ease-in-out infinite alternate}@keyframes bsMag{to{filter:drop-shadow(0 0 16px rgba(255,110,30,.75))}}')
css.append('.bigball.bs-ice{filter:drop-shadow(0 0 12px rgba(160,230,255,.75))}')
css.append('.bigball.bs-xmas{animation:bsXm 2.4s ease-in-out infinite}@keyframes bsXm{0%,100%{filter:drop-shadow(0 0 12px rgba(255,70,70,.7))}50%{filter:drop-shadow(0 0 14px rgba(60,200,100,.75))}}')
css.append('.bigball.bs-newyear{animation:bsNy 1.8s steps(1) infinite}@keyframes bsNy{0%,70%,100%{filter:drop-shadow(0 0 10px rgba(255,210,60,.55))}75%,85%{filter:brightness(1.3) drop-shadow(0 0 18px rgba(255,220,120,.95))}}')
css.append('.bigball.bs-pumpkin{animation:bsPu 1.3s ease-in-out infinite alternate}@keyframes bsPu{from{filter:drop-shadow(0 0 8px rgba(255,140,20,.5))}to{filter:drop-shadow(0 0 18px rgba(255,170,40,.9)) brightness(1.06)}}')
css.append('.bigball.bs-valentine{animation:bsVa 1.2s ease-in-out infinite}@keyframes bsVa{0%,40%,100%{filter:drop-shadow(0 0 8px rgba(255,90,150,.5))}15%,30%{filter:drop-shadow(0 0 20px rgba(255,60,130,.9))}}')
css.append('.bigball.bs-spring{filter:drop-shadow(0 0 12px rgba(255,170,215,.6))}')
css.append('.bigball.bs-summer{animation:bsSu 3s ease-in-out infinite alternate}@keyframes bsSu{to{filter:drop-shadow(0 0 16px rgba(255,210,60,.8)) brightness(1.05)}}')
css.append('.bigball.bs-easter{animation:bsEa 2.6s ease-in-out infinite}@keyframes bsEa{0%,100%{filter:drop-shadow(0 0 10px rgba(255,200,230,.6))}50%{filter:drop-shadow(0 0 14px rgba(140,200,255,.75))}}')
css.append('.bigball.bs-carnival{animation:bsCa 4s linear infinite}@keyframes bsCa{0%{filter:drop-shadow(0 0 12px rgba(255,80,200,.7))}33%{filter:drop-shadow(0 0 12px rgba(255,210,60,.8))}66%{filter:drop-shadow(0 0 12px rgba(60,210,255,.8))}100%{filter:drop-shadow(0 0 12px rgba(255,80,200,.7))}}')
css.append('@media (prefers-reduced-motion:reduce){.bigball[class*="bs-"]{animation:none!important}}')
open(OUT, 'w').write('\n'.join(css) + '\n')
print('p_skins.css:', len(SK), 'aspectos')
