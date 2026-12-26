import * as T from './three.js'
import {RoundedBoxGeometry} from './round.js'
import {snake} from './logic.mjs'
const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x)
export function createWorld(host){
 let cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{alpha:true,antialias:true})
 host.append(cv)
 const renderer=gl?new T.WebGLRenderer({canvas:cv,context:gl,alpha:true,antialias:true}):null
 const g=gl?null:cv.getContext('2d'),face=new Image();face.src='portraits.webp'
 renderer?.setPixelRatio(Math.min(1.7,devicePixelRatio))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,120),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
 const light=new T.DirectionalLight(0xffe6bc,2.1);light.position.set(-5,10,3);scene.add(light,new T.HemisphereLight(0xfff9e7,0x93d4df,1.8))
 let root,hero,limbs,head,board,ring,aura,plants,items,tiles,snakes,doors,portal,spikes,bursts,anim,zoom,wide,startTime,last,s,n,frame,width,height,now,flee,endgroup,rocks,girl,ox,oy,size
 const geos=new Map(),mats=new Map(),low=matchMedia('(prefers-reduced-motion: reduce)').matches
 function geom(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
 function group(parent,x=0,y=0,z=0){let obj=new T.Group();obj.position.set(x,y,z);parent.add(obj);return obj}
 function mesh(parent,g,color,x,y,z){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.7,metalness:color===gold?.36:0}));let obj=new T.Mesh(g,mats.get(color));obj.position.set(x,y,z);parent.add(obj);return obj}
 const gold=0xffb536,red=0xf42643,teal=0x16ffe9
 function box(p,c,x,y,z,w,h,d,r=.055){return mesh(p,geom([w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)),c,x,y,z)}
 function ball(p,c,x,y,z,w,h=w,d=w){let b=mesh(p,geom('sphere',()=>new T.SphereGeometry(1,14,10)),c,x,y,z);b.scale.set(w,h,d);return b}
 function cone(p,c,x,y,z,r,h){return mesh(p,geom('c'+r+','+h,()=>new T.ConeGeometry(r,h,10)),c,x,y,z)}
 function hoop(p,c,y,r,t=.025){let b=mesh(p,geom('h'+r+','+t,()=>new T.TorusGeometry(r,t,8,36)),c,0,y,0);b.rotation.x=-pi/2;return b}
 function batch(parent){let map=new Map();parent.updateMatrixWorld(true)
 parent.traverse(o=>{if(!o.isMesh)return;let k=o.geometry.uuid;if(!map.has(k))map.set(k,[]);map.get(k).push(o)})
 for(let a of map.values()){if(a.length<3)continue;let ins=new T.InstancedMesh(a[0].geometry,mats.get(0xffffff),a.length)
 let inv=parent.matrixWorld.clone().invert();a.forEach((o,i)=>{ins.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));ins.setColorAt(i,o.material.color);o.removeFromParent()});parent.add(ins)}
 }
 function character(){
 let t=hero=group(root),skin=girl?0xb96638:0xe69659,hair=girl?0x351611:0x492417,shirt=girl?0x009d9b:0xe8a951
 limbs=[];ring=hoop(t,0x00fff7,.042,.41,.035);aura=hoop(t,gold,.05,.47,.03)
 ball(t,0x59462b,0,.026,0,.326,.012,.25)
 box(t,0x403433,0,.35,0,.35,.18,.23)
 box(t,shirt,0,.54,0,.4,.37,.26,.1)
 box(t,0x814323,0,.5,-.17,.37,.38,.2)
 box(t,0xc57836,0,.5,-.29,.29,.21,.08)
 for(let k of [-1,1]){
 let arm=group(t,k*.24,.62,0),leg=group(t,k*.105,.34,0);limbs.push(arm,leg)
 ball(arm,shirt,0,-.055,0,.092,.126,.098);ball(arm,skin,0,-.185,.018,.079,.13,.076)
 box(leg,0x4c4946,0,-.105,0,.144,.22,.16);box(leg,0x5b2b1b,0,-.245,.04,.18,.15,.25)
 box(t,0x854224,k*.135,.567,.134,.05,.25,.04)
 }
 head=group(t,0,.95,0);head.rotation.x=-.5
 ball(head,skin,0,0,.018,.32,.317,.302)
 ball(head,hair,0,.117,-.049,.354,.31,.334)
 if(girl){ball(head,hair,0,.22,-.365,.179,.235,.24);ball(head,hair,0,.07,-.52,.14,.27,.15);hoop(head,0xff6008,.145,.339,.036)}
 else{for(let i=-2;i<=2;i++){let b=ball(head,hair,i*.105,.315,.12,.128,.16,.15);b.rotation.z=-.49}hoop(t,red,.69,.198,.064)}
 for(let k of [-1,1]){ball(head,skin,k*.297,-.04,0,.066,.09,.07);ball(head,0xfff1d8,k*.119,-.03,.286,.07,.092,.032);ball(head,0x201610,k*.119,-.027,.307,.045,.067,.027);ball(head,0xffffff,k*.119-.013,0,.333,.014);ball(head,hair,k*.12,.079,.28,.071,.016,.018).rotation.z=k*.14}
 ball(head,0x7d3224,0,-.149,.282,.063,.017,.013)
 batch(head)
 }
 function blossom(p,i){
 let t=group(p),petals=[]
 for(let a=0;a<6;a++){
 let o=group(t);o.rotation.y=a*pi/3
 ball(o,a%2?0x409929:0x70b728,0,.08,.23,.12,.063,.23)
 let pivot=group(o,0,.11,.08);petals.push(pivot)
 ball(pivot,a%2?0xf73048:0xff6040,0,.205,0,.148,.258,.115)
 ball(pivot,0xffce56,0,.373,.063,.075,.07,.043)
 cone(pivot,0xfff6cd,0,.31,-.091,.052,.125).rotation.x=-.7
 }
 ball(t,0x50132c,0,.146,0,.204,.085,.204);plants.push({i,t,petals,ring:hoop(t,red,.076,.445,.024)})
 }
 function build(){
 let map=board=group(root);tiles=[];doors=[];plants=[];items=[];snakes=[];spikes=[];bursts=[]
 box(map,0x1d3430,0,-.53,0,n+.5,.43,n+.5,.12)
 let seed=4397,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let p=0;p<n*n;p++){
 let c=s.map[p],[x,z]=xz(p),wall=c==='#',u=group(c==='B'?root:map,x,0,z);tiles.push(u)
 if(wall){
 box(u,0x203d3d,0,.068,0,1,.76,1)
 box(u,rand()<.5?0x3c6257:0x31564f,0,.463,0,.991,.22,.991,.074)
 box(u,0x24453c,0,.58,0,.66,.025,.66).rotation.y=pi/4
 box(u,0x526d50,0,.6,0,.5,.036,.5).rotation.y=pi/4
 for(let a=0;a<5;a++){let angle=rand()*6.28;ball(u,a%2?0x669936:0x397533,.37*Math.cos(angle),.584,.37*Math.sin(angle),.125,.065,.185).rotation.y=angle}
 continue}
 box(u,[0xd3ab70,0xe9c688,0xd7b37a,0xe0b87d][Math.floor(rand()*4)],0,-.17,0,.986,.34,.986,.072)
 for(let j=0;j<3;j++)ball(u,0xb08a5a,rand()*.78-.39,.001,rand()*.78-.39,.037,.006,.02)
 if(c==='B'){for(let j=0;j<4;j++)box(u,0x4b2e20,j%2*.1,.01,j*.24-.36,.048,.024,.285,0).rotation.y=j%2?-.46:.46}
 let obj=group(root,x,0,z)
 if(c==='F')blossom(obj,p)
 if(c==='H'){let sh=group(obj);let shape=new T.Shape();shape.moveTo(-.31,.2);shape.lineTo(0,.32);shape.lineTo(.31,.2);shape.quadraticCurveTo(.34,-.16,0,-.37);shape.quadraticCurveTo(-.34,-.16,-.31,.2)
 let shapeG=geom('shield',()=>new T.ExtrudeGeometry(shape,{depth:.045,bevelThickness:.018,bevelSize:.02,bevelSegments:2}))
 mesh(sh,shapeG,gold,0,0,0);mesh(sh,shapeG,0x007ed7,0,0,.04).scale.set(.8,.8,1);box(sh,teal,0,0,.12,.16,.16,.06).rotation.z=.785;sh.rotation.x=-1;items.push({p,sh});hoop(u,teal,.03,.38)}
 if(c==='P'){box(u,0x754622,0,.018,0,.62,.06,.62).rotation.y=.785;box(u,gold,0,.06,0,.5,.06,.5).rotation.y=.785;box(u,0x914500,0,.09,0,.29,.032,.29).rotation.y=.785}
 if(c==='D'){doors.push(obj);box(obj,0x265655,0,.3,0,.97,.72,.97);for(let j=-1;j<2;j++)box(obj,gold,j*.26,.67,0,.14,.07,.93)}
 if(c==='T'){spikes.push(obj);box(u,0x783c39,0,.005,0,.83,.03,.83);for(let j=0;j<9;j++)cone(obj,red,j%3*.24-.24,.2,Math.floor(j/3)*.24-.24,.116,.42)}
 if(c==='E'){portal=obj;hoop(obj,gold,.07,.46,.056);ball(obj,0x00747b,0,.07,0,.436,.06,.436);for(let j=0;j<3;j++)hoop(obj,teal,.135+j*.035,.35-j*.11,.03)
 for(let k of [-1,1]){box(u,0x145651,k*.409,.34,-.315,.17,.72,.26);box(u,gold,k*.409,.68,-.316,.223,.126,.28)}
 box(u,gold,0,.78,-.32,1.09,.164,.3);box(u,teal,0,.84,-.23,.21,.21,.12).rotation.z=.785}
 }
 for(let k of [-1,1])for(let i=0;i<n;i++)for(let axis of [0,1]){let l=i-(n-1)/2,w=k*(n/2+.1);box(map,0x99703e,axis?l:w,-.08,axis?w:l,axis?.98:.19,.33,axis?.19:.98)}
 batch(map)
 for(let path of s.paths){let sn=group(root)
 for(let j=0;j<9;j++)ball(sn,j%2?0x87208b:0xbb46a0,Math.sin(j*.68)*.22,.11,.29-j*.072,.14-j*.006,.12,.124)
 ball(sn,0x91279c,.13,.245,.21,.203,.18,.22);for(let k of [-1,1])ball(sn,0xffec72,.13+k*.09,.36,.33,.047)
 snakes.push({sn,mark:hoop(group(root),0xb12674,.047,.31,.044)})}
 }
 function xz(i){return [i%n-(n-1)/2,Math.floor(i/n)-(n-1)/2]}
 function fit(){width=innerWidth;height=innerHeight;if(gl)renderer.setSize(width,height,false);else{cv.width=width*2;cv.height=height*2;g.scale(2,2)}}
 function perspective(x,z){
 let portrait=width<=height,short=height<=570&&!portrait
 let h=portrait?Math.min(width*.924,(height*.68-48)/.89):Math.min((height-(short?49:112))/.91,width*(short?.57:.72)),a=h/(n+.55)
 let scale=a*(1+zoom),cy=portrait?height*.43:height*.5+(short?14:10)
 let half=width/scale/2,above=cy/scale
 camera.left=-half;camera.right=half;camera.top=above;camera.bottom=above-height/scale
 let tx=x*zoom/(1+zoom),tz=z*zoom/(1+zoom),ang=.43+zoom*.27
 camera.position.set(tx,30*Math.cos(ang),tz+30*Math.sin(ang));camera.lookAt(tx,0,tz);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 size=scale*.91;ox=width/2-tx*size;oy=cy-tz*size
 }
 function paint(){
 frame=requestAnimationFrame(paint);now=performance.now();let t=now*.001,dt=Math.min(.09,(now-last)/1000);last=now
 if(width!==innerWidth||height!==innerHeight)fit()
 if(gl&&flee){escapeFrame((now-flee)/1000);renderer.render(scene,camera);return}
 let elapsed=now-startTime,progress=anim?clamp(elapsed/320):1,u=ease(progress),from=xz(anim?anim.old:s.pos),dest=xz(s.pos),x=from[0]+(dest[0]-from[0])*u,z=from[1]+(dest[1]-from[1])*u
 let lose=anim?.event==='lost'?clamp((elapsed-320)/850):0
 let target=low||wide||!anim?0:Math.min(.6,n*.048)*(1-ease(clamp((elapsed-1150)/850)))
 zoom+=(target-zoom)*(1-Math.exp(-dt*5.2))
 perspective(x,z)
 if(!gl){flat(x,z,lose,progress);return}
 hero.position.set(x,.04+Math.sin(progress*pi)*.107+Math.sin(lose*pi)*.6,z)
 hero.scale.setScalar((1-ease(lose))*(n>10?1.09:1))
 if(lose)hero.rotation.y=lose*10
 head.position.y=.95+.012*Math.sin(3*t)
 limbs.forEach((b,j)=>b.rotation.x=(j===0||j===3?1:-1)*Math.sin(progress*2*pi)*.85)
 aura.visible=s.shields>0;ring.scale.setScalar(1+.055*Math.sin(t*5))
 for(let a of plants){
 let open=s.open.has(a.i)?(anim?.p===a.i&&anim.event==='flower'?ease(clamp((elapsed-120)/420)):1):0;let snap=lose&&a.i===s.pos?ease(clamp((lose-.55)*2.65)):0
 a.petals.forEach((b,j)=>b.rotation.x=.1+open*(1.21+.047*Math.sin(t*4+j*.4))-snap*1.35)
 a.ring.visible=open>.5;a.t.scale.setScalar(1+snap*.29)
 }
 for(let {p,sh} of items){sh.visible=!s.taken.has(p);sh.position.y=.35+.053*Math.sin(t*3);sh.rotation.y=.28*Math.sin(2*t)}
 portal.scale.setScalar(.97+.05*Math.sin(3*t))
 for(let p of s.holes)tiles[p].position.y=anim?.old===p?-2*u:-2
 for(let d of doors)if(s.door)d.position.y=Math.max(-1,d.position.y-dt*1.7)
 for(let o of spikes)o.position.y=s.turn%2?0:-.34
 snakes.forEach(({sn,mark},i)=>{let [a,b]=xz(snake(s,i,Math.max(0,s.turn-1))),[c,d]=xz(snake(s,i)),[e,f]=xz(snake(s,i,s.turn+1));sn.position.set(a+(c-a)*u,.02,b+(d-b)*u);sn.rotation.y=Math.atan2(e-c,f-d)+.14*Math.sin(t*3);mark.position.set(e,.04,f)})
 for(let b of bursts){let age=(now-b.time)/560;b.o.visible=age<1;b.o.position.set(b.x+Math.cos(b.a)*age*.8,Math.sin(age*pi)*.6+.1,b.z+Math.sin(b.a)*age*.8)}
 renderer.render(scene,camera)
 }
 function escape(){
 flee=performance.now();if(!gl)return
 for(let child of root.children)child.visible=child===hero
 endgroup=group(root);rocks=[];hero.rotation.y=0;head.rotation.x=-.14;hero.scale.setScalar(1);ring.visible=aura.visible=false
 for(let j=0;j<23;j++){let z=4-j;for(let i=-2;i<=2;i++)box(endgroup,0xc09261,i,-.15,z,.985,.3,.985)
 for(let k of [-1,1]){box(endgroup,0x324e41,k*2.85,1.5,z,.9,3.8,1)
 if(j%3===0){box(endgroup,0x89663a,k*2.35,1.7,z,.6,3.6,.6);box(endgroup,gold,k*2.35,2.8,z,.71,.24,.71);ball(endgroup,0xff8521,k*2,1.8,z,.11,.23,.11)}
 }}
 batch(endgroup)
 for(let i=0;i<100;i++){let obj=box(root,i%2?0x364739:0x856445,Math.random()*5-2.5,6,0,.68,.76,.83);obj.scale.setScalar(.5+Math.random());rocks.push({obj,start:Math.random()*3.8})}
 }
 function escapeFrame(t){
 let z=-14+t*4.6,jump=clamp((t-3.15)/.95)
 hero.position.set(0,.06+.09*Math.abs(Math.sin(t*11))+1.1*Math.sin(pi*jump),z)
 limbs.forEach((b,j)=>b.rotation.x=(j===0||j===3?1:-1)*Math.sin(t*11)*.98)
 for(let {obj,start} of rocks){let d=Math.max(0,t-start);obj.position.z=-16+start*4.6;obj.position.y=Math.max(.4,6-12*d*d);obj.rotation.set(d*2,d,1)}
 camera.left=-2.2*width/height;camera.right=-camera.left;camera.top=2.2;camera.bottom=-2.2
 camera.position.set(low?0:.043*Math.sin(t*65),2.3,z+4.4);camera.lookAt(0,1,z);camera.updateProjectionMatrix()
 cv.style.filter='brightness('+(1+clamp((t-3.8)*2)*3)+')'
 }
 function flat(x,z,lose,progress){
 let w=size;g.clearRect(0,0,width,height);g.textAlign='center';g.textBaseline='middle'
 function gradient(a,b){let q=g.createLinearGradient(0,-.45,0,.45);q.addColorStop(0,a);q.addColorStop(1,b);return q}
 function block(x,y,r,h,fill,b=.1){g.fillStyle=fill;g.beginPath();g.roundRect(x,y,r,h,b);g.fill()}
 function oval(x,y,r,h,col,rot=0){g.beginPath();g.ellipse(x,y,r,h,rot,0,2*pi);g.fillStyle=col;g.fill()}
 function gem(r,col){g.save();g.rotate(pi/4);block(-r,-r,r*2,r*2,col,.03);g.restore()}
 function flower(i){
 let a=s.open.has(i)?(anim?.p===i&&anim.event==='flower'?ease(clamp((now-startTime-80)/430)):1):0
 if(i===s.pos)a*=1-ease(clamp((lose-.5)*2))
 for(let j=0;j<6;j++){g.rotate(pi/3);oval(0,.27,.112,.22,'#245018');oval(-.02,.25,.082,.195,'#78bb34',.25)}
 for(let j=0;j<6;j++){g.rotate(pi/3);oval(0,.11+.185*a,.14,.16,'#a01238');oval(0,.105+.18*a,.122,.152,j%2?'#ff3e53':'#f76551');oval(0,.187+.18*a,.08,.04,'#ffb44c')}
 oval(0,0,.082+.12*a,.082+.12*a,a>.6?'#5c0d26':'#ffce46')
 if(a>.6)for(let j=0;j<9;j++){g.rotate(2*pi/9);g.fillStyle='#ffedde';g.beginPath();g.moveTo(-.04,.195);g.lineTo(.039,.195);g.lineTo(0,.11);g.fill()}
 }
 for(let i=0;i<n*n;i++){
 let [j,k]=xz(i),c=s.map[i],l=ox+j*w,h=oy+k*w
 if(flee&&now-flee>(n/2-k)*190)h+=Math.pow((now-flee-(n/2-k)*190)/30,2)
 let wall=c==='#'||(c==='D'&&!s.door)
 g.save();g.translate(l,h);g.scale(w,w)
 block(-.50,-.50,1,1,'#203125',.01)
 if(wall){
 block(-.487,-.49,.97,.95,gradient('#688471','#193936'))
 block(-.45,-.48,.9,.81,gradient('#456854','#234641'))
 gem(.26,'#1b3932');gem(.19,'#61805b')
 g.rotate(i*2.7);for(let j=0;j<5;j++)oval(.26+j*.015,-.24+j*.1,.074,.126,j%2?'#559334':'#89af43',j*.64)
 }else if(!s.holes.has(i)){
 block(-.485,-.49,.97,.96,'#916743')
 block(-.48,-.484,.956,.9,gradient('#ffdf9a','#c9a065'))
 block(-.438,-.43,.876,.79,gradient(i%2?'#ebc488':'#e2bb7d','#d5a866'))
 for(let j=0;j<6;j++)oval(Math.sin(i+j*17)*.37,Math.sin(i*3+j*13)*.37,.018,.012,'#76532e4a')
 }else block(-.48,-.48,.96,.96,'#0d1414')
 if(c==='F')flower(i)
 if(c==='H'&&!s.taken.has(i)){g.translate(0,.04*Math.sin(now*.003));for(let col of ['#6b4218','#ffc55e','#1477bb','#17c4ee']){g.fillStyle=col;g.beginPath();g.moveTo(-.355,-.255);g.lineTo(0,-.386);g.lineTo(.355,-.255);g.quadraticCurveTo(.375,.245,0,.428);g.quadraticCurveTo(-.375,.245,-.355,-.255);g.fill();g.scale(.86,.86)}gem(.15,'#fdfed1')}
 if(c==='E'){oval(0,0,.46,.46,'#82501b');oval(0,0,.43,.43,'#ffd979');oval(0,0,.37,.37,'#008377');g.rotate(now*.002);for(let j=0;j<4;j++){g.rotate(1.57);oval(.22,0,.066,.15,'#38ffe6',.4)}oval(0,0,.124,.124,'#aefff5')}
 if(c==='P'){gem(.33,'#855421');gem(.27,'#ffbf05');gem(.14,'#fff093')}
 if(c==='D'&&!s.door)for(let j=-1;j<2;j++)block(j*.25-.072,-.45,.144,.9,'#ffbd34',.03)
 if(c==='B'&&!s.holes.has(i)){g.lineWidth=.055;g.strokeStyle='#462819';g.beginPath();g.moveTo(-.17,-.49);g.lineTo(.12,-.2);g.lineTo(-.1,.14);g.lineTo(.17,.48);g.stroke()}
 if(c==='T')for(let j=0;j<9;j++)oval(j%3*.25-.25,Math.floor(j/3)*.25-.25,.105,.105,s.turn%2?'#e82c1e':'#672b28')
 g.restore()
 }
 s.paths.forEach((p,i)=>{for(let j of [1,0]){let [x,y]=xz(snake(s,i,s.turn+j));g.save();g.translate(ox+x*w,oy+y*w);g.scale(w,w);if(j){g.lineWidth=.06;g.strokeStyle='#882783';g.beginPath();g.arc(0,0,.31,0,2*pi);g.stroke()}else{for(let k=0;k<11;k++)oval(.18*Math.sin(k*.7),.26-.06*k,.159-k*.008,.14-k*.008,k%2?'#ad3398':'#702e70');oval(0,.16,.22,.21,'#aa38a0');for(let k of [-1,1])oval(.091*k,.215,.041,.046,'#ffe889')}g.restore()}})
 g.save();g.translate(ox+x*w,oy+z*w-Math.sin(progress*Math.PI)*w*.15+(flee?(now-flee)*.17:0))
 g.rotate(lose*9);g.scale(1-lose,1-lose);g.strokeStyle=s.shields?'#fed158':'#00f9e3';g.lineWidth=.07*w;g.beginPath();g.arc(0,0,w*.45,0,2*Math.PI);g.stroke();g.clip();if(face.naturalWidth){let f=face.naturalWidth/2;g.drawImage(face,girl?0:f,.15*f,f,f,-.46*w,-.46*w,.92*w,.92*w)}else g.fillText('★',0,0);g.restore()
 }

 function stop(){cancelAnimationFrame(frame);if(root){root.traverse(o=>{if(o.isInstancedMesh)o.dispose()});scene.remove(root);root=null}cv.style.filter=''}
 return {stop,start(state,female){stop();s=state;n=s.n;girl=female;root=group(scene);anim=null;flee=zoom=0;wide=false;fit();if(gl){build();character()}last=startTime=performance.now();paint()},
 move(a){anim=a;startTime=performance.now();if(!gl)return;if(a.p!==a.old)hero.rotation.y=Math.atan2(a.p%n-a.old%n,Math.floor(a.p/n)-Math.floor(a.old/n))
 bursts.forEach(b=>b.o.removeFromParent());bursts=[]
 if(a.event==='protect'||a.event==='shield')for(let j=0;j<20;j++){let [x,z]=xz(a.p);bursts.push({o:ball(root,j%2?teal:gold,0,0,0,.052),a:j*pi/10,x,z,time:startTime+190})}},
 pick(x,y){let p;if(gl){ray.setFromCamera(new T.Vector2(x/width*2-1,1-y/height*2),camera);p=ray.ray.intersectPlane(floor,new T.Vector3())}else p={x:(x-ox)/size,z:(y-oy)/size};let i=Math.floor(p.x+n/2),j=Math.floor(p.z+n/2);return i<0||i>=n||j<0||j>=n?-100:i+j*n},map(v){wide=v},escape}
}
