W,H=1200,660
def flag(kind,cx=1030,cy=520,r=44):
    clip=f'<clipPath id="fc"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
    x,y,s=cx-r,cy-r,2*r
    if kind=='fr':
        body=(f'<rect x="{x}" y="{y}" width="{s/3+1}" height="{s}" fill="#0055A4"/>'
              f'<rect x="{x+s/3}" y="{y}" width="{s/3+1}" height="{s}" fill="#FFFFFF"/>'
              f'<rect x="{x+2*s/3}" y="{y}" width="{s/3}" height="{s}" fill="#EF4135"/>')
    else:
        h=s/13; body=''.join(f'<rect x="{x}" y="{y+i*h}" width="{s}" height="{h+0.5}" fill="{"#B22234" if i%2==0 else "#FFFFFF"}"/>' for i in range(13))
        cw,ch=s*0.48,h*7
        body+=f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" fill="#3C3B6E"/>'
        for row in range(4):
            for col in range(4):
                body+=f'<circle cx="{x+cw*(col+0.6)/4.2+4}" cy="{y+ch*(row+0.6)/4.2+3}" r="2.6" fill="#fff"/>'
    return (f'<defs>{clip}</defs><circle cx="{cx}" cy="{cy+4}" r="{r+6}" fill="#000" opacity=".18"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r+6}" fill="#fff"/><g clip-path="url(#fc)">{body}</g>')

def bg(c1,c2):
    return (f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/>'
            f'<stop offset="1" stop-color="{c2}"/></linearGradient>'
            f'<pattern id="d" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="#fff" opacity=".10"/></pattern></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#g)"/><rect width="{W}" height="{H}" fill="url(#d)"/>'
            f'<circle cx="1080" cy="60" r="190" fill="#fff" opacity=".08"/><circle cx="110" cy="520" r="150" fill="#fff" opacity=".07"/>'
            f'<circle cx="240" cy="90" r="40" fill="#fff" opacity=".10"/>')

def bubble(x,y,w,h,fill,tail='left',dots='#cfd8e3',op=1):
    t=(f'<path d="M{x+40} {y+h-2} L{x+22} {y+h+34} L{x+80} {y+h-2} Z" fill="{fill}"/>' if tail=='left'
       else f'<path d="M{x+w-40} {y+h-2} L{x+w-22} {y+h+34} L{x+w-80} {y+h-2} Z" fill="{fill}"/>')
    d=''.join(f'<circle cx="{x+w/2+(i-1)*34}" cy="{y+h/2}" r="10" fill="{dots}"/>' for i in range(3))
    return f'<g opacity="{op}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2.6}" fill="{fill}"/>{t}{d}</g>'

def shadow(inner): return f'<g filter="url(#sh)">{inner}</g>'
SH='<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity=".18"/></filter></defs>'

def book(cx,cy,s,cover,page='#fff',line='#d9dee6'):
    w,h=170*s,120*s
    lines=''.join(f'<line x1="{cx-w+22*s}" y1="{cy-h+30*s+i*20*s}" x2="{cx-18*s}" y2="{cy-h+34*s+i*20*s}" stroke="{line}" stroke-width="{6*s}" stroke-linecap="round"/>'
                  f'<line x1="{cx+18*s}" y1="{cy-h+34*s+i*20*s}" x2="{cx+w-22*s}" y2="{cy-h+30*s+i*20*s}" stroke="{line}" stroke-width="{6*s}" stroke-linecap="round"/>' for i in range(5))
    return (f'<path d="M{cx-w-12*s} {cy-h+14*s} L{cx-w-12*s} {cy+22*s} Q{cx-w/2} {cy+4*s} {cx} {cy+30*s} Q{cx+w/2} {cy+4*s} {cx+w+12*s} {cy+22*s} L{cx+w+12*s} {cy-h+14*s} Z" fill="{cover}"/>'
            f'<path d="M{cx} {cy-h+20*s} Q{cx-w/2} {cy-h-14*s} {cx-w} {cy-h+6*s} L{cx-w} {cy+10*s} Q{cx-w/2} {cy-10*s} {cx} {cy+18*s} Z" fill="{page}"/>'
            f'<path d="M{cx} {cy-h+20*s} Q{cx+w/2} {cy-h-14*s} {cx+w} {cy-h+6*s} L{cx+w} {cy+10*s} Q{cx+w/2} {cy-10*s} {cx} {cy+18*s} Z" fill="{page}"/>'
            f'{lines}<line x1="{cx}" y1="{cy-h+20*s}" x2="{cx}" y2="{cy+18*s}" stroke="{line}" stroke-width="{3*s}"/>')

def eiffel(cx,base,h,col):
    w=h*0.42
    return (f'<g fill="none" stroke="{col}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">'
            f'<path d="M{cx-w/2} {base} Q{cx-w*0.18} {base-h*0.45} {cx-6} {base-h}"/><path d="M{cx+w/2} {base} Q{cx+w*0.18} {base-h*0.45} {cx+6} {base-h}"/>'
            f'<path d="M{cx-w*0.36} {base-h*0.22} L{cx+w*0.36} {base-h*0.22}"/><path d="M{cx-w*0.2} {base-h*0.5} L{cx+w*0.2} {base-h*0.5}"/>'
            f'<path d="M{cx-w*0.24} {base} Q{cx} {base-h*0.18} {cx+w*0.24} {base}"/><path d="M{cx} {base-h} L{cx} {base-h-26}"/></g>')

def briefcase(cx,cy,s,body,dark):
    w,h=230*s,160*s
    return (f'<rect x="{cx-w*0.22}" y="{cy-h/2-40*s}" width="{w*0.44}" height="{60*s}" rx="{18*s}" fill="none" stroke="{dark}" stroke-width="{16*s}"/>'
            f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="{22*s}" fill="{body}"/>'
            f'<rect x="{cx-w/2}" y="{cy-h/2+h*0.36}" width="{w}" height="{10*s}" fill="{dark}" opacity=".35"/>'
            f'<rect x="{cx-20*s}" y="{cy-h/2+h*0.28}" width="{40*s}" height="{32*s}" rx="{6*s}" fill="{dark}"/>')

def cup(cx,cy,s,body,dark):
    return (f'<path d="M{cx-70*s} {cy-60*s} L{cx+70*s} {cy-60*s} L{cx+56*s} {cy+60*s} Q{cx} {cy+76*s} {cx-56*s} {cy+60*s} Z" fill="{body}"/>'
            f'<path d="M{cx+64*s} {cy-30*s} q{50*s} {-4*s} {40*s} {40*s} q{-8*s} {26*s} {-50*s} {22*s}" fill="none" stroke="{body}" stroke-width="{14*s}"/>'
            f'<rect x="{cx-70*s}" y="{cy-60*s}" width="{140*s}" height="{14*s}" rx="{7*s}" fill="{dark}" opacity=".25"/>'
            f'<ellipse cx="{cx}" cy="{cy+80*s}" rx="{110*s}" ry="{16*s}" fill="{body}" opacity=".9"/>'
            + ''.join(f'<path d="M{cx+dx*s} {cy-80*s} q{-14*s} {-22*s} 0 {-44*s} q{14*s} {-22*s} 0 {-44*s}" fill="none" stroke="#fff" stroke-width="{8*s}" stroke-linecap="round" opacity=".75"/>' for dx in (-30,10)))

def bag(cx,cy,s,body,dark):
    return (f'<path d="M{cx-50*s} {cy-70*s} q0 {-60*s} {50*s} {-60*s} q{50*s} 0 {50*s} {60*s}" fill="none" stroke="{dark}" stroke-width="{12*s}"/>'
            f'<path d="M{cx-90*s} {cy-70*s} L{cx+90*s} {cy-70*s} L{cx+104*s} {cy+90*s} L{cx-104*s} {cy+90*s} Z" fill="{body}"/>'
            f'<circle cx="{cx-50*s}" cy="{cy-40*s}" r="{8*s}" fill="{dark}"/><circle cx="{cx+50*s}" cy="{cy-40*s}" r="{8*s}" fill="{dark}"/>')

def blocks(cx,cy,s):
    out=''
    for (dx,dy,c,l) in ((-130,40,'#FFD166','A'),(0,40,'#EF7B6C','B'),(130,40,'#6CC5EF','C'),(-65,-90,'#FFFFFF','a'),(65,-90,'#B8E3A0','b')):
        x,y=cx+dx*s,cy+dy*s; z=118*s
        out+=(f'<rect x="{x-z/2}" y="{y-z/2}" width="{z}" height="{z}" rx="{18*s}" fill="{c}"/>'
              f'<rect x="{x-z/2}" y="{y+z/2-14*s}" width="{z}" height="{14*s}" rx="{7*s}" fill="#000" opacity=".10"/>'
              f'<text x="{x}" y="{y+26*s}" font-family="Georgia, serif" font-weight="700" font-size="{78*s}" text-anchor="middle" fill="#2c3e50">{l}</text>')
    return out

def svg(inner):
    i=inner.index('<g filter') if '<g filter' in inner else 0
    j=inner.rindex('<defs><clipPath')
    head,mid,tail=inner[:i],inner[i:j],inner[j:]
    head=head.replace('cx="110" cy="520"','cx="110" cy="620"')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{SH}{head}<g transform="translate(0,40)">{mid}</g>{tail}</svg>'

covers={
 'cours-francais': svg(bg('#F3C969','#B9792E')+eiffel(840,470,300,'#ffffff')+shadow(book(560,340,1.25,'#7A4A17'))+flag('fr')),
 'communication-professionnelle': svg(bg('#7B90A8','#34495E')+shadow(briefcase(640,330,1.1,'#F4F6F9','#34495E'))+shadow(bubble(330,110,240,110,'#ffffff'))+shadow(bubble(780,150,200,96,'#DDE6F0',tail='right',dots='#7B90A8'))+flag('fr')),
 'english-professional-communication': svg(bg('#4FA3A5','#1E4E63')+shadow(briefcase(640,330,1.1,'#F4F8F8','#1E4E63'))+shadow(bubble(330,110,240,110,'#ffffff',dots='#9fc7c8'))+shadow(bubble(780,150,200,96,'#D6EBEA',tail='right',dots='#4FA3A5'))+flag('us')),
 'english-daily-communication': svg(bg('#F6A37F','#D9604C')+shadow(cup(450,330,1.15,'#ffffff','#D9604C'))+shadow(bubble(640,120,280,124,'#ffffff',dots='#F6A37F'))+shadow(bubble(700,290,230,104,'#FFE4D6',tail='right',dots='#D9604C'))+flag('us')),
 'communication-journaliere': svg(bg('#82BDEB','#3E6FB8')+shadow(bag(470,330,1.15,'#ffffff','#3E6FB8'))+shadow(bubble(640,120,280,124,'#ffffff',dots='#82BDEB'))+shadow(bubble(700,290,230,104,'#DCEBFA',tail='right',dots='#3E6FB8'))+flag('fr')),
 'english-grammar': svg(bg('#86C99A','#2F7D62')+shadow(blocks(600,300,1.15))+flag('us')),
}
for k,v in covers.items(): open(f'{k}.svg','w').write(v)
html='<html><body style="margin:0;background:#eee;font-family:sans-serif">'+''.join(f'<div style="display:inline-block;margin:10px;width:560px"><img src="{k}.svg" style="width:560px;height:300px;object-fit:cover;border-radius:12px;display:block"><div>{k}</div></div>' for k in covers)+'</body></html>'
open('preview.html','w').write(html)
print('ok')
