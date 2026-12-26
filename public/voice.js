import {avatar,scene,seats,selection} from './world.js'
const $=id=>document.getElementById(id)
export function connectRoom(position,denied){
 const room=$('room'),mic=$('mic'),peers=new Map()
 let source,id,token,url,stream,timer
 function notify(msg){$('notice').textContent=msg;$('notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,4000)}
 function post(data){if(id)fetch('/send'+url,{method:'POST',body:JSON.stringify({id,token,...data})}).catch(()=>notify('Conexão interrompida'))}
 function names(){$('people').textContent=[...peers.values()].map(p=>p.name+(p.pc.connectionState==='connected'?' ♪':'')).join(' · ')}
 function remove(key){
 const p=peers.get(key);if(!p)return
 p.pc.close();p.audio.srcObject=null;p.body.userData.release();scene.remove(p.body);peers.delete(key);names()
 }
 function reset(){
 source?.close();id=null
 for(const key of peers.keys())remove(key)
 stream?.getTracks().forEach(t=>t.stop());stream=null
 mic.hidden=$('copy').hidden=$('leave').hidden=true
 $('cast').hidden=false; $('join').hidden=$('nickname').hidden=false;mic.textContent='Ativar voz'
 }
 async function add({id:key,name,state},offer){
 const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
 const audio=new Audio(),body=avatar(),sender=offer?pc.addTransceiver('audio',{direction:'sendrecv'}).sender:null
 const p={name,state,body,audio,pc,sender,pending:[]};peers.set(key,p);names()
 body.visible=false
 pc.onconnectionstatechange=()=>{names();if(pc.connectionState==='failed')notify('Voz indisponível nesta rede')}
 pc.ontrack=e=>{audio.srcObject=new MediaStream([e.track]);audio.play().catch(()=>notify('Clique para ouvir a sala'))}
 pc.onicecandidate=e=>{if(e.candidate)post({to:key,signal:{candidate:e.candidate}})}
 if(stream&&sender)await sender.replaceTrack(stream.getAudioTracks()[0])
 if(offer){await pc.setLocalDescription(await pc.createOffer());post({to:key,signal:{desc:pc.localDescription}})}
 }
 async function receive(e){
 const m=JSON.parse(e.data)
 if(m.busy){denied();notify('Este computador já está ocupado');return}
 if(m.token){
 id=m.id;token=m.token
 for(const peer of m.peers)add(peer,true)
 $('copy').hidden=$('leave').hidden=mic.hidden=false
 $('cast').hidden=true; $('join').hidden=$('nickname').hidden=true;room.close();notify('Na sala · microfone desligado');return
 }
 if(m.left)return remove(m.id)
 if(m.name)return add(m,false)
 const p=peers.get(m.id);if(!p)return
 if(m.state){p.state=m.state;return}
 const {pc,pending}=p,s=m.signal
 if(s.desc){
 await pc.setRemoteDescription(s.desc)
 for(const c of pending.splice(0))await pc.addIceCandidate(c)
 if(s.desc.type==='offer'){const transceiver=pc.getTransceivers()[0];transceiver.direction='sendrecv';p.sender=transceiver.sender;if(stream)await p.sender?.replaceTrack(stream.getAudioTracks()[0]);await pc.setLocalDescription(await pc.createAnswer());post({to:m.id,signal:{desc:pc.localDescription}})}
 }else if(pc.remoteDescription)await pc.addIceCandidate(s.candidate)
 else pending.push(s.candidate)
 }
 $('invite').onclick=()=>{document.exitPointerLock?.();room.showModal()}
 if(/^#[a-f0-9-]{36}$/.test(location.hash))room.showModal()
 $('join').onclick=()=>{
 if(!location.hash)location.hash=crypto.randomUUID()
 url='?room='+location.hash.slice(1)
 source?.close();source=new EventSource('/events'+url+'&name='+encodeURIComponent($('nickname').value.trim()||selection.name))
 source.onmessage=e=>receive(e).catch(()=>notify('Erro ao conectar a voz'))
 source.onerror=()=>{reset();$('description').textContent='Sala cheia ou desconectada. Tente novamente.';if(!room.open)room.showModal()}
 }
 $('copy').onclick=()=>navigator.clipboard.writeText(location.href).then(()=>notify('Convite copiado')).catch(()=>prompt('Copie o link',location.href))
 $('leave').onclick=()=>{reset();location.hash='';room.close()}
 mic.onclick=async()=>{
 mic.disabled=true
 try{
 if(!stream){
 const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
 if(!id){input.getTracks().forEach(t=>t.stop());return}
 stream=input
 for(const p of peers.values())await p.sender?.replaceTrack(stream.getAudioTracks()[0])
 }else{const t=stream.getAudioTracks()[0];t.enabled=!t.enabled}
 mic.textContent=stream.getAudioTracks()[0].enabled?'Silenciar':'Ativar voz'
 }catch{notify('Permita o microfone em HTTPS ou localhost')}finally{mic.disabled=false}
 }
 addEventListener('click',()=>{for(const p of peers.values())if(p.audio.paused&&p.audio.srcObject)p.audio.play().catch(()=>{})})
 setInterval(()=>{
 if(!id)return
 const local=position();post({state:local})
 for(const {state,body} of peers.values())if(state){
 const [x,z,y,w,t,h,gesture,character,walking]=state,seat=seats[w-1]
 body.visible=!local[3]
 body.position.set(seat?seat.x:x,seat?0:h,seat?seat.s*1.53:z)
 body.userData.pose(seat?(seat.s===1?0:Math.PI):y,!!seat,!!t,gesture,character,walking)
 }
 },100)
 return n=>n>0&&Array.from(peers.values()).some(p=>p.state?.[3]===n)
}
