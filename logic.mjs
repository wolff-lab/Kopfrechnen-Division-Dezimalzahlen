export const levels=[
['Die hungrigen Blumen','Beim ersten Betreten öffnet sich die Blume. Beim zweiten schnappt sie zu. Ein Schild schützt dich einmal.',`..F.#.E
.##.#F#
..#...#
###F#..
H.#.#.#
.##.###
SF...F.`],
['Der brüchige Boden','Rissige Bodenplatten stürzen hinter dir ein. Plane deinen Rückweg!',`H.#...F.E
#F#.###.#
....B.#..
.####.#B#
..B.#F#..
###.#.##.
.F..#...F
.##B###.#
S..F..#..`],
['Das Reich der Schlangen','Schlangen ziehen mit dir. Der violette Ring zeigt ihr nächstes Feld. Mit „Warten“ lässt du sie vorziehen.',`..H.#..B..E
F##.#.###.#
..#...#...#
#.##B##.###
..F...#..F.
.####.#B##.
...B..#..#.
###.#F##.#B
.H#.#....#.
#F#.####.#.
S...B..#...`,[[48,49,60,71],[29,30,31,20]]],
['Die wandernden Mauern','Tritt auf eine goldene Raute, um die gestreifte Mauer am Ausgang zu versenken.',`..F.#...#..DE
.##.#.#.#.###
..#...#B....H
#.##B####.###
H.#...F.#...F
###.###.###.#
....#...B.#..
.##F#.###.#B#
..#..P#...#..
#B#####F###.#
..F..#..B...#
.###.#.####.#
S..#...#..FP#`,[[84,85,86,87],[131,132,133,134]]],
['Die letzte Flucht','Rote Spitzen wechseln bei jedem Zug. Sind sie oben, kannst du im nächsten Zug sicher auf das Feld treten.',`..H.#...#..F.DE
.##.#B#.#.#####
.F#...#..T#...#
#.##.####.#.###
..#..#..#.#..H.
###B##.##F####.
..F....#...T.#.
.#####.#.###.#B
...#...#.#...#.
##B#.###B#.###.
..F.P#..F#..P#.
.###.#.#######.
.#H#...T..#..F.
.#F######.#B###
S..B...F..#...P`,[[90,91,92,93],[98,99,100],[39,24,9,10]]]]
const pick=a=>a[Math.floor(Math.random()*a.length)],rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
function dec(q,k){let s=String(q).padStart(k+1,'0');return k?(s.slice(0,-k)+','+s.slice(-k)).replace(/0+$/,'').replace(/,$/,''):s}
// The maze and the arithmetic progress independently. Retrying the same
// maze cannot cause a promotion or erase an earlier mistake at its gate.
export function newRun(){
 return {difficulty:0,correct:0,mistake:false}
}
export function retryGate(run){
 run.correct=0
}
export function recordAnswer(run,right){
 if(run.correct>=3)return
 if(right)run.correct++
 else run.mistake=true
}
export function advanceGate(run){
 if(run.correct!==3)return
 if(!run.mistake)run.difficulty=Math.min(4,run.difficulty+1)
 run.correct=0
 run.mistake=false
}

// Store the quotient q / 10^k and divisor b / 10^y as integers.
// Their product gives the exact dividend, even for hundredths.
function makeTask(q,k,b,y){
 const a=q*b, x=k+y
 const task=dec(a,x)+' : '+dec(b,y)
 let tip
 if(b===10 && !y){
  tip='Bei der Division durch 10 rückt das Komma eine Stelle nach links. Bei einer ganzen Zahl steht es zuerst hinter der letzten Ziffer.'
 }else if(!y){
  const unit=k===1?'Zehntel':'Hundertstel'
  tip=dec(a,x)+' sind '+a+' '+unit+'. Rechne '+a+' : '+b+'. Das Ergebnis gibt die Anzahl der '+unit+' an.'
 }else{
  tip='Multipliziere beide Zahlen mit 10. Dann kannst du '+dec(a,x-1)+' : '+b+' rechnen.'
 }
 return {q,k,task,tip}
}
function pool(divisors,quotients,k,y=0){
 return divisors.flatMap(b=>quotients.map(q=>makeTask(q,k,b,y)))
}
const range=(start,end)=>Array.from({length:end-start+1},(_,i)=>start+i)
const tenths=range(2,9)
const groups=[
 // A simple whole number divided by ten, then a small times table in tenths.
 [pool([10],range(11,49).filter(q=>q%10),1),
  pool([2,3],tenths,1).filter(t=>t.task.includes(','))],
 [pool([2,3,4,5],range(11,25).filter(q=>q%10),1).filter(t=>t.task.includes(',')),
  pool([4,5,6,7,8,9],tenths,1).filter(t=>t.task.includes(','))],
 [pool([10],range(11,99).filter(q=>q%10),2),
  pool([2,3,4,5],range(2,25),2).filter(t=>t.task.includes(','))],
 [pool([2,3,4,5,6,7,8,9],tenths,0,1)],
 [pool([2,3,4,5,6,8,9,12,15],range(2,25).filter(q=>q%10),1,1)]
]
export function question(difficulty,recent=[],slot=0){
 const sets=groups[difficulty]
 const set=sets[slot%sets.length]
 const fresh=set.filter(t=>!recent.includes(t.task))
 const {task,tip,q,k}=pick(fresh.length?fresh:set)
 const answer=dec(q,k), choices=new Set([answer])
 const wrong=difficulty===0
  ?[dec(q-1,k),dec(q+1,k),dec(q+2,k),dec(q+5,k),dec(q+10,k)]
  :[dec(q,k+1),dec(q*10,k),dec(q+1,k),dec(q+pick([2,5,10]),k),dec(q-1,k)]
 while(choices.size<4)choices.add(wrong.splice(rand(0,wrong.length-1),1)[0])
 const options=[...choices]
 for(let i=3;i>0;i--){const j=rand(0,i);[options[i],options[j]]=[options[j],options[i]]}
 return {task,answer,options,tip}
}
export function init(l){let [title,tip,rows,paths=[]]=levels[l],map=rows.split('\n').join(''),n=Math.sqrt(map.length);return {title,tip,map,n,paths,turn:0,shields:0,open:new Set(),holes:new Set(),taken:new Set(),door:false,pos:map.indexOf('S')}}
export function snake(s,i,t=s.turn){let p=s.paths[i],k=p.length-1;return p[k-Math.abs(t%(2*k)-k)]}
export function step(s,d){
 let old=s.pos,p=old+d,c=s.map[p],msg='',event='',trap=''
 if(!c||Math.abs(old%s.n-p%s.n)>1||c==='#'||(c==='D'&&!s.door)||s.holes.has(p)||(!d&&!s.paths.length))return null
 s.turn++
 if(d&&s.map[old]==='B')s.holes.add(old)
 if(d&&c==='F'){if(s.open.has(p))trap='Die Blume hat dich verschluckt.';else{s.open.add(p);msg='Die Blüte ist offen. Vorsicht auf dem Rückweg!';event='flower'}}
 if(c==='T'&&s.turn%2)trap='Die Spitzen sind ausgefahren.'
 if(s.paths.some((_,i)=>snake(s,i)===p||(snake(s,i,s.turn-1)===p&&snake(s,i)===old)))trap='Die Schlange hat dich erwischt.'
 if(trap){if(s.shields){s.shields--;event='protect';msg='Dein Schutzschild hat dich gerettet.'}else event='lost'}
 if(c==='H'&&!s.taken.has(p)&&event!=='lost'){s.taken.add(p);s.shields++;msg='Schutzschild eingesammelt!';event='shield'}
 if(c==='P'&&!s.door){s.door=true;msg='Der Durchgang ist frei!';event='door'}
 if(c==='E')event='win'
 s.pos=p
 return {old,p,event,msg,trap}
}
