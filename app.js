const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const slots=[[0,4],[5,4],[18,4],[23,4],[36,9],[54,4],[59,4],[72,4],[77,4],[0,9],[2,9],[6,9],[8,9]]
const icons={
Hint:'M9 18h6m-5 4h4M9 15C8 12 5 12 5 8a7 7 0 1 1 14 0c0 4-3 4-4 7Z',
'Reveal letter':'M4 21 12 3l8 18M7 15h10',
'Reveal word':'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
Check:'M4 12l5 5L20 6'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
let size,entries,letters,given,selected,pos,level,solved,learning=false
function start(words,difficulty,flip){
 size=words.grid?.length||9
 const layout=words.grid?gridSlots(words.grid):null
 if(layout){words=words.words;flip=false}
 level=difficulty
 const saved=progress(day,level)
 letters=saved.letters||{};given=new Set(saved.given);solved=!!saved.solved
 entries=words.map(([answer,clue,type,hint,why],i)=>{
 if(layout)return {answer,clue,type,hint,why,...layout[i]}
 let [a,len]=slots[i],down=i>=9
 let cells=Array.from({length:len},(_,j)=>a+j*(down?9:1))
 if(flip)cells=cells.map(c=>c%9*9+Math.floor(c/9))
 return {answer,clue,type,hint,why,cells,down:flip?!down:down}
 }).sort((a,b)=>a.cells[0]-b.cells[0]||a.down-b.down)
 let starts=[...new Set(entries.map(e=>e.cells[0]))]
 entries.forEach(e=>e.n=starts.indexOf(e.cells[0])+1)
 selected=entries[0];pos=selected.cells[0];play()
}
function page(guide){
 learning=guide;$('#archive').className=''
 $('#solve').className=guide?'':'active';
}
function play(){
 page(false)
 main.innerHTML='<section><div><small>'+formatDay(day)+'</small><h1>The '+(size===9?'Mini':size===11?'Midi':'Grand')+' <em>Cryptic</em></h1></div><div class="line"><button class="badge" id="changeLevel">'+level+' ▾</button><button class="outline line" id="check">'+icon('Check')+'Check puzzle</button></div></section><div class="game"><div><div class="board"></div><div class="toolbar"></div></div><div class="panel"><div class="tabs"></div><div class="clues"></div><footer></footer></div></div>'
 $('#changeLevel').onclick=()=>picker(day)
 $('.board').style.setProperty('--size',size)
 for(let i=0;i<size*size;i++){
 let es=entries.filter(e=>e.cells.includes(i)),el=document.createElement(es.length?'button':'div')
 if(es.length){
 el.className='cell';el.id='c'+i;el.tabIndex=-1
 el.innerHTML='<b>'+(es.find(e=>e.cells[0]==i)?.n||'')+'</b><span></span>'
 el.onclick=()=>choose((pos==i&&es.length>1?es.find(e=>e!==selected):es.find(e=>e.down==selected.down))||es[0],i)
 }
 $('.board').append(el)
 }
 $('.board').insertAdjacentHTML('beforeend','<input id="keys" aria-label="Enter letters" autocomplete="off" autocapitalize="characters">')
 $('#keys').oninput=e=>{let v=e.target.value;e.target.value='';for(let c of v.toUpperCase())if(/[A-Z]/.test(c))type(c)}
 $('#keys').onbeforeinput=e=>{if(e.inputType=='deleteContentBackward'){e.preventDefault();erase()}}
 for(let k of Object.keys(icons).slice(0,3)){
 let b=document.createElement('button');b.innerHTML=icon(k)+k;b.onclick=()=>help(k);$('.toolbar').append(b)
 }
 $('#check').onclick=()=>{let errors=0,empty=0;paint()
 for(let [i,a] of answers()){if(!letters[i])empty++;else if(letters[i]!=a){errors++;$('#c'+i).classList.add('bad')}}
 popup('Check puzzle',errors?errors+' incorrect '+(errors==1?'letter is':'letters are')+' marked in red.':empty?'No errors so far. '+empty+' squares left.':'Every letter is correct!')}
 paint()
}
function answers(){return new Map(entries.flatMap(e=>e.cells.map((c,i)=>[c,e.answer[i]])))}
function choose(e,c){selected=e;pos=c??e.cells.find(i=>!letters[i])??e.cells[0];paint();$('#keys').focus({preventScroll:true})}
function paint(){
 for(let [i] of answers()){
 let el=$('#c'+i);el.className='cell'+(selected.cells.includes(i)?' mark':'')+(i==pos?' focus':'')+(given.has(i)?' given':'')
 el.lastChild.textContent=letters[i]||'';el.ariaLabel='Row '+(1+Math.floor(i/size))+' column '+(1+i%size)+' '+(letters[i]||'blank')
 }
 $('.tabs').replaceChildren();$('.clues').replaceChildren()
 for(let d of [false,true]){
 let b=document.createElement('button'),list=entries.filter(e=>e.down==d)
 b.innerHTML=(d?'↓　Down':'→　Across')+' <span>'+list.length+'</span>';b.className=d==selected.down?'active':''
 b.onclick=()=>choose(list[0]);$('.tabs').append(b)
 }
 let count=0
 for(let e of entries){
 let full=e.cells.every(i=>letters[i]);if(full)count++
 if(e.down!=selected.down)continue
 let b=document.createElement('button');b.className='row'+(selected==e?' active':full?' done':'')
 b.innerHTML='<b>'+e.n+'</b><span></span>';b.lastChild.textContent=e.clue+' ('+(e.answer==='BEACHBALL'?'5,4':e.answer.length)+')'
 b.onclick=()=>choose(e);$('.clues').append(b)
 }
 let r=$('.row.active'),box=$('.clues'),a=r.getBoundingClientRect(),z=box.getBoundingClientRect()
 box.scrollTop+=Math.min(0,a.top-z.top)+Math.max(0,a.bottom-z.bottom)
 $('footer').innerHTML=count+' of '+entries.length+' words filled <progress max="'+entries.length+'"  value="'+count+'"></progress>'
 const complete=count===entries.length&&[...answers()].every(([i,a])=>letters[i]===a)
 if(!solved&&complete){popup('Puzzle solved!','All '+entries.length+' answers are correct. You revealed '+given.size+' letters.')}
 solved=complete
 try{localStorage.setItem(storageKey(day,level),JSON.stringify({letters,given:[...given],solved,count}))}catch{}
}
function step(n){let s=selected.cells;pos=s[s.indexOf(pos)+n]??pos}
function type(c){if(!given.has(pos))letters[pos]=c;step(1);paint()}
function erase(){if(!letters[pos]||given.has(pos))step(-1);if(!given.has(pos))delete letters[pos];paint()}
document.onkeydown=e=>{
 if(learning||modal.open||e.ctrlKey||e.metaKey||e.altKey)return
 let delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:size,ArrowUp:-size}[e.key]
 if(delta){let t=entries.find(x=>x.down==(Math.abs(delta)==size)&&x.cells.includes(pos));if(t)choose(t,t.cells.includes(pos+delta)?pos+delta:pos)}
 else if(e.key=='Backspace')erase()
 else if(e.key==' '&&e.target==$('#keys'))$('#c'+pos).click()
 else if(/^[a-z]$/i.test(e.key))type(e.key.toUpperCase())
 else return
 e.preventDefault()
}
function popup(title,msg){
 $('article').innerHTML='<h2></h2><p></p><button class="primary">Continue</button>'
 $('article h2').textContent=title;$('article p').textContent=msg;$('article button').onclick=()=>modal.close();modal.showModal()
}
function help(k){
 let e=selected
 if(k==='Hint'){
  popup(e.n+(e.down?' Down':' Across')+' · '+e.type,e.clue+' ('+(e.answer==='BEACHBALL'?'5,4':e.answer.length)+') — '+e.hint)
  const button=document.createElement('button')
  button.className='outline'
  button.textContent='How this clue type works'
  button.setAttribute('aria-expanded','false')
  button.setAttribute('aria-controls','clue-guide')
  const guide=document.createElement('div')
  guide.id='clue-guide'
  guide.hidden=true
  for(const [name,tip,example,result] of lessonsFor(e.type)){
   const heading=document.createElement('h3')
   heading.style.marginTop='18px'
   heading.textContent=name
   const description=document.createElement('p')
   description.textContent=tip
   guide.append(heading,description)
   if(example&&!result.toUpperCase().includes(e.answer)){
    const details=document.createElement('details')
    const summary=document.createElement('summary')
    summary.textContent='See a worked example'
    const sample=document.createElement('p'),solution=document.createElement('p')
    sample.textContent=example
    solution.textContent=result
    details.append(summary,sample,solution)
    guide.append(details)
   }
  }
  button.onclick=()=>{
   guide.hidden=!guide.hidden
   button.setAttribute('aria-expanded',String(!guide.hidden))
   button.textContent=guide.hidden?'How this clue type works':'Hide explanation'
   if(!guide.hidden)button.scrollIntoView({block:'nearest'})
  }
  $('article .primary').before(button,guide)
  return
 }
 for(let i of k=='Reveal word'?e.cells:[pos]){letters[i]=answers().get(i);given.add(i)}
 if(k=='Reveal letter')step(1)
 paint()
 if(k=='Reveal word'&&!modal.open)popup(e.answer,e.why)
}
$('#solve').onclick=play
function lessonsFor(type){
 const aliases={insertion:'container',initial:'initials'}
 const names=type.toLowerCase().split(/\s*(?:\band\b|[+&,/])\s*/)
 return names.map(name=>lessons.find(([title])=>title.toLowerCase()===(aliases[name]||name))
  ||[type,'Find the definition at one end of the clue. Use the hint to identify which letters or words to work with, then check the result against the definition and answer length.'])
}
const difficulties=['Beginner','Intermediate','Expert']
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
const dates=Object.keys(editions).filter(d=>d<=today).sort().reverse()
if(!dates.length)dates.push(Object.keys(editions).sort()[0])
const formatDay=d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
const storageKey=(d,l)=>'crosswise:'+d+':'+l
function progress(d,l){
 try{return JSON.parse(localStorage.getItem(storageKey(d,l)))||{}}catch{return {}}
}
let day
function choices(d){
 const group=document.createElement('div')
 group.className='choices'
 difficulties.forEach((l,i)=>{
  const b=document.createElement('button'),p=progress(d,l)
  b.className='outline'
  b.innerHTML=l+'<span>'+(p.solved?'✓ Solved':Object.keys(p.letters||{}).length?p.count+' of '+(editions[d][i].words||editions[d][i]).length+' filled':'Start →')+'</span>'
  b.onclick=()=>{modal.close();location.hash=d+'/'+l;if(day===d&&level===l)play()}
  group.append(b)
 })
 return group
}
function picker(d){
 popup('Daily puzzles',formatDay(d))
 $('article button').remove()
 $('article').append(choices(d))
}
$('#newGame').onclick=()=>picker(dates[0])
function archive(){
 page(true);$('#archive').className='active'
 main.innerHTML='<small>Daily editions</small><h1>Puzzle <em>archive</em></h1><p>Pick a date and difficulty. Your progress is saved in this browser.</p>'
 for(const d of dates){
  const item=document.createElement('div')
  item.className='edition panel'
  item.innerHTML='<small>'+(d===dates[0]?'Latest edition':'Edition '+d)+'</small><h3>'+formatDay(d)+'</h3>'
  item.append(choices(d));main.append(item)
 }
}
function navigate(hash){
 if(location.hash==='#'+hash)route()
 else location.hash=hash
}
const homeHTML=main.innerHTML, homeTitle=document.title
function home(){
 page(true)
 main.innerHTML=homeHTML
 $('#editionDate').textContent='Daily puzzles · '+formatDay(dates[0])
}
$('#archive').onclick=()=>navigate('archive')
$('#solve').onclick=()=>navigate(day+'/'+level)
function route(){
 modal.close()
 const [date,l]=location.hash.slice(1).split('/')
 window.scrollTo(0,0)
 document.title=homeTitle
 if(!date||date==='home')return home()
 if(date==='archive'){document.title='Cryptic crossword archive | Crosswise';return archive()}
 if(date==='learn')return location.replace('learn.html')
 day=Object.hasOwn(editions,date)?date:dates[0]
 const i=Math.max(0,difficulties.indexOf(l))
 document.title=difficulties[i]+' cryptic crossword · '+formatDay(day)+' | Crosswise'
 start(editions[day][i],difficulties[i],i===1)
}
window.onhashchange=route
day=dates[0];level=difficulties[0]
route()
