import {readFile,readdir,writeFile,rename} from 'node:fs/promises'
import assert from 'node:assert/strict'
process.chdir(new URL('.',import.meta.url).pathname)
const date=process.argv[2]
function parse(day,text){
 assert.match(day,/^\d{4}-\d\d-\d\d$/)
 assert.equal(new Date(day).toISOString().slice(0,10),day)
 const puzzles=text.trim().split(/\r?\n\s*\r?\n/).map(block=>block.split(/\r?\n/).map(row=>row.split('|').map(v=>v.trim())))
 assert.equal(puzzles.length,3)
 for(const puzzle of puzzles){
  assert.equal(puzzle.length,13)
  assert.equal(new Set(puzzle.map(r=>r[0])).size,13)
  puzzle.forEach((row,i)=>{
   assert(row.length===5&&row.every(Boolean),row[0])
   assert.match(row[0],i===4||i>=9?/^[A-Z]{9}$/:/^[A-Z]{4}$/)
  })
  const rows=[0,2,4,6,8]
  for(const [j,col] of [0,2,6,8].entries()){
   const down=puzzle[9+j][0]
   rows.forEach((r,k)=>{
    const across=puzzle[[0,2,4,5,7][k]+Number(r!==4&&col>4)][0]
    assert.equal(across[r===4?col:col%5],down[r],across+' crosses '+down+' at row '+(r+1))
   })
  }
 }
 return puzzles
}
import slots from './layout.js'
import {execFileSync} from 'node:child_process'
import {copyFile,mkdir} from 'node:fs/promises'
const masks=new Map()
function validate(day,data){
 assert.match(day,/^\d{4}-\d\d-\d\d$/)
 assert.equal(new Date(day).toISOString().slice(0,10),day)
 const puzzles=JSON.parse(data),answers=new Set()
 assert.equal(puzzles.length,3)
 puzzles.forEach(({grid,words},i)=>{
  const n=9+i*2
  assert.equal(grid.length,n)
  assert(grid.every(row=>row.length===n&&/^[.#]+$/.test(row)))
  const mask=grid.join('')
  assert.equal(mask,[...mask].reverse().join(''))
  const history=masks.get(mask)||[]
  assert(history.every(d=>Math.abs(Date.parse(day)-Date.parse(d))>7*86400000),'Repeated layout within a week')
  masks.set(mask,[...history,day])
  const lines=slots(grid),board={}
  assert.equal(lines.length,words.length)
  assert(words.length>=[12,18,26][i]&&words.length<=[16,24,32][i])
  lines.forEach(({cells},j)=>{
   const row=words[j],a=row[0]
   assert(row.length===5&&row.every(v=>typeof v==='string'&&v.trim()),a)
   assert.match(a,/^[A-Z]{3,}$/)
   assert(!answers.has(a),'Repeated answer '+a)
   answers.add(a)
   assert.equal(a.length,cells.length,a)
   cells.forEach((c,k)=>{
    if(board[c])assert.equal(board[c],a[k],a+' crossing at '+c)
    board[c]=a[k]
   })
  })
  const seen=new Set(lines[0].cells)
  for(const _ of lines)for(const {cells} of lines)if(cells.some(c=>seen.has(c)))cells.forEach(c=>seen.add(c))
  assert.equal(seen.size,mask.split('.').length-1,'Disconnected grid')
 })
 return puzzles
}
const editions={}
for(const f of (await readdir('editions')).sort()){
 if(!/\.(json|txt)$/.test(f))continue
 const d=f.split('.')[0]
 assert(!editions[d])
 editions[d]=(f.endsWith('.json')?validate:parse)(d,await readFile('editions/'+f,'utf8'))
}
if(date){
 assert.match(date,/^\d{4}-\d\d-\d\d$/)
 assert(!editions[date],'Edition already exists')
 const data=await readFile('drafts/'+date+'.json','utf8')
 editions[date]=validate(date,data)
 if(process.argv.includes('--check')){console.log('Valid',date);process.exit()}
 await writeFile('editions/'+date+'.json',data,{flag:'wx'})
}
await writeFile('library.tmp','const editions='+JSON.stringify(editions)+';\n')
await rename('library.tmp','library.js')
const {files}=await import('./pages.mjs')
await mkdir('upload',{recursive:true})
for(const file of files)await copyFile(file,'upload/'+file)
execFileSync('zip',['-q','-X','../Crosswise.zip',...files],{cwd:'upload'})
console.log('Packaged',Object.keys(editions))
