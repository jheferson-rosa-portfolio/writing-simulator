import * as T from './three.js'
const loader=new T.TextureLoader()
const [surface,studio,gallery,props]=await Promise.all(['surfaces','studio','gallery','props'].map(async name=>{
 const texture=await loader.loadAsync(name+'.webp')
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return texture
}))
function portion(source,x,y,w,h){
 const c=document.createElement('canvas'),img=source.image
 c.width=Math.floor(w*img.width);c.height=Math.floor(h*img.height)
 c.getContext('2d').drawImage(img,x*img.width,y*img.height,c.width,c.height,0,0,c.width,c.height)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping
 return map
}
const tiles=Array.from({length:4},(_,i)=>portion(surface,.003+i%2*.5,.003+Math.floor(i/2)*.5,.494,.494))
export function finish(i,color=0xffffff,u=1,v=1){
 const map=tiles[i].clone();map.repeat.set(u,v)
 return new T.MeshBasicMaterial({map,color})
}
export function panel(scene,x,y,z,w,h,material,yaw=0,pitch=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),material)
 m.position.set(x,y,z);m.rotation.set(pitch,yaw,0,'YXZ');scene.add(m)
 return m
}
export function interior(scene,box,books){
 const pi=Math.PI
 panel(scene,0,.012,0,14,14,finish(0,0x937f88,3,3),0,-pi/2)
 panel(scene,0,6.89,0,14,14,finish(1,0x948493,4,4),0,pi/2)
 panel(scene,0,3.005,-4.95,14,3.9,finish(0,0x94879f,3,1),0,-pi/2)
 panel(scene,0,2.73,-4.95,14,3.9,finish(1,0x998791,4,1),0,pi/2)
 const wall=(map,color=0xffffff)=>new T.MeshBasicMaterial({map,color})
 for(const x of [-1.29,1.29])for(const z of [-1.58,1.58]){
 const patch=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x120820,transparent:true,opacity:.52}))
 patch.rotation.x=-pi/2;patch.scale.set(.59,.45,1);patch.position.set(x,.069,z);scene.add(patch)
 }
 const trim=finish(3,0x947887)
 for(const s of [-1,1]){
 box(s*6.87,3.46,0,.1,6.92,14,trim)
 panel(scene,s*6.72,1.5,0,7.5,3,wall(s===1?studio:gallery),-s*pi/2)
 for(const end of [-1,1]){
 panel(scene,s*6.65,1.5,end*5.27,3.06,3,books[end+2],-s*pi/2)
 box(s*6.56,3.02,end*5.27,.3,.14,3.15,trim)
 }
 for(const j of [-1,1])panel(scene,s*6.68,4.91,j*3.4,6.8,3.76,wall(j*s>0?gallery:studio,0xaba2ae),-s*pi/2)
 box(s*6.57,3,0,.32,.16,14,trim)
 for(const j of [-6.52,-3.74,0,3.74,6.52])box(s*6.54,4.92,j,.22,3.89,.19,trim)
 }
 for(const s of [-1,1]){
 const z=s*6.57,angle=s===1?pi:0
 panel(scene,0,1.5,z,7.6,3,wall(s===1?gallery:studio),angle)
 for(const end of [-1,1]){
 panel(scene,end*5.27,1.5,z,3,3,books[end+2],angle)
 box(end*3.81,1.5,z-s*.05,.14,3,.2,trim)
 }
 }
 panel(scene,0,4.96,6.73,13.8,3.9,finish(1,0x998699,4,1),pi)
 box(0,3.02,6.54,14,.19,.31,trim)
 for(let i=0;i<20;i++)panel(scene,5.18,.15*(i+1)+.002,2.85-i*.3,2.08,.3,finish(3,0xcdaf99),0,-pi/2)
}
const cuts=[0,.25,.5,.745,1]
export function prop(scene,id,x,y,z,w,angle=0){
 const map=portion(props,cuts[id],0,cuts[id+1]-cuts[id],1)
 const mat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.20,side:T.DoubleSide})
 const h=w*map.image.height/map.image.width
 return panel(scene,x,y+h*.5,z,w,h,mat,angle)
}
