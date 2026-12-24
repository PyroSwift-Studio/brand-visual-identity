#!/usr/bin/env python3
"""Independent internal design study. No production file writes. Inkscape/Pillow/ReportLab."""
from pathlib import Path
import base64, csv, hashlib, html, io, json, math, re, shutil, subprocess, os
from xml.etree import ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageChops
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

HERE=Path(__file__).resolve().parent; ROOT=HERE.parents[1]; A=ROOT/'assets'; M=HERE/'masters'; P=HERE/'plates'; Q=HERE/'proofs'; S=HERE/'sources'
for d in (M,P,Q,S):d.mkdir(exist_ok=True)
NS='http://www.w3.org/2000/svg'; ET.register_namespace('',NS)
tag=lambda s:'{'+NS+'}'+s
PAPER='#F7F6F4'; WHITE='#FFFFFF'; INK='#0F0F13'; GRAY='#4A4E57'; DARK='#111317'; VOID='#08090C'; PANEL='#1A1D24'; SILVER='#BAC2D0'; RULE='#DDD9D0'; RULE_D='#39414F'; WARM='#EF4F24'; WARM_D='#FF5E2B'; FOCUS_L='#B8320E'; FOCUS_D='#FF5E2B'
COBALT='#214FDF'; COBALT_D='#75A7FF'; BLUE_TEXT_L='#163EAA'; BLUE_TEXT_D='#9BC5FF'; HOT_WHITE='#F5F3E9'; ICE='#A7C4FF'
FONTDIR=Path(os.getenv('PYRO_FONT_DIR','/usr/share/fonts/truetype/artifacts')); FONT=FONTDIR/'inter/Inter_400Regular.ttf'; FONT_B=FONTDIR/'space-grotesk/SpaceGrotesk_700Bold.ttf'
r=json.loads((A/'production-rules.json').read_text())
variants=['warm','ignition','seam','dual']; labels={'warm':'00  EMBER / CURRENT','ignition':'01  BLUE IGNITION','seam':'02  THERMAL SEAM','dual':'03  DUAL / CONTEXT'}
sizes=[16,20,24,32,48,64]; tones=['light','dark']
files={}
for tone in tones:
 t='positive' if tone=='light' else 'darkvoid'
 files[tone]={
  'symbol':A/'logos/symbols'/f'pyroswift_symbol_standalone_{t}_RGB.svg',
  'micro':A/'logos/symbols'/('pyroswift_symbol_micro_16px-32px'+('_darkvoid' if tone=='dark' else '')+'_RGB.svg'),
  'nav':A/'logos/lockups'/f'pyroswift_lockup_horizontal-nav_{t}_RGB.svg',
  'horizontal':A/'logos/lockups'/f'pyroswift_lockup_horizontal_{t}_RGB.svg',
  'circle':A/'social/avatars'/('pyroswift_avatar_xcom_circle_alabaster_design.svg' if tone=='light' else 'pyroswift_avatar_xcom_circle_obsidian_primary.svg'),
  'square':A/'social/avatars'/('pyroswift_avatar_linkedin_square_alabaster_1024.svg' if tone=='light' else 'pyroswift_avatar_github_org_rounded_slate.svg')}
def geo(root):
 # Geometry, glyph paths, group transforms and clip are exactly retained.
 return [(x.tag.split('}')[-1],tuple((k,x.attrib[k]) for k in ('points','d','transform','width','height','viewBox','x','y','cx','cy','r','rx','ry') if k in x.attrib)) for x in root.iter() if x.tag.split('}')[-1] in ('svg','polygon','path','g','rect','circle','clipPath')]
def grad(defs,n,x1,y1,x2,y2,stops):
 g=ET.SubElement(defs,tag('linearGradient'),id=n,gradientUnits='userSpaceOnUse',x1=str(x1),y1=str(y1),x2=str(x2),y2=str(y2))
 for pos,col in stops:ET.SubElement(g,tag('stop'),offset=str(pos),attrib={'stop-color':col})
evidence=[]
for tone in tones:
 for kind,src in files[tone].items():
  base=ET.parse(src).getroot(); original=src.read_bytes()
  for v in variants:
   dest=M/f'{v}-{tone}-{kind}.svg'
   if v in ('warm','dual'):
    dest.write_bytes(original);assert dest.read_bytes()==original
    changed=0
   else:
    root=ET.fromstring(original); blue=COBALT if tone=='light' else COBALT_D
    neutral='#34373E' if tone=='light' else '#525A6B'
    defs=ET.Element(tag('defs'))
    if v=='ignition':
     grad(defs,'ignition-beak',675,426,740,426,[(0,blue),(.23,ICE),(.49,HOT_WHITE),(.73,ICE),(1,blue)])
     grad(defs,'ignition-keel',368,609,669,437,[(0,blue),(.63,blue),(.86,ICE),(1,blue)])
     root.insert(0,defs)
    changed=0
    # Identify the six-plane small icon by warm fills without a role label.
    poly=[p for p in root.iter(tag('polygon')) if p.attrib.get('fill','').upper() in (WARM,WARM_D)]
    for idx,p in enumerate(poly):
     role=p.attrib.get('data-role','')
     if v=='ignition':
      value='url(#ignition-beak)' if 'Lower Beak Ember' in role else 'url(#ignition-keel)' if 'Ventral Belly Ember' in role else blue
      # No small-gradient claim: preserve readable solid blue for the micro cut.
     else:
      value=blue if ('Ventral Belly Ember' in role or (not role and idx==len(poly)-1)) else neutral
     p.set('fill',value)
     if 'stroke' in p.attrib:p.set('stroke',value)
     changed+=1
    title=root.find(tag('title'))
    if title is not None:title.text=f'PyroSwift EXPERIMENT — {v} {tone} {kind}; not approved'
    # Original circle ember launch is not used; only original folder variants.
    assert geo(base)==geo(root),(v,tone,kind)
    dest.write_bytes(ET.tostring(root,encoding='utf-8',xml_declaration=True))
   evidence.append({'variant':v,'tone':tone,'asset':kind,'same_geometry':True,'changed_ember_polygons':changed,'source':str(src.relative_to(ROOT)),'source_sha256':hashlib.sha256(original).hexdigest(),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
# Exact true solid silhouette from existing canonical compound underlay. Native one-colour stencil stays independent.
for tone in tones:
 src=files[tone]['symbol']; root=ET.parse(src).getroot(); first=next(root.iter(tag('polygon')))
 first.set('fill',INK if tone=='light' else PAPER)
 p=ET.Element(tag('svg'),width='760',height='825',viewBox='0 0 760 825')
 p.append(first);(M/f'mono-{tone}-solid.svg').write_bytes(ET.tostring(p,encoding='utf-8'))
shutil.copyfile(A/'logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg',M/'mono-stencil.svg')
# Renderer. Render into exact width/height using Inkscape; square icons padded, never stretched.
cache={}
def render(path,pixels,fit='width'):
 key=(str(path),pixels,fit)
 if key in cache:return cache[key].copy()
 flag='--export-height=' if fit=='square' else '--export-width='
 proc=subprocess.run(['inkscape',str(path),'--export-type=png','--export-filename=-',flag+str(pixels)],capture_output=True,check=True)
 im=Image.open(io.BytesIO(proc.stdout)).convert('RGBA')
 if fit=='square':
  assert im.width<=pixels and im.height==pixels
  out=Image.new('RGBA',(pixels,pixels));out.alpha_composite(im,((pixels-im.width)//2,0));im=out
 else:assert im.width==pixels
 cache[key]=im
 return im.copy()
def asset(v,t,k):return M/f'{v}-{t}-{k}.svg'
# Deduplicate dual/warm rendering via canonical bytes; this also demonstrates the dual mark literally unchanged.
def real_asset(v,t,k):return asset('warm' if v=='dual' else v,t,k)
# Warm and blue masks are independently checked at each nominated icon width. Raster alpha may differ
# slightly at antialiased edges for gradients; record rather than conceal.
jobs=set()
for t in tones:
 for v in variants[:-1]:
  for n in sizes:jobs.add((real_asset(v,t,'micro' if n<32 else 'symbol'),n,'square'))
  for k,n in [('nav',120),('nav',160),('horizontal',240)]:jobs.add((real_asset(v,t,k),n,'width'))
  for k in ['circle','square']:
   for n in [20,36,64]:jobs.add((real_asset(v,t,k),n,'square'))
with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(lambda x:render(*x),sorted(jobs,key=str)))
masks=[]
for t in tones:
 for n in sizes:
  k='micro' if n<32 else 'symbol'
  before=render(asset('warm',t,k),n,'square').getchannel('A')
  for v in ['ignition','seam','dual']:
   after=render(real_asset(v,t,k),n,'square').getchannel('A')
   d=ImageChops.difference(before,after)
   binary0=before.point(lambda x:255 if x>=128 else 0);binary1=after.point(lambda x:255 if x>=128 else 0)
   masks.append({'variant':v,'tone':t,'px':n,'edge_alpha_diff_pixels':sum(c for i,c in enumerate(d.histogram()) if i!=0),'opaque_mask_diff_pixels':sum(c for i,c in enumerate(ImageChops.difference(binary0,binary1).histogram()) if i!=0),'same_visible_bounds':before.getbbox()==after.getbbox()})
# Contrast: independent WCAG relative luminance on opaque sRGB values.
def lum(c):
 x=[int(c[i:i+2],16)/255 for i in (1,3,5)];return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip((.2126,.7152,.0722),x))
def ratio(a,b):
 hi,lo=sorted((lum(a),lum(b)),reverse=True);return (hi+.05)/(lo+.05)
pairs=[
 ('Blue label / light',BLUE_TEXT_L,PAPER,4.5,'Conditional experimental label only'),
 ('Blue label / dark',BLUE_TEXT_D,DARK,4.5,'Conditional experimental label only'),
 ('Blue label / dark panel',BLUE_TEXT_D,PANEL,4.5,'Conditional experimental label only'),
 ('Blue line / light',COBALT,PAPER,3,'Decorative line, measured non-text visibility'),
 ('Blue line / dark',COBALT_D,DARK,3,'Decorative line, measured non-text visibility'),
 ('Blue filled badge / light',WHITE,COBALT,4.5,'Not approved; color study'),
 ('Blue filled badge / dark',VOID,COBALT_D,4.5,'Not approved; color study'),
 ('Current focus/link / light',FOCUS_L,PAPER,4.5,'Existing brand role remains'),
 ('Current focus/link / dark',FOCUS_D,DARK,4.5,'Existing brand role remains'),
 ('Current dark CTA',VOID,WARM_D,4.5,'Existing brand role remains'),
 ('White-hot core / paper',HOT_WHITE,PAPER,3,'Decorative art only; expect fail'),
 ('Raw info cyan / light','#28B5E1',PAPER,4.5,'Swatch not approved text; use label'),
 ('Raw info cyan / dark','#28B5E1',DARK,4.5,'Current semantic info; verify actual UI'),
 ('Raw success green / light','#1F9D6B',PAPER,4.5,'Swatch not approved text; use label')]
contrasts=[{'pair':n,'foreground':fg,'background':bg,'ratio':round(ratio(fg,bg),4),'criterion':th,'pass':ratio(fg,bg)>=th,'note':note} for n,fg,bg,th,note in pairs]
assert all(c['pass'] for c in contrasts[:10]),[c for c in contrasts[:10] if not c['pass']]
with (Q/'contrast-srgb.csv').open('w') as f:
 w=csv.DictWriter(f,fieldnames=list(contrasts[0]));w.writeheader();w.writerows(contrasts)
(Q/'technical-proof.json').write_text(json.dumps({'baseline_main':'7ca10e4f72a7010f1fce5782067fd8bbdaa8878e','source_version':r['version'],'geometry_checks':evidence,'pixel_mask_checks':masks,'contrast':contrasts,'limitations':['Desktop raster and sRGB only','No device, press, viewer, APCA or P3 hardware qualification','Dual assets byte-identical to warm; blue is outside mark']},indent=2)+'\n')

# Image-based native proof sheets at one pixel per target CSS pixel. Do not upsample real-size proof.
font=ImageFont.truetype(str(FONT),19);small=ImageFont.truetype(str(FONT),15);large=ImageFont.truetype(str(FONT_B),39)
def sheet(name,sub,w=1500,h=1200):
 im=Image.new('RGB',(w,h),PAPER);d=ImageDraw.Draw(im);d.text((40,22),name,font=large,fill=INK);d.text((42,76),sub,font=font,fill=GRAY);return im,d
def put(im,path,x,y,n,fit='square'):
 z=render(path,n,fit);im.paste(z,(int(x),int(y)),z)
def row(im,d,t,v,y,h=117):
 c=INK if t=='light' else PAPER; m=GRAY if t=='light' else SILVER;bg=WHITE if t=='light' else DARK
 d.rectangle((35,y,1465,y+h-3),fill=bg)
 d.text((55,y+10),labels[v],font=font,fill=c);d.text((55,y+38),t.upper(),font=small,fill=m)
 return c,m
im,d=sheet('OPTICAL / 1× ICON PROOF','16–31: six-plane micro. 32+: canonical symbol in square target. Open this PNG at 100%.')
for ti,t in enumerate(tones):
 for vi,v in enumerate(variants):
  y=127+(ti*4+vi)*128;c,m=row(im,d,t,v,y,128)
  for i,n in enumerate(sizes):
   x=315+i*116;k='micro' if n<32 else 'symbol';put(im,real_asset(v,t,k),x,y+16,n);d.text((x,y+91),f'{n}px',font=small,fill=m)
  d.text((1050,y+9),'16 / 32 enlarged for inspection only',font=small,fill=m)
  for i,n in enumerate([16,32]):
   q=render(real_asset(v,t,'micro' if n<32 else 'symbol'),n,'square');q=q.resize((64,64),Image.Resampling.NEAREST);im.paste(q,(1070+i*160,y+41),q)
  d.text((1282,y+98),'nearest zoom',font=small,fill=m)
im.save(Q/'01-icons-1x.png',optimize=True)
im,d=sheet('OPTICAL / 1× LOCKUP PROOF','120px nav is deliberately rejected by v2.1. Use symbol-only under 160px. Actual 160 / 240 assets.')
for ti,t in enumerate(tones):
 for vi,v in enumerate(variants):
  y=127+(ti*4+vi)*128;c,m=row(im,d,t,v,y,128)
  for x,n,k,label in [(302,120,'nav','120px / reject'),(498,160,'nav','160px / nav'),(755,240,'horizontal','240px / full')]:
   d.text((x,y+10),label,font=small,fill=m);put(im,real_asset(v,t,k),x,y+39,n,'width')
  put(im,real_asset(v,t,'symbol'),1110,y+4,120,'square');d.text((1240,y+43),'120px symbol',font=small,fill=m);d.text((1240,y+70),'approved',font=small,fill=m)
im.save(Q/'02-lockups-1x.png',optimize=True)
im,d=sheet('OPTICAL / 1× SOCIAL MASK PROOF','Production circle / square artwork with identical positions and crop geometry. 20 / 36 / 64px.')
for ti,t in enumerate(tones):
 for vi,v in enumerate(variants):
  y=127+(ti*4+vi)*128;c,m=row(im,d,t,v,y,128)
  for j,k in enumerate(['circle','square']):
   d.text((302+j*600,y+10),k.upper(),font=small,fill=m)
   for i,n in enumerate([20,36,64]):
    x=302+j*600+i*130;put(im,real_asset(v,t,k),x,y+38,n);d.text((x,y+103),f'{n}px',font=small,fill=m)
im.save(Q/'03-social-1x.png',optimize=True)

# Editorial artboards with exact SVG master raster proofs embedded at high resolution.
def esc(x):return html.escape(str(x),quote=True)
def R(x,y,w,h,c,st=None,sw=1):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"'+(f' stroke="{st}" stroke-width="{sw}"' if st else '')+'/>'
def L(x1,y1,x2,y2,c,w=1):return f'<path d="M{x1} {y1}L{x2} {y2}" fill="none" stroke="{c}" stroke-width="{w}"/>'
def T(x,y,s,size=24,c=INK,kind='body',weight=400,ls=0,anchor='start'):
 f={'body':'Inter, Arial, sans-serif','display':'Space Grotesk, Arial, sans-serif','mono':'JetBrains Mono, monospace'}[kind]
 return f'<text x="{x}" y="{y}" fill="{c}" font-family="{f}" font-size="{size}" font-weight="{weight}" letter-spacing="{ls}" text-anchor="{anchor}">{esc(s)}</text>'
def lines(x,y,strings,size=24,lead=36,c=GRAY,kind='body',weight=400):
 return ''.join(T(x,y+i*lead,s,size,c,kind,weight) for i,s in enumerate(strings))
def image_data(path):
 ext=path.suffix.lower();return 'data:'+ ('image/jpeg' if ext in ('.jpg','.jpeg') else 'image/png')+';base64,'+base64.b64encode(path.read_bytes()).decode()
def IMG(path,x,y,w,h,cover=False):
 return f'<image href="{image_data(path)}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid {"slice" if cover else "meet"}"/>'
def rimg(path,x,y,w,h):
 q=render(path,min(800,round(w*2)));o=io.BytesIO();q.save(o,'PNG');b=base64.b64encode(o.getvalue()).decode()
 return f'<image href="data:image/png;base64,{b}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid meet"/>'
def mark(v,t,x,y,w,h,k='symbol'):return rimg(real_asset(v,t,k),x,y,w,h)
def start(n,section,dark=False):
 bg=VOID if dark else PAPER;c=SILVER if dark else GRAY
 return R(0,0,1600,900,bg)+T(64,56,'PYROSWIFT STUDIO / BLUE COMBUSTION STUDY',18,c,'mono',600,1.7)+T(1536,56,f'{n:02d} / {section}',18,c,'mono',400,1.5,'end')+L(64,77,1536,77,RULE_D if dark else RULE)
def footer(dark=False,extra='EXPERIMENTAL / NOT FOR PRODUCTION'):
 c=SILVER if dark else GRAY;return L(64,838,1536,838,RULE_D if dark else RULE)+T(64,875,extra,15,c,'mono',500,1)+T(1536,875,'ISSUE 02 · V2.1 BASELINE',15,c,'mono',400,1,'end')
plates=[]
def save(n,title,b,dark=False):
 name=f'{n:02d}-{re.sub("[^a-z0-9]+","-",title.lower()).strip("-")}.svg'
 p=P/name;p.write_text(f'<svg xmlns="{NS}" width="1600" height="900" viewBox="0 0 1600 900" role="img"><title>{esc(title)}</title>{b}</svg>\n');plates.append((p,title))
# 01 — cover. Original image is used as a concept photograph, never as logo geometry.
b=start(1,'THE TEMPERATURE OF PRECISION',True)+IMG(S/'world-dual.jpg',741,112,795,600,True)+R(64,112,644,600,VOID)
b+=T(64,178,'ART DIRECTION / 03 HYPOTHESES',18,SILVER,'mono',500,2)+lines(64,308,['Blue','is fire.'],105,116,PAPER,'display',700)
b+=lines(68,557,['Heat without the spectacle.','Form without a second master brand.'],28,39,SILVER)
b+=mark('warm','dark',76,688,180,62,'nav')+T(282,730,'KEEP THE EMBER. TEST THE FLAME.',17,SILVER,'mono',600,1)
b+=T(742,760,'ORIGINAL ENVIRONMENT CONCEPT / NOT GAMEPLAY',15,SILVER,'mono',500,1)+footer(True);save(1,'Blue is fire',b,True)
# 02 mono first.
b=start(2,'INVARIANT FIRST')+T(64,169,'A swift before a temperature.',63,INK,'display',700)+T(68,218,'If the silhouette fails in one ink, colour cannot rescue it.',27,GRAY)
for x,t,bg in [(64,'light',WHITE),(554,'dark',DARK)]:
 b+=R(x,271,466,475,bg)+rimg(M/f'mono-{t}-solid.svg',x+65,303,336,367)+T(x+24,717,'TRUE SOLID / '+t.upper(),17,GRAY if t=='light' else SILVER,'mono',500,1)
b+=R(1044,271,492,475,'#E9E5DC')+rimg(M/'mono-stencil.svg',1121,303,336,367)+T(1068,717,'SINGLE-INK STENCIL',17,GRAY,'mono',500,1)
b+=T(64,797,'Same compound perimeter and negative space. Digital proof only; press, etch and embroidery remain pending.',20,GRAY)+footer();save(2,'Monochrome invariant',b)
# 03 controlled comparison.
b=start(3,'MATCHED GEOMETRY')+T(64,154,'Four choices. One silhouette.',55,INK,'display',700)+T(66,201,'Identical scale and position. Only exposed thermal facets or the outside context change.',23,GRAY)
for i,v in enumerate(variants):
 x=64+i*371;b+=T(x,248,labels[v],17,GRAY,'mono',600,.8)
 for j,t in enumerate(tones):
  y=272+j*252;bg=WHITE if t=='light' else DARK
  b+=R(x,y,351,232,bg)+mark(v,t,x+100,y+12,151,180)
  if v=='dual':b+=R(x+18,y+194,315,3,COBALT if t=='light' else COBALT_D)
  b+=T(x+17,y+218,('CONTEXT ONLY' if v=='dual' else t.upper()),14,GRAY if t=='light' else SILVER,'mono',400,.7)
b+=T(64,808,'Blue ignition: local white core. Seam: one flat ventral edge. Dual: warm logo unchanged; separate context marker.',19,GRAY)+footer();save(3,'Matched warm and blue',b)
# 04 blue ignition character.
b=start(4,'HYPOTHESIS A')+IMG(S/'editorial-ignition.jpg',64,106,930,575,True)+R(1018,106,518,575,WHITE)
b+=T(1039,151,'01 / BLUE IGNITION',19,GRAY,'mono',600,1)+mark('ignition','light',1129,184,286,382)
b+=T(1042,625,'PALE CORE → COBALT EDGE',17,GRAY,'mono',600,1)
b+=T(64,744,'Heat concentrated.',53,INK,'display',700)+T(66,791,'A blue-white hotspot hints controlled combustion; retain the neutral dorsal planes.',23,GRAY)+footer();save(4,'Blue ignition',b)
# 05 seam.
b=start(5,'HYPOTHESIS B',True)+IMG(S/'precision-seam.jpg',64,107,930,575,True)+R(1018,107,518,575,PANEL)
b+=T(1042,152,'02 / THERMAL SEAM',19,SILVER,'mono',600,1)+mark('seam','dark',1129,181,286,380)+T(1042,625,'ONE FLAT VENTRAL EDGE',17,SILVER,'mono',600,1)
b+=T(64,744,'Precision through restraint.',50,PAPER,'display',700)+T(66,791,'One cobalt facet, no bloom. The closest candidate to a credible secondary optical variant.',23,SILVER)+footer(True);save(5,'Thermal seam',b,True)
# 06 dual.
b=start(6,'HYPOTHESIS C',True)+IMG(S/'world-dual.jpg',64,107,1005,620,True)+R(1092,107,444,620,PANEL)
b+=T(1118,151,'03 / DUAL FLAME',18,SILVER,'mono',600,1)+mark('warm','dark',1132,174,360,120,'horizontal')
b+=L(1119,333,1507,333,RULE_D)+R(1119,361,10,94,WARM_D)+lines(1148,384,['EMBER / ROUTE','Continuous, recognisable','navigation and identity.'],18,28,SILVER,'mono')
b+=R(1119,493,10,94,COBALT_D)+lines(1148,516,['BLUE / ANOMALY','Bounded research event;','labelled, never a new logo.'],18,28,SILVER,'mono')
b+=T(64,789,'Two temperatures. One owner.',43,PAPER,'display',700)+footer(True);save(6,'Dual flame context',b,True)
# 07 design applied. Use generated context as content in true editorial spread, actual outlined mark.
b=start(7,'APPLICATION / DESIGN')+T(64,158,'An editorial imprint, not a new identity.',49,INK,'display',700)
b+=R(64,202,952,575,WHITE,RULE)+IMG(S/'editorial-ignition.jpg',507,218,493,541,True)
b+=mark('warm','light',88,229,333,107,'horizontal')+T(90,355,'THERMAL STUDIES / 02',17,GRAY,'mono',600,1)+lines(90,441,['The fold','that burns.'],60,69,INK,'display',700)
b+=lines(92,599,['Controlled combustion as a','material story. Not a palette','applied to every page.'],25,34,GRAY)
b+=L(90,710,463,710,COBALT,3)+T(90,742,'RESEARCH EDITION / CONTEXT ONLY',14,BLUE_TEXT_L,'mono',500,.8)
b+=T(1065,272,'CONTENT FIRST',17,BLUE_TEXT_L,'mono',600,1)+lines(1067,318,['Alabaster gives the','flame a tactile contrast.','The warm wordmark','keeps ownership clear.'],26,40,INK)
b+=T(1065,513,'DESIGN RULE',17,BLUE_TEXT_L,'mono',600,1)+lines(1067,556,['Use a blue edge to','mark the study title,','not navigation, CTA','or information status.'],24,34,GRAY)
b+=footer();save(7,'Design editorial spread',b)
# 08 tooling. Photo is a content pane with functional roles explicitly separated.
b=start(8,'APPLICATION / TECH',True)+T(64,154,'A research state, not every state.',54,PAPER,'display',700)
b+=R(64,209,1472,578,PANEL,RULE_D)+R(64,209,1472,58,'#232933')+mark('warm','dark',82,219,199,37,'nav')+T(1508,247,'INSPECTOR / RESEARCH SPECIMEN',16,SILVER,'mono',500,1,'end')
b+=IMG(S/'precision-seam.jpg',82,286,843,470,True)
b+=R(948,286,569,470,DARK,RULE_D)+T(973,326,'ROLE SEPARATION',17,SILVER,'mono',600,1)+L(973,343,1491,343,RULE_D)
roles=[('RESEARCH EDGE',COBALT_D,'A labelled study accent in the image.'),('FOCUS / ACTION',WARM_D,'Retains the production warm role.'),('INFORMATION','#28B5E1','Text + adjacent info glyph.'),('SUCCESS','#1F9D6B','Text + checkmark; never blue.')]
for i,(label,col,note) in enumerate(roles):
 y=377+i*80;b+=R(973,y-17,10,45,col)+T(998,y,label,16,PAPER,'mono',600,1)+T(998,y+28,note,19,SILVER)
b+=R(1309,696,182,42,WARM_D)+T(1400,724,'CONTINUE',16,VOID,'mono',700,1,'middle')
b+=footer(True,'SPECIMEN UI / SEMANTIC COLORS REMAIN PRODUCTION ROLES');save(8,'Precision tooling specimen',b,True)
# 09 gaming. Full context large, tiny official brand; blue as a different encounter from route.
b=start(9,'APPLICATION / GAMING',True)+IMG(S/'world-dual.jpg',64,105,1472,690,True)+R(88,130,494,149,VOID)+mark('warm','dark',98,139,225,56,'nav')
b+=T(108,230,'THE BLUE CHAMBER',37,PAPER,'display',700)+T(108,259,'ANOMALY / RESEARCH ENCOUNTER',15,BLUE_TEXT_D,'mono',600,1)
b+=R(88,699,570,76,VOID)+R(107,716,5,41,WARM_D)+T(126,736,'EMBER = ROUTE',15,PAPER,'mono',600,1)+T(126,760,'The edge guides play.',17,SILVER)
b+=R(942,699,569,76,VOID)+R(962,716,5,41,COBALT_D)+T(981,736,'BLUE = ENCOUNTER',15,PAPER,'mono',600,1)+T(981,760,'A contained, named world event.',17,SILVER)
b+=footer(True,'GENERATED ORIGINAL WORLD CONCEPT / NOT IN-GAME FOOTAGE');save(9,'Interactive world specimen',b,True)
# 10 color and semantics, real sRGB pairs. Contrast values shown not claims of medical/physical accuracy.
b=start(10,'MEASURED COLOR')+T(64,157,'Keep chroma out of the job description.',49,INK,'display',700)+T(66,201,'A raw swatch is not a functional role. Measured sRGB contrast; APCA and P3 not tested.',22,GRAY)
for i,c in enumerate([x for x in contrasts if x['pair'] in ('Blue label / light','Blue label / dark','Blue line / light','Blue line / dark','Current dark CTA','White-hot core / paper','Raw info cyan / light','Raw success green / light')]):
 x=64+(i%2)*738;y=251+(i//2)*133;bg=c['background'];fg=c['foreground']
 b+=R(x,y,711,109,WHITE,RULE)+R(x+13,y+12,143,84,bg)+R(x+29,y+28,111,52,fg)
 b+=T(x+177,y+30,c['pair'].upper(),17,GRAY,'mono',500,.4)+T(x+177,y+68,f'{c["ratio"]:.2f}:1',32,INK,'display',700)
 b+=T(x+427,y+66,('PASS' if c['pass'] else 'ART / RAW ONLY')+f' · {c["criterion"]:g}:1',16,INK if c['pass'] else GRAY,'mono',500)
b+=T(64,813,'No blanket compliance claim. Labels and separate shapes distinguish research from info/focus/success.',20,GRAY)+footer();save(10,'Measured contrast and roles',b)
# 11 optical visual link. Main 1x proof downloaded as genuine file; PDF/board thumbnail always scaled.
b=start(11,'ACTUAL SIZE PROOFS')+T(64,150,'Proof before preference.',55,INK,'display',700)+T(66,196,'Download the 1× PNGs; thumbnails here are scaled to fit the review board.',24,GRAY)
for i,(p,label) in enumerate([(Q/'01-icons-1x.png','01 / ICONS'),(Q/'02-lockups-1x.png','02 / LOCKUPS'),(Q/'03-social-1x.png','03 / SOCIAL MASKS')]):
 x=64+i*493;b+=R(x,241,473,530,WHITE,RULE)+IMG(p,x+10,259,453,480)+T(x+16,754,label,17,GRAY,'mono',600,1)
b+=T(64,814,'At 16 px fine colour information collapses; use the solid six-plane micro cut. No 120 px wordmark promoted.',20,GRAY)+footer();save(11,'Optical evidence',b)
# 12 logo-off contexts are only original photography/art; no division labels or logo to bias unfamiliar viewers.
b=start(12,'LOGO-OFF CONTROL')+T(64,155,'Can the family survive without the mark?',50,INK,'display',700)+T(66,202,'Three unbranded content cues. A viewer should describe form, systems, and worlds before seeing the labels.',23,GRAY)
for i,p in enumerate(['editorial-ignition.jpg','precision-seam.jpg','world-dual.jpg']):
 x=64+i*493;b+=IMG(S/p,x,257,473,388,True)+T(x,689,f'SPECIMEN {i+1:02d}',16,GRAY,'mono',600,2)
b+=lines(64,764,['Formative review pending. Use counterbalanced order and neutral prompts; log misses and role confusion.'],22,32,GRAY)+footer();save(12,'Logo-off contextual proof',b)
# 13 final decision; honest qualitative art-direction assessment, not participant score.
b=start(13,'DIRECTOR RECOMMENDATION',True)+T(64,164,'Keep the heat. Change the moment.',58,PAPER,'display',700)
b+=R(64,214,1472,191,PANEL,RULE_D)+mark('warm','dark',89,236,330,125,'horizontal')+R(444,250,7,118,COBALT_D)
b+=T(480,283,'RECOMMEND / DUAL-FLAME CONTEXT',25,PAPER,'display',700)+lines(480,328,['Ember remains the master. Blue denotes a named, time-bounded research experience.','Thermal seam is the strongest alternate if a separate reviewed identity is later justified.'],23,36,SILVER)
for i,(h,sub,body) in enumerate([('01 / IGNITION','Most fire-like','White-hot core gives thermal realism; at icon size it risks electric/ice readings.'),('02 / SEAM','Most crafted','Flat cobalt is elegant and legible, but less instantly fire-coded and may resemble tech branding.'),('03 / DUAL','Best ownership','Keeps swift recognisable across touchpoints; the blue flame becomes a controlled event rather than a second master.')]):
 x=64+i*493;b+=R(x,442,473,300,PANEL,RULE_D)+T(x+23,481,h,17,SILVER,'mono',600,1)+T(x+23,537,sub,30,PAPER,'display',700)
 # fixed manual wrap
 words=body.split();row='';yy=585
 for word in words:
  if len(row+' '+word)>38:b+=T(x+23,yy,row,22,SILVER);yy+=34;row=word
  else:row=(row+' '+word).strip()
 if row:b+=T(x+23,yy,row,22,SILVER)
b+=T(64,804,'Design judgment, not user-test results. No production palette change / no PR until owner approves direction.',21,SILVER)+footer(True);save(13,'Design decision',b,True)

# Render every artboard once into 1800px review images. Keep original SVG layout and separate source masters.
REND=HERE/'rendered';REND.mkdir(exist_ok=True)
def render_plate(item):
 p,title=item;out=REND/(p.stem+'.jpg')
 b=subprocess.run(['inkscape',str(p),'--export-type=png','--export-filename=-','--export-width=1800'],capture_output=True,check=True).stdout
 im=Image.open(io.BytesIO(b)).convert('RGB');im.save(out,'JPEG',quality=94,subsampling=0,optimize=True)
 return out
with ThreadPoolExecutor(max_workers=4) as pool:images=list(pool.map(render_plate,plates))
# Landscape PDF art portfolio, not a manufacturing press file.
pdf=HERE/'PyroSwift-Blue-Combustion-Art-Direction.pdf'
c=canvas.Canvas(str(pdf),pagesize=(960,540),invariant=1)
c.setTitle('PyroSwift Studio — Blue Combustion / Art-direction study'); c.setAuthor('PyroSwift Studio')
for p in images:c.drawImage(str(p),0,0,960,540);c.showPage()
c.save()
# Contact sheet for fast review, visually independent from the 1x proof sheets.
sheet=Image.new('RGB',(1200,5*253+70),'#111317');d=ImageDraw.Draw(sheet)
d.text((25,19),'BLUE COMBUSTION / 13 ART-DIRECTION PLATES',font=ImageFont.truetype(str(FONT_B),32),fill=PAPER)
for i,p in enumerate(images):
 im=Image.open(p);im.thumbnail((380,214));x=20+i%3*395;y=72+i//3*253
 sheet.paste(im,(x,y));d.text((x,y+220),f'{i+1:02d}  {plates[i][1]}',font=ImageFont.truetype(str(FONT),15),fill=SILVER)
sheet.save(HERE/'PyroSwift-Blue-Contact-Sheet.png',optimize=True)
# Decision and study plan. Estimates are not participant outcomes.
notes='''# PyroSwift — Blue combustion
**Exploration for issue #2 / v2.1 production baseline (7ca10e4f).** No approval, no production changes.

## Director decision
Choose **03 Dual-flame context** for an initially limited research/campaign treatment. A blue flame is clearly fire when the surrounding neutral material and concentrated hot-white core tell the story. Ember is still the stable signal for the owner, routes, actions and product focus. Blue should be reserved for a named research event or study; no unlabelled blue action, focus, link, information or success state. The blue thermal seam (02) is the strongest alternate mark if an explicitly separate identity variant is later commissioned; its precision is convincing but removing warm ignition trades away recognition and can look like commodity tech. Blue ignition (01) has a stronger physical temperature cue at exhibition size, but the hotspot can disappear on alabaster and blue reads as cold/electric in small marks. Micro ignition is intentionally flat, not a miniature gradient.

## Invariants and evidence
- All alternate master geometry and outlined paths are identical to the original v2.1 counterpart. Dual assets are byte-identical to warm files. The true mono solid uses the canonical compound perimeter; the original single-ink stencil is unchanged.
- 16, 20, 24px use the native six-plane optical reduction; 32, 48, 64px use the master fitted into exact square target. The 120px nav is an explicit rejected case; 160px nav and 240px horizontal retain production minimums. Circle and square crop source geometry stays the same at 20/36/64px. See the three 1× PNGs (not scaled PDF thumbnails). Tiny colour detail is limited; no claim every viewer resolves the beak or individual tail facets at 16px.
- The white-hot ignition hotspot is intentionally limited to the large beak/keel facets, not raw text or an outer glow. For thermal seam, one belly facet becomes a flat cobalt edge and the other ember planes turn neutral. For dual, all brand files remain ember; the contextual blue accent is outside the mark.
- Contrast is computed by the standard WCAG 2.x relative luminance formula on opaque sRGB values; it covers the listed pairs only. The light/dark blue text suggestions are separate *hypothetical* conditional labels. Normal CTA, links/focus and semantic information/success retain production roles, reinforced by explicit labels and different UI shapes. Pale core on alabaster fails as a functional color. Raw info/success swatches are not automatically allowed as small text. APCA, P3 hardware, complete product accessibility, optical device rendering, press/etch/stitch, user research and actual platform chrome remain pending.
- Three AI-generated original context scenes are art direction only, not manufacturing photographs, thermal physics tests or running game footage. The surrounding editorial, UI, and game annotation specimens are authored layouts. No third-party brand assets.

## Comparative judgment (director, not a viewer score)
| Direction | Warmth / fire cue | Velocity / craft | Logo-off ownership | Role clarity and risk |
| --- | --- | --- | --- | --- |
| Warm baseline | Immediate ember/fire association | Stressed trailing bevel emphasizes flight | Established studio grammar and material | Existing action/brand role; low change risk |
| Blue ignition | White-hot core gives the most recognizable blue combustion cue at editorial scale | Strong energetic edge, gradient becomes solid in micro | Neutral material supports family; blue can read as electric or ice away from context | Reserve large display; light core contrast fails as any functional mark/text |
| Thermal seam | Cobalt rather than obvious fire | Highest restraint, fine manufactured seam; on dark 32px the hue is subtle | Form still recognizable; low chroma may become generic precision tech | One decorative role; no new system color, no global hue substitution |
| Dual context | Orange retains heat/identity; contained blue flame communicates different heat | Distinct sequential reveal, strongest in a visible real scene | Highest continuity because logo is literally unchanged | Best when research is named and time-bounded; never confuse it with info/focus/success |

Actual mask result: all 48 vector comparisons retained geometry, all 12 dual counterparts were byte-identical to warm, and all 36 native 16/20/24/32/48/64px comparisons (ignition, seam, dual × light/dark) matched the original alpha mask, 128-threshold contour and visible bounds exactly. This establishes raster silhouette invariance, not human recognition. At 16px the forked tail and beak simplify to a few pixels; at 32px the dark seam can be nearly monochrome. The three source scenes are 1376×768 px original AI-generated concept images.

## Formative test — not performed
Recruit five unfamiliar participants only after permission. Use an unbranded order and neutral prompt: present same-size warm/ignition/seam/dual in counterbalanced order, then logo-off scenes. Ask (1) What is the shape/temperature? (2) Which feel related? (3) Which suggests design, precision tooling or a game? (4) In the UI which is action, info, success and research? (5) Compare 16/24/64px; describe any tail/beak loss. Do not mention blue fire before responses. Record unprompted associations, legibility errors, brand misattribution and reason for preference. Aim for at least 4/5 participants correctly distinguishing research vs operational controls and matching the underlying identity; this is a proposed formative threshold, not a statistical certification. If blue reads icy/neon or the brand is misattributed, revise or reject. Digital print check is not a press proof: request spot/CMYK drawdown and single-ink/etch sample after design direction selection.

## Handoff
This portfolio is standalone; choose either limited-use context, separate reviewed alternate, or reject. Keep issue #2 open until review and actual approvals. No experimental PR or change to production tokens, assets, avatars or social banners without owner direction. Source SVGs and prompts are in the archive; review plates embed original generated images. Build with Python 3, Pillow, ReportLab and Inkscape from this directory inside the baseline repository. See proofs/technical-proof.json and contrast-srgb.csv.
'''
(HERE/'DESIGN-DECISION.md').write_text(notes)
with (HERE/'FORMATIVE-TEST-BLANK.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['participant','order','unprompted_associations','family_match','context_match','roles_correct','beak_tail_at_16_24_64','preferred','reasons'])
 for i,order in enumerate(['W-I-S-D','I-D-W-S','S-W-D-I','D-S-I-W','S-I-W-D'],1):w.writerow([f'P{i}',order,'','','','','','',''])
def data(p,mime):return 'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
# Self-contained responsive one-page review; text exists outside images, no CDN, no scripts.
cards=[]
for i,(p,title) in enumerate(zip(images,[x[1] for x in plates]),1):
 cards.append(f'<figure id="plate-{i:02d}"><img width="1800" height="1013" loading="lazy" src="{data(p,"image/jpeg")}" alt="{esc(title)}"><figcaption><span>{i:02d} / {esc(title)}</span><a href="{data(p,"image/jpeg")}" download="{esc(p.name)}">View full image ↘</a></figcaption></figure>')
proofs=[]
for p,label in [(Q/'01-icons-1x.png','Icons — true 1×'),(Q/'02-lockups-1x.png','Lockups — true 1×'),(Q/'03-social-1x.png','Social masks — true 1×')]:
 proofs.append(f'<a class="pill" href="{data(p,"image/png")}" download="{p.name}">{esc(label)} ↓</a>')
rows=''.join(f'<tr><td>{esc(c["pair"])}</td><td><span class="sw" style="background:{c["foreground"]}"></span>{c["foreground"]}</td><td>{c["background"]}</td><td>{c["ratio"]:.2f}:1</td><td>{"Pass" if c["pass"] else "Art/raw only"}</td><td>{esc(c["note"])}</td></tr>' for c in contrasts)
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PyroSwift / Blue Combustion</title><style>
*{box-sizing:border-box}base{display:none}body{margin:0;background:#08090C;color:#F7F6F4;font:16px/1.6 Inter,system-ui,sans-serif}header,main,footer{max-width:1420px;margin:auto;padding:24px clamp(18px,4.8vw,65px)}header{display:flex;justify-content:space-between;align-items:baseline;gap:14px;flex-wrap:wrap;border-bottom:1px solid #39414F}a{color:#BAC2D0;text-underline-offset:4px}a:focus-visible{outline:3px solid #FF5E2B;outline-offset:4px}nav{display:flex;gap:16px;flex-wrap:wrap}h1,h2,h3{font-family:Space Grotesk,Inter,system-ui,sans-serif;letter-spacing:-.035em;line-height:1.05;margin:.25em 0 .5em}h1{font-size:clamp(64px,11vw,150px)}h2{font-size:clamp(35px,5vw,65px)}h3{font-size:26px}.eyebrow{font:13px/1.6 ui-monospace,monospace;letter-spacing:.1em;color:#BAC2D0;text-transform:uppercase}p{max-width:66ch;color:#BAC2D0}.lede{font-size:clamp(20px,2.4vw,29px);max-width:42ch}.hero{display:grid;grid-template-columns:1fr 1.05fr;gap:35px;align-items:center;min-height:540px}img{display:block;width:100%;height:auto}.hero img{aspect-ratio:16/10;object-fit:cover}.decision{border-top:4px solid #FF5E2B;padding:25px;background:#1A1D24;margin:24px 0 40px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}figure{margin:0;min-width:0}figure img{background:#111317;outline:1px solid #39414F}figcaption{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 0 16px;color:#BAC2D0;font-size:15px}section{padding:56px 0;border-top:1px solid #39414F}.pills{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0 25px}.pill{border:1px solid #BAC2D0;padding:10px 14px;display:inline-block;min-height:44px}.table{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:800px;color:#F7F6F4}td,th{padding:10px;text-align:left;border-bottom:1px solid #39414F}.sw{display:inline-block;width:18px;height:18px;border:1px solid #BAC2D0;vertical-align:middle;margin:0 8px 0 0}footer{color:#BAC2D0;border-top:1px solid #39414F}.note{border-left:4px solid #75A7FF;padding:10px 18px;background:#1A1D24}.disclaimer{font-size:14px;color:#BAC2D0}@media(max-width:760px){.hero,.grid{grid-template-columns:1fr}.hero{min-height:0}.hero img{aspect-ratio:16/9}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
</style></head><body><header><div class="eyebrow">PYROSWIFT STUDIO / ISSUE 02 / EXPERIMENT</div><nav aria-label="Study sections"><a href="#plates">Artboards</a><a href="#proof">Optics</a><a href="#contrast">Contrast</a><a href="#decision">Decision</a></nav></header><main><div class="hero"><div><div class="eyebrow">Three hypotheses / one invariant</div><h1>Blue<br>is fire.</h1><p class="lede">Heat without the spectacle. Form without a second master brand.</p><p>No change to ember. Production baseline v2.1, independent art-direction study.</p></div><img src="__HERO__" alt="Original world concept showing a warm route and a blue fire chamber"></div><div class="decision"><div class="eyebrow">Director recommendation</div><h3>03 / Dual-flame context</h3><p>Keep ember as the owner and active signal. Use blue in a named, bounded research or campaign context. If a separate blue identity variant is required later, begin with 02 / Thermal seam, not a global hue swap.</p></div><section id="plates"><div class="eyebrow">01 / Full portfolio</div><h2>Thirteen art-direction plates.</h2><div class="grid">__CARDS__</div></section><section id="proof"><div class="eyebrow">02 / Real pixel evidence</div><h2>Read it at actual size.</h2><p>Download the original PNGs and view at 100%, rather than scaling the gallery. 16–31px use micro; 32+ use standalone; 120px nav is deliberately rejected.</p><div class="pills">__PROOFS__</div><div class="grid">__PROOF_IMAGES__</div></section><section id="contrast"><div class="eyebrow">03 / Computed sRGB pair evidence</div><h2>Research is not a status color.</h2><p>Blue remains a contextual art accent. Hypothetical blue labels were measured separately from the existing warm operational roles. Pale core and raw status swatches should not be read as approved functional text; the table is not device/APCA/P3 certification.</p><div class="table"><table><thead><tr><th>Pair</th><th>Foreground</th><th>Background</th><th>Ratio</th><th>Result</th><th>Note</th></tr></thead><tbody>__ROWS__</tbody></table></div></section><section id="decision"><div class="eyebrow">04 / Approval boundary</div><h2>The recommendation is not a release.</h2><p>All geometry and outlined wordmark paths match the v2.1 production assets. Every dual mark is byte-identical to warm. Three original generated context visuals are conceptual: not physical press, test-cell or game footage. Viewer study, actual upload/device accessibility, print/etch/stitch and APCA/P3 hardware all remain pending. Five-person formative review should ask neutral, counterbalanced questions and record misses rather than fabricate approval.</p><p class="note">No brand token, official mark, social avatar or production banner has changed. Do not publish an experimental PR until a direction is approved.</p></section></main><footer>PYROSWIFT / Independent experimental study, not approved artwork. Baseline main 7ca10e4f.</footer></body></html>'''
rep={'__HERO__':data(S/'world-dual.jpg','image/jpeg'),'__CARDS__':''.join(cards),'__PROOFS__':''.join(proofs),'__PROOF_IMAGES__':''.join(f'<figure><img alt="{esc(p.stem)}" loading="lazy" src="{data(p,"image/png")}"><figcaption>Scaled preview; see download above.</figcaption></figure>' for p in sorted(Q.glob('*.png'))),'__ROWS__':rows}
for k,v in rep.items():page=page.replace(k,v)
(HERE/'PyroSwift-Blue-Combustion.html').write_text(page)
print(f'Blue study: {len(evidence)} exact-geometry variants, {len(masks)} native-pixel alpha checks, {len(contrasts)} contrast pairs, {len(plates)} plates; no production writes.')
