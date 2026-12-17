import * as T from 'three'
import { springLake } from './springLake'
import { galleryCourts, galleryEntries } from './gallery'
import { materialGrain } from './materials'

export const zones = [
  {name:'개발자 작업실',x:0,z:-19},
  {name:'프로젝트 전시 구역',x:34,z:0},
  {name:'가을 호수',x:-19,z:0},
  {name:'발견의 정원',x:0,z:19},
]

export const activities = [
  {x:0,z:-15,label:'작업실 문',kind:'door'},
  {x:3.65,z:-17.8,label:'작업실 자동인형 켜기',kind:'robot'},
  {x:-3,z:-20,label:'컴퓨터 사용',kind:'computer'},
  {x:3,z:-20,label:'작업 노트 읽기',kind:'book',text:'아이디어를 경험으로. 프로젝트 작업 기록은 준비 중입니다.'},
  {x:-22,z:3.9,label:'호숫가 벤치에 앉기',kind:'bench',text:'물가에 앉아 물결을 바라보세요.'},
  {x:-24,z:-4.3,label:'호숫가 메모 읽기',kind:'book',text:'잠시 쉬어 가기 좋은 곳.'},
  {x:-3,z:18,label:'참나무 버튼',kind:'puzzle',index:2},
  {x:0,z:21,label:'자작나무 버튼',kind:'puzzle',index:0},
  {x:3,z:18,label:'단풍나무 버튼',kind:'puzzle',index:1},
  {x:0,z:16,label:'정원 안내판 읽기',kind:'book',text:'흰 나무껍질부터 가을 잎까지. 자작나무, 단풍나무, 참나무 순서입니다.'},
  {x:5,z:25,label:'숨겨진 황금잎 줍기',kind:'leaf'},
]

export function walls() {
  const box=(x:number,z:number,w:number,d:number,h=3.4)=>new T.Box3(
    new T.Vector3(x-w/2,0,z-d/2),new T.Vector3(x+w/2,h,z+d/2))
  return {
    door:box(0,-15,2.1,.48),
    furniture:[box(-3,-21,2.9,.93,.88),box(3.1,-21,2.35,.9,.88),box(4.61,-21.87,.58,2.04,2.28)],
    fixed:[
      box(-5,-19,.52,8),box(5,-19,.52,8),box(0,-23,10,.52),
      box(-3,-15,4,.52),box(3,-15,4,.52),
      ...galleryCourts.flatMap(({x,z})=>[
        box(x,z-3.25,15,.45),
        ...[-7.25,7.25].map(side=>box(x+side,z-.81,.17,4.76,3.5)),
      ]),
      
    ],
  }
}

export function buildDistricts(scene:T.Scene) {
  const materials=new Map<string,T.MeshStandardMaterial>()
  function put(g:T.BufferGeometry,c:string,x:number,y:number,z:number,parent:T.Object3D=scene){
    let material=materials.get(c)
    if(!material){material=new T.MeshStandardMaterial({color:c,roughness:.76});materials.set(c,material)}
    const item=new T.Mesh(g,material)
    item.position.set(x,y,z)
    item.castShadow=true
    item.receiveShadow=true
    parent.add(item)
    return item
  }
  const cube=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,parent?:T.Object3D)=>put(new T.BoxGeometry(w,h,d),c,x,y,z,parent)
  const grain=materialGrain(true), masonry=materialGrain(false)
  const oak='#937258', stone='#e0ddce', iron='#50635e', glass='#a4c4bd'
  function sign(message:string,x:number,y:number,z:number,width:number){
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=128
    const context=canvas.getContext('2d')!
    context.fillStyle='#3a4538';context.fillRect(0,0,768,128)
    context.fillStyle='#f7e8ca';context.font='500 53px "Malgun Gothic", Arial';context.textAlign='center'
    context.fillText(message,384,83)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(width,width/6),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
    scene.add(mesh);mesh.position.set(x,y,z)
  }
  cube(0,.02,-19,10,.12,8,stone)
  const frame=new T.MeshPhysicalMaterial({color:'#a2c3bb',roughness:.16,metalness:.17,transparent:true,opacity:.31,depthWrite:false,clearcoat:.65})
  for(const [z,width] of [[-13.8,4.4],[-14.25,5.1],[-14.7,6.3]]){
    cube(0,.062,z,width,.13,.58,stone)
  }
  for(const x of [-2.55,2.55]){
    cube(x,.51,-14.1,.05,.055,1.42,iron).rotation.x=-.08
    for(const z of [-14.72,-13.48])cube(x,.28,z,.075,.56,.075,iron)
  }
  for(const x of [-4.78,4.78]){
    cube(x,2.32,-14.8,.18,.37,.1,iron)
    cube(x,2.32,-14.72,.10,.29,.06,'#f9cf87')
  }
  for(let i=0;i<19;i++)cube(-4.72+i*.525,3.785,-19,.035,.042,7.45,iron)
  for(let i=0;i<11;i++)cube(-4.5+i*.9,3.26,-14.38,.065,.12,.6,oak)
  cube(0,3.44,-19,11.5,.28,9.4,iron)
  cube(0,3.65,-19,9.9,.19,7.5,oak)
  cube(0,1.59,-23,10,3.18,.23,stone)
  for(const x of [-5,5]){
    cube(x,1.59,-19,.23,3.18,8,stone)
    cube(x*.6,.65,-15,3.9,1.3,.24,oak)
    cube(x*.6,2.2,-15,3.9,1.8,.13,glass).material=frame
    for(const n of [-1.9,0,1.9])cube(x*.6+n,2.21,-14.93,.075,1.9,.2,iron)
  }
  sign('개발자 작업실',0,3.4,-14.25,5.4)
  const hinge=new T.Group()
  hinge.position.set(-1,0,-15)
  scene.add(hinge)
  cube(1,1.37,0,2,2.74,.16,oak,hinge)
  cube(1.81,1.25,.11,.085,.085,.105,'#ead19a',hinge)
  cube(-3,.81,-21,2.9,.13,.93,oak)
  for(const x of [-4.2,-1.8])cube(x,.4,-21,.13,.8,.79,iron)
  cube(-3,1.38,-21.25,1.13,.67,.08,iron)
  sign('>>> world.start()',-3,1.42,-21.2,1)
  cube(-3,.9,-20.6,.52,.034,.21,iron)
  cube(-3.62,.91,-20.71,.29,.025,.2,'#6a9d83')
  for(let chip=0;chip<5;chip++)cube(-3.72+chip*.048,.936,-20.71,.024,.025,.09,'#35484b')
  cube(-2.51,.94,-20.83,.42,.075,.29,'#cad6cc')
  for(let knob=0;knob<3;knob++)cube(-2.65+knob*.13,.995,-20.89,.06,.035,.06,oak)
  cube(3.9,.09,-18.45,.84,.18,.69,stone)
  const robot=new T.Group()
  robot.position.set(3.9,.19,-18.45)
  scene.add(robot)
  const casing='#6d7e77'
  put(new T.CylinderGeometry(.24,.29,.19,18),iron,0,.115,0,robot)
  cube(0,.37,0,.46,.34,.34,casing,robot)
  const head=new T.Group()
  head.position.y=.65
  robot.add(head)
  cube(0,0,0,.47,.26,.34,casing,head)
  cube(0,0,.177,.36,.13,.026,iron,head)
  const indicators=[-.10,.10].map(x=>put(new T.SphereGeometry(.037,10,8),'#e1a760',x,.02,.2,head))
  indicators.forEach(indicator=>{
    indicator.material=new T.MeshStandardMaterial({color:'#bcb088',emissive:'#ffc56d'})
  })
  for(const y of [.27,.62,1.02,1.41,1.82,2.22])cube(4.61,y,-21.87,.58,.07,1.9,oak)
  for(const z of [-22.83,-20.92])cube(4.61,1.17,z,.58,2.28,.09,iron)
  for(let i=0;i<14;i++){
    const shelf=i%3
    cube(4.56,.78+shelf*.39,-22.66+Math.floor(i/3)*.19,.28,.22+(i%3)*.035,.148,['#72816b','#ac785b','#b09b65'][i%3])
  }
  cube(3.1,.82,-21,2.35,.12,.9,oak)
  cube(3.1,.92,-20.95,.42,.07,.29,'#ac5544')
  cube(3.1,1.76,-22.85,2.5,1,.09,'#f3e1b8')
  const lamp=new T.PointLight('#ffc875',10,10,2)
  lamp.position.set(0,2.8,-19)
  scene.add(lamp)

  galleryCourts.forEach(({x,z,name},index)=>{
    cube(x,.03,z,15,.13,6.6,stone)
    for(const side of [-1,1]){
      cube(x,3.68,z+side*2.12,15.5,.18,2.7,'#e4e5d9')
      cube(x,3.71,z+side*.78,15.4,.24,.11,iron)
      cube(x,3.71,z+side*3.44,15.55,.24,.14,oak)
    }
    cube(x,3.74,z,15.26,.07,1.56,glass).material=frame
    cube(x,2.93,z-3.11,14.4,.82,.08,glass).material=frame
    for(let strut=0;strut<7;strut++)cube(x-6.75+strut*2.25,2.94,z-3.05,.065,.86,.15,iron)
    cube(x,1.8,z-3.25,15,3.6,.22,'#cdd6d1')
    for(const side of [-7.25,7.25]){
      cube(x+side,1.8,z+2.95,.22,3.6,.22,iron)
      cube(x+side,1.8,z-.81,.08,3.37,4.76,glass).material=frame
      for(const strut of [-3.19,-1.62,0,1.57])cube(x+side,1.8,z+strut,.12,3.48,.065,iron)
      cube(x+side,.20,z-.81,.20,.24,4.76,stone)
      cube(x+side,.31,z+3.72,.8,.62,.8,stone)
      put(new T.IcosahedronGeometry(.44,1),'#788448',x+side,.78,z+3.72)
    }
    for(let beam=0;beam<17;beam++)cube(x-7.2+beam*.9,3.48,z,.075,.18,6.45,oak)
    sign(`BLOOM 전시관 ${index+1} · ${name}`,x,3.49,z+3.46,6.5)
  })

  galleryEntries.forEach(({project,exhibit},i)=>{
    if(!exhibit)return
    const {x,z}=exhibit
    cube(x,.48,z,2.65,.96,.64,['#597269','#7d6864','#5d6880'][i%3])
    cube(x,1.63,z,2.65,1.28,.10,'#465b53')
    cube(x,.025,z+.57,2.66,.025,1.38,i%2?'#e3d3ba':'#d9c6a8')
    const canvas=document.createElement('canvas')
    canvas.width=1024
    canvas.height=500
    const ctx=canvas.getContext('2d')!
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    function paint(image?:HTMLImageElement){
      ctx.fillStyle=project.color
      ctx.fillRect(0,0,1024,500)
      ctx.fillStyle='#242925'
      ctx.font='25px Consolas'
      ctx.fillText(String(i+1).padStart(2,'0')+' / JW SELECTED WORKS',40,57)
      ctx.fillRect(40,79,944,2)
      const width=image?520:940
      ctx.font='bold 56px "Malgun Gothic", sans-serif'
      ctx.fillText(project.title,40,177,width)
      ctx.font='27px "Malgun Gothic", sans-serif'
      let line='', y=241
      for(const word of project.description.split(' ')){
        const joined=line?line+' '+word:word
        if(ctx.measureText(joined).width>width && line){ctx.fillText(line,40,y);y+=41;line=word}
        else line=joined
      }
      ctx.fillText(line,40,y,width)
      if(image){
        const scale=Math.min(400/image.width,343/image.height)
        ctx.drawImage(image,584,109,image.width*scale,image.height*scale)
      }
      texture.needsUpdate=true
    }
    paint()
    if(project.image){
      const image=new Image()
      image.onload=()=>paint(image)
      image.src=project.image.src
    }
    const display=new T.Mesh(new T.PlaneGeometry(2.49,1.216),new T.MeshBasicMaterial({map:texture}))
    display.position.set(x,1.63,z+.057)
    scene.add(display)
  })

  const lake=springLake(scene)
  for(let j=0;j<34;j++){
    const a=j*Math.PI*2/34
    put(new T.DodecahedronGeometry(.25+(j%3)*.1),'#99896b',-19+Math.cos(a)*7.75,.13,Math.sin(a)*4.4)
  }
  const reeds=new T.InstancedMesh(new T.ConeGeometry(.045,.70,3),new T.MeshStandardMaterial({color:'#777b45',roughness:.95}),90)
  const blade=new T.Object3D()
  for(let i=0;i<90;i++){
    const angle=.32+(i%30)*.183
    const radius=1.02+(i%3)*.014
    blade.position.set(-19+Math.cos(angle)*7.8*radius,.19+(i%3)*.06,Math.sin(angle)*4.5*radius)
    blade.rotation.set(Math.sin(i*1.6)*.32,angle,Math.cos(i)*.22)
    blade.scale.setScalar(.58+(i%7)*.09)
    blade.updateMatrix()
    reeds.setMatrixAt(i,blade.matrix)
  }
  reeds.receiveShadow=true
  scene.add(reeds)
  for(let j=0;j<36;j++)cube(-26+j*.4,.065,0,.36,.12,1.35,oak)
  for(const z of [-.78,.78]){
    cube(-19,.62,z,14.5,.09,.075,oak)
    for(let j=0;j<9;j++)cube(-26+j*1.75,.3,z,.09,.63,.09,iron)
  }
  sign('거울 호수',-19,1.1,4.6,3.8)
  cube(-22,.47,4.4,1.8,.1,.43,oak)
  for(const x of [-22.7,-21.3])cube(x,.23,4.4,.12,.46,.4,iron)

  sign('발견의 정원',0,1.4,14.9,3.8)
  for(let j=0;j<14;j++){
    const x=Math.sin(j*.58)*2.2
    cube(x,.04,15+j*.79,1.55,.14,.63,'#a99b77').rotation.y=Math.cos(j*.58)*.3
  }
  for(const [i,x,z] of [[2,-3,18],[0,0,21],[1,3,18]]){
    put(new T.CylinderGeometry(.58,.68,.85,8),stone,x,.42,z)
    put(new T.CylinderGeometry(.24,.3,.13,12),['#e8d8b8','#c77a40','#6e5438'][i],x,.91,z)
    sign(['자작나무','단풍나무','참나무'][i],x,.63,z+.54,.9)
  }
  for(let j=0;j<11;j++)cube(3.6+j*.42,.32,23.5,.39,.64,.65,'#948970')
  const leaf=put(new T.OctahedronGeometry(.27),'#fac777',5,1,25)
  leaf.visible=false
  for(const [color,material] of materials){
    if(color===oak || color===stone || color==='#cdd6d1'){
      material.bumpMap=color===oak?grain:masonry
      material.bumpScale=color===oak?.027:.018
    }
  }
  return {dispose:lake.dispose,update(t:number,open:boolean,unlocked:boolean,collected:boolean,powered:boolean,dt:number,night:number,quality:string,camera:T.Camera){
    lake.update(t,night,quality,camera)
    head.rotation.y=T.MathUtils.damp(head.rotation.y,powered?Math.sin(t*1.45)*.56:0,7,dt)
    indicators.forEach(indicator=>{indicator.material.emissiveIntensity=powered?1.8+Math.sin(t*2)*.25:0})
    hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,open?-1.53:0,9,dt)
    leaf.visible=unlocked&&!collected
    leaf.rotation.y=t
    leaf.position.y=1+Math.sin(t*2)*.14
  }}
}
