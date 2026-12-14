# Lleva los estilos de gymclub a la escala tipográfica B (Inter Tight, la letra del logo).
# Tamaños 12 · 13 · 14 · 16 · 18 · 24 · 34 · 52; pesos 500 y 600; sin mayúsculas ni monoespaciada.
# Uso (desde la raíz): python3 herramientas/tipografia.py   — reescribe estilo.css y el <style> de index.html.
import re
ESC = [12, 13, 14, 16, 18, 24, 34, 52]
LS = {52: '-.05em', 34: '-.045em', 24: '-.035em', 18: '-.02em', 16: '-.01em', 14: '-.005em', 13: '0', 12: '0'}
LH = {52: '52px', 34: '36px', 24: '28px', 18: '24px', 16: '24px', 14: '20px', 13: '16px', 12: '16px'}
def escalon(px):
    if px >= 56: return None            # pantallas especiales: se quedan como están
    if px < 12.5: return 12
    if px < 13.5: return 13
    if px < 15: return 14
    if px < 17: return 16
    if px < 21: return 18
    if px < 29: return 24
    if px < 43: return 34
    return 52
def bloque(d):
    m = re.search(r'font-size:\s*([\d.]+)px', d)
    if m:
        t = escalon(float(m.group(1)))
        if t:
            d = re.sub(r'font-size:\s*[\d.]+px', f'font-size:{t}px', d, count=1)
            if re.search(r'letter-spacing:', d): d = re.sub(r'letter-spacing:\s*[^;}!]+', f'letter-spacing:{LS[t]}', d)
            if re.search(r'line-height:\s*[\d.]+px', d): d = re.sub(r'line-height:\s*[\d.]+px', f'line-height:{LH[t]}', d)
            if t >= 24: d = re.sub(r'font-weight:\s*\d{3}', 'font-weight:500', d)
            else: d = re.sub(r'font-weight:\s*(700|800|900)', 'font-weight:600', d)
    d = re.sub(r'font-weight:\s*(700|800|900)', 'font-weight:600', d)
    d = re.sub(r'font-weight:\s*400\b', 'font-weight:500', d)
    # atajo «font: peso tamaño familia»
    def corto(mm):
        w, px, rest = mm.group(1), float(mm.group(2)), mm.group(3)
        t = escalon(px) or px
        w = '500' if w in ('400',) else '600' if w in ('700', '800', '900') else w
        return f'font:{w} {t:g}px{rest}'
    d = re.sub(r'font:\s*(\d{3})\s+([\d.]+)px([^;}]*)', corto, d)
    return d
def pasar(css):
    out, i = [], 0
    for m in re.finditer(r'([^{}]*)\{([^{}]*)\}', css):
        sel, d = m.group(1), m.group(2)
        if 'first-letter' not in sel: d = re.sub(r'text-transform:\s*uppercase', 'text-transform:none', d)
        out.append(css[i:m.start()] + sel + '{' + bloque(d) + '}'); i = m.end()
    out.append(css[i:]); return ''.join(out)
css = open('estilo.css').read()
open('estilo.css', 'w').write(pasar(css))
html = open('index.html').read()
a = html.index('<style>') + 7; b = html.index('</style>')
open('index.html', 'w').write(html[:a] + pasar(html[a:b]) + html[b:])
print('hecho')
