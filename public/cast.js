import * as T from './three.js'
const loader=new T.TextureLoader()
const names=['Haru','Mina','Ren','Aya']
const files=['author','mina','ren','aya','poses','walk','stride']
const images=await Promise.all(files.map(async file=>{
 const map=await loader.loadAsync(file+'.webp')
 map.colorSpace=T.SRGBColorSpace
 return map
}))
// Boundaries measured in the individual illustration sheets.
const cuts=[[0,144,289,440],[0,74,135,218,297,365,440],[0,72,140,222,297,364,440],[0,73,140,220,295,366,440],[0,220,440],[0,220,440],[0,145,290,440]]
export const selection={id:0,get name(){return names[this.id]}}
const cast=document.getElementById('cast')
function choose(id){
 selection.id=id
 for(const [i,b] of [...cast.children].entries())b.setAttribute('aria-pressed',id===i)
 localStorage.setItem('writer-avatar',id)
}
names.forEach((name,id)=>{
 const b=document.createElement('button'),c=document.createElement('canvas')
 c.width=280;c.height=410
 const img=images[id].image,w=img.width*cuts[id][1]/440
 const scale=260/w
 c.getContext('2d').drawImage(img,0,0,w,img.height,10,0,260,img.height*scale)
 b.append(c,name);b.onclick=()=>choose(id);cast.append(b)
})
choose(Math.min(3,Math.max(0,Number(localStorage.getItem('writer-avatar'))|0)))
export function makeActor(scene,cam){
 const group=new T.Group(),maps=images.map(img=>img.clone())
 const body=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:maps[0],transparent:true,alphaTest:.28,side:T.DoubleSide}))
 const shadow=new T.Mesh(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x100e22,transparent:true,opacity:.46,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(.37,.21,1)
 group.add(body,shadow);scene.add(group)
 group.userData.pose=(yaw,seated,typing,gesture=0,id=0,walking=false)=>{
 if(!Number.isInteger(id)||id<0||id>3)id=0
 const angle=Math.atan2(cam.position.x-group.position.x,cam.position.z-group.position.z)
 const front=Math.cos(angle-yaw)<0
 const step=walking&&!gesture&&!seated
 const phase=Math.floor(performance.now()/145)%4
 let file=id,frame=front?0:1,mirror=false
 if(seated){frame=2;mirror=Math.sin(angle-yaw)<0}
 else if(gesture){
 if(!id)file=4
 frame=(id?3:0)+(gesture===2?1:0)
 mirror=Math.sin(angle-yaw)<0
 }else if(step&&phase%2){
 if(!id){file=5;frame=front?0:1}
 else if(front)frame=5
 else {file=6;frame=id-1}
 mirror=phase===3
 }
 const map=maps[file],bounds=cuts[file]
 const width=(bounds[frame+1]-bounds[frame])/440
 map.offset.x=bounds[frame]/440;map.repeat.x=width
 body.material.map=map
 body.scale.set((mirror?-1:1)*width*1.86*map.image.width/map.image.height,1.86,1)
 body.rotation.y=angle
 body.position.y=.93-(seated?.04:0)+(typing&&seated?.012*Math.sin(performance.now()*.017):0)+(step&&phase%2?.04:0)
 body.rotation.z=step?.024*Math.sin(phase*Math.PI/2):0
 }
 group.userData.release=()=>{maps.forEach(m=>m.dispose());shadow.geometry.dispose();shadow.material.dispose();body.material.dispose();body.geometry.dispose()}
 return group
}
