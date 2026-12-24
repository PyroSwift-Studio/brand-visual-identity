#!/usr/bin/env python3
"""Build production vectors, practical specimen artwork and exact-size proof.
Requires Python 3, fontTools, Pillow and Inkscape. No external image dependencies.
"""
from pathlib import Path
import math, json, os, re, html, subprocess, io, hashlib
from xml.etree import ElementTree as ET
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT=Path(__file__).resolve().parents[1]; A=ROOT/'assets'; L=A/'logos'; S=A/'social'; P=A/'plates'
R=json.loads((A/'production-rules.json').read_text()); V=R['version']
LIGHT='#F7F6F4'; WHITE='#FFFFFF'; INK='#0F0F13'; SLATE='#34373E'; MUTED='#4A4E57'; SILVER='#BAC2D0'; VOID='#08090C'; TECH='#111317'; PANEL='#1A1D24'; EMBER='#EF4F24'; HOT='#FF5E2B'; ACCENT='#B8320E'; LINE='#DDD9D0'
CIRCLE=R['avatar']['circle']; GH=R['avatar']['github']; APP=R['avatar']['app']
FONTDIR=Path(os.environ.get('PYRO_FONT_DIR','/usr/share/fonts/truetype/artifacts'))
REG=Path(os.environ.get('PYRO_DISPLAY_REG',str(FONTDIR/'space-grotesk/SpaceGrotesk_400Regular.ttf')))
BOLD=Path(os.environ.get('PYRO_DISPLAY_BOLD',str(FONTDIR/'space-grotesk/SpaceGrotesk_700Bold.ttf')))
BODY=Path(os.environ.get('PYRO_BODY_REG',str(FONTDIR/'inter/Inter_400Regular.ttf')))
FONT={k:TTFont(v) for k,v in [('reg',REG),('bold',BOLD),('body',BODY)]}
NS={'s':'http://www.w3.org/2000/svg'}
def F(n):return f'{n:.4f}'.rstrip('0').rstrip('.') or '0'
def e(s):return html.escape(str(s),quote=True)
def group(x,y,k,inner):return f'<g transform="translate({F(x)} {F(y)}) scale({F(k)})">{inner}</g>'
def svg(w,h,body,title,desc=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{e(title)}</title><desc>{e(desc or title)}</desc>\n{body}\n</svg>\n'
def write(path,s):path.parent.mkdir(parents=True,exist_ok=True);path.write_text(s)
def rect(x,y,w,h,c,stroke=None,sw=1,rx=0):
    return f'<rect x="{F(x)}" y="{F(y)}" width="{F(w)}" height="{F(h)}" fill="{c}"'+(f' stroke="{stroke}" stroke-width="{sw}"' if stroke else '')+(f' rx="{rx}"' if rx else '')+'/>'
def line(x1,y1,x2,y2,c,w=1):return f'<path d="M{F(x1)} {F(y1)}L{F(x2)} {F(y2)}" fill="none" stroke="{c}" stroke-width="{w}"/>'
def polygon(pts,fill,stroke=None,w=1):return '<polygon points="'+' '.join(f'{F(x)},{F(y)}' for x,y in pts)+f'" fill="{fill}"'+(f' stroke="{stroke}" stroke-width="{w}"' if stroke else '')+'/>'
def circle(x,y,r,fill,stroke=None,w=1):return f'<circle cx="{F(x)}" cy="{F(y)}" r="{F(r)}" fill="{fill}"'+(f' stroke="{stroke}" stroke-width="{w}"' if stroke else '')+'/>'
def text(x,y,s,size=24,c=INK,kind='body',weight=400,tracking=0,anchor='start'):
    family={'body':'Inter, Arial, sans-serif','display':'Space Grotesk, Arial, sans-serif','mono':'JetBrains Mono, monospace'}[kind]
    return f'<text x="{x}" y="{y}" fill="{c}" font-family="{family}" font-size="{size}" font-weight="{weight}" letter-spacing="{tracking}" text-anchor="{anchor}">{e(s)}</text>'
def outline(s,x,baseline,width,fill,face='reg',tracking=.12):
    font=FONT[face]; gs=font.getGlyphSet(); cmap=font.getBestCmap(); em=font['head'].unitsPerEm
    seq=[];cur=0;lo=math.inf;hi=-math.inf;ylo=math.inf;yhi=-math.inf
    for ch in s:
        g=cmap[ord(ch)]; pen=SVGPathPen(gs);gs[g].draw(pen);bounds=BoundsPen(gs);gs[g].draw(bounds)
        if bounds.bounds:
            a,b,c,d=bounds.bounds;lo=min(lo,cur+a);hi=max(hi,cur+c);ylo=min(ylo,b);yhi=max(yhi,d)
            seq.append((cur,pen.getCommands()))
        cur+=font['hmtx'][g][0]+tracking*em
    k=width/(hi-lo)
    paths=''.join(f'<path d="{p}" transform="translate({F(q)} 0)"/>' for q,p in seq)
    artwork=f'<g aria-label="{e(s)}" fill="{fill}" transform="translate({F(x-lo*k)} {F(baseline)}) scale({F(k)} {F(-k)})">{paths}</g>'
    return artwork,(width,(yhi-ylo)*k)
def inside(path):
    s=path.read_text(); return s[s.index('>')+1:s.rindex('</svg>')].strip()
def symbol(dark=False):return inside(L/'symbols'/f'pyroswift_symbol_standalone_{"darkvoid" if dark else "positive"}_RGB.svg')
bounds=R['symbolVisibleBounds']; X0,Y0,X1,Y1=bounds; SW=X1-X0; SH=Y1-Y0
def placed_mark(x,y,h,dark=False):k=h/SH; return group(x-X0*k,y-Y0*k,k,symbol(dark))
def centered_mark(cx,cy,h,dark=False):return placed_mark(cx-SW*h/SH/2,cy-h/2,h,dark)

def micro_blocks(dark=False):
    colors=('#7E879B','#3D4453','#FF5E2B','#525A6B') if dark else ('#34373E','#0F0F13','#EF4F24','#262930')
    a,b,c,d=colors
    return ''.join([polygon([(32,3),(49,21),(36,24)],a),polygon([(3,7),(36,22),(30,41)],b),
       polygon([(3,7),(30,41),(24,31)],c),polygon([(36,22),(55,28),(62,33),(48,43),(30,41)],d),
       polygon([(5,58),(30,41),(26,47)],a),polygon([(5,58),(30,41),(48,43),(62,33),(49,47),(32,51),(17,62),(24,49)],c)])
for dark in [False,True]:
    name='pyroswift_symbol_micro_16px-32px'+('_darkvoid' if dark else '')+'_RGB.svg'
    write(L/'symbols'/name,svg(64,64,micro_blocks(dark),'PyroSwift micro mark — '+('dark' if dark else 'light'),'Six-plane optical reduction; 16–31 CSS pixels.'))
adaptive='<style>.light{display:inline}.dark{display:none}@media(prefers-color-scheme:dark){.light{display:none}.dark{display:inline}}</style><g class="light">'+micro_blocks(False)+'</g><g class="dark">'+micro_blocks(True)+'</g>'
write(L/'symbols'/'pyroswift_favicon_adaptive_light-dark.svg',svg(64,64,adaptive,'PyroSwift adaptive micro favicon'))

metrics={}
for dark in [False,True]:
    tone='darkvoid' if dark else 'positive'; ink=LIGHT if dark else INK
    for layout,w,h,mx,my,mh,tx,baseline,tw,track,face,minw in [
      ('horizontal',1460,470,64,58,354,474,286,920,.12,'reg',240),
      ('horizontal-nav',900,224,35,32,160,224,149,640,.055,'bold',160),
      ('vertical-compact',720,800,150,54,456,60,723,600,.105,'reg',160),
      ('vertical-gallery',1100,1240,190,68,784,280,1133,540,.24,'reg',240)]:
        word,(ww,cap)=outline('PYROSWIFT',tx,baseline,tw,ink,face,track)
        # align vertical centered; word positions fixed.
        content=placed_mark(mx,my,mh,dark)+word
        name=f'pyroswift_lockup_{layout}_{tone}_RGB.svg'
        write(L/'lockups'/name,svg(w,h,content,'PyroSwift Studio — '+layout+' '+tone,'Outlined wordmark; the studio swift retains its canonical silhouette.'))
        metrics[name]={'width':w,'height':h,'wordInkHeight':round(cap,3),'minWidthPx':minw,'inkAtMinimumPx':round(cap*minw/w,3)}
    for div,label in [('design','DESIGN'),('tech','TECH'),('gaming','GAMING')]:
        if dark!=(div!='design'):continue
        wm,_=outline('PYROSWIFT',474,248,850,ink,'reg',.12)
        role,_=outline(label,474,343,176,HOT if dark else ACCENT,'bold',.12)
        write(L/'lockups'/f'pyroswift_division_{div}_horizontal_RGB.svg',svg(1460,470,placed_mark(64,58,354,dark)+wm+line(474,282,1318,282,'#46505F' if dark else LINE,2)+role,'PyroSwift Studio / '+label))
# Co-branding guide, licensed mark only (placeholder partner deliberately not a logo).
wm,_=outline('PYROSWIFT',380,242,600,LIGHT,'reg',.12)
write(L/'lockups'/'pyroswift_cobranding_partner_lockup_spec.svg',svg(1740,430,rect(0,0,1740,430,TECH)+placed_mark(50,58,310,True)+wm+line(1060,98,1060,332,'#707987',2)+rect(1140,126,490,178,'none','#707987',2)+text(1385,225,'PARTNER MARK',27,SILVER,'mono',600,2,'middle')+text(1385,265,'Match optical weight, not container width.',13,SILVER,'body',400,0,'middle'),'Co-branding guide','Keep a quiet divider and independent clear space; partner placeholder is not an endorsed partner.'))

# Avatar sizing from actual visible polygon bounds, not viewBox. No baked border on app master.
def avatar_body(mode,rules,dark=True,theme='dark',masked=False):
    bg=LIGHT if not dark else '#11151D'; ring='#DDD9D0' if not dark else '#3E4759'
    if theme=='ember':bg=EMBER;ring='#B8320E'
    cx=1024*(.5+rules['offsetX']);cy=1024*(.5+rules['offsetY']);h=1024*rules['visibleHeight']
    if mode=='circle':
      content=rect(0,0,1024,1024,bg)+circle(512,512,493,'none',ring,1024*rules['ringWidth'])
      if theme=='ember':
        content+=group(cx-SW*h/SH/2-X0*h/SH,cy-h/2-Y0*h/SH,h/SH,inside(L/'symbols'/'pyroswift_symbol_standalone_mono-obsidian_RGB.svg'))
      else:content+=centered_mark(cx,cy,h,dark)
      if masked:return '<defs><clipPath id="mask"><circle cx="512" cy="512" r="512"/></clipPath></defs><g clip-path="url(#mask)">'+content+'</g>'
      return content
    rounded=masked
    mark=group(cx-32.5*h/59,cy-32.5*h/59,h/59,micro_blocks(dark)) if rules is GH and dark else centered_mark(cx,cy,h,dark)
    return rect(0,0,1024,1024,bg,rx=123 if rounded else 0)+mark
avatars=[
 ('pyroswift_avatar_xcom_upload_master_1024','circle',CIRCLE,True,'dark',False),
 ('pyroswift_avatar_xcom_circle_obsidian_primary','circle',CIRCLE,True,'dark',True),
 ('pyroswift_avatar_xcom_circle_alabaster_design','circle',CIRCLE,False,'light',True),
 ('pyroswift_avatar_xcom_circle_ember_launch','circle',CIRCLE,True,'ember',True),
 ('pyroswift_avatar_github_org_upload_master_1024','square',GH,True,'dark',False),
 ('pyroswift_avatar_github_org_rounded_slate','square',GH,True,'dark',True),
 ('pyroswift_avatar_linkedin_square_alabaster_1024','square',GH,False,'light',False),
 ('pyroswift_avatar_app_steam_borderless_master_1024','square',APP,True,'dark',False)]
for stem,mode,rules,dark,theme,mask in avatars:
    write(S/'avatars'/(stem+'.svg'),svg(1024,1024,avatar_body(mode,rules,dark,theme,mask),'PyroSwift '+stem.replace('pyroswift_avatar_','').replace('_',' ')))
write(S/'avatars'/'pyroswift_avatar_github_bot_micro_64px.svg',svg(64,64,rect(0,0,64,64,TECH,rx=6)+group(6,6,.8125,micro_blocks(True)),'PyroSwift bot micro badge'))

# Editorial-quality social headers. The orange seam stays outside the title safe rectangle.
word,_=outline('PYROSWIFT',452,266,565,LIGHT,'reg',.12)
header=rect(0,0,1500,500,VOID)+polygon([(1034,0),(1500,0),(1500,500),(1220,500),(1068,215)],'#161A23')+polygon([(1034,0),(1500,0),(1396,170),(1068,215)],'#202632')+line(1068,460,1500,330,HOT,4)+centered_mark(1283,257,216,True)+word
for s,x,y,w,c in [('STUDIO / FORM · SYSTEMS · WORLDS',454,159,437,SILVER),('DESIGN     TECH     GAMING',454,329,314,SILVER)]:
    g,_=outline(s.replace('·','/'),x,y,w,c,'reg',.08);header+=g
write(S/'banners'/'pyroswift_banner_xcom_header_1500x500.svg',svg(1500,500,header,'PyroSwift Studio — profile banner','Clear wordmark with isolated seam and three practices.'))
og=rect(0,0,1280,640,TECH)+polygon([(904,0),(1280,0),(1280,640),(1060,640),(904,386)],'#1A1D24')+line(904,539,1280,461,HOT,4)+centered_mark(1080,307,286,True)
for s,x,y,w,c,face,tr in [('PYROSWIFT',88,165,430,LIGHT,'reg',.12),('FORM.',88,295,275,LIGHT,'bold',0),('SYSTEMS.',88,389,436,LIGHT,'bold',0),('WORLDS.',88,483,430,LIGHT,'bold',0),('BRAND VISUAL IDENTITY / V2.1',90,566,368,SILVER,'reg',.06)]:
    g,_=outline(s,x,y,w,c,face,tr);og+=g
write(S/'banners'/'pyroswift_banner_github_opengraph_1280x640.svg',svg(1280,640,og,'PyroSwift Studio: Form. Systems. Worlds.','Brand identity kit social card; no claim of SDK or unrestricted artwork licence.'))

def render(p,w=None,h=None,out=None):
    cmd=['inkscape',str(p),'--export-type=png','--export-filename='+str(out or '-')]
    if w:cmd+=['--export-width='+str(w)]
    if h:cmd+=['--export-height='+str(h)]
    r=subprocess.run(cmd,check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    return Image.open(out if out else io.BytesIO(r.stdout)).convert('RGBA')
def export(p,out,w=None):
    im=render(p,w);im.save(out,optimize=True)
for stem,*_ in avatars:export(S/'avatars'/(stem+'.svg'),S/'avatars'/(stem+'.png'),1024)
for p in (S/'banners').glob('*.svg'):export(p,p.with_suffix('.png'))
# Transparent and composited raster exports now follow the exact outlined gallery SVG.
export(L/'symbols'/'pyroswift_symbol_standalone_positive_RGB.svg',L/'raster'/'pyroswift_symbol_transparent.png',800)
export(L/'lockups'/'pyroswift_lockup_vertical-gallery_positive_RGB.svg',L/'raster'/'pyroswift_lockup_vertical_transparent.png',1100)
for name,tone,bg,sz in [('pyroswift_logo_master_gallery','positive',LIGHT,(2720,1530)),('pyroswift_logo_dark_void','darkvoid',VOID,(1600,1200))]:
    im=render(L/'lockups'/f'pyroswift_lockup_vertical-gallery_{tone}_RGB.svg',h=round(sz[1]*.86))
    out=Image.new('RGB',sz,bg);out.paste(im,((sz[0]-im.width)//2,(sz[1]-im.height)//2),im);out.save(L/'raster'/(name+'.png'),optimize=True)
# Reproducible source/ink receipt; no font downloads at consumption time.
proof=A/'proofs';proof.mkdir(exist_ok=True)
write(proof/'optical-metrics.json',json.dumps({'version':V,'wordmark':metrics,'fontInputs':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (REG,BOLD)},'basis':R['symbolVisibleBounds']},indent=2)+'\n')
for name,q in metrics.items():
    assert q['inkAtMinimumPx']>=8.0,(name,q)

# Current construction reference; coordinate diagram does not invent a measured optical centroid.
bp=rect(0,0,1600,900,LIGHT)+text(60,64,'MARK / CONSTRUCTION REFERENCE',22,INK,'mono',600,2)
bp+=line(60,88,1540,88,LINE)
for i in range(100,840,54):bp+=line(i,120,i,800,LINE,.7)
for i in range(120,801,54):bp+=line(100,i,820,i,LINE,.7)
bp+=placed_mark(128,144,620)+rect(128,144,SW*620/SH,620,'none',ACCENT,1.4)
bp+=text(128,809,'Bounds: (21,21) → (740,804), seam stroke excluded.',16,MUTED,'mono')
bp+=text(880,178,'Canonical silhouette.',46,INK,'display',600)
bp+=text(880,252,'760 × 825',30,INK,'mono',600)+text(880,291,'source grid',22,MUTED)
bp+=line(880,327,1520,327,LINE)+text(880,380,'18 facets / unchanged from v2.0',25,INK,'display',500)
bp+=text(880,439,'Ventral ember; matte neutral planes.',23,MUTED)
bp+=text(880,520,'No universal centroid adjustment.',25,INK,'display',500)
bp+=text(880,557,'Choose the optical master for its actual size;',21,MUTED)
bp+=text(880,590,'see measured wordmark and avatar rules.',21,MUTED)
bp+=line(880,657,1520,657,LINE)+text(880,705,'Lockup clear space: ≥ 0.5× visible capital height.',19,MUTED,'body')
bp+=text(880,752,'Solitary mark: ≥ 8% visible mark height.',19,MUTED,'body')
write(L/'specs'/'pyroswift_construction_blueprint.svg',svg(1600,900,bp,'PyroSwift construction reference','Canonical polygon coordinate bounds and current clearspace rule, not an invented mass-centroid measurement.'))

# Six content-first editorial plates. Original vector scenes, not photographs or game captures.
# The common diagonal is a fold, a selected event, and a navigable threshold respectively.
def plate_title(n,label,subtitle,dark=False):
    c=SILVER if dark else MUTED
    return text(72,64,f'{n} / {label}',19,c,'mono',600,3)+text(1528,64,subtitle,17,c,'mono',400,1,'end')+line(72,88,1528,88,'#353D49' if dark else LINE)
def plate_footer(dark=False,suffix='IDENTITY STUDY / V2.1'):
    return line(72,831,1528,831,'#353D49' if dark else LINE)+text(72,866,'PYROSWIFT STUDIO',15,SILVER if dark else MUTED,'mono',500,2)+text(1528,866,suffix,15,SILVER if dark else MUTED,'mono',400,1,'end')
def design_scene():
    # 800 x 600 editorial drawing; no logo.
    out='<defs><linearGradient id="stone" x2="1" y2="1"><stop stop-color="#F7F6F4"/><stop offset="1" stop-color="#D5D0C7"/></linearGradient><linearGradient id="sheet" x2=".9" y2=".9"><stop stop-color="#62646A"/><stop offset="1" stop-color="#17191D"/></linearGradient><linearGradient id="sheet2" x2="1" y2="1"><stop stop-color="#44484F"/><stop offset="1" stop-color="#111317"/></linearGradient></defs>'
    out+=rect(0,0,800,600,'url(#stone)')+polygon([(0,350),(800,193),(800,600),(0,600)],'#E6E1D8')
    out+=polygon([(123,483),(472,548),(779,388),(432,382)],'#BBB5AD')
    out+=polygon([(123,483),(472,548),(472,587),(123,520)],'#CEC8BD')
    out+=polygon([(472,548),(779,388),(779,427),(472,587)],'#9F9D99')
    out+=polygon([(170,436),(280,135),(582,214),(466,532)],'url(#sheet)')
    out+=polygon([(280,135),(492,60),(731,152),(582,214)],'#85868A')
    out+=polygon([(582,214),(731,152),(611,452),(466,532)],'url(#sheet2)')
    out+=polygon([(170,436),(466,532),(611,452),(413,468)],'#292C32')
    out+=polygon([(466,532),(611,452),(609,459),(464,538)],EMBER)
    out+=line(280,135,582,214,'#C0C1C0',1.5)+line(582,214,466,532,'#A9ADB0',1.5)
    out+=line(170,436,466,532,'#85868A',1.2)
    return out
def tech_scene():
    # 800 x 600 actual token pipeline example; exact semantic input output, not measured telemetry.
    out=rect(0,0,800,600,'#151921')+rect(0,0,800,53,'#20252D')+text(28,34,'INSPECT / semantic token',18,LIGHT,'mono',500,0)
    out+=text(774,34,'DESIGN',16,SILVER,'mono',500,2,'end')
    out+=rect(26,81,748,155,TECH,'#353D49')+text(48,114,'01  REFERENCE',14,SILVER,'mono',400,2)
    out+=text(48,157,'surface.canvas',27,LIGHT,'display',600)+text(48,194,'{primitive.color.alabaster.100}',18,SILVER,'mono')
    out+=line(48,236,752,236,HOT,3)+line(400,237,400,260,HOT,2)
    out+=rect(26,262,748,164,'#242B35','#44505F')+text(48,296,'02  RESOLVED COLOR',14,SILVER,'mono',400,2)
    out+=rect(48,321,146,83,LIGHT)+text(215,350,'#F7F6F4',31,LIGHT,'display',500)+text(215,379,'srgb / 0.968627, 0.964706, 0.956863',18,SILVER,'mono')
    out+=rect(26,452,748,122,TECH,'#353D49')+text(48,487,'03  CSS ROLE',14,SILVER,'mono',400,2)+text(48,527,'--ps-surface-canvas',24,LIGHT,'mono',500)
    out+=text(48,554,'Same value. One source. No inference.',15,SILVER,'body')
    return out
def game_scene():
    # Original flat atmospheric environment design. A path and tiny traveler establish spatial intent.
    out='<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#303846"/><stop offset=".75" stop-color="#777E83"/><stop offset="1" stop-color="#DAD1BE"/></linearGradient><linearGradient id="floor" x2="0" y2="1"><stop stop-color="#49515B"/><stop offset="1" stop-color="#111317"/></linearGradient><linearGradient id="arch" x2=".9" y2=".5"><stop stop-color="#424751"/><stop offset="1" stop-color="#1A1D24"/></linearGradient></defs>'
    out+=rect(0,0,800,600,'url(#sky)')
    out+=polygon([(0,350),(140,231),(224,263),(343,161),(403,235),(480,181),(563,259),(711,194),(800,295),(800,600),(0,600)],'#565D67')
    out+=polygon([(0,384),(103,305),(205,351),(282,290),(346,344),(435,279),(517,331),(645,263),(800,352),(800,600),(0,600)],'#73787D')
    out+=polygon([(0,434),(360,353),(800,397),(800,600),(0,600)],'url(#floor)')
    # Aperture: stacked angular basalt sides, distant threshold.
    out+=polygon([(0,0),(251,0),(339,209),(286,450),(0,570)],'#1B2028')
    out+=polygon([(0,0),(103,0),(210,294),(154,520),(0,570)],'#11151C')
    out+=polygon([(103,0),(251,0),(339,209),(210,294)],'#3C434E')
    out+=polygon([(210,294),(339,209),(286,450),(154,520)],'#303742')
    out+=polygon([(800,0),(593,0),(461,208),(513,451),(800,558)],'url(#arch)')
    out+=polygon([(800,0),(672,0),(543,292),(620,504),(800,558)],'#191E27')
    out+=polygon([(672,0),(593,0),(461,208),(543,292)],'#515862')
    out+=polygon([(251,0),(593,0),(461,208),(339,209)],'#222730')
    out+=polygon([(339,209),(461,208),(488,254),(317,256)],'#3A414A')
    # A navigable seam leads into depth; no bright UI clutter.
    out+=polygon([(173,600),(525,600),(439,377),(375,379)],'#272D36')
    out+=polygon([(173,600),(197,600),(381,383),(375,379)],'#59616B')
    out+=line(197,600,381,383,'#A74530',4)+line(381,383,416,381,HOT,3)
    out+=line(332,530,472,530,'#343D48',1)+line(360,486,460,486,'#343D48',1)+line(375,452,449,452,'#343D48',1)
    out+=circle(408,438,7,'#14171D')+polygon([(403,446),(414,446),(419,470),(416,480),(408,471),(402,482),(398,471)],'#11151C')
    out+=line(402,456,414,456,'#AAADAE',1.5)
    return out

# Full plates, each with its distinct role; one small master endorsement in the margins.
p1=rect(0,0,1600,900,LIGHT)+plate_title('00','THE SYSTEM','FOLD / EDGE / REVEAL')
p1+=text(72,188,'One gesture.',86,INK,'display',700)+text(72,276,'Three jobs.',86,INK,'display',700)+centered_mark(1350,211,182)
for i,(key,scene,word,caption) in enumerate([
 ('DESIGN',design_scene(),'Fold','Make form intelligible.'),
 ('TECH',tech_scene(),'Edge','Make systems inspectable.'),
 ('GAMING',game_scene(),'Reveal','Make worlds discoverable.')]):
    x=72+i*494;p1+=group(x,329,.58,scene)+text(x,715,f'0{i+1} / {key}',16,MUTED,'mono',600,2)+text(x,765,word,42,INK,'display',700)+text(x,799,caption,20,MUTED,'body')
p1+=plate_footer()
write(P/'plate_01_bento_system_overview.svg',svg(1600,900,p1,'PyroSwift Studio — One gesture. Three jobs.','Three distinct, original content-first vector applications at equal scale.'))
p2=rect(0,0,1600,900,LIGHT)+plate_title('01','DESIGN','FORM / EDITORIAL STUDY')
p2+=group(742,134,.965,design_scene())+text(72,177,'FIELD NOTE / 01',17,ACCENT,'mono',600,2)+text(72,293,'A fold is',76,INK,'display',700)+text(72,374,'a decision.',76,INK,'display',700)
p2+=text(72,454,'Two planes. One deliberate seam.',28,INK,'body',500)+text(72,492,'An architectural study of structure,',25,MUTED,'body')+text(72,527,'orientation and exposed material.',25,MUTED,'body')
p2+=line(72,597,616,597,LINE,1)+text(72,637,'01',18,MUTED,'mono')+text(116,637,'Leading face / matte graphite',23,INK)+text(72,679,'02',18,MUTED,'mono')+text(116,679,'Return face / quiet shadow',23,INK)+text(72,721,'03',18,ACCENT,'mono')+text(116,721,'Cut edge / exposed ember',23,INK)
p2+=text(742,742,'A / CONCEPT SECTION',18,MUTED,'mono',600,1)+text(1512,742,'Original vector study, not a fabricator\'s photograph.',17,MUTED,'body',400,0,'end')
p2+=plate_footer()
write(P/'plate_02_design_stationery_monograph.svg',svg(1600,900,p2,'PyroSwift Design — A fold is a decision','Original architectural vector study and editorial page composition.'))
p3=rect(0,0,1600,900,TECH)+plate_title('02','TECH','SYSTEMS / TOKEN INSPECTOR',True)
p3+=text(72,193,'Trust what',66,LIGHT,'display',700)+text(72,267,'resolves.',66,LIGHT,'display',700)+text(72,336,'A token is not a promise.',25,SILVER,'body')+text(72,374,'It is a value you can inspect.',25,SILVER,'body')
p3+=line(72,446,560,446,'#353D49')+text(72,488,'03 MODES',22,LIGHT,'mono',600)+text(72,528,'21 CSS ROLE CHECKS',22,LIGHT,'mono',600)+text(72,568,'18 TEXT PAIRS',22,LIGHT,'mono',600)+text(72,641,'Run the shipped check',21,SILVER,'body')+text(72,680,'npm run validate',20,HOT,'mono',600)
p3+=group(680,132,1.04,tech_scene())+text(680,789,'Example uses the actual Design token; interface is a specimen.',18,SILVER,'body')+plate_footer(True)
write(P/'plate_03_tech_mesh_telemetry_workbench.svg',svg(1600,900,p3,'PyroSwift Tech — Trust what resolves','A specimen interface explaining real token resolution; counters refer to deterministic validator checks, not performance claims.'))
p4=rect(0,0,1600,900,VOID)+plate_title('03','GAMING','WORLDS / ENVIRONMENT STUDY',True)
p4+=group(650,119,1.08,game_scene())+text(72,201,'The',83,LIGHT,'display',700)+text(72,292,'threshold.',83,LIGHT,'display',700)+text(72,369,'Read the world,',29,LIGHT,'body',500)+text(72,411,'not the interface.',29,LIGHT,'body',500)+line(72,482,558,482,'#353D49')
p4+=text(72,528,'ORIENT',17,HOT,'mono',600,2)+text(72,566,'Distant light sets the destination.',23,SILVER,'body')+text(72,620,'REVEAL',17,HOT,'mono',600,2)+text(72,659,'A single seam identifies the route.',23,SILVER,'body')+text(650,793,'Original scene concept / no gameplay or renderer claim',18,SILVER,'body')+plate_footer(True)
write(P/'plate_04_gaming_void_hud_hardware.svg',svg(1600,900,p4,'PyroSwift Gaming — The threshold','An original vector environment concept, not in-game footage.'))
# Physical direction: preserve negative-space stencil; practical decision before material claims.
p5=rect(0,0,1600,900,LIGHT)+plate_title('04','MATERIAL','MONOCHROME / PHYSICAL PROOF')
p5+=rect(72,142,700,575,'#E1DDD4')+group(231,173,.48,inside(L/'symbols'/'pyroswift_symbol_stencil_1color_knockout.svg'))+text(102,680,'ONE INK / NO SHADING',17,MUTED,'mono',500,2)
p5+=rect(804,142,724,575,TECH)+centered_mark(1166,423,345,True)+text(834,680,'DISPLAY / TONAL SEPARATION',17,SILVER,'mono',500,2)
p5+=text(72,768,'Monochrome is the manufacturing fallback; do not force colour facets into an etch.',25,INK,'body')+plate_footer(False,'PRESS / ETCH / EMBROIDERY TESTS PENDING')
write(P/'plate_05_spatial_signage_apparel_techpack.svg',svg(1600,900,p5,'PyroSwift — Monochrome and material proof','Single ink stencil comparison. Physical samples have not been tested.'))
import base64
def image_href(p,x,y,w,h):
    data=base64.b64encode(p.read_bytes()).decode()
    return f'<image href="data:image/png;base64,{data}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid meet"/>'
p6=rect(0,0,1600,900,LIGHT)+plate_title('05','PRESENCE','MASKS / ACTUAL MASTERS')
for x,stem,label,note in [(72,'pyroswift_avatar_xcom_circle_obsidian_primary','CIRCLE','58% visible height'),(568,'pyroswift_avatar_github_org_rounded_slate','GITHUB ORG','66% visible height'),(1064,'pyroswift_avatar_app_steam_borderless_master_1024','APP / STEAM','68% visible height')]:
    p6+=rect(x,142,464,350,WHITE)+image_href(S/'avatars'/(stem+'.png'),x+68,155,328,328)+text(x,526,label,17,MUTED,'mono',600,2)+text(x,560,note,22,INK,'body')
p6+=image_href(S/'banners'/'pyroswift_banner_xcom_header_1500x500.png',72,596,682,227)+image_href(S/'banners'/'pyroswift_banner_github_opengraph_1280x640.png',787,596,454,227)
p6+=text(1270,644,'TITLE ZONE',15,MUTED,'mono',600)+text(1270,677,'Free from the',20,INK)+text(1270,706,'ember seam.',20,INK)+text(1270,751,'No baked app',20,INK)+text(1270,779,'outer border.',20,INK)+plate_footer(False,'SEE OPTICAL PROOF FOR REAL PIXEL SIZES')
write(P/'plate_06_social_avatars_digital_presence.svg',svg(1600,900,p6,'PyroSwift — Presence','Shows exact generated social masters; platform UI masks are not asserted as live verified.'))

# Real-size proof artifact (not magnified). Pixel dimensions are one-to-one in the PNG.
reg=ImageFont.truetype(str(BODY),18); small=ImageFont.truetype(str(BODY),14); titlef=ImageFont.truetype(str(BOLD),38)
sheet=Image.new('RGB',(1280,1160),LIGHT); d=ImageDraw.Draw(sheet)
d.text((48,30),'Optical proof / 1 image pixel = 1 CSS pixel',font=titlef,fill=INK)
d.text((48,82),'Open at 100% zoom. No claim of physical-device or press verification.',font=reg,fill=MUTED)
def atimg(path,x,y,w):
    im=render(path,w);sheet.paste(im,(int(x),int(y)),im)
for dark,top in [(False,133),(True,625)]:
    bg=TECH if dark else WHITE; c=LIGHT if dark else INK; m=SILVER if dark else MUTED; tone='darkvoid' if dark else 'positive'
    d.rectangle((34,top,1246,top+461),fill=bg);d.text((54,top+14),tone.upper(),font=reg,fill=c)
    d.text((54,top+53),'Icon: six-plane below 32, canonical above',font=small,fill=m)
    for i,w in enumerate([16,20,24,32,48,64]):
        x=55+i*83
        path=L/'symbols'/('pyroswift_symbol_micro_16px-32px'+('_darkvoid' if dark else '')+'_RGB.svg') if w<32 else L/'symbols'/f'pyroswift_symbol_standalone_{tone}_RGB.svg'
        atimg(path,x,top+87,w)
        d.text((x,top+169),str(w)+'px',font=small,fill=m)
    d.text((585,top+53),'Masked avatars / 20 and 36 px',font=small,fill=m)
    for x,stem,w in [(592,'pyroswift_avatar_github_org_rounded_slate',20),(678,'pyroswift_avatar_xcom_circle_obsidian_primary',36),(774,'pyroswift_avatar_github_bot_micro_64px',20)]:
        atimg(S/'avatars'/(stem+'.svg'),x,top+90,w)
        d.text((x,top+169),f'{w}px',font=small,fill=m)
    d.text((54,top+211),'120 px: symbol only',font=small,fill=m)
    atimg(L/'symbols'/f'pyroswift_symbol_standalone_{tone}_RGB.svg',54,top+248,120)
    d.text((218,top+211),'160 px: nav',font=small,fill=m);atimg(L/'lockups'/f'pyroswift_lockup_horizontal-nav_{tone}_RGB.svg',218,top+256,160)
    d.text((420,top+211),'240 px: full horizontal',font=small,fill=m);atimg(L/'lockups'/f'pyroswift_lockup_horizontal_{tone}_RGB.svg',420,top+246,240)
    d.text((720,top+211),'160 px: compact',font=small,fill=m);atimg(L/'lockups'/f'pyroswift_lockup_vertical-compact_{tone}_RGB.svg',719,top+244,160)
    d.text((965,top+211),'Gallery: 240 px floor',font=small,fill=m)
    d.text((965,top+246),'See separate 1× proof.',font=small,fill=m)
# Separate full gallery exact width, plus stencil and actual banner crops; gives user separate 1x proof.
sheet.save(proof/'optical-proof-1x.png',optimize=True)
gallery=Image.new('RGB',(1200,420),LIGHT);gd=ImageDraw.Draw(gallery);gd.text((42,22),'Gallery / 240 px · production floor',font=titlef,fill=INK)
for dark,x in [(False,54),(True,350)]:
    bg=TECH if dark else WHITE; gd.rectangle((x,90,x+270,386),fill=bg)
    p=L/'lockups'/f'pyroswift_lockup_vertical-gallery_{"darkvoid" if dark else "positive"}_RGB.svg';im=render(p,240);gallery.paste(im,(x+15,100),im)
for w,x in [(64,680),(120,813)]:
    im=render(L/'symbols'/'pyroswift_symbol_stencil_1color_knockout.svg',w);gallery.paste(im,(x,100),im);gd.text((x,247),f'{w}px stencil',font=small,fill=MUTED)
gd.text((42,392),'Digital ink proof only. Manufacturing tolerance requires a physical sample.',font=small,fill=MUTED)
gallery.save(proof/'gallery-stencil-proof-1x.png',optimize=True)
# Correct proof labels to use intended full-size sample, no accidental below-floor gallery recommendation.
# Narrow X display is a deterministic viewport crop, not a claim about current app chrome.
banner=Image.open(S/'banners'/'pyroswift_banner_xcom_header_1500x500.png').convert('RGB')
narrow=Image.new('RGB',(1240,440),LIGHT);nd=ImageDraw.Draw(narrow);nd.text((35,20),'Social crop study',font=titlef,fill=INK)
nd.text((35,76),'Full 1500×500',font=reg,fill=MUTED);nd.text((646,76),'Center crop 1120×500',font=reg,fill=MUTED)
narrow.paste(ImageOps.contain(banner,(570,260)),(35,120))
crop=banner.crop((190,0,1310,500));narrow.paste(ImageOps.contain(crop,(570,260)),(646,120))
nd.text((35,398),'Deterministic artwork crops / platform-specific live chrome not verified.',font=small,fill=MUTED)
narrow.save(proof/'social-crop-study.png',optimize=True)
# Logo-off strip showing the distinct roles without names or marks (original vector work).
off=rect(0,0,1600,620,LIGHT)
for i,art in enumerate([design_scene(),tech_scene(),game_scene()]):off+=group(22+i*526,89,.65,art)
off+=text(22,52,'Fold / edge / reveal — logo-off proof',31,INK,'display',600)+text(22,549,'Three content types, no division labels. Formative unfamiliar-viewer test pending.',21,MUTED,'body')
write(proof/'logo-off.svg',svg(1600,620,off,'Logo-off proof','Three independent concept applications without brand marks or division labels.'))
print(f'Build {V}: production masters, six original content-first plates, proof sheets.')
