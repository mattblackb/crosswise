"""Build a symmetrical fill locally. No network calls or AI needed."""
import random,sys,json,datetime
from pathlib import Path
from collections import defaultdict
root=Path(__file__).resolve().parent
day=datetime.date.fromisoformat(sys.argv[1])
rng=random.Random(str(day)+str(sys.argv[2:]))
used=set()
masks=set()
for file in sorted((root/'editions').glob('*')):
 if file.suffix=='.txt':
  used.update(row.split('|')[0] for row in file.read_text().splitlines())
 elif file.suffix=='.json':
  for p in json.loads(file.read_text()):
   if abs((datetime.date.fromisoformat(file.stem)-day).days)<=7:masks.add(tuple(p["grid"]))
   if abs((datetime.date.fromisoformat(file.stem)-day).days)<=4:
    used.update(row[0] for row in p['words'])
bank=(root/'words.txt').read_text().split()
bank=[w for w in bank[:4000] if len(w)>3]+"""ace act add age aim air ale ant ape arc arm art ash ask ate axe bad bag ban bar bat bay bed bee beg bet bib big bin bit bow box boy bun bus buy cab can cap car cat cod cog cop cot cow cry cub cup cut dad dam day den dew die dig dim din dog dot dry ear eat eel egg end eye fan fat few fig fin fit fix fly fog fox fun fur gap gas gel gem get gin god gum gun gut ham hat hen her him hip hit hog hop hot hug hut ice ink inn jam jar jaw jet job jog joy key kid kin kit lab lad lag lap law lay leg let lid lie lip log lot low mad man map mat may mix mud mug nap net new nod nut oak odd oil old one ore owl own pad pan paw pea pen pet pie pig pin pit pot pub pun put rag ram ran rat raw ray red rib rid rim rip rob rod row rug rum run sad sag sap saw sea see set sew shy sin sip sit sky son sow spy sum sun tag tan tap tar tea ten tie tin tip toe ton top toy tub two urn van war web wet win wit won yak yes zip zoo""".upper().split()
def layout(n):
 lines=[]
 for axis in range(2):
  for i in range(0,n//2+1,2):
   if n==9: cuts=[] if i==4 or (axis==direction and i==full) else [rng.choice([3,5])]
   elif n==11: cuts=[rng.choice([3,5,5,7])]
   else: cuts=[3,9] if i==6 else [rng.choice([5,7])]
   lines.append((axis,i,cuts))
 slots=[]
 for axis,i,cuts in lines:
  for a,b in zip([-1]+cuts,cuts+[n]):
   line=tuple((j*n+i if axis else i*n+j) for j in range(a+1,b))
   slots.append((axis,line))
   if i!=n//2:slots.append((axis,tuple(n*n-1-c for c in line[::-1])))
 return [s for _,s in sorted(slots)]
def fill(n):
 global full,direction
 indexes=defaultdict(set)
 for w in bank:
  if w in used:continue
  indexes[len(w)].add(w)
  for j,c in enumerate(w):indexes[len(w),j,c].add(w)
 for attempt in range(200):
  full=rng.choice([0,2])
  direction=rng.randrange(2)
  slots=layout(n)
  mask=[''.join('.' if any(i*n+j in s for s in slots) else '#' for j in range(n)) for i in range(n)]
  if tuple(mask) in masks:continue
  seen=set(slots[0])
  for _ in slots:
   for s in slots:
    if seen.intersection(s):seen.update(s)
  if len(seen)!=sum(r.count('.') for r in mask):continue
  remaining=1200
  def solve(board,result):
   nonlocal remaining
   remaining-=1
   if len(result)==len(slots):return result
   choices=None
   for s in slots:
    if s in result:continue
    sets=[indexes[len(s),j,board[c]] for j,c in enumerate(s) if c in board]
    opts=(set.intersection(*sets) if sets else indexes[len(s)])-set(result.values())
    if not opts:return
    if choices is None or len(opts)<len(choices):target,choices=s,opts
   candidates=sorted(choices)
   rng.shuffle(candidates)
   for w in candidates:
    if remaining<0:return
    answer=solve({**board,**dict(zip(target,w))},{**result,target:w})
    if answer:return answer
  found=solve({},{})
  if found:
   used.update(found.values())
   return dict(grid=mask,words=[[found[s],'','','',''] for s in slots])
 raise ValueError('No fill found. Try another seed.')
puzzles=[fill(n) for n in [9,11,13]]
for p in puzzles:print(' '.join(w[0] for w in p['words']))
if "preview" in sys.argv:json.dump(puzzles,open("candidate"+sys.argv[-1]+".json","w"));sys.exit()
with (root/'drafts'/f'{day}.json').open('x') as f:json.dump(puzzles,f,indent=2)
