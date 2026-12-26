import {scene,cam,renderer,display,seats,night,avatar,selection} from './world.js'
import {connectRoom} from './voice.js'
import {gesture,animateHands,gestureId} from './hands.js'
const $=id=>document.getElementById(id)
const paper=$('paper'),editor=$('editor'),canvas=renderer.domElement
let station=0, target=-1, height=0
const keyFor=i=>i===0?'atelier-v1':'atelier-desk-'+(i+1)
const libraries=seats.map((_,i)=>JSON.parse(localStorage.getItem(keyFor(i))||'null')||({p:0,projects:[{name:'Meu livro',i:0,chapters:[{name:'Capítulo 1',text:''}]}]}
))
libraries.forEach((lib,i)=>{
 const book=lib.projects[lib.p],c=book.chapters[book.i]
 display(c.name,c.text,i)
})
let db=libraries[0]
const project=()=>db.projects[db.p],chapter=()=>project().chapters[project().i]
function save(){
 chapter().text=paper.value
 $('count').textContent=(paper.value.match(/\S+/g)||[]).length+' palavras'
 display(chapter().name,paper.value,station)
 try{localStorage.setItem(keyFor(station),JSON.stringify(db));$('statusText').textContent='Salvo localmente'}catch{$('statusText').textContent='Falha ao salvar! Baixe o texto.'}
}
function load(){
 $('chapters').replaceChildren(...project().chapters.map((c,i)=>new Option(c.name,i)))
 $('chapters').selectedIndex=project().i
 paper.value=chapter().text;save();if(!editor.hidden)paper.focus()
}
load()
$('chapters').onchange=e=>{project().i=e.target.selectedIndex;load()}
$('add').onclick=()=>{
 const p=project(),name=prompt('Nome do capítulo','Capítulo '+(p.chapters.length+1))
 if(name?.trim()){p.i=p.chapters.push({name,text:''})-1;load()}
}
$('library').onclick=()=>{
 $('list').replaceChildren(...db.projects.map((p,i)=>{
 const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>{db.p=i;$('books').close();load()};return b
 }))
 $('books').showModal()
}
$('newBook').onclick=()=>{
 const name=prompt('Nome do projeto')
 if(name?.trim()){db.p=db.projects.push({name,i:0,chapters:[{name:'Capítulo 1',text:''}]})-1;$('books').close();load()}
}
$('download').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([paper.value],{type:'text/plain'}));a.download=chapter().name+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const music=new Audio('audio/noite.wav')
music.loop=true;music.volume=.16
let enabled=localStorage.getItem('atelier-music')!=='off'
function updateMusic(){
 $('music').textContent=enabled?'♫ Música ligada':'♫ Música desligada'
 $('music').setAttribute('aria-pressed',enabled)
 if(!enabled)music.pause()
}
updateMusic()
function startMusic(){if(enabled&&music.paused)music.play().catch(()=>{})}
for(const event of ['pointerdown','keydown'])addEventListener(event,startMusic)
$('music').onclick=()=>{
 enabled=!enabled;localStorage.setItem('atelier-music',enabled?'on':'off')
 updateMusic();startMusic();if(writing)paper.focus()
}
function play(file){const a=new Audio('audio/'+file+'.mp3');a.volume=.045;a.play().catch(()=>{})}
let last=0
paper.oninput=e=>{
 save()
 const key=(last+1+Math.floor(Math.random()*4))%5;last=key
 play(e.data===' '?'space_press':'key_press_0'+(key+1))
}
let x=0,z=5.55,yaw=0,pitch=.065,writing=false,blend=0,near=true,keys={}
const self=avatar()
let external=0,walking=false
self.visible=false
const occupied=connectRoom(()=>[x,z,yaw,writing?station+1:0,performance.now()-typed<700?1:0,height,gestureId(),selection.id,+walking],()=>{if(writing)stand()})
let typed=-1000
paper.addEventListener('input',()=>typed=performance.now())
let atBar=false
function sit(){
 if(atBar){gesture('drink');return}
 if(!near||writing||target<0||occupied(target+1))return
 external=0;station=target;db=libraries[station];load()
 document.exitPointerLock?.();keys={};writing=true
}
function stand(){
 chapter().view=[paper.selectionStart,paper.selectionEnd,paper.scrollTop]
 save()
 writing=false;$('focusBtn').textContent="⛶ Foco";editor.hidden=true;editor.classList.remove('focus');paper.blur();lock()
}
function lock(){canvas.requestPointerLock?.()?.catch(()=>{})}
function focusMode(){editor.classList.toggle('focus');$('focusBtn').textContent=editor.classList.contains('focus')?'Ver monitor':'⛶ Foco';paper.focus()}
$('focusBtn').onclick=focusMode;$('exitBtn').onclick=stand;$('action').onclick=sit
canvas.onclick=()=>{if(!writing)lock()}
onmousemove=e=>{
 if(writing||document.querySelector("dialog[open]")||!(document.pointerLockElement||e.buttons===1))return
 yaw-=e.movementX*.0025;pitch=Math.max(-1.48,Math.min(1.48,pitch-e.movementY*.0025))
}
onblur=()=>keys={}
onkeyup=e=>delete keys[e.code]
onkeydown=e=>{
 if(document.querySelector('dialog[open]'))return
 if(writing){
 if(e.key==='Escape'){e.preventDefault();stand()}
 if(e.key==='F11'||(e.ctrlKey&&e.key==='Enter')){e.preventDefault();focusMode()}
 if(e.key==='Tab'&&e.target===paper){e.preventDefault();document.execCommand('insertText',false,'    ')}
 return
 }
 if(atBar&&!e.repeat&&e.code==='KeyF')gesture('smoke')
 if(e.code==='KeyV'&&!e.repeat)external=(external+1)%3
 keys[e.code]=true
 if(e.code==='KeyE'&&!e.repeat)sit()
}
let before=performance.now()
function frame(now){
 const dt=Math.max(0,Math.min(.05,(now-before)/1000));before=now
 const oldX=x,oldZ=z
 if(!writing&&!document.querySelector('dialog[open]')){
 const f=(+!!keys.KeyW-!!keys.KeyS)*dt*2,r=(+!!keys.KeyD-!!keys.KeyA)*dt*2
 const free=(a,b)=>{
 if(height<.1&&a< -4.35&&Math.abs(b)<2.52)return false
 if(Math.abs(a)>6.21||Math.abs(b)>6.05)return false
 if(height>2.85&&b<=-3){
 return !(b< -4.33&&b> -5.59&&[-4,0,3].some(v=>Math.abs(a-v)<1.03))
 }
 if(height>=3&&b> -3&&a<4.29)return false
 if(a>=4.29&&a<=6.1&&b<=3&&b>=-3)return Math.abs(height-(3-b)/2)<.19
 if(height>.12||a>3.93&&b<3&&b> -3.2)return false
 return !(Math.abs(a)<2.86&&Math.abs(b)<1.32)&&!(Math.abs(Math.abs(a)-1.29)<.52&&Math.abs(b)<2.1)
 }
 const nx=x+Math.cos(yaw)*r-Math.sin(yaw)*f,nz=z-Math.cos(yaw)*f-Math.sin(yaw)*r
 if(free(nx,z))x=nx
 if(free(x,nz))z=nz
 if(x>=4.29&&x<=6.1&&z<=3&&z>=-3)height=(3-z)/2
 else if(z<=-3&&height>2.8)height=3
 else if(z>=3)height=0
 }
 walking=x!==oldX||z!==oldZ
 let best=Infinity;target=-1
 seats.forEach(({x:sx,z:sz,s},i)=>{
 const dist=Math.hypot(x-sx,z-sz)
 const angle=yaw-Math.atan2(x-sx,z-sz)
 const aim=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))
 if(height===0&&dist<3.2&&z*s>.65&&aim<.49&&Math.abs(pitch+Math.atan2(.403,dist))<.55&&aim<best){target=i;best=aim}
 })
 atBar=!writing&&height===0&&x< -3.18&&Math.abs(z)<2.65
 $('bar').hidden=!atBar
 near=target>=0&&!atBar
 const label=occupied(target+1)&&near?'Ocupado · 0'+(target+1):'Sentar e escrever · 0'+(target+1)
 if($('action').lastChild.textContent.trim()!==label)$('action').lastChild.textContent=' '+label
 $('action').hidden=writing||!near;$('dot').hidden=writing||Boolean(external);document.querySelector('footer').hidden=writing
 blend=Math.max(0,Math.min(1,blend+(writing?1:-1)*dt*2.25))
 const b=blend*blend*(3-2*blend)
 const distance=Math.max(.91,.57/cam.aspect)
 const seat=seats[station],turn=seat.s===1?0:Math.PI
 cam.position.set(x*(1-b)+seat.x*b,(1.6+height)*(1-b)+1.23*b,z*(1-b)+seat.s*(.51+distance)*b)
 cam.rotation.set(pitch*(1-b),turn+Math.atan2(Math.sin(yaw-turn),Math.cos(yaw-turn))*(1-b),0,'YXZ')
 if(writing&&blend===1){
 const scale=innerHeight/(2*distance*Math.tan(29*Math.PI/180))
 Object.assign(editor.style,{left:(innerWidth-.856*scale)/2+'px',top:(innerHeight-.505*scale)/2-.068*scale+'px',width:.856*scale+'px',height:.505*scale+'px'})
 if(editor.hidden){
 editor.hidden=false;paper.focus()
 const [a,end,top]=chapter().view||[paper.value.length,paper.value.length,0]
 paper.setSelectionRange(a,end);paper.scrollTop=top
 }
 }
 self.visible=Boolean(external)
 if(external){
 const angle=yaw+(external===1?Math.PI:0)
 const distance=Math.min(2.5, (6.32-Math.sign(Math.sin(angle))*x)/(Math.abs(Math.sin(angle))||.001),(6.28-Math.sign(Math.cos(angle))*z)/(Math.abs(Math.cos(angle))||.001))
 cam.position.set(x+Math.sin(angle)*distance,1.72+height,z+Math.cos(angle)*distance)
 cam.lookAt(x,height+1,z)
 self.position.set(x,height,z)
 self.userData.pose(yaw,false,false,gestureId(),selection.id,walking)
 }
 night(now)
 animateHands(now,writing&&blend===1&&!editor.classList.contains('focus'),typed,atBar,external)
 if(!editor.classList.contains('focus'))renderer.render(scene,cam)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
