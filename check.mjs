import {init,step,question,newRun,recordAnswer,advanceGate,retryGate} from './logic.mjs'
import assert from 'node:assert/strict'
const paths=['RRRUUUURRUUR','UURRRUULLLUURRRUURRRRR','RRRUUUULLLUURRRRUURUURRRRR','UURUULUURRRDDRRUUWRRUULLLUURUURRDDRRUURRR','UUUURRRRUURRUULLLUURUULUULRDDRRUURRDDRWRUURRRRR']
function run(l,path){let s=init(l),e;for(let dir of path){e=step(s,{U:-s.n,L:-1,R:1,D:s.n,W:0}[dir]);assert(e);if(e.event==='lost')break}return e.event}
for(let l=0;l<5;l++){
let history=[]
for(let j=0;j<10000;j++){let q=question(l,history,j%3),[a,b,c]=[...q.task.split(' : '),q.answer].map(s=>Number(s.replace(',','.')));assert(Number.isFinite(c)&&Math.abs(a/b-c)<1e-8&&new Set(q.options).size===4&&q.options.includes(q.answer)&&!history.includes(q.task));history=[q.task,...history.slice(0,7)]}
assert.equal(run(l,paths[l]),'win')
console.log(l+1,'OK')}
assert.equal(run(0,'RRL'),'lost')
assert.equal(run(0,'UUDDRRL'),'protect')
assert.equal(run(0,'UUDDRRLRL'),'lost')
console.log('Blume und Schild OK')
for(const mistakeAt of [0,1,2]){
 const state=newRun()
 for(let n=0;n<3;n++){
  if(n===mistakeAt)recordAnswer(state,false)
  assert.equal(state.correct,n)
  recordAnswer(state,true)
 }
 assert.equal(state.correct,3)
 advanceGate(state)
 assert.equal(state.difficulty,0)
 for(let n=0;n<3;n++)recordAnswer(state,true)
 advanceGate(state)
 assert.equal(state.difficulty,1)
}
const runState=newRun()
for(let level=0;level<5;level++){
 for(let n=0;n<3;n++)recordAnswer(runState,true)
 retryGate(runState)
 assert.equal(runState.difficulty,level)
 assert.equal(runState.correct,0)
 for(let n=0;n<3;n++)recordAnswer(runState,true)
 advanceGate(runState)
 assert.equal(runState.difficulty,Math.min(4,level+1))
}
const retry=newRun()
recordAnswer(retry,false)
for(let n=0;n<3;n++)recordAnswer(retry,true)
retryGate(retry)
for(let n=0;n<3;n++)recordAnswer(retry,true)
advanceGate(retry)
assert.equal(retry.difficulty,0)
for(let i=0;i<1000;i++){
 const slot=i%3, q=question(0,[],slot)
 const [left,right]=q.task.split(' : ')
 if(slot===1){assert.match(left,/^[0-2],[1-9]$/);assert.match(right,/^[23]$/)}
 else {assert.match(left,/^[1-4][1-9]$/);assert.equal(right,'10')}
 assert.match(q.answer,/^\d,\d$/)
 assert(q.options.every(o=>/^\d(,\d)?$/.test(o)))
}
console.log('Einstieg, Fehler an allen drei Positionen, Wiederholungen und Aufstieg OK')
