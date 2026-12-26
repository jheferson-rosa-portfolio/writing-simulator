const canvas=document.querySelector('#hands'),c=canvas.getContext('2d')
let action='',start=0
export function gesture(type){
 if(action)return
 action=type;start=performance.now()
}
for(const id of ['drink','smoke'])document.getElementById(id).onclick=()=>gesture(id)
function draw(path,color,stroke='#161526',width=2){
 const p=new Path2D(path)
 if(color){c.fillStyle=color;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
const sheet=new Image()
sheet.src='typing.webp'
function typing(side,time,active){
 if(!sheet.naturalWidth)return
 const w=sheet.naturalWidth/2,h=sheet.naturalHeight/2
 const beat=active?(Math.floor(time/105)+(side>0?1:0))%2:0
 c.drawImage(sheet,side<0?0:w,beat*h,w,h-2,side<0?290:600,552+beat*6,310,207)
}
const ritual=new Image()
ritual.src='ritual.webp'
export const gestureId=()=>action==='drink'?1:action==='smoke'?2:0
function barHand(t,smoke){
 if(!ritual.naturalWidth)return
 const lift=Math.min(1,Math.sin(Math.PI*Math.round(t*36)/36)*1.35)
 const x=smoke?.446:0,w=smoke?.554:.435
 const height=510,width=height*w*ritual.width/ritual.height
 c.save()
 if(smoke){c.translate(1200,0);c.scale(-1,1)}
 c.translate(920-295*lift,700-457*lift)
 c.rotate(-lift*(smoke?.13:.21))
 c.drawImage(ritual,x*ritual.width,0,w*ritual.width,ritual.height,0,0,width,height)
 if(smoke){
 c.translate(width*.048,height*.234)
 const frame=Math.floor(t*32)
 c.rotate(.13*lift)
 c.globalAlpha=.68*lift
 const glow=c.createRadialGradient(0,0,0,0,0,14)
 glow.addColorStop(0,'#ffed93');glow.addColorStop(1,'#ff481100')
 c.fillStyle=glow;c.fillRect(-14,-14,28,28)
 for(let i=0;i<2;i++){
 c.save()
 c.scale((i?-1:1)*(.72+.24*Math.sin(frame*.4+i)),1+i*.22)
 c.rotate(Math.sin(frame*.24+i)*.11)
 const mist=c.createLinearGradient(0,0,0,-230)
 mist.addColorStop(0,'#fff4daaa');mist.addColorStop(.45,'#cad6f38a');mist.addColorStop(1,'#88aacc00')
 draw('M0 0 C-8 -30 35 -47 9 -81 C-36 -123 -14 -147 21 -172 Q60 -208 -3 -244 Q77 -214 33 -166 C12 -145 -29 -136 21 -85 C46 -54 -3 -20 0 0Z',mist,null)
 c.restore()
 }
 }
 c.restore()
}
export function animateHands(now,writing,typed,atBar,external){
 if(!atBar||now-start>3200)action=''
 canvas.hidden=external||(!writing&&!action)
 if(canvas.hidden)return
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
 c.resetTransform();c.clearRect(0,0,innerWidth,innerHeight)
 const k=Math.min(innerWidth/970,innerHeight/675)
 c.translate(innerWidth/2-600*k,innerHeight-675*k);c.scale(k,k)
 if(writing)for(const side of [-1,1])typing(side,now,now-typed<380)
 else barHand(Math.max(0,(now-start)/3200),action==='smoke')
}
