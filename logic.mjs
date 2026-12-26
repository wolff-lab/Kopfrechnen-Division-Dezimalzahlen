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
export function question(l,recent=[]){
 let a,b,x,y,q,k,task,tip
 for(;;){
 if(l===0){b=rand(2,9);y=0;k=pick([1,1,2]);q=rand(2,49);a=q*b;x=k;if(a%10===0)continue}
 if(l===1){y=0;x=1;q=rand(11,3999);a=q;k=x+rand(1,3);b=10**(k-x);if(q%10===0)continue}
 if(l===2){[b,y]=pick([[2,1],[4,1],[5,1],[8,1],[25,2],[75,2]]);k=0;q=rand(1,10)*(y===2?4:b===5?2:5);a=q*b/(10**y);x=0}
 if(l===3){b=pick([2,3,4,6,7,8,9,12,15]);y=1;k=1;q=rand(2,49);x=2;a=q*b;if(a%100===0)continue}
 if(l===4){b=pick([3,5,6,8,9,12,15,16,24,25,32,45]);y=2;k=pick([1,2]);q=rand(3,59);x=y+k;a=b*q;if(q%10===0)continue}
 task=dec(a,x)+' : '+dec(b,y)
 if(!recent.includes(task))break
 }
 let answer=dec(q,k),choices=new Set([answer])
 let wrong=[dec(q,k+1),dec(q*10,k),dec(q+1,k),dec(q+pick([2,5,10]),k),dec(q-1,k)]
 while(choices.size<4)choices.add(wrong.splice(rand(0,wrong.length-1),1)[0])
 if(l===0)tip='Rechne zuerst '+a+' : '+b+'. Verschiebe dann das Komma im Ergebnis um '+(x===1?'eine Stelle':'zwei Stellen')+' nach links.'
 else if(l===1)tip='Bei der Division durch '+b+' wandert das Komma um '+(['','eine Stelle','zwei Stellen','drei Stellen'][k-x])+' nach links. Ergänze bei Bedarf vorne Nullen.'
 else tip='Multipliziere beide Zahlen mit '+10**y+'. Dann kannst du '+dec(a*10**y,x)+' : '+b+' rechnen.'
 let options=[...choices];for(let i=3;i>0;i--){let j=rand(0,i);[options[i],options[j]]=[options[j],options[i]]}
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
