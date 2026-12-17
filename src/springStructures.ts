import * as T from 'three'

const galleryGate={x:15.6,halfSpan:2.65}
const pavilion={x:-19,z:-7.9}
const junctions=[
  {x:-4.05,z:7.55,turn:-.32,label:'봄 정원 카페 ↙'},
  {x:6.62,z:-5.84,turn:.38,label:'유리 연구관 ↗'},
  {x:14.85,z:2.25,turn:-.36,label:'BLOOM 전시관 →'},
  {x:-11.1,z:1.23,turn:0,label:'거울 호수 · 목교 ←'},
  {x:-22.65,z:18.18,turn:.45,label:'벚꽃 정원'},
] as const
export function springStructureWalls(height:(x:number,z:number)=>number){
  const box=(x:number,z:number,width:number,depth:number,base:number,height:number)=>new T.Box3(
    new T.Vector3(x-width/2,base,z-depth/2),
    new T.Vector3(x+width/2,base+height,z+depth/2),
  )
  return [
    ...[-1,1].map(side=>box(galleryGate.x,side*galleryGate.halfSpan,.43,.43,0,2.8)),
    ...[-1,1].flatMap(side=>[-1,1].map(end=>box(pavilion.x+side*2.12,pavilion.z+end*1.34,.36,.36,0,2.6))),
    ...junctions.map(({x,z})=>box(x,z,.105,.105,height(x,z),1.42)),
  ]
}

export function springStructures(scene:T.Scene,height:(x:number,z:number)=>number){
  const unit=new T.BoxGeometry(1,1,1)
  const stone=new T.MeshStandardMaterial({color:'#d6d5c7',roughness:.88})
  const wood=new T.MeshStandardMaterial({color:'#815851',roughness:.86})
  const painted=new T.MeshStandardMaterial({color:'#416e63',roughness:.82})
  const tile=new T.MeshStandardMaterial({color:'#30434d',roughness:.81,side:T.DoubleSide})
  const lamp=new T.MeshStandardMaterial({color:'#ffe2ac',emissive:'#ffb96b',emissiveIntensity:.1})
  function piece(material:T.MeshStandardMaterial,x:number,y:number,z:number,w:number,h:number,d:number){
    const mesh=new T.Mesh(unit,material)
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true
    scene.add(mesh)
    return mesh
  }

  // Set back from the existing boardwalk, camera sightline, and record stops.
  const {x,z}=pavilion
  piece(stone,x,.09,z,5.4,.18,3.65)
  piece(wood,x,.24,z,4.97,.13,3.28)
  for(const side of [-1,1]){
    for(const front of [-1,1]){
      piece(stone,x+side*2.12,.35,z+front*1.34,.34,.22,.34)
      piece(wood,x+side*2.12,1.39,z+front*1.34,.21,2.11,.21)
      piece(painted,x+side*2.12,2.33,z+front*1.34,.41,.38,.42)
    }
    piece(painted,x,2.42,z+side*1.35,4.82,.18,.22)
    piece(painted,x+side*2.13,2.42,z,.22,.18,3.04)
    piece(wood,x+side*2.13,.94,z-.37,.11,.10,1.8)
    piece(wood,x+side*2.13,.6,z-.37,.1,.08,1.8)
    piece(lamp,x+side*1.65,1.83,z+1.17,.23,.32,.23).castShadow=false
  }
  const roof=new T.PlaneGeometry(6.25,4.65,24,28)
  const vertices=roof.attributes.position
  for(let i=0;i<vertices.count;i++){
    const lx=vertices.getX(i),lz=vertices.getY(i)
    // Float32 vertex coordinates can round slightly past the roof edge.
    const edge=Math.min(1,Math.abs(lz)/2.325), end=Math.abs(lx)/3.125
    const rise=1.22*Math.pow(1-edge,1.65)+.25*Math.pow(end,5)*Math.pow(edge,2)
    const upperCurve=Math.cos(lx*31)*.021
    vertices.setXYZ(i,lx,2.57+rise+upperCurve,lz)
  }
  roof.computeVertexNormals()
  const pavilionRoof=new T.Mesh(roof,tile)
  pavilionRoof.position.set(x,0,z);pavilionRoof.castShadow=true;pavilionRoof.receiveShadow=true
  scene.add(pavilionRoof)
  piece(tile,x,3.82,z,5.44,.14,.16)
  for(const bank of [-1,1]){
    piece(tile,x,2.64,z+bank*2.31,6.17,.075,.14)
    for(let i=0;i<7;i++)piece(painted,x-2.62+i*.87,2.49,z+bank*1.66,.12,.10,.53)
  }
  const glow=new T.PointLight('#ffc27e',0,8,2)
  glow.position.set(x,2,z)
  scene.add(glow)

  // Small markers at the existing training plot, outside the target lanes.
  for(const px of [1.75,8.1]){
    piece(stone,px,.12,12,.38,.24,.38)
    piece(painted,px,1.04,12,.13,1.85,.13)
    piece(lamp,px,1.94,12,.19,.25,.19).castShadow=false
  }

  // The bronze arch marks the east entrance before the first exhibition court.
  const bronze=new T.MeshStandardMaterial({color:'#9c644b',roughness:.54,metalness:.26})
  const {x:gateX,halfSpan}=galleryGate
  for(const side of [-1,1]){
    piece(stone,gateX,.15,side*halfSpan,.43,.3,.43)
    piece(bronze,gateX,1.45,side*halfSpan,.19,2.4,.19)
    piece(lamp,gateX,2.65,side*halfSpan,.21,.24,.21).castShadow=false
  }
  for(const offset of [-.21,.21]){
    const arch=new T.CatmullRomCurve3([-1,-.67,-.33,0,.33,.67,1].map(t=>
      new T.Vector3(gateX+offset,2.48+1.27*(1-t*t),t*halfSpan)))
    const beam=new T.Mesh(new T.TubeGeometry(arch,24,.069,8,false),bronze)
    beam.castShadow=true
    scene.add(beam)
  }
  for(const offset of [-1.8,-.9,0,.9,1.8]){
    const y=2.48+1.27*(1-(offset/halfSpan)**2)
    piece(bronze,gateX,y,offset,.5,.095,.095)
  }
  const glass=new T.MeshStandardMaterial({color:'#668d80',roughness:.37,metalness:.12})
  for(const end of [-1,1]){
    // Low inset markers flank the garden approach and are flush with the route.
    for(let i=0;i<5;i++){
      const marker=piece(i===0||i===4?glass:stone,end*(1.16+i*.09),.012,9+i*1.04,.18,.024,.62)
      marker.rotation.y=end*.18
      marker.castShadow=false
    }
  }
  for(const {x,z,turn,label} of junctions){
    const y=height(x,z)
    const canvas=document.createElement('canvas')
    canvas.width=384
    canvas.height=96
    const context=canvas.getContext('2d')!
    context.fillStyle='#eee4c8'
    context.fillRect(0,0,384,96)
    context.strokeStyle='#765b40'
    context.strokeRect(7,7,370,82)
    context.fillStyle='#39352b'
    context.textAlign='center'
    context.textBaseline='middle'
    context.font='600 31px "Malgun Gothic", sans-serif'
    context.fillText(label,192,48,346)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const post=new T.Group()
    post.position.set(x,y,z)
    post.rotation.y=turn
    const shaft=new T.Mesh(unit,wood)
    shaft.scale.set(.105,1.42,.105)
    shaft.position.y=.71
    post.add(shaft)
    const backing=new T.Mesh(unit,wood)
    backing.position.set(0,1.3,.03)
    backing.scale.set(1.58,.41,.05)
    post.add(backing)
    const board=new T.Mesh(new T.PlaneGeometry(1.56,.39),new T.MeshStandardMaterial({map}))
    board.position.set(0,1.3,.06)
    post.add(board)
    scene.add(post)
  }
  return (night:number)=>{lamp.emissiveIntensity=.16+night*1.8;glow.intensity=night*12}
}
