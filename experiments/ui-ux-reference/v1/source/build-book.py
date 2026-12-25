"""Build a standalone offline product-design reference from original selected rasters.
The official OFL fonts are embedded unchanged; their license texts accompany the book.
No network, production code or audio is required.
"""
from pathlib import Path
import base64,html,json,hashlib,argparse,shutil
from content import PAGES
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
FONTS=HERE/'fonts'

def esc(x):return html.escape(str(x))
def data(path,mime):return 'data:'+mime+';base64,'+base64.b64encode(Path(path).read_bytes()).decode('ascii')
def sha(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def load_assets():
    notes=json.loads((HERE/'plate-notes.json').read_text())
    manifest=json.loads((HERE/'manifest.json').read_text())
    selected={x['id']:x for x in manifest['plates'] if x['status']=='selected'}
    for n in notes:
        r=selected[n['id']]; p=ROOT/r['asset']; assert p.is_file() and sha(p)==r['sha256'],n['id']; n['file']=p
    return notes

def fonts_css():
    records=json.loads((HERE/'font-receipts.json').read_text())
    for r in records:assert sha(FONTS/r['asset'])==r['sha256'],r['asset']
    styles=[('Display','SpaceGrotesk-Regular.woff2',400),('Display','SpaceGrotesk-Bold.woff2',700),('InterUI','Inter-Regular.woff2',400),('InterUI','Inter-SemiBold.woff2',600),('Mono','JetBrainsMono-Regular.woff2',400)]
    return '\n'.join('@font-face{font-family:'+family+';src:url('+data(FONTS/name,'font/woff2')+') format("woff2");font-weight:'+str(weight)+';font-style:normal;font-display:block}' for family,name,weight in styles)

def art_page(p,notes):
    n=notes[p['plate']]
    return f'''<div class="plate-layout"><figure><img src="{data(n['file'],'image/jpeg')}" alt="{esc(n['alt'])}"><figcaption><strong>Original AI-generated raster / {esc(n['title'])}.</strong> Fictional content and visual intent only. Generated labels, dimensions, marks, contrast and values are not implementation evidence.</figcaption></figure><aside><h3>Carry forward</h3><p>{esc(n['keep'])}</p><h3>Correct in implementation</h3><p>{esc(n['correct'])}</p><p class="fine">Keep the original image and the corrections together during review.</p></aside></div><div class="plate-example"><b>Acceptance example:</b> {esc(n['example'])}</div>'''

def cover(notes):
    mark=ROOT/'brand/pyroswift_symbol_standalone_positive_RGB.svg'
    featured=[]
    for idx,title,sub in [(0,'DESIGN','The first question: current state.'),(3,'TECH','Evidence, scope and precise tools.'),(9,'WORLDS','The interface makes space for play.')]:
        n=notes[idx];featured.append(f'<figure><img src="{data(n["file"],"image/jpeg")}" alt="{esc(n["alt"])}"><figcaption><strong>{title}</strong><br>{sub}</figcaption></figure>')
    return f'''<div class="cover"><div><img class="mark-brand" src="{data(mark,'image/svg+xml')}" alt="Official PyroSwift Studio mark"><p class="section-label">PYROSWIFT STUDIO / WORKING DESIGN LANGUAGE</p><h1>Product interface<br>reference.</h1><div class="seam"></div><p class="lead">A visual and behavioral companion to the brand book. For original editorial apps, developer and operator systems, and interactive worlds.</p><p class="small mono" style="margin-top:18px">V2.2.0 / DUAL-TEMPERATURE PRECISION<br>ART DIRECTION + IMPLEMENTATION REFERENCE<br>DECEMBER 2026</p></div><div class="hero-plates"><p class="section-label">THREE PRACTICES / ONE DESIGN LANGUAGE</p>{''.join(featured)}<div class="note"><b>Energy 2 / Rhythm 2 / Motion 1</b><br>A calm first screen, inspectable evidence and safe actions.</div><p class="fine" style="margin-top:7px">Original concept art, not shipped interfaces. Read the visual proposals with the implementation and acceptance notes.</p></div></div>'''

def render_book(dest):
    notes=load_assets();pages=[]
    for i,p in enumerate(PAGES,1):
        mode=p.get('mode','');title=p['title'];section=p['section']
        body=cover(notes).replace('<h1>','<h1 id="title-01">') if p.get('cover') else art_page(p,notes) if 'plate' in p else p['body']
        head='' if p.get('cover') else f'<header class="page-head"><div><p class="kicker">{esc(p.get("kicker","Studio reference"))}</p><h2 id="title-{i:02d}">{esc(title)}</h2></div><p>{esc(p["subtitle"])}</p></header>'
        pages.append(f'<article class="spread {mode}" id="p{i:02d}" aria-labelledby="title-{i:02d}"><div class="page-top"><span>PYROSWIFT STUDIO / PRODUCT INTERFACE REFERENCE</span><span>{esc(section.upper())} / {i:02d}</span></div>{head}<div class="bodycontent">{body}</div><footer class="page-foot"><span>{esc(p["refs"])}</span><span>WORKING REFERENCE &nbsp; {i:02d} / {len(PAGES):02d}</span></footer></article>')
    licenses=[]
    for path in sorted((HERE/'licenses').glob('*.txt')):
        licenses.append(f'<details><summary>{esc(path.stem)} — complete license notice</summary><pre>{esc(path.read_text(errors="replace"))}</pre></details>')
    css=fonts_css()+'\n'+(HERE/'book.css').read_text()
    # User-triggered, silent, one interaction. No external requests, animation or audio by default.
    script='''const toggle=document.getElementById('motionToggle'), area=document.getElementById('demoArea'), panel=document.getElementById('demoPanel'), reduce=document.getElementById('reduceMotion');
if(toggle&&area&&panel&&reduce){let timer; const instant=()=>reduce.checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
reduce.addEventListener('change',()=>{area.classList.toggle('reduced',reduce.checked); if(instant()&&!area.classList.contains('open'))panel.hidden=true;});
toggle.addEventListener('click',()=>{clearTimeout(timer); const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close inspector':'Open inspector';if(open){panel.hidden=false;if(instant()){area.classList.add('open')}else{requestAnimationFrame(()=>requestAnimationFrame(()=>area.classList.add('open')))}}else{area.classList.remove('open');if(instant())panel.hidden=true;else timer=setTimeout(()=>{if(!area.classList.contains('open'))panel.hidden=true},365);}});}
'''
    index=[(1,'Cover'),(2,'Principles'),(6,'Components'),(8,'Application studies'),(18,'Behavior'),(20,'Access'),(22,'Motion'),(23,'Acceptance'),(24,'Sources')]
    nav=''.join(f'<a href="#p{i:02d}">{esc(name)}</a>' for i,name in index)
    htmltext=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'"><title>PyroSwift Studio | Product interface reference</title><style>{css}</style></head><body><nav class="screen-index" aria-label="Reference contents"><strong>PyroSwift UI reference</strong>{nav}</nav><main>{''.join(pages)}</main><section class="license-appendix" aria-label="Font license notices"><h2>Official embedded typography / OFL notices</h2><p>Font files are unmodified official WOFF2 releases, not the experimental foundry. The source ZIP includes exact hashes, releases and this document's build inputs.</p>{''.join(licenses)}</section><script>{script}</script></body></html>'''
    dest.write_text(htmltext,encoding='utf-8'); print(f'Built {len(PAGES)} spreads, {dest.stat().st_size:,} bytes')
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('output',type=Path);args=ap.parse_args();render_book(args.output)
