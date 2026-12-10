import sys
# Builds docs/images/why-project-brain.svg and everything-in-out.svg (README sections 1 and 2).
# Usage: python3 scripts/build-readme-diagrams.py docs/images
OUT=sys.argv[1]
INK="#1e1e1e"; COB="#182fff"; MUT="#515152"; LINE="#cfcdc8"; SOFT="#eef0ff"; SURF="#f5f5f5"; PET="#ff9ae9"
FONT='-apple-system, BlinkMacSystemFont, &quot;Segoe UI&quot;, Inter, Helvetica, Arial, sans-serif'
def head(w,h,slug,title,desc):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-labelledby="{slug}-title {slug}-desc">
<title id="{slug}-title">{title}</title>
<desc id="{slug}-desc">{desc}</desc>
<style>text{{font-family:{FONT};}}</style>
<rect width="{w}" height="{h}" rx="16" fill="#ffffff"/>
'''
def t(x,y,s,size=16,w=700,fill=INK,anchor="start",extra=""):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>\n'
def person(px,py,s=1,fill=INK):
    r=22*s; bw=34*s
    return (f'<circle cx="{px}" cy="{py}" r="{r}" fill="{fill}"/>\n'
            f'<path d="M{px-bw},{py+76*s} v-{12*s} a{bw},{32*s} 0 0 1 {2*bw},0 v{12*s} z" fill="{fill}"/>\n')
def check(cx,cy,r,col=COB,stroke="#fff"):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{col}"/>\n'
            f'<path d="M{cx-r*0.4},{cy} l{r*0.3},{r*0.3} l{r*0.55},-{r*0.6}" fill="none" stroke="{stroke}" stroke-width="{max(2,r*0.16)}" stroke-linecap="round" stroke-linejoin="round"/>\n')
def tick(x,y,col=COB):
    return f'<path d="M{x},{y} l5,5 l10,-11" fill="none" stroke="{col}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>\n'
def curve(x1,y1,x2,y2,col=LINE,w=2):
    mx=(x1+x2)/2
    return f'<path d="M{x1},{y1} C{mx},{y1} {mx},{y2} {x2},{y2}" fill="none" stroke="{col}" stroke-width="{w}"/>\n'
def vcurve(x1,y1,x2,y2,col=LINE,w=2):
    my=(y1+y2)/2
    return f'<path d="M{x1},{y1} C{x1},{my} {x2},{my} {x2},{y2}" fill="none" stroke="{col}" stroke-width="{w}"/>\n'
def network(cx,cy,s=1,col="#fff"):
    pts=[(-52,10),(-28,-18),(-4,2),(-20,26),(24,-24),(40,18)]
    pts=[(cx+x*s,cy+y*s) for x,y in pts]
    edges=[(0,1),(1,2),(2,3),(0,3),(2,4),(4,5),(2,5)]
    o=''.join(f'<line x1="{pts[a][0]}" y1="{pts[a][1]}" x2="{pts[b][0]}" y2="{pts[b][1]}" stroke="{col}" stroke-width="{2.4*s}" stroke-opacity="0.8"/>\n' for a,b in edges)
    o+=''.join(f'<circle cx="{x}" cy="{y}" r="{6*s}" fill="{col}"/>\n' for x,y in pts)
    return o
def pill(x,y,w,h,label,fill=INK,col="#fff",stroke=None,size=18,icon=None,anchor="middle"):
    st=f' stroke="{stroke}" stroke-width="2"' if stroke else ''
    o=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}"{st}/>\n'
    if anchor=="middle": o+=t(x+w/2,y+h/2+6,label,size,700,col,"middle")
    else: o+=t(x+52 if icon else x+20,y+h/2+6,label,size,700,col)
    if icon=="tick": o+=tick(x+20,y+h/2-1,col)
    return o

# ---------- Diagram A: the problem / why ----------
W,H=960,776
s=head(W,H,"brain-why","One brain for the whole team",
 "Project managers, BAs and QA, developers and designers all connect to one Project Brain, which is updated every night and holds the project's decisions, changes and approvals; without it, knowledge sits in people's heads and chats and every Claude session starts from zero.")
s+=t(40,52,"WHY PROJECT BRAIN",14,700,COB,extra='letter-spacing="2"')
s+=t(40,96,"Everyone, every session, the same knowledge.",34,800,INK,extra='letter-spacing="-0.5"')
cx,cy,R=480,340,112
for (px,py) in [(120,170),(120,350)]:
    s+=curve(200,py+40,cx-R+2,cy,LINE,2.4)
for (px,py) in [(840,170),(840,350)]:
    s+=curve(760,py+40,cx+R-2,cy,LINE,2.4)
outs=[("Decisions",568),("Changes",628),("Approvals",688)]
for lab,y in outs:
    s+=curve(cx+78,cy+80,700,y+24,LINE,2.4)
s+=f'<circle cx="{cx}" cy="{cy}" r="{R+34}" fill="{SOFT}" fill-opacity="0.7"/>\n'
s+=f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{COB}"/>\n'
s+=network(cx+6,cy-46,0.75)
s+=t(cx,cy+22,"Project",36,800,"#fff","middle")
s+=t(cx,cy+62,"Brain",36,800,"#fff","middle")
s+=f'<rect x="356" y="160" width="248" height="48" rx="12" fill="#fff" stroke="{COB}" stroke-width="2"/>\n'+tick(380,183)+t(408,191,"One source of truth",18,700,COB)
s+=f'<rect x="356" y="468" width="248" height="48" rx="12" fill="{INK}"/>\n'
s+=f'<path d="M386,486 a8,8 0 1 0 8,0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M390,481 l5,5 l-6,3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>\n'
s+=t(410,499,"Updated every night",18,700,"#fff")
for (px,py,lab) in [(120,170,"Project manager"),(120,350,"BA &amp; QA"),(840,170,"Developer"),(840,350,"Designer")]:
    s+=person(px,py)+t(px,py+112,lab,18,700,INK,"middle")
for lab,y in outs:
    s+=pill(700,y,220,48,lab)
# the problem card
s+=f'<rect x="40" y="568" width="560" height="168" rx="14" fill="#fff" stroke="{LINE}" stroke-width="2"/>\n'
s+=f'<circle cx="80" cy="608" r="16" fill="{PET}"/><path d="M74,602 l12,12 M86,602 l-12,12" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>\n'
s+=t(108,615,"Without it",20,800,INK)
s+=t(64,656,"Knowledge sits in people's heads, chats and inboxes.",16,500,MUT)
s+=t(64,682,"Each person's Claude knows something different.",16,500,MUT)
s+=t(64,708,"Every new session starts from zero.",16,500,MUT)
s+='</svg>\n'
open(OUT+"/why-project-brain.svg","w").write(s)

# ---------- Diagram B: everything in, everything out ----------
W,H=960,872
s=head(W,H,"brain-inout","Everything in. Everything out.",
 "Meeting notes, decisions, Jira, Slack and Teams, and changes go into Claude, which keeps them in the Project Brain and gives back answers with sources, status reports, onboarding packs and code with context; every session starts knowing what was agreed, by whom and what changed, and people review and approve every change.")
s+=t(40,52,"HOW IT WORKS",14,700,COB,extra='letter-spacing="2"')
s+=t(40,108,"Everything in. Everything out.",52,800,INK,extra='letter-spacing="-1"')
ins=["Meeting notes","Decisions","Jira · Slack · Teams","Changes"]
outs=["Sourced answers","Status reports","Onboarding packs","Code with context"]
ys=[164,232,300,368]
CX,CY=480,292
for y in ys: s+=curve(280,y+26,376,CY,LINE,2.4)
for y in ys: s+=curve(584,CY,680,y+26,COB,2.4)
s+=f'<line x1="{CX}" y1="392" x2="{CX}" y2="424" stroke="{COB}" stroke-width="2.4"/>\n'
xs=[120,300,480,660,840]
for x in xs: s+=vcurve(CX,552,x,616,LINE,2.4)
for lab,y in zip(ins,ys): s+=pill(40,y,240,52,lab,SURF,INK,anchor="start",size=18)
for lab,y in zip(outs,ys): s+=pill(680,y,240,52,lab,"#fff",COB,COB,18,"tick","start")
s+=f'<rect x="380" y="192" width="200" height="200" rx="32" fill="{COB}"/>\n'+t(CX,CY+16,"Claude",44,800,"#fff","middle")
s+=f'<circle cx="{CX}" cy="488" r="64" fill="{SOFT}" stroke="{COB}" stroke-width="2.4"/>\n'
s+=t(CX,484,"Project",20,800,COB,"middle")+t(CX,508,"Brain",20,800,COB,"middle")
for i,x in enumerate(xs):
    s+=f'<rect x="{x-80}" y="616" width="160" height="112" rx="14" fill="#fff" stroke="{LINE}" stroke-width="2"/>\n'
    s+=person(x-20,646,0.45,COB)+check(x+22,664,18)
    s+=t(x,712,f"Session {i+1}",17,700,INK,"middle")
s+=t(CX,768,"Every session knows what was agreed, by whom, and what changed.",20,700,INK,"middle")
s+=pill(40,796,430,56,"Reads only what the question needs",COB,"#fff",size=18)
s+=f'<rect x="490" y="796" width="430" height="56" rx="12" fill="{INK}"/>\n'+t(705,830,"People review and approve every change",18,700,"#fff","middle")
s+='</svg>\n'
open(OUT+"/everything-in-out.svg","w").write(s)

# ---------- Diagram C: what is in this repo ----------
MONO='ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
def m(x,y,s,size=16,fill=INK,w=700):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{fill}" style="font-family:{MONO}">{s}</text>\n'
W,H=960,1008
s=head(W,H,"brain-repo","What is in this repo",
 "The repo holds the hztl-project-brain plugin (standard, skills, agents, hooks, checker library and evals) and, around it, setup material, a demo brain and tests, build and release scripts, and explainer videos and docs.")
s+=t(40,52,"WHAT IS IN THIS REPO",14,700,COB,extra='letter-spacing="2"')
s+=t(40,96,"One plugin, and everything around it.",34,800,INK,extra='letter-spacing="-0.5"')
s+=f'<rect x="40" y="128" width="880" height="312" rx="16" fill="{COB}"/>\n'
s+=t(64,164,"THE PLUGIN · WHAT EVERYONE INSTALLS",13,700,PET,extra='letter-spacing="2"')
s+=m(64,196,"plugins/hztl-project-brain/",22,"#fff")
tiles=[("standard/","The rulebook (STANDARD.md)","and the project registry"),
       ("skills/","15 skills: ask, capture,","ingest, onboard and more"),
       ("agents/","brain-reviewer and","card-drafter"),
       ("hooks/","secret-guard blocks secrets,","brain-validate checks files"),
       ("lib/","The brain checker and the","secret and PII scanner"),
       ("evals/","Skill tests, run before","each release")]
for i,(p,l1,l2) in enumerate(tiles):
    x=64+(i%3)*284; y=220+(i//3)*104
    s+=f'<rect x="{x}" y="{y}" width="264" height="92" rx="12" fill="#ffffff" fill-opacity="0.14"/>\n'
    s+=m(x+16,y+30,p,17,"#fff")+t(x+16,y+56,l1,14,500,"#fff",extra='fill-opacity="0.88"')+t(x+16,y+76,l2,14,500,"#fff",extra='fill-opacity="0.88"')
groups=[("TO GET STARTED",[("QUICKSTART.md","One page for non-technical users"),("setup/","Mac and Windows installers, Claude instructions"),("docs/guides/","Step-by-step setup, repos outside GitHub")]),
        ("TO TRY AND TEST",[("demo/harbourline-website/","A complete sample project brain"),("tests/","Checker, hook and skill-description tests"),("docs/pilot/RUNBOOK.md","One-week pilot plan and result sheet")]),
        ("TO BUILD AND RELEASE",[(".claude-plugin/marketplace.json","Org marketplace definition"),("scripts/","Sync copies, build the setup zip, draw diagrams"),(".github/workflows/","Tests on every change, evals, setup downloads")]),
        ("TO EXPLAIN AND DECIDE",[("explainer/ video/ setup-video/","Explainer, training and setup videos"),("docs/","Decisions, reviews, status and change log"),("docs/images/","The diagrams in this README")])]
for i,(lab,rows) in enumerate(groups):
    x=40+(i%2)*450; y=468+(i//2)*268
    s+=f'<rect x="{x}" y="{y}" width="430" height="248" rx="16" fill="#fff" stroke="{LINE}" stroke-width="2"/>\n'
    s+=t(x+24,y+36,lab,13,700,COB,extra='letter-spacing="2"')
    for j,(p,d) in enumerate(rows):
        ry=y+76+j*60
        s+=m(x+24,ry,p,16,INK)+t(x+24,ry+24,d,14,500,MUT)
s+='</svg>\n'
open(OUT+"/repo-map.svg","w").write(s)
