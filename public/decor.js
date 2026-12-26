import {finish,prop,panel} from './finishes.js'
import * as T from './three.js'
export function decorate({scene,paint,rand,box,flat,glow,sign}){
 const ink=0x10101e
 const timber=finish(3,0xb69889),leather=finish(2,0xb690a3)


 function mesh(geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material.isMaterial?material:new T.MeshLambertMaterial({color:material}))
 m.position.set(x,y,z);scene.add(m);return m
 }
 function round(x,y,z,w,h,d,r,color){
 const p=new T.Shape(),a=w/2-r,b=h/2-r
 const f=Math.min(a*.63,b*.63,r*1.4)
 p.moveTo(-a+f,-b);p.lineTo(a-f,-b);p.quadraticCurveTo(a,-b,a,-b+f)
 p.lineTo(a,b-f);p.quadraticCurveTo(a,b,a-f,b)
 p.lineTo(-a+f,b);p.quadraticCurveTo(-a,b,-a,b-f)
 p.lineTo(-a,-b+f);p.quadraticCurveTo(-a,-b,-a+f,-b)
 const geo=new T.ExtrudeGeometry(p,{depth:d-2*r,bevelEnabled:true,bevelSegments:5,bevelSize:r,bevelThickness:r})
 const uv=geo.attributes.uv
 const points=geo.attributes.position
 for(let i=0;i<uv.count;i++)uv.setXY(i,points.getX(i)/w+.5,points.getY(i)/h+.5)
 return mesh(geo,color,x,y,z-d/2+r)
 }
 function lathe(x,y,z,profile,color){
 return mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32),color,x,y,z)
 }
 const tube=(x,y,z,r,h,c)=>mesh(new T.CylinderGeometry(r,r,h,24),c,x,y,z)
 const halo=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.22,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function bloom(x,y,z,w,h,color,opacity){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:halo.map,color,opacity,blending:T.AdditiveBlending,depthWrite:false}))
 sprite.scale.set(w,h,1);sprite.position.set(x,y,z);scene.add(sprite);return sprite
 }
 const loader=new T.TextureLoader()
 function painted(name){
 const map=loader.load(name+'.webp');map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
 }
 const sky=painted('skyline'),terminal=painted('terminal')
 scene.background=new T.Color(0x101c42)
 // A distant painted panorama wraps around the near silhouettes.
 const panorama=new T.CylinderGeometry(36,36,36,80,1,true,-Math.PI*.5,Math.PI)
 sky.side=T.DoubleSide
 const horizon=mesh(panorama,sky,0,4,0)
 horizon.rotation.y=Math.PI
 sky.map.repeat.x=-1;sky.map.offset.x=1
 const beacons=[],apartments=[]
 for(let i=0;i<72;i++){
 const x=(rand()-.5)*52
 apartments.push(bloom(x,rand()*7+2,-Math.sqrt(35*35-x*x),.24,.16,0xffdb8b,rand()))
 }
 for(let i=0;i<12;i++){
 const x=-22+i*4,z=-11-rand()*6,y=-1+rand()*3.7
 const wall=sky.clone();wall.map=sky.map.clone()
 wall.map.repeat.set(.12,.29);wall.map.offset.set(rand()*.87,0);wall.map.needsUpdate=true
 box(x,y-3.5,z,4.15,7,2,wall)
 box(x,y+.08,z,3.9,.15,2.1,0x142338)
 box(x+.65,y+.65,z,.04,1.2,.04,ink)
 beacons.push(bloom(x+.65,y+1.26,z,.46,.45,0xff3058,1))
 }
 let next=0
 function night(t){
 if(t>next){next=t+790;const light=apartments[Math.floor(rand()*apartments.length)];light.material.opacity=light.material.opacity>.5?0:1}
 beacons.forEach((s,i)=>s.material.opacity=.55+.45*Math.sin(i+t*.002))
 }
 // The counter faces into the hall along the X axis.
 round(-5.19,.55,0,4.55,1,.8,.12,timber).rotation.y=Math.PI/2
 round(-5.19,1.07,0,4.78,.14,1.18,.065,timber).rotation.y=Math.PI/2
 box(-4.59,1,0,.03,.024,4.5,flat(0xff5189))
 box(-6.37,1.47,0,.14,2.91,4.94,0x101735)
 const lounge=mesh(new T.PlaneGeometry(5.75,2.88),painted('lounge'),-6.25,1.49,0)
 lounge.rotation.y=Math.PI/2
 for(const z of [-2.86,2.86]){
 tube(-6.18,1.52,z,.12,3,0x512934)
 for(const y of [.17,.28,2.68,2.81])tube(-6.18,y,z,.15,.045,0xd2954a)
 }
 glow(-5.5,2.27,0,0x48ccff,5,4)
 for(const z of [-1.5,0,1.5]){
 tube(-4.09,.4,z,.049,.72,0x566784)
 lathe(-4.09,.02,z,[[.28,0],[.26,.04],[.054,.12]],0x34304a)
 lathe(-4.09,.72,z,[[.24,0],[.28,.05],[.25,.13],[0,.14]],leather)
 const ash=lathe(-4.91,1.146,z+.37,[[0,.012],[.095,.01],[.105,.046],[.124,.047],[.11,0],[0,0]],0x8994ab)
 ash.material.side=T.DoubleSide
 tube(-4.91,1.16,z+.37,.088,.006,0x202138)
 }
 round(0,.775,0,5.5,.155,2.48,.074,timber)
 for(const x of [-2.31,0,2.31]){
 tube(x,4.78,0,.012,4.24,ink)
 lathe(x,2.43,0,[[.36,0],[.355,.045],[.26,.18],[.14,.23],[.06,.24],[.05,.32],[0,.32]],0x497c70)
 tube(x,2.425,0,.352,.02,flat(0xffdc91));bloom(x,2.38,0,1.64,.84,0xffaf52,.63)
 }
 const legends=paint(1300,500,c=>{
 const rows=['ESC 1 2 3 4 5 6 7 8 9 0 - ←','TAB Q W E R T Y U I O P [ ]','CAP A S D F G H J K L ; ↵ ↵','⇧ Z X C V B N M , . / ⇧ ↑','CTL ALT ◇ · · · · · · FN ← ↓ →']
 c.textAlign='center';c.textBaseline='middle'
 rows.forEach((row,i)=>row.split(' ').forEach((letter,j)=>{
 c.fillStyle=i===0||j===0?'#454658':'#ecd7b9'
 c.beginPath();c.roundRect(j*100+6,i*100+6,88,87,12);c.fill()
 c.fillStyle=i===0||j===0?'#f4e3cd':'#312330';c.font='bold 38px monospace';c.fillText(letter,j*100+49,i*100+49,78)
 }))
 })
 legends.transparent=true;legends.alphaTest=.4
 const grain=finish(3,0xffdfb9,2,1)
 for(const z of [-1.86,.87])prop(scene,3,-5.42,1.12,z,.49,Math.PI/2)
 for(const z of [-2,0,2])panel(scene,-4.772,.54,z*.75,1.42,.81,finish(1,0xb59388),Math.PI/2)
 for(const x of [-2.25,2.25]){
 box(x,.43,0,.2,.68,2.05,timber)
 box(x,.18,0,.32,.14,2.15,timber)
 }
 const counter=mesh(new T.PlaneGeometry(4.63,1.05),grain,-5.19,1.142,0)
 counter.rotation.set(-Math.PI/2,0,Math.PI/2)
 for(const x of [-4.7,-5.68])box(x,1.145,0,.018,.008,4.54,0xd69b56)
 const surface=mesh(new T.PlaneGeometry(5.32,2.31),grain,0,.854,0);surface.rotation.x=-Math.PI/2
 function desk(x,s){
 const top=mesh(new T.PlaneGeometry(.61,.25),legends,x,.951,s*.792)
 top.rotation.x=-Math.PI/2;top.rotation.z=s===1?0:Math.PI
 for(const [px,pz,w,d] of [[0,.295,1.18,.54],[.72,.77,.31,.25],[-.84,.56,.65,.44],[0,.80,.74,.33]]){
 const shadow=mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0x180f28,transparent:true,opacity:.56}),x+px*s,.856,pz*s)
 shadow.scale.set(w*.6,d*.6,1);shadow.rotation.x=-Math.PI/2
 }

 const bone=0xc7bba9
 round(x,1.294,s*.268,1.036,.754,.46,.085,bone)
 const face=mesh(new T.PlaneGeometry(1.025,.77),terminal,x,1.26,s*.509)
 face.rotation.y=s===1?0:Math.PI
 round(x,.912,.27*s,.86,.118,.46,.034,0x847b7a)
 round(x,.888,s*.796,.68,.067,.302,.026,bone)
 for(let i=0;i<5;i++)for(let j=-6;j<=6;j++)box(x+j*.047,.935,s*(.692+i*.05),.043,.03,.044,i===0||j===-6?0x303040:0x897a72)
 round(x,.51,s*1.58,.69,.18,.65,.08,leather)
 round(x,.875,s*1.86,.69,.65,.185,.09,leather)
 tube(x,.27,s*1.58,.056,.4,ink);tube(x,.106,s*1.58,.27,.06,ink)
 // Porcelain mug and a stack of dog-eared volumes
 const mx=x+.72*s
 lathe(mx,.86,.78*s,[[0,0],[.092,0],[.1,.21],[.088,.21],[.082,.185],[0,.185]],0x468886)
 tube(mx,1.049,.78*s,.084,.006,0x311c22)
 mesh(new T.TorusGeometry(.067,.014,8,24),0x468886,mx+.095,.973,.78*s)
 prop(scene,x*s>0?1:0,x-.86*s,.841,.55*s,.52,s===1?0:Math.PI)
 prop(scene,2,x+.87*s,.85,.26*s,.41,s===1?0:Math.PI)
 const mouse=mesh(new T.SphereGeometry(1,20,12),0xd2bd9f,x+.48*s,.872,.9*s)
 mouse.scale.set(.066,.044,.098)
 const wire=new T.CatmullRomCurve3([[.48,.82],[.55,.65],[.54,.57],[.38,.53]].map(([a,b])=>new T.Vector3(x+a*s,.867,b*s)))
 mesh(new T.TubeGeometry(wire,16,.006,6),ink,0,0,0)
 for(const side of [-1,1])for(let j=0;j<7;j++)box(x+side*.521,1.35,s*(.16+j*.032),.004,.17,.012,ink)

 }
 // Arched walnut bays with brass inlay
 for(const x of [-4.65,-1.51,1.63]){
 for(const [radius,r,color] of [[1.55,.105,0x4c2931],[1.43,.024,0xe8b263]]){
 mesh(new T.TorusGeometry(radius,r,10,60,Math.PI),color,x,1.23,-3.27)
 }
 for(const a of [-1,1]){
 tube(x+a*1.55,.63,-3.27,.108,1.26,0x543039)
 for(const y of [.11,1.18])tube(x+a*1.55,y,-3.27,.15,.09,0xd69d56)
 }
 }
 for(let i=0;i<10;i++){
 mesh(new T.TorusGeometry(.42,.021,8,32),0xbe8851,-5.94+i*1.03,3.48,-2.94)
 }
 return {desk,night}
}
