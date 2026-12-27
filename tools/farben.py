"""Menüfarben umstellen: verschiebt die blauen Töne von Tafeln, Knöpfen und Hintergründen in ein gemeinsames Petrol. Einmalig für v213 benutzt, bleibt als Nachweis der Regel.
python3 tools/farben.py"""
import re,colorsys
R='/home/claude/pluto-repo/'
HUE=195
def neu(r,g,b):
    h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255); h*=360
    if not(205<h<252 and s>.2): return None
    if l>.7: s*=.45
    elif l>.45: s*=.55; l*=.7
    else: s*=.78; l*=.8
    return tuple(round(c*255) for c in colorsys.hls_to_rgb(HUE/360,l,min(1,s)))
P=re.compile(r'#[0-9a-fA-F]{6}(?![0-9a-fA-F])|(rgba?\()(\d+),(\d+),(\d+)')
def um(t):
    def f(m):
        q=m[0]
        if q[0]=='#':
            z=neu(*(int(q[i:i+2],16) for i in(1,3,5))); return q if z is None else '#%02x%02x%02x'%z
        z=neu(int(m[2]),int(m[3]),int(m[4])); return q if z is None else m[1]+'%d,%d,%d'%z
    return P.sub(f,t)
GANZ=['07-menues','09-dialoge','24-konto','26-hangar','58-party-freunde','60-freunde','74-auswahl','77-einstieg','79-bereit']
AUS=re.compile(r'const RAR=|MD_COL=')
# Tafelfarben, die in Spiel und Anzeige verstreut sind
TAFEL=['rgba(16,26,82','rgba(8,12,44','rgba(20,32,92','rgba(24,38,106','rgba(24,36,110','rgba(120,150,255','rgba(150,180,255','rgba(8,10,44','rgba(44,64,170','rgba(12,16,60','#cfdcff','#dbe4ff','#9fb4ff','#b8c8ff','#5a6ce0','#2a3a9c','#101a52','#141d52','#24307c','#24348c','#4a5ec8','#4a62cc']
if __name__=='__main__':
    import glob
    for f in ['index.html']+sorted(glob.glob(R+'js/*.js')):
        p=f if f[0]=='/' else R+f; s=open(p).read(); n=p.split("/")[-1][:-3]; n=n if n[:2].isdigit() or f=="index.html" else "00"
        if f=='index.html': i,j=s.index('<style'),s.index('</style'); t=s[:i]+um(s[i:j])+s[j:]
        elif n in GANZ: t='\n'.join(l if AUS.search(l) else um(l) for l in s.split('\n'))
        else:
            t=s
            if int(n[:2])>=51 and n[:2] not in('61','63','64','65') or n in('06-zeichnen','10-mehrspieler','33-sonnensystem-neu','45-system2','15-weltkarte2d'):
                for q in TAFEL: t=re.sub(re.escape(q)+(r'(?=,|\))' if q[0]=='r' else r'\b'),um(q+',')[:-1] if q[0]=='r' else um(q),t)
            if n=='29-grafik-neu':
                t='\n'.join(um(l) if re.match(r'const PAL=|function plateBtn|function drawMenuBG|button=|function icLock',l) else l for l in t.split('\n'))
        if t!=s: open(p,'w').write(t); print(n)
