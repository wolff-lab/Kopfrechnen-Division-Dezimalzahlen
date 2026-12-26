import {init,step,question} from './logic.mjs'
import assert from 'node:assert/strict'
const paths=['RRRUUUURRUUR','UURRRUULLLUURRRUURRRRR','RRRUUUULLLUURRRRUURUURRRRR','UURUULUURRRDDRRUUWRRUULLLUURUURRDDRRUURRR','UUUURRRRUURRUULLLUURUULUULRDDRRUURRDDRWRUURRRRR']
function run(l,path){let s=init(l),e;for(let dir of path){e=step(s,{U:-s.n,L:-1,R:1,D:s.n,W:0}[dir]);assert(e);if(e.event==='lost')break}return e.event}
for(let l=0;l<5;l++){
let history=[]
for(let j=0;j<10000;j++){let q=question(l,history),[a,b,c]=[...q.task.split(' : '),q.answer].map(s=>Number(s.replace(',','.')));assert(Number.isFinite(c)&&Math.abs(a/b-c)<1e-8&&new Set(q.options).size===4&&q.options.includes(q.answer)&&!history.includes(q.task));history=[q.task,...history.slice(0,7)]}
assert.equal(run(l,paths[l]),'win')
console.log(l+1,'OK')}
assert.equal(run(0,'RRL'),'lost')
assert.equal(run(0,'UUDDRRL'),'protect')
assert.equal(run(0,'UUDDRRLRL'),'lost')
console.log('Blume und Schild OK')
