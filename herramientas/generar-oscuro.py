# Genera oscuro.css: python3 herramientas/generar-oscuro.py (desde la raíz). Los retoques a mano van en MANUAL.
import re,sys
css=open('estilo.css').read()
html=open('index.html').read()
inline=html[html.index('<style>')+7:html.index('</style>')]
src=inline+'\n'+css
src=re.sub(r'/\*.*?\*/','',src,flags=re.S)
P='html[data-tema="oscuro"]'
WHITE=r'#fff(?:fff)?\b|#FFF(?:FFF)?\b|#FBFAF7|#F2F1EC|white\b'
BLACK=r'#111(?:111)?\b|#000(?:000)?\b|#1F1F1F|#2A2A29'
out=[]
def scope(sel):
    parts=[]
    for s in sel.split(','):
        s=s.strip()
        if not s or s.startswith('@') or s.startswith('from') or s.startswith('to') or re.match(r'^\d',s): return None
        if s.startswith(':root') or s.startswith('html'): return None
        if re.search(r'(^|[\s.#])(st|st-[\w-]+|oscura|hv[\w-]*|story|anio[\w-]*|cmp[\w-]*|hist[\w-]*|recorte|translucida|arranque|visor[\w-]*|ver-m[\w-]*|lb[\w-]*|mud[\w-]*|bv-b)\b',s): return None
        parts.append(f'{P} {s}')
    return ','.join(parts)
def proc(block, wrap=None):
    i=0
    for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',block):
        sel,body=m.group(1).strip(),m.group(2)
        sc=scope(sel)
        if not sc: continue
        decl={}
        for d in body.split(';'):
            if ':' not in d: continue
            k,v=d.split(':',1); decl[k.strip()]=v.strip()
        new=[]
        bg=decl.get('background','')+' '+decl.get('background-color','')
        col=decl.get('color','')
        inkbg='var(--ink)' in bg or 'var(--acento)' in bg
        if re.search(WHITE,bg) and 'url(' not in bg and 'gradient' not in bg:
            new.append('background-color:var(--surface)')
        if re.search(BLACK,bg) and 'gradient' not in bg and 'url(' not in bg:
            new.append('background-color:#1C1C1B')
        if inkbg and re.search(WHITE,col): new.append('color:#111')
        if re.search(r'#111(?:111)?\b',col) and not re.search(WHITE,bg) and 'var(--brasa)' not in bg: new.append('color:var(--ink)')
        if re.search(BLACK,col) and re.search(WHITE,bg): new.append('color:var(--ink)')
        for k in ('border','border-color','border-bottom','border-top'):
            v=decl.get(k,'')
            if re.search(r'#DAD8D0|#E4E2DB|#DADADA|#E2E2E2|#E9E7E0',v): new.append(f'{k}:'+re.sub(r'#DAD8D0|#E4E2DB|#DADADA|#E2E2E2|#E9E7E0','var(--line)',v))
        if re.search(r'#DADADA|#E4E2DB|#E9E7E0|#E2E2E2',bg) and 'gradient' not in bg: new.append('background-color:var(--surface-2)')
        if new: out.append(f'{sc}{{{";".join(dict.fromkeys(new))}}}')
# separar @media
pos=0
for m in re.finditer(r'@media[^{]+\{((?:[^{}]*\{[^{}]*\})*)\s*\}',src):
    proc(src[pos:m.start()]); pos=m.end()
proc(src[pos:])
MANUAL = '''/* retoques a mano */
html[data-tema="oscuro"] .toca{background:#1C1C1B;color:#fff;border:1px solid var(--line)}
html[data-tema="oscuro"] .toca b{color:#fff}
html[data-tema="oscuro"] .prop{background:rgba(255,77,46,.14);color:var(--ink)}
html[data-tema="oscuro"] .tile[aria-pressed="true"]{background:var(--ink);color:#111;border-color:var(--ink)}
html[data-tema="oscuro"] .tile[aria-pressed="true"] small{color:rgba(17,17,17,.62)}
html[data-tema="oscuro"] .area{color:var(--ink)}
html[data-tema="oscuro"] .cm-a{background:rgba(255,77,46,.18)}
html[data-tema="oscuro"] .subtabs button[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:#111}
html[data-tema="oscuro"] .pos{background:#1C1C1B;border:1px solid var(--line)}
html[data-tema="oscuro"] .tema-s button[aria-pressed="true"]{background:var(--surface-3)}
html[data-tema="oscuro"] .post-m img,html[data-tema="oscuro"] .foto img{filter:none}
'''
res="""/* ---------- modo oscuro (generado a partir de los colores fijos; las variables cambian abajo) ---------- */
html[data-tema="oscuro"]{color-scheme:dark;
  --bg:#0F0F0E; --surface:#191918; --surface-2:#252523; --surface-3:#2E2E2B; --line:#2A2A28; --line-2:#343431;
  --ink:#F2F1EC; --muted:#A3A19B; --faint:#7D7B75; --acento:#F2F1EC; --acento-soft:rgba(255,255,255,.08); --on-acento:#111111}
html[data-tema="oscuro"] body{background:var(--bg);color:var(--ink)}
"""+'\n'.join(dict.fromkeys(out))+'\n'+MANUAL
open('oscuro.css','w').write(res)
print(len(out))
