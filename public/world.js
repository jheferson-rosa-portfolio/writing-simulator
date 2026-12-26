import {interior,finish,prop} from './finishes.js'
import {makeActor} from './cast.js'
export {selection} from './cast.js'
import {decorate} from './decor.js'
import * as T from './three.js'
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.02,120),renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
onresize()
const ink=0x101420,green=0x245158,oak=0xc37b53,red=0xbf3341,dark=0x201e2a
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,16,12)
const flat=color=>new T.MeshBasicMaterial({color})
const batches=new Map(),lines=[]
function box(x,y,z,w,h,d,c,parent=scene,edge=true){
 if(parent!==scene||c.isMaterial){
 const m=new T.Mesh(cube,c.isMaterial?c:new T.MeshLambertMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 if(!batches.has(c))batches.set(c,[])
 const mat=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
 batches.get(c).push(mat)
 if(edge)for(let axis=0;axis<3;axis++)for(const a of [-1,1])for(const b of [-1,1])for(const k of [-1,1]){
 const v=[a,b];v.splice(axis,0,k);lines.push(x+v[0]*w/2,y+v[1]*h/2,z+v[2]*d/2)
 }
}
function ball(x,y,z,w,h,d,c,parent=scene){
 const m=new T.Mesh(sphere,new T.MeshLambertMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
let seed=4523
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function paint(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
}
function rect(c,color,...args){c.fillStyle=color;c.fillRect(...args)}
const loader=new T.TextureLoader()
const shelf=await loader.loadAsync('shelf.webp')
shelf.colorSpace=T.SRGBColorSpace
shelf.anisotropy=4
const books=[0xb8afbb,0x918fa9,0xada0a7,0xe2c9ae,0xa2a5b9].map(color=>new T.MeshBasicMaterial({map:shelf,color}))
function sign(x,y,z,w,h,text,bg,fg){
 box(x,y,z,w,h,.045,paint(800,160,c=>{
 rect(c,bg,0,0,800,160);c.fillStyle=fg;c.font='bold 88px sans-serif';c.textAlign='center';c.fillText(text,400,113,752)
 }))
}
scene.add(new T.HemisphereLight(0x92baff,0x625575,1.1))
const light=new T.DirectionalLight(0xffd8bb,1.1);light.position.set(-4,8,-3);scene.add(light)
function glow(x,y,z,color,intensity,r){const l=new T.PointLight(color,intensity,r);l.position.set(x,y,z);scene.add(l)}
glow(0,2.55,0,0xffbe76,10,6);glow(5,2,-3,0x30edff,7,5);glow(-5,3,-2,0xff2948,9,6)
box(0,-.12,0,14,.23,14,ink)
interior(scene,box,books)
const wood=finish(3,0x9b8383)
const decor=decorate({scene,paint,rand,box,flat,glow,sign})
export const night=decor.night
for(let i=-3;i<=3;i++)box(i*1.95,4.98,-6.27,.095,3.84,.14,ink)
for(const y of [3.25,5.93,6.78])box(0,y,-6.25,13.6,.09,.12,ink)
for(let i=-2;i<=2;i++){
 box(i*2.8,6.68,0,.22,.36,14,ink)
 box(i*2.8,6.47,0,.09,.04,11,flat(0xffcc96))
}
box(0,2.87,-4.95,14,.26,3.9,wood)
box(0,2.75,-2.97,14,.09,.07,flat(0xed3648))

for(let i=0;i<=10;i++)box(-6.455+i*1.03,3.48,-3,.045,.96,.045,ink)
for(const y of [3.04,3.93])box(-1.23,y,-3,10.65,.065,.08,red)
sign(-1.6,2.82,-2.86,2.2,.38,'夜間図書館   /   01','#ba273b','#ffe5b4')
sign(5.1,6.21,-6.12,1.6,.34,'02   閲覧室','#14313a','#98fff2')
for(let i=0;i<20;i++){
 const z=2.85-i*.3,y=.15*(i+1)
 box(5.18,y-.085,z,2.08,.17,.3,wood)
 box(5.18,y,z+.144,2.08,.025,.03,flat(0xf5b272))
 for(const x of [4.14,6.22]){
 if(i%2===0)box(x,y+.44,z,.045,.9,.045,ink)
 }
}
for(const x of [4.14,6.22])box(x,2.49,0,.08,.09,6.72,flat(0xc04039)).rotation.x=Math.atan(.5)
for(const x of [-4,0,3]){
 prop(scene,x===0?1:x<0?2:0,x,3.52,-5.12,.43)
 box(x,3.5,-4.96,1.6,.1,.73,wood)
 for(const a of [-.7,.7])box(x+a,3.23,-4.96,.08,.54,.6,wood)
}
box(0,.035,0,6.9,.02,5.15,0x772f39)
box(0,.049,0,6.7,.012,4.95,oak)
const rug=paint(1400,1000,c=>{
 c.fillStyle='#602331';c.fillRect(0,0,1400,1000)
 for(let i=0;i<34000;i++)rect(c,rand()<.5?'#ef926923':'#0b0d2130',rand()*1400,rand()*1000,rand()*8,2)
 for(let d of [9,14,49,55,83]){
 c.strokeStyle='#bc8459';c.lineWidth=2;c.strokeRect(d,d,1400-2*d,1000-2*d)
 }
 c.fillStyle='#dda36e';c.font='26px Georgia'
 for(let i=0;i<4;i++){
 for(let x=20;x<(i%2?970:1370);x+=34)c.fillText('✧',x,40)
 c.translate(i%2?1000:1400,0);c.rotate(Math.PI/2)
 }
 const shade=c.createRadialGradient(700,500,260,700,500,760)
 shade.addColorStop(0,'#090617e8');shade.addColorStop(1,'#09061733');rect(c,shade,0,0,1400,1000)
})
box(0,.06,0,6.64,.01,4.89,rug)
export const seats=[],screens=[]
for(const s of [1,-1])for(const x of [-1.29,1.29]){
 const n=seats.length+1
 seats.push({x,s,z:s*.32})
 decor.desk(x,s)
 const screen=paint(1120,660,()=>{})
 screens.push(screen)
 box(x,1.298,.513*s,.856,.505,.008,screen)
 sign(x,.87,s*1.958,.42,.115,'DESK   0'+n,'#251d29','#ffbf81')
}
for(const [color,mats] of batches){
 const mesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color}),mats.length)
 mats.forEach((m,i)=>mesh.setMatrixAt(i,m));scene.add(mesh)
}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(lines,3))
scene.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x110f1c})))
export function display(title,text,index=0){
 screens.forEach(({map},i)=>{
 if(i!==index)return
 const c=map.image.getContext('2d')
 rect(c,'#152932',0,0,1120,660);c.fillStyle='#fba77d';c.font='bold 48px monospace'
 c.fillText('0'+(i+1)+'  /  '+(i===index?title:'夜間図書館'),60,100,980)
 c.fillStyle='#aaeeda';c.font='38px Georgia'
 let line='',y=190
 for(const ch of (i===index?text:'')||'Writing Simulator'){
 if(ch==='\n'||c.measureText(line+ch).width>980){c.fillText(line,60,y);line='';y+=50;if(y>620)break}
 if(ch!=='\n')line+=ch
 }
 if(y<=620)c.fillText(line,60,y)
 map.needsUpdate=true
 })
}
export function avatar(){return makeActor(scene,cam)}
