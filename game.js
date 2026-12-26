import {levels,init,step,question,newRun,retryGate,recordAnswer,advanceGate} from './logic.mjs?v=adaptive1'
import {createWorld} from './world.js'
const $=id=>document.getElementById(id),panel=$('panel'),modal=$('modal'),music=$('music')
const paths={home:'M3 11 12 3 21 11 M5 10V21H10V14H14V21H19V10',map:'M3 5 9 2 15 5 21 2V19L15 22 9 19 3 22Z M9 2V19 M15 5V22',on:'M3 9H7L12 4V20L7 15H3Z M16 8Q20 12 16 16 M19 4Q26 12 19 20',off:'M3 9H7L12 4V20L7 15H3Z M16 9L22 15 M22 9L16 15',reset:'M4 10A8.3 8.3 0 1 1 5 17 M4 4V10H10',flask:'M9 3H15 M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3 M8 14H16',play:'M5 3L21 12L5 21Z',shield:'M12 2L21 5V11Q21 18 12 22Q3 18 3 11V5Z M8 12L11 15 16 9'}
function icon(i){return '<svg viewBox="0 0 24 24" fill="'+(i==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.1" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon))
for(let i=0;i<38;i++)$('dust').insertAdjacentHTML('beforeend','<b style="left:'+Math.random()*100+'%;animation-duration:'+(7+Math.random()*12)+'s;animation-delay:-'+Math.random()*22+'s"></b>')
let queued,scene,level=0,female=true,run=newRun(),recent=[],s,view,busy=false,overview=false,test=false,ctx,muted=false,serial=0,timer
music.volume=.26
function audio(){if(muted)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();if(music.paused)music.play().catch(()=>{})}catch{}}
function fx(f,end,duration,volume=.12,noise=false,delay=0){
 if(!ctx||muted)return
 let t=ctx.currentTime+delay,g=ctx.createGain(),o
 if(noise){o=ctx.createBufferSource();let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),arr=b.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;o.buffer=b;let filter=ctx.createBiquadFilter();filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration);o.connect(filter);filter.connect(g)}
 else{o=ctx.createOscillator();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);o.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+duration);g.connect(ctx.destination);o.start(t);o.stop(t+duration)
}
function shine(){fx(1400,1740,.48,.07);fx(2600,2800,.5,.04,false,.1)}
$('sound').onclick=()=>{muted=!muted;$('sound').innerHTML=icon(muted?'off':'on');$('sound').setAttribute('aria-label',muted?'Ton einschalten':'Ton ausschalten');if(muted){music.pause();$('slurp').pause();ctx?.suspend()}else audio()}

function later(ms,fn){let n=serial;setTimeout(()=>{if(n===serial)fn()},ms)}
function show(name,html=''){serial++;modal.close();if(name!=='win')film.hidden=true;scene=name;document.body.dataset.scene=name;panel.innerHTML=html;$('controls').hidden=name!=='maze';$('level').innerHTML='<b>'+(test?'Test · ':'')+'Tor '+(level+1)+'/5</b><span> · '+levels[level][0]+'</span>';if(!['maze','lost','escape','win'].includes(name))view?.stop()}
function btn(label,fn,cls='primary',where=panel){let b=document.createElement('button');b.innerHTML=label;b.className=cls;b.onclick=fn;where.append(b);return b}
function home(){test=false;level=0;show('home','<div class="start"></div>');let box=panel.firstChild;btn(icon('play')+'SPIELEN',()=>{audio();choose()},'primary',box)}
function choose(){show('choose','<h1>Wähle deine Figur</h1><div class="choices"></div>');['Abenteurerin','Abenteurer'].forEach((a,i)=>btn(a,()=>{female=!i;run=newRun();shine();if(test)maze();else{level=0;gate()}},'hero',panel.lastChild))}
function tests(){test=true;show('test','<div class="panel stack"><h2>Testmodus</h2><p>Direkt ins Labyrinth</p><div class="tests"></div></div>');levels.forEach(([a],i)=>btn('<b>'+(i+1)+'</b> '+a,()=>{level=i;choose()},'testLevel',panel.querySelector('.tests')))}
function dialog(title,body,ok='Verstanden',cb=null){let box=$('content');box.innerHTML='<h2>'+title+'</h2>'+body;btn(ok,()=>{modal.close();cb?.()},'primary',box);if(cb)btn('Abbrechen',()=>modal.close(),'secondary',box);modal.showModal()}
$('home').onclick=()=>['maze','gate'].includes(scene)?dialog('Zurück zum Menü?','<p>Dein Fortschritt in diesem Durchlauf geht verloren.</p>','Zum Menü',home):home()
$('restart').onclick=()=>dialog('Neuer Versuch?','<p>Löse drei neue Aufgaben. Dann startet das Labyrinth von vorne.</p>','Zum Tor',gate)
$('help').onclick=()=>dialog('Spielanleitung','<p>Löse am Tor drei Aufgaben richtig. Wähle jeweils eines der vier Ergebnisse. Nur wenn du am Tor keinen Rechenfehler machst, werden die Aufgaben am nächsten Tor schwieriger.</p><p>Gehe mit den Pfeiltasten, WASD, per Wischgeste oder durch Antippen eines Nachbarfelds zum leuchtenden Portal. Die Karte oben zeigt das ganze Labyrinth.</p>'+levels.slice(0,level+1).map(l=>'<p>'+l[1]+'</p>').join(''))
function gate(){retryGate(run);ask()}
function ask(){
 let q=question(run.difficulty,recent,run.correct);recent=[q.task,...recent.slice(0,7)]
 show('gate','<div class="panel stack"><div class="locks" aria-label="'+run.correct+' von 3 richtig">'+[0,1,2].map(i=>'<i class="'+(i<run.correct?'lit':'')+'"></i>').join('')+'</div><p>Löse drei Aufgaben, um das Tor zu öffnen.</p><div class="task">'+q.task+'</div><div class="answers"></div><div class="note" role="status">'+levels[level][1]+'</div></div>')
 let list=panel.querySelector('.answers')
 q.options.forEach(v=>{let b=btn(v,()=>{
 Array.from(list.children).forEach(o=>o.disabled=true)
 let note=panel.querySelector('.note')
 recordAnswer(run,v===q.answer)
 if(v===q.answer){b.classList.add('good');shine();panel.querySelectorAll('.locks i')[run.correct-1].className='lit';note.textContent=run.correct===3?'Das Tor öffnet sich!':'Richtig! '+run.correct+' von 3 geschafft.';later(620,()=>{if(run.correct<3)ask();else{show('opening');fx(260,50,1.6,.5,true);later(1500,maze)}})}
 else{fx(244,106,.3);note.innerHTML='<b>Tipp</b> · '+q.tip;list.hidden=true;panel.querySelector('.task').style.color='#ffdf86';btn('Neue Aufgabe',ask,'secondary',panel.firstChild)}
 },'answer',list)})
}
function status(text,time=2800){clearTimeout(timer);$('status').textContent=text;if(time)timer=setTimeout(()=>$('status').textContent='',time)}
function shields(){$('shields').innerHTML=icon('shield')+s.shields;$('shields').setAttribute('aria-label',s.shields+(s.shields===1?' Schutzschild':' Schutzschilde'))}
function maze(){
 queued=null;s=init(level);busy=false;overview=false;show('maze');$('overview').setAttribute('aria-pressed','false');$('wait').hidden=level<2;shields();status(s.tip,5600)
 view??=createWorld($('world'));view.start(s,female)
 if(level===4)prepareRescue()
}
$('overview').onclick=()=>{overview=!overview;view.map(overview);$('overview').setAttribute('aria-pressed',String(overview));status(overview?'Gesamtübersicht':'Automatischer Zoom',1200)}
function move(dir){
 if(scene!=='maze'||modal.open)return
 if(busy){queued=dir;return}
 let result=step(s,{up:-s.n,down:s.n,left:-1,right:1,wait:0}[dir])
 if(!result){fx(110,75,.12);status('Hier geht es nicht weiter.',1000);return}
 busy=true;status('');view.move(result);fx(380,90,.16,.16,true);fx(400,85,.15,.13,true,.16)
 later(320,()=>{
 let {event,trap,msg,old}=result;shields();if(msg)status(msg);if(s.holes.has(old))fx(1100,65,.56,.27,true)
 if(event==='lost'){if(trap.includes('Blume')&&!muted){$('slurp').currentTime=0;$('slurp').play().catch(()=>{})}else fx(560,70,.7)
 later(1400,()=>{show('lost','<div class="panel stack"><h1>Erwischt!</h1><p>'+trap+'</p><p>Drei neue richtige Antworten öffnen das Tor für deinen nächsten Versuch.</p></div>');btn('Zurück zum Tor',gate,'primary',panel.firstChild)});return}
 if(event==='win'){shine();later(400,finish);return}
 if(event==='shield'||event==='protect')shine();if(event==='door')fx(400,80,.8,.42,true);if(event==='flower')fx(215,690,.19,.09)
 busy=false
 if(queued){let next=queued;queued=null;move(next)}
 })
}
// Only the selected explorer's film is requested, once the last maze opens.
const film=$('rescue')
function prepareRescue(){
 const src=female?'rescue-f.mp4':'rescue-m.mp4'
 if(film.getAttribute('src')!==src||film.error)film.src=src
 film.muted=muted
 film.volume=.48
 film.setAttribute('aria-label',(female?'Die Abenteurerin':'Der Abenteurer')+' entkommt dem einstürzenden Tempel und fliegt im Hubschrauber in den Sonnenuntergang.')
}
function playRescue(){
 if(scene!=='escape'||document.hidden)return
 const id=serial
 film.play().catch(err=>{
  if(id!==serial||document.hidden||err.name==='AbortError')return
  if(err.name!=='NotAllowedError'){endRescue();return}
  panel.replaceChildren()
  btn(icon('play')+'Finale starten',playRescue)
 })
}
function endRescue(){
 if(scene!=='escape')return
 film.pause()
 film.hidden=!!film.error||film.readyState<2
 victory()
 if(!document.hidden)audio()
}
function stalled(){
 const at=film.currentTime
 later(7000,()=>{
  if(scene==='escape'&&!document.hidden&&film.currentTime===at&&!panel.querySelector('.skip')){
   btn('Zum Sieg',endRescue,'small skip')
  }
 })
}
film.onwaiting=stalled
film.onplaying=()=>{if(scene==='escape')panel.replaceChildren()}
film.onended=film.onerror=endRescue
film.onpause=()=>{
 if(scene==='escape'&&!film.ended&&!document.hidden&&film.paused&&!panel.firstChild)btn(icon('play')+'Weiter',playRescue)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){film.pause();music.pause();ctx?.suspend()}
 else if(scene==='escape')playRescue()
 else if(scene!=='home')audio()
})
function finish(){
 if(level<4){victory();return}
 show('escape')
 view.stop()
 music.pause()
 prepareRescue()
 film.hidden=false
 film.currentTime=0
 stalled()
 playRescue()
}
function victory(){
 let last=level===4;show('win','<div class="panel stack victory"><div class="portrait" style="background-position:'+(female?'left':'right')+' 21%"></div><h1>'+(last?'Du bist entkommen!':'Tor '+(level+1)+' geschafft!')+'</h1><p>'+(last?'Der Tempel ist eingestürzt. Du bist in Sicherheit!':'Du hast das Labyrinth „'+levels[level][0]+'“ gemeistert.')+'</p></div>')
 shine();let box=panel.firstChild
 if(test)btn('Zur Levelwahl',tests,'primary',box)
 else if(!last)btn('Weiter zu Tor '+(level+2),()=>{advanceGate(run);level++;gate()},'primary',box)
 else btn('Noch einmal',chooseFromStart,'primary',box)
 const actions=document.createElement('div');actions.className='victoryActions';box.append(actions)
 if(last)btn(icon('play')+'Finale noch einmal',finish,'small',actions)
 btn('Hauptmenü',home,'small',actions)
 for(let i=0;i<65;i++){let b=document.createElement('i');b.style='position:absolute;width:8px;height:13px;top:-20px;left:'+Math.random()*100+'%;background:'+['#ffbc32','#23ffc5','#fff5a2'][i%3];panel.appendChild(b);b.animate([{transform:'translate(0,0)'},{transform:'translate('+((Math.random()-.5)*250)+'px,110vh) rotate(620deg)'}],{duration:2200+Math.random()*2400,delay:Math.random()*1150})}
}
function chooseFromStart(){level=0;choose()}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(b.dataset.dir));$('wait').onclick=()=>move('wait')
window.addEventListener('keydown',e=>{if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;let d={arrowup:'up',arrowdown:'down',arrowright:'right',arrowleft:'left',w:'up',s:'down',a:'left',d:'right',' ':'wait'}[e.key.toLowerCase()];if(scene==='maze'&&d){if(d==='wait'&&level<2)return;e.preventDefault();move(d)}if(scene==='gate'&&/^[1-4]$/.test(e.key))panel.querySelectorAll('.answer')[Number(e.key)-1]?.click()})
let touch
$('world').onpointerdown=e=>{touch=[e.clientX,e.clientY];$('world').setPointerCapture(e.pointerId)}
$('world').onpointerup=e=>{if(!touch||scene!=='maze')return;let x=e.clientX-touch[0],y=e.clientY-touch[1];touch=null
 if(Math.hypot(x,y)>18)move(Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down')
 else{let p=view.pick(e.clientX,e.clientY),d=p-s.pos;if(d===s.n||d===-s.n||Math.abs(d)===1)move(d===1?'right':d===-1?'left':d>0?'down':'up')}}
home()
