import assert from 'node:assert/strict'
import {readFileSync as read,readdirSync} from 'node:fs'
import slots from './layout.js'
for(const f of readdirSync('upload'))assert.deepEqual(read(f),read('upload/'+f))
const editions=JSON.parse(read('library.js','utf8').slice('const editions='.length,-2))
for(const f of readdirSync('editions')){
 const data=read('editions/'+f,'utf8')
 const puzzles=editions[f.split('.')[0]]
 if(f.endsWith('.txt')){
  assert.deepEqual(puzzles,data.trim().split(/\n\s*\n/).map(b=>b.split('\n').map(s=>s.split('|').map(v=>v.trim()))))
 }else{
  assert.deepEqual(puzzles,JSON.parse(data))
  for(const p of puzzles){
   const letters=new Map()
   slots(p.grid).forEach(({cells},i)=>{
    const answer=p.words[i][0]
    assert.equal(cells.length,answer.length)
    cells.forEach((c,j)=>{
     if(letters.has(c))assert.equal(letters.get(c),answer[j])
     letters.set(c,answer[j])
    })
   })
  }
 }
 console.log(f,puzzles.map(p=>(p.words||p).length))
}
