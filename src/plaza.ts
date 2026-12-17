import * as T from 'three'
import { creek } from './neighborhoodLayout'
import { growWoodland, landscapeTexture } from './landscape'
import { springPetals, springSky, type SpringTime } from './springAtmosphere'
import { cherryAvenue } from './cherryAvenue'
import { springWildlife } from './springWildlife'

export const landmarks = [
  { x: 0, z: -3, label: 'BLOOM 조형물', text: 'BLOOM에 오신 것을 환영합니다.' },
  { x: 6, z: -2, label: '광장 벤치', text: '벚꽃이 피는 광장에서 쉬어 보세요.' },
  { x: -6, z: -2, label: '광장 안내판', text: '북쪽 작업실 · 동쪽 전시관 · 서쪽 호수 · 남쪽 정원' },
]

export function terrainHeight(x:number,z:number) {
  const galleryBlend=1-T.MathUtils.smoothstep(x,14,19)*(1-T.MathUtils.smoothstep(Math.abs(z),12,17))
  const edge = T.MathUtils.smoothstep(Math.min(Math.abs(x),Math.abs(z)),9,24)
  const streamBank=(1-T.MathUtils.smoothstep(Math.abs(x-creek.x),creek.halfLength-.45,creek.halfLength+.6))*(1-T.MathUtils.smoothstep(Math.abs(z-creek.z),.65,1.55))
  const meadow=.62*Math.exp(-((x-20)**2+(z-32)**2)/64)+.48*Math.exp(-((x+37)**2+(z-16)**2)/83)
  return galleryBlend*edge*(1.1+.7*Math.sin(x*.16)*Math.cos(z*.15)+meadow)-.42*streamBank
}

export function plaza(scene: T.Scene) {
  const rand = T.MathUtils.seededRandom
  rand(827)
  const sky = new T.HemisphereLight('#e3f3ff', '#879c75', 1.9)
  const sun = new T.DirectionalLight('#fff2df', 2.5)
  sun.position.set(-33, 21, -24)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {left:-28,right:28,top:28,bottom:-28,far:85})
  sun.shadow.normalBias = .035
  scene.add(sky, sun)
  const updateSky=springSky(scene,sky,sun)

  const mats = new Map<string, T.MeshStandardMaterial>()
  function mesh(geometry: T.BufferGeometry, color: string, x: number, y: number, z: number, parent: T.Object3D = scene) {
    let material = mats.get(color)
    if (!material) {
      material = new T.MeshStandardMaterial({color, roughness:.83})
      mats.set(color, material)
    }
    const item = new T.Mesh(geometry, material)
    item.position.set(x,y,z)
    item.castShadow = true
    item.receiveShadow = true
    parent.add(item)
    return item
  }

  const terrain = new T.PlaneGeometry(144,144,114,114)
  terrain.rotateX(-Math.PI/2)
  const ground = terrain.attributes.position
  for(let i=0;i<ground.count;i++)ground.setY(i,terrainHeight(ground.getX(i),ground.getZ(i)))
  terrain.computeVertexNormals()
  const groundMesh=mesh(terrain, '#ffffff',0,0,0)
  groundMesh.material.map=landscapeTexture()
  groundMesh.castShadow=false
  const cloudShape=new T.SphereGeometry(1,16,8)
  const clouds=Array.from({length:7},(_,i)=>{
    const group=new T.Group()
    for(let j=0;j<3;j++){
      const puff=mesh(cloudShape,'#f4f5ef',j*2.2,j===1?.7:0,0,group)
      puff.scale.set(3.7,1.05,2.45)
      puff.castShadow=false
    }
    group.position.set(i*12-41,15+rand()*6,-41+rand()*55)
    scene.add(group)
    return group
  })
  mesh(new T.CylinderGeometry(8.7,8.9,.10,72),'#a9aaa4',0,-.035,0)
  const plazaStone=mesh(new T.CylinderGeometry(8.45,8.46,.10,96),'#dedbd0',0,-.025,0)
  const rim=mesh(new T.RingGeometry(7.99,8.21,96),'#a7ada5',0,.027,0)
  rim.rotation.x=-Math.PI/2
  rim.castShadow=false
  for(const [inner,outer] of [[2.22,2.29],[7.67,7.75]]){
    const joint=mesh(new T.RingGeometry(inner,outer,96),'#a38264',0,.028,-.65)
    joint.rotation.x=-Math.PI/2
    joint.castShadow=false
  }
  const paving=document.createElement('canvas')
  paving.width=paving.height=512
  const grout=paving.getContext('2d')!
  grout.fillStyle='#aaa08a'
  grout.fillRect(0,0,512,512)
  for(let row=0;row<26;row++)for(let column=-1;column<16;column++){
    const x=column*35+(row%2)*17.5,y=row*20
    const tone=Math.round(219+rand()*27)
    grout.fillStyle='rgb('+tone+','+(tone-5)+','+(tone-12)+')'
    grout.beginPath()
    grout.moveTo(x+1,y+3)
    grout.lineTo(x+5,y+1)
    grout.lineTo(x+33,y+1+(row+column+1)%3)
    grout.lineTo(x+34,y+14)
    grout.lineTo(x+31,y+19)
    grout.lineTo(x+3,y+18)
    grout.closePath()
    grout.fill()
    grout.fillStyle='rgba(255,247,220,.22)'
    grout.fillRect(x+2,y+1,32,1)
    grout.fillStyle='rgba(75,55,38,.19)'
    grout.fillRect(x+2,y+19,32,1)
    for(let grain=0;grain<18;grain++){
      const gx=x+2+((grain*13+row*7+column*39)%31+31)%31
      const gy=y+2+((grain*7+row*11+column*17)%16+16)%16
      grout.fillStyle=grain%2?'#ffeed129':'#634f3c24'
      grout.fillRect(gx,gy,2,1)
    }
  }
  const pavingMap=new T.CanvasTexture(paving)
  pavingMap.colorSpace=T.SRGBColorSpace
  pavingMap.anisotropy=8
  plazaStone.material.map=pavingMap
  const shade=document.createElement('canvas')
  shade.width=128;shade.height=64
  const contact=shade.getContext('2d')!
  contact.scale(2,1)
  const gradient=contact.createRadialGradient(32,32,2,32,32,31)
  gradient.addColorStop(0,'rgba(73,52,30,.42)')
  gradient.addColorStop(1,'rgba(73,52,30,0)')
  contact.fillStyle=gradient
  contact.fillRect(0,0,64,64)
  const shadeMap=new T.CanvasTexture(shade)
  for(const [x,z,w,d] of [[0,-3.5,9,2.8],[-6,-2,3,1.3],[6,-2,3,1.3]]){
    const layer=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false}))
    layer.rotation.x=-Math.PI/2
    layer.position.set(x,.032,z)
    scene.add(layer)
  }
  const hillGeometry = new T.SphereGeometry(1,22,12)
  for (let i=0;i<13;i++) {
    const angle = i/13*Math.PI*2
    const hill = mesh(hillGeometry,i%3===0?'#78945f':'#839b68',Math.sin(angle)*64,-2,Math.cos(angle)*64)
    hill.scale.set(10+rand()*9,4+rand()*4,10+rand()*7)
  }

  const letterCanvas = document.createElement('canvas')
  letterCanvas.width = 768
  letterCanvas.height = 256
  const ctx = letterCanvas.getContext('2d')!
  ctx.textAlign = 'center'
  ctx.fillStyle = '#f0efe7'
  ctx.font = '600 106px Georgia'
  ctx.fillText('BLOOM',384,132,650)
  ctx.font = '22px monospace'
  ctx.fillText('THE LOST ARCHIVE',384,188)
  const texture = new T.CanvasTexture(letterCanvas)
  texture.colorSpace = T.SRGBColorSpace
  const arch=new T.CatmullRomCurve3([
    [-2.55,.35],[-2.42,1.58],[-1.55,2.72],[0,3.18],[1.55,2.72],[2.42,1.58],[2.55,.35],
  ].map(([x,y])=>new T.Vector3(x,y,0)))
  for(const offset of [-.18,.18])mesh(new T.TubeGeometry(arch,42,.083,9),'#906846',0,0,-3.53+offset)
  for(let i=1;i<10;i++){
    const point=arch.getPointAt(i/10)
    mesh(new T.CylinderGeometry(.035,.035,.4,6),'#a98255',point.x,point.y,-3.53).rotation.x=Math.PI/2
  }
  mesh(new T.BoxGeometry(6.3,.24,1.26),'#a5a192',0,.12,-3.53)
  mesh(new T.BoxGeometry(5.86,.14,.88),'#d9d4c6',0,.26,-3.53)
  mesh(new T.BoxGeometry(3.32,.58,.13),'#354f48',0,.68,-3.46)
  const emblem = new T.Mesh(new T.PlaneGeometry(2.73,.91),new T.MeshStandardMaterial({
    map:texture,emissiveMap:texture,emissive:'#fff0d7',emissiveIntensity:.28,transparent:true,depthWrite:false,
  }))
  emblem.position.set(0,.65,-3.387)
  scene.add(emblem)
  const petalShape=new T.Shape()
  petalShape.moveTo(0,0)
  petalShape.bezierCurveTo(-.41,.34,-.28,.74,0,.57)
  petalShape.bezierCurveTo(.28,.74,.41,.34,0,0)
  const petalRelief=new T.ExtrudeGeometry(petalShape,{depth:.045,bevelSize:.025,bevelThickness:.025,bevelSegments:2,curveSegments:8})
  for(let index=0;index<5;index++){
    const relief=mesh(petalRelief,index%2?'#f6efdb':'#e289ab',0,1.98,-3.55)
    relief.rotation.z=index*Math.PI*2/5
    relief.scale.setScalar(1.68)
  }
  mesh(new T.CylinderGeometry(.066,.1,1.5,9),'#906846',0,1.17,-3.6)

  for (const x of [-6,6]) {
    for (const offset of [-.77,.77]) mesh(new T.BoxGeometry(.12,.49,.44),'#4b4435',x+offset,.25,-2)
    for (let board=0;board<4;board++) {
      mesh(new T.BoxGeometry(2,.07,.11),'#945f39',x,.51,-2.25+board*.13)
      mesh(new T.BoxGeometry(2,.085,.08),'#945f39',x,.7+board*.1,-2.27)
    }
  }
  mesh(new T.CylinderGeometry(.08,.1,2.4,9),'#624833',-6,1,-2.85)
  mesh(new T.BoxGeometry(1.4,.32,.12),'#667d65',-6,1.95,-2.85).rotation.z=.07
  const lampLights:T.PointLight[]=[]
  for (const x of [-5,5]) for (const z of [-6,6]) {
    mesh(new T.CylinderGeometry(.045,.08,2.8,8),'#44382c',x,1.4,z)
    const lantern=mesh(new T.BoxGeometry(.27,.38,.27),'#ffdb95',x,2.71,z)
    lantern.material.emissive.set('#ffd095')
    const light=new T.PointLight('#ffd19a',0,8,2)
    light.position.set(x,2.68,z)
    lampLights.push(light);scene.add(light)
    mesh(new T.ConeGeometry(.27,.19,4),'#44382c',x,2.96,z).rotation.y=Math.PI/4
  }

  const blooms=new T.InstancedMesh(new T.SphereGeometry(.11,7,4),new T.MeshStandardMaterial({roughness:.85}),96)
  const bud=new T.Object3D()
  const budColors=['#f6dde2','#e8b3cd','#fff2da'].map(color=>new T.Color(color))
  let flowerIndex=0
  for(const x of [-4.5,4.5]){
    mesh(new T.CylinderGeometry(1.52,1.59,.28,36),'#aa9d81',x,.17,3)
    mesh(new T.CylinderGeometry(1.34,1.38,.035,36),'#536646',x,.323,3)
    const shrubShape=new T.IcosahedronGeometry(.24,1)
    for(let i=0;i<16;i++){
      const angle=i*2.4, spread=.24+(i%6)*.17
      const shrub=mesh(shrubShape,['#729457','#93ac64','#537750'][i%3],x+Math.cos(angle)*spread,.44+(i%3)*.09,3+Math.sin(angle)*spread)
      shrub.scale.set(1.3,.8,1)
      for(let flower=0;flower<3;flower++){
        bud.position.set(shrub.position.x+.14*Math.cos(angle+flower*2.4),shrub.position.y+.19,shrub.position.z+.14*Math.sin(angle+flower*2.4))
        bud.scale.set(1.2,.53,1.2)
        bud.updateMatrix()
        blooms.setMatrixAt(flowerIndex,bud.matrix)
        blooms.setColorAt(flowerIndex++,budColors[i%3])
      }
    }
  }
  blooms.receiveShadow=true
  scene.add(blooms)
  const fountain=mesh(new T.CylinderGeometry(1.25,1.38,.28,12),'#a9b1ac',0,.16,-.65)
  mesh(new T.CylinderGeometry(1.09,1.09,.04,40),'#6ba89d',0,.32,-.65)
  const bowlProfile=[[.04,.30],[.23,.30],[.24,.35],[.13,.40],[.095,.49],[.14,.56],[.28,.62],[.31,.68],[.27,.70],[.22,.65],[.04,.60]]
  mesh(new T.LatheGeometry(bowlProfile.map(([radius,height])=>new T.Vector2(radius,height)),32),'#d5ddd1',0,0,-.65)
  const basinRing=mesh(new T.TorusGeometry(1.16,.026,6,44),'#56786b',0,.235,-.65)
  basinRing.rotation.x=-Math.PI/2
  const crest=mesh(new T.TorusGeometry(1.17,.055,7,44),'#e0e5dc',0,.333,-.65)
  crest.rotation.x=-Math.PI/2
  fountain.receiveShadow=true
  const sprayGeometry=new T.BufferGeometry()
  const sprayPositions=new Float32Array(96*3)
  const sprayBuffer=new T.BufferAttribute(sprayPositions,3).setUsage(T.DynamicDrawUsage)
  sprayGeometry.setAttribute('position',sprayBuffer)
  const spray=new T.Points(sprayGeometry,new T.PointsMaterial({color:'#b4e2dc',size:.052,transparent:true,opacity:.8,depthWrite:false}))
  spray.frustumCulled=false
  spray.visible=false
  scene.add(spray)
  const fountainLight=new T.PointLight('#a5e4ce',0,5,2)
  fountainLight.position.set(0,.9,-.65)
  scene.add(fountainLight)
  const grow=growWoodland(scene,terrainHeight)
  const avenue=cherryAvenue(scene,terrainHeight)
  const wildlife=springWildlife(scene)

  const petals=springPetals(scene,terrainHeight)
  return {sun,trunks:[...grow.trunks,...avenue.trunks],animate:(time:number,quality:string,camera:T.Camera,waterOn:boolean,mode:SpringTime,dt:number) => {
    const night=updateSky(camera,mode,dt)
    lampLights.forEach(light=>{light.intensity=night*(quality==='Low'?2.3:8.3)})
    mats.get('#ffdb95')!.emissiveIntensity=night*1.6
    emblem.material.emissiveIntensity=.25+night*.55
    spray.visible=waterOn
    fountainLight.intensity=waterOn?4:0
    if(waterOn){
      for(let i=0;i<96;i++){
        const angle=i*2.399963
        const phase=(time*.9+i/96)%1
        sprayPositions[i*3]=Math.cos(angle)*phase*.93
        sprayPositions[i*3+1]=.76+Math.sin(phase*Math.PI)*.88-phase*.43
        sprayPositions[i*3+2]=-.65+Math.sin(angle)*phase*.93
      }
      sprayBuffer.needsUpdate=true
    }
    grow.update(time,quality,camera)
    avenue.update(time,quality,camera)
    wildlife(time,quality,night)
    petals(time,camera,quality)
    clouds.forEach((cloud,i)=>{cloud.position.x=(i*12+time*.23)%85-42;cloud.visible=night<.76})
    return night
  }}
}
