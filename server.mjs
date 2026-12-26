import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
const rooms=new Map()
function send(room,data,to){
 for(const [id,p] of room) if(!to||id===to)p.res.write('data: '+JSON.stringify(data)+'\n\n')
}
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const key=url.searchParams.get('room')
 const fail=()=>res.writeHead(404).end()
 try{
 if(url.pathname==='/events'||url.pathname==='/send'){
  if(!/^[a-f0-9-]{36}$/.test(key||''))return fail()
  const room=rooms.get(key)||new Map()
  if(req.method==='GET'&&url.pathname==='/events'){
   if(room.size>=4)return res.writeHead(204).end()
   rooms.set(key,room)
   const id=randomUUID(),token=randomUUID(),name=(url.searchParams.get('name')||'Autor').slice(0,24)
   res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store','X-Accel-Buffering':'no'})
   res.write('data: '+JSON.stringify({id,token,peers:[...room].map(([id,p])=>({id,name:p.name,state:p.state}))})+'\n\n')
   send(room,{id,name})
   room.set(id,{res,token,name})
   const ping=setInterval(()=>res.write(': ping\n\n'),12000)
   res.on('close',()=>{clearInterval(ping);room.delete(id);send(room,{id,left:true});if(!room.size)rooms.delete(key)})
   return
  }
  if(req.method!=='POST')return fail()
  let body=''
  req.setEncoding('utf8')
  for await(const chunk of req){body+=chunk;if(body.length>32000)return fail()}
  const {id,token,to,signal,state}=JSON.parse(body),p=room.get(id)
  if(!p||p.token!==token)return fail()
  if(signal&&room.has(to))send(room,{id,signal},to)
  if(Array.isArray(state)&&[6,7,9].includes(state.length)&&state.every(Number.isFinite)){
   if(!Number.isInteger(state[3])||state[3]<0||state[3]>4)return fail()
   if(state[3]&&[...room.values()].some(q=>p!==q&&q.state?.[3]===state[3])){
    send(room,{busy:true},id)
    return res.writeHead(204).end()
   }
   p.state=state
   for(const other of room.keys())if(other!==id)send(room,{id,state},other)
  }
  return res.writeHead(204).end()
 }
 const file=url.pathname==='/'?'index.html':url.pathname.slice(1)
 if(!/^(index.html|(author|shelf|typing|ritual|poses|skyline|lounge|terminal|mina|ren|aya|studio|surfaces|props|walk|gallery|stride)\.webp|[a-z]+\.js|style.css|audio\/noite\.wav|audio\/[a-z_0-9]+\.mp3)$/.test(file))return fail()
 const bytes=await readFile(new URL('./public/'+file,import.meta.url))
 res.writeHead(200,{'Content-Type':({'html':'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',wav:'audio/wav',mp3:'audio/mpeg'})[file.split('.').pop()],'Referrer-Policy':'no-referrer'}).end(bytes)
 }catch{fail()}
}).listen(Number(process.env.PORT||8787),process.env.HOST||'127.0.0.1')
