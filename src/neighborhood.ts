import * as T from 'three'
import { springPlace } from './springLabels'
import { creek, neighborhood, researchStations } from './neighborhoodLayout'
import { eaveRoof } from './springArchitecture'
import { terrainHeight } from './plaza'

const [cafe,glass,library,stage,deck]=neighborhood
const base=(site:{x:number;z:number})=>terrainHeight(site.x,site.z)+.14
const deckHeight=()=>base(deck)+3.2
const stairCount=18
const tread=.375
const stairStart=deck.z+2.5+stairCount*tread
const glassEntry=glass.z+glass.d/2
const glassRampLength=1.65
export const scopeView=()=>({x:deck.x+.22,y:deckHeight()+1.62,z:deck.z-2.31})
export const scopeAccessible=(x:number,z:number)=>Math.abs(x-deck.x)<3.48&&Math.abs(z-deck.z)<2.48
export const neighborhoodActivities=[
  {x:cafe.x+2,z:cafe.z+4,label:'테라스 의자에 앉기',kind:'bench',text:'따뜻한 햇살이 테라스에 들어옵니다.',seatY:base(cafe)-.08,seatZ:cafe.z+4},
  {x:cafe.x-1.8,z:cafe.z-1,label:'카페 주인과 대화',kind:'book',text:'“오늘은 호수 쪽이 조용해요. 온실에 가면 잎 색깔도 한번 비교해 보세요.”'},
  ...researchStations.map(station=>({...station,kind:'research'})),
  {x:library.x+2.2,z:library.z+1.25,label:'개발 일지 읽기',kind:'book',text:'첫 번째 개선 기록. 넓은 길을 걷다 쉬어 갈 곳이 부족해 장소를 늘렸고, 지도에는 걸어갈 방향을 표시했습니다.'},
  {x:library.x+2.2,z:library.z-1.2,label:'책장 뒤쪽의 메모 읽기',kind:'book',text:'숨은 기록 · 테스트는 Enter 한 번으로 끝나지 않는다. 직접 한 바퀴 걸어 보자.'},
  {x:stage.x,z:stage.z+3.4,label:'야외 무대 상영작 보기',kind:'screen'},
  {x:stage.x+2.4,z:stage.z+1.5,label:'게임 스튜디오 · 신호 잡기',kind:'arcade'},
  {x:deck.x,z:deck.z-.65,label:'망원경으로 월드 바라보기',kind:'scope'},
  {x:-22,z:18,label:'숨은 숲길의 표식 살펴보기',kind:'book',text:'나무에 새긴 작은 단풍잎이 전망대로 이어지는 길을 표시합니다.'},
  {x:stage.x+5.1,z:stage.z+1.9,label:'단풍 조형물 조명 바꾸기',kind:'art'},
]

export function neighborhoodFloor(x:number,z:number){
  if(Math.abs(x-glass.x)<1.08&&z>=glassEntry&&z<=glassEntry+glassRampLength){
    return T.MathUtils.lerp(base(glass),terrainHeight(x,z),(z-glassEntry)/glassRampLength)
  }
  if(Math.abs(x-creek.bridgeX)<.85&&Math.abs(z-creek.z)<1.65)return terrainHeight(creek.bridgeX,creek.z)+.64
  if(Math.abs(x-deck.x)<1.25&&z>=deck.z+2.5&&z<=stairStart){
    return T.MathUtils.lerp(terrainHeight(deck.x,stairStart),deckHeight(),Math.ceil((stairStart-z)/tread)/stairCount)
  }
  for(const site of neighborhood){
    if(Math.abs(x-site.x)<site.w/2 && Math.abs(z-site.z)<site.d/2)return site===deck?deckHeight():base(site)
  }
  if(Math.abs(x-cafe.x)<4&&z>=cafe.z+3&&z<cafe.z+5.15)return base(cafe)
}

export function neighborhoodWalls(){
  const wall=(x:number,z:number,w:number,d:number,height:number)=>new T.Box3(
    new T.Vector3(x-w/2,0,z-d/2),new T.Vector3(x+w/2,height,z+d/2))
  return [cafe,glass,library].flatMap(site=>{
    const {x,z,w,d}=site
    const h=base(site)+3.25
    return [wall(x-w/2,z,.31,d,h),wall(x+w/2,z,.31,d,h),wall(x,z-d/2,w,.31,h),
      ...[-1,1].map(side=>wall(x+side*(w/4+.54),z+d/2,w/2-1.08,.30,h))]
  }).concat([
    wall(cafe.x-1.8,cafe.z-1.7,2.6,.9,base(cafe)+1.1),
    ...[-1,1].flatMap(side=>[
      wall(cafe.x+side*2,cafe.z+4,.62,.53,base(cafe)+.9),
      wall(cafe.x+side*2,cafe.z+4.9,1.26,.86,base(cafe)+.78),
      wall(library.x+side*3.1,library.z-2.25,1.78,.52,base(library)+2.35),
    ]),
    ...researchStations.map(station=>wall(station.x,station.z-.72,1.49,.83,base(glass)+.94)),
    wall(library.x+2.2,library.z+1.9,1.32,.59,base(library)+.84),
    wall(stage.x,stage.z-2.22,7.6,.27,base(stage)+3.05),
    ...[-1,1].map(side=>wall(stage.x+side*3.65,stage.z+1.5,.19,.19,base(stage)+3.3)),
    wall(stage.x+2.4,stage.z+.93,.71,.53,base(stage)+1.15),
    wall(deck.x-3.5,deck.z,.18,5,deckHeight()+1.1),
    wall(deck.x+3.5,deck.z,.18,5,deckHeight()+1.1),
    wall(deck.x,deck.z-2.5,7,.18,deckHeight()+1.1),
    ...[-1,1].map(side=>wall(deck.x+side*2.34,deck.z+2.5,2.32,.18,deckHeight()+1.1)),
    ...[-1,1].map(side=>wall(deck.x+side*1.25,(stairStart+deck.z+2.5)/2,.1,stairStart-deck.z-2.5,deckHeight()+1.1)),
  ])
}

export function buildNeighborhood(scene:T.Scene){
  const materials={
    wood:new T.MeshStandardMaterial({color:'#805840',roughness:.84}),
    light:new T.MeshStandardMaterial({color:'#d8c5a7',roughness:.88}),
    wall:new T.MeshStandardMaterial({color:'#e7e2d6',roughness:.92}),
    iron:new T.MeshStandardMaterial({color:'#45534b',metalness:.38,roughness:.54}),
    glass:new T.MeshPhysicalMaterial({color:'#9ed0bf',transparent:true,opacity:.19,roughness:.19,metalness:.15,depthWrite:false,side:T.DoubleSide}),
    soil:new T.MeshStandardMaterial({color:'#493828',roughness:1}),
    leaf:new T.MeshStandardMaterial({color:'#6d814f',roughness:.84}),
    blossom:new T.MeshStandardMaterial({color:'#e8bfca',roughness:.86}),
    ceramic:new T.MeshStandardMaterial({color:'#dbe5dc',roughness:.48}),
    warm:new T.MeshStandardMaterial({color:'#ead4ab',emissive:'#ffbe73',emissiveIntensity:.15}),
  }
  const parts:T.Mesh[]=[]
  const cube=new T.BoxGeometry(1,1,1)
  const leaves=new T.IcosahedronGeometry(1,1)
  const bud=new T.SphereGeometry(1,7,5)
  const cup=new T.CylinderGeometry(.50,.42,1,12)
  const interiorLights:T.PointLight[]=[]
  function part(w:number,h:number,d:number,x:number,y:number,z:number,material: keyof typeof materials,geometry:T.BufferGeometry=cube){
    const item=new T.Mesh(geometry,materials[material])
    item.scale.set(w,h,d)
    item.position.set(x,y,z)
    item.castShadow=material!=='glass'
    item.receiveShadow=true
    scene.add(item)
    parts.push(item)
    return item
  }
  function sign(label:string,x:number,y:number,z:number,width:number){
    const canvas=document.createElement('canvas')
    canvas.width=640;canvas.height=120
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle='#3e493c';ctx.fillRect(0,0,640,120)
    ctx.fillStyle='#fff0d1';ctx.font='bold 56px "Malgun Gothic", sans-serif';ctx.textAlign='center'
    ctx.fillText(label,320,81,585)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    const panel=new T.Mesh(new T.PlaneGeometry(width,width*120/640),new T.MeshBasicMaterial({map:texture}))
    panel.position.set(x,y,z)
    scene.add(panel)
  }
  function planter(x:number,y:number,z:number,count:number){
    part(1.4,.35,.64,x,y+.18,z,'wood')
    part(1.31,.04,.56,x,y+.36,z,'soil')
    for(let i=0;i<count;i++){
      const plant=part(.19+i%3*.08,.24+i%4*.06,.23,x-.53+i*.18,y+.53+i%3*.08,z+Math.sin(i*2)*.12,'leaf',leaves)
      plant.rotation.set(i*.27,i*2.4,i*.17)
      if(i%2===0)part(.15,.085,.15,plant.position.x,plant.position.y+.16,plant.position.z,'blossom',bud)
    }
  }

  for(const site of [cafe,glass,library]){
    const {x,z,w,d}=site
    const y=base(site)
    const pane=site===glass?'glass':'wall'
    part(w,.23,d,x,y-.115,z,'light')
    part(w,3.2,.14,x,y+1.6,z-d/2,pane)
    for(const side of [-1,1]){
      part(.14,3.2,d,x+side*w/2,y+1.6,z,pane)
      const bay=x+side*(w/4+.54)
      part(w/2-1.08,.54,.16,bay,y+.27,z+d/2,'wood')
      part(w/2-1.08,2.42,.10,bay,y+1.75,z+d/2,'glass')
      for(let i=0;i<4;i++){
        part(.105,3.24,.18,x+side*(1.08+i*(w/2-1.08)/3),y+1.6,z+d/2,'iron')
        part(.18,3.24,.105,x+side*w/2,y+1.6,z-d/2+i*d/3,'iron')
      }
      part(w/2-1.08,.1,.16,bay,y+1.31,z+d/2,'iron')
      if(site===glass){
        const roof=part(w*.565,.115,d+.65,x+side*w*.251,y+3.65,z,'glass')
        roof.rotation.z=-side*.235
        for(let rib=0;rib<8;rib++){
          const beam=part(w*.56,.12,.09,x+side*w*.25,y+3.72,z-d/2+rib*d/7,'iron')
          beam.rotation.z=-side*.235
        }
      }
      planter(x+side*(w/2-.8),y,z+d/2+.66,6)
    }
    if(site!==glass){
      const roof=new T.Mesh(eaveRoof(w+1.3,d+1.45,site===cafe?.96:.82),new T.MeshStandardMaterial({
        color:site===cafe?'#344953':'#485862',roughness:.86,side:T.DoubleSide,
      }))
      roof.position.set(x,y+3.26,z)
      roof.castShadow=roof.receiveShadow=true
      scene.add(roof)
      part(w+1.18,.13,.18,x,y+(site===cafe?4.22:4.08),z,'iron')
      for(const side of [-1,1]){
        for(let r=0;r<10;r++)part(.105,.105,.41,x-w/2+r*w/9,y+3.25,z+side*(d/2+.32),'wood')
      }
    }
    part(w+.55,.17,.24,x,y+3.13,z+d/2,'iron')
    sign(springPlace(site.name),x,y+3.18,z+d/2+.16,3.5)
    const interior=new T.PointLight('#ffd497',0,7,2)
    interior.position.set(x,y+2.78,z-.55)
    interiorLights.push(interior);scene.add(interior)
    part(.48,.09,.48,x,y+2.87,z-.55,'warm')
    if(site===glass){
      part(w+.16,.11,.12,x,y+4.16,z,'iron')
      for(let column=1;column<5;column++)part(.083,2.94,.12,x-w/2+column*w/5,y+1.57,z-d/2,'iron')
    }else{
      part(1.55,1.35,.12,x+2.3,y+1.9,z-d/2+.11,'glass')
      for(const offset of [-.81,0,.81])part(.055,1.46,.13,x+2.3+offset,y+1.9,z-d/2+.18,'iron')
    }
  }
  const cafeY=base(cafe)
  part(8,.17,2.15,cafe.x,cafeY-.085,cafe.z+4.075,'wood')
  part(2.5,1.02,.83,cafe.x-1.8,cafeY+.51,cafe.z-1.7,'wood')
  part(2.6,.09,.9,cafe.x-1.8,cafeY+1.05,cafe.z-1.7,'light')
  for(let shelf=0;shelf<3;shelf++){
    part(2.7,.09,.32,cafe.x-1.8,cafeY+1.22+shelf*.37,cafe.z-2.63,'wood')
    for(let i=0;i<8;i++)part(.17,.19,.17,cafe.x-2.82+i*.28,cafeY+1.37+shelf*.37,cafe.z-2.59,i%3===0?'ceramic':'warm',cup)
  }
  for(let i=0;i<4;i++)part(.18,.22,.18,cafe.x-2.54+i*.29,cafeY+1.22,cafe.z-1.57,'ceramic',cup)
  sign('벚꽃차  /  레몬 에이드',cafe.x-1.75,cafeY+1.98,cafe.z-1.21,2.15)
  for(const side of [-1,1]){
    const x=cafe.x+side*2
    part(1.26,.10,.86,x,cafeY+.72,cafe.z+4.9,'light')
    part(.15,.72,.15,x,cafeY+.36,cafe.z+4.9,'iron')
    part(.62,.12,.53,x,cafeY+.42,cafe.z+4,'wood')
    part(.63,.55,.08,x,cafeY+.65,cafe.z+3.77,'wood')
  }
  for(const [i,station] of researchStations.entries()){
    const {x,z,label}=station
    const y=base(glass)
    part(1.49,.10,.83,x,y+.88,z-.72,'light')
    for(const side of [-1,1])part(.10,.84,.68,x+side*.63,y+.42,z-.72,'iron')
    part(1.04,.46,.10,x,y+1.27,z-1.04,'iron')
    sign(label.split(' · ')[0],x,y+1.28,z-.979,1.01)
    part(.34,.064,.18,x-.27,y+.975,z-.62,i%2?'ceramic':'warm')
    part(.14,.19,.14,x+.43,y+1.025,z-.68,'iron')
  }
  const landing=new T.PlaneGeometry(2.12,glassRampLength,4,10)
  landing.rotateX(-Math.PI/2)
  const rampPoints=landing.attributes.position
  for(let i=0;i<rampPoints.count;i++){
    const x=glass.x+rampPoints.getX(i)
    const z=glassEntry+glassRampLength/2+rampPoints.getZ(i)
    rampPoints.setXYZ(i,x,(neighborhoodFloor(x,z)??terrainHeight(x,z))+.008,z)
  }
  landing.computeVertexNormals()
  const ramp=new T.Mesh(landing,materials.light)
  ramp.receiveShadow=true
  scene.add(ramp)

  for(const side of [-1,1]){
    const y=base(library)
    const x=library.x+side*3.1
    part(1.65,2.35,.17,x,y+1.17,library.z-2.35,'wood')
    for(let shelf=0;shelf<4;shelf++){
      part(1.78,.075,.44,x,y+.25+shelf*.52,library.z-2.15,'light')
      for(let book=0;book<7;book++){
        part(.13+(book%3)*.018,.27+(book%4)*.025,.24,x-.68+book*.215,y+.43+shelf*.52,library.z-2.09,book%3===0?'iron':book%3===1?'leaf':'wood')
      }
    }
  }
  const libraryY=base(library)
  part(1.32,.1,.59,library.x+2.2,libraryY+.79,library.z+1.9,'light')
  for(const side of [-1,1])part(.09,.77,.39,library.x+2.2+side*.51,libraryY+.38,library.z+1.9,'iron')
  part(.45,.035,.3,library.x+2.25,libraryY+.862,library.z+1.83,'ceramic').rotation.y=.21
  const stageY=base(stage)
  part(8,.25,5,stage.x,stageY-.125,stage.z,'wood')
  part(7.6,3.05,.27,stage.x,stageY+1.525,stage.z-2.22,'iron')
  sign('게임 스튜디오 · 야외 상영',stage.x,stageY+2.65,stage.z-2.06,4.5)
  for(const side of [-1,1])part(.19,3.3,.19,stage.x+side*3.65,stageY+1.65,stage.z+1.5,'iron')
  const studioRoof=new T.Mesh(eaveRoof(8.2,5.4,.52),new T.MeshStandardMaterial({color:'#42565c',side:T.DoubleSide,roughness:.82}))
  studioRoof.position.set(stage.x,stageY+3.27,stage.z-.25)
  studioRoof.castShadow=studioRoof.receiveShadow=true
  scene.add(studioRoof)
  part(.71,.96,.53,stage.x+2.4,stageY+.50,stage.z+.93,'wood')
  part(.61,.29,.10,stage.x+2.4,stageY+1.08,stage.z+1.10,'iron')
  sign('SIGNAL',stage.x+2.4,stageY+1.09,stage.z+1.165,.55)
  const screenTexture=new T.TextureLoader().load('/archive/media/neon-pulse.webp')
  screenTexture.colorSpace=T.SRGBColorSpace
  const preview=new T.Mesh(new T.PlaneGeometry(1.55,1.98),new T.MeshBasicMaterial({map:screenTexture}))
  preview.position.set(stage.x,stageY+1.28,stage.z-2.06)
  scene.add(preview)
  for(let row=0;row<2;row++)part(6,.16,.35,stage.x,terrainHeight(stage.x,stage.z+4.3+row*1.33)+.48,stage.z+4.3+row*1.33,'light')
  const sculptureMaterial=materials.light.clone()
  sculptureMaterial.emissive.set(0xfab46b)
  const sculpture=part(.47,.8,.19,stage.x+5.1,terrainHeight(stage.x+5.1,stage.z+1.9)+1.15,stage.z+1.9,'light',leaves)
  sculpture.material=sculptureMaterial
  part(.65,.38,.62,sculpture.position.x,sculpture.position.y-.82,sculpture.position.z,'iron')

  const platform=deckHeight()
  part(deck.w,.24,deck.d,deck.x,platform-.12,deck.z,'wood')
  for(const side of [-1,1]){
    part(.1,.12,5,deck.x+side*3.5,platform+.93,deck.z,'iron')
    for(let post=0;post<4;post++)part(.105,1,.105,deck.x+side*3.5,platform+.5,deck.z-2.5+post*1.666,'iron')
    part(2.32,.11,.11,deck.x+side*2.34,platform+.9,deck.z+2.5,'iron')
  }
  part(7,.11,.11,deck.x,platform+.9,deck.z-2.5,'iron')
  for(let row=0;row<stairCount;row++){
    const z=stairStart-(row+.5)*tread
    const step=neighborhoodFloor(deck.x,z)!
    part(2.5,.21,tread+.008,deck.x,step-.105,z,'light')
    if(row%3===0||row===stairCount-1){
      for(const side of [-1,1])part(.085,1,.085,deck.x+side*1.19,step+.5,z,'iron')
    }
  }
  for(const side of [-1,1]){
    for(const edge of [-1,1]){
      const x=deck.x+side*3.13,z=deck.z+edge*2.13
      const ground=terrainHeight(x,z)
      part(.32,platform-ground,.32,x,(platform+ground)/2,z,'wood')
      const brace=part(.18,3,.18,x-side*.78,platform-1.29,z,'iron')
      brace.rotation.z=-side*.54
    }
    const bottom=terrainHeight(deck.x,stairStart)+1.04
    const top=platform+1.04
    const length=stairCount*tread
    const rail=part(.083,.088,Math.hypot(length,top-bottom),deck.x+side*1.19,(top+bottom)/2,stairStart-length/2,'iron')
    rail.rotation.x=Math.atan2(top-bottom,length)
  }
  part(.15,1.28,.16,deck.x,platform+.64,deck.z-1.67,'iron')
  part(.24,.25,.84,deck.x,platform+1.39,deck.z-1.67,'iron').rotation.x=.23
  sign(springPlace(deck.name),deck.x,platform+1.25,deck.z+2.66,2.25)
  for(const side of [-1,1]){
    part(1.6,.11,.43,deck.x+side*2.15,platform+.48,deck.z-.98,'light')
    for(const offset of [-.56,.56])part(.1,.46,.31,deck.x+side*2.15+offset,platform+.23,deck.z-.98,'iron')
  }

  const waterLevel=terrainHeight(creek.bridgeX,creek.z)+.455
  const water=part(creek.halfLength*2,.025,creek.halfWidth*2,creek.x,waterLevel,creek.z,'glass')
  water.material=new T.MeshStandardMaterial({color:'#668e87',metalness:.25,roughness:.23})
  water.castShadow=false
  for(let plank=0;plank<11;plank++)part(1.7,.09,.29,creek.bridgeX,waterLevel+.14,creek.z-1.45+plank*.29,'wood')
  for(const side of [-1,1]){
    const x=creek.bridgeX+side*.85
    part(.09,.08,3.05,x,waterLevel+.66,creek.z,'iron')
    for(const z of [creek.z-1.51,creek.z+1.51])part(.1,.52,.1,x,waterLevel+.41,z,'wood')
  }
  for(let i=0;i<18;i++){
    const x=-23-i*.47
    const z=17+Math.sin(i*.23)*1.7+i*.43
    part(.62+(i%3)*.13,.075,.38,x,terrainHeight(x,z)+.025,z,'light').rotation.y=i*.41
  }

  // Batch nearby static pieces without merging distant buildings into one culling volume.
  const batches=new Map<string,T.Mesh[]>()
  for(const item of parts){
    if(item===sculpture||item===water||Array.isArray(item.material)||item.material.transparent)continue
    const key=[item.geometry.id,item.material.id,Math.floor(item.position.x/12),Math.floor(item.position.z/12)].join(':')
    const cluster=batches.get(key)??[]
    cluster.push(item)
    batches.set(key,cluster)
  }
  for(const cluster of batches.values()){
    if(cluster.length<3)continue
    const [first]=cluster
    const batch=new T.InstancedMesh(first.geometry,first.material,cluster.length)
    batch.castShadow=first.castShadow
    batch.receiveShadow=true
    cluster.forEach((item,index)=>{
      item.updateMatrix()
      batch.setMatrixAt(index,item.matrix)
      scene.remove(item)
    })
    batch.computeBoundingSphere()
    scene.add(batch)
  }

  return {
    update(time:number,lit:boolean,night:number){
      materials.warm.emissiveIntensity=.13+night*1.28
      interiorLights.forEach(light=>{light.intensity=night*9.5})
      sculptureMaterial.emissiveIntensity=lit?.7:0
      sculpture.rotation.y=time*(lit?.83:.15)
      sculpture.scale.y=.8+Math.sin(time*1.1)*(lit?.14:.045)
      water.material.roughness=.23+Math.sin(time*.72)*.055
    },
  }
}
