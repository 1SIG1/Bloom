import * as T from 'three'
import { insideNewBuilding } from './neighborhoodLayout'
import { onSpringRoute,springRoutes } from './springRoutes'
const extent=144

export function trailOffset(distance:number){
  return Math.sin((distance-8)*.19)*1.55*Math.sin(T.MathUtils.clamp((distance-8)/22,0,1)*Math.PI)
}

export function seeded(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

export function landscapeTexture(){
  const canvas=document.createElement('canvas')
  const size=1536
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d')!
  const layer=ctx.createImageData(size,size)
  const rand=seeded(15)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const wx=(x/size-.5)*extent,wz=(y/size-.5)*extent
    const grit=rand()*26
    const variation=Math.sin(wx*.28+wz*.31)*8+Math.sin(wz*.78)*4+Math.sin(wx*.43-wz*.23)*4
    const index=(y*size+x)*4
    layer.data[index]=73+variation+grit*.62
    layer.data[index+1]=112+variation+grit*.73
    layer.data[index+2]=55+variation+grit*.55
    layer.data[index+3]=255
  }
  ctx.putImageData(layer,0,0)
  const roads=document.createElement('canvas')
  roads.width=roads.height=size
  const stone=roads.getContext('2d')!
  const tile=document.createElement('canvas')
  tile.width=256
  tile.height=144
  const pavement=tile.getContext('2d')!
  pavement.fillStyle='#7c735e'
  pavement.fillRect(0,0,256,144)
  for(let row=0;row<18;row++)for(let col=-1;col<16;col++){
    const x=col*16+(row%2)*8, y=row*8
    const shade=Math.floor(133+rand()*40)
    pavement.fillStyle=`rgb(${shade+15},${shade+9},${shade})`
    pavement.beginPath()
    pavement.moveTo(x+.6,y+2)
    pavement.lineTo(x+3,y+.4)
    pavement.lineTo(x+14,y+rand()*1.4)
    pavement.lineTo(x+15.5,y+4.9)
    pavement.lineTo(x+13.7,y+7.5)
    pavement.lineTo(x+2.4,y+7)
    pavement.closePath()
    pavement.fill()
  }
  const pixel=(value:number)=>(value/extent+.5)*size
  for(const route of springRoutes){
    for(const [i,[x,z]] of route.points.entries()){
      if(i===0){ctx.beginPath();ctx.moveTo(pixel(x),pixel(z));stone.beginPath();stone.moveTo(pixel(x),pixel(z))}
      else{ctx.lineTo(pixel(x),pixel(z));stone.lineTo(pixel(x),pixel(z))}
    }
    ctx.lineJoin=ctx.lineCap=stone.lineJoin=stone.lineCap='round'
    ctx.strokeStyle='#8e795a'
    ctx.lineWidth=(route.width+.47)*size/extent
    ctx.stroke()
    stone.strokeStyle='#fff'
    stone.lineWidth=route.width*size/extent
    stone.stroke()
  }
  stone.globalCompositeOperation='source-in'
  stone.fillStyle=stone.createPattern(tile,'repeat')!
  stone.fillRect(0,0,size,size)
  ctx.drawImage(roads,0,0)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=8
  return texture
}

export function growWoodland(scene:T.Scene,height:(x:number,z:number)=>number){
  const rand=seeded(762)
  const groves=[
    [-9,-8,4.8,12], [9,-9,4.9,12], [-9,9,5.4,13], [9,9,4.8,12],
    [-22,-8,4.6,11], [-23,8,4.7,12], [13,-22,6.8,17], [-13,-23,6.8,17],
    [-8,22,4.7,15], [9,24,4.9,15], [29,13,6,14], [-35,-18,6,14], [50,20,8,16], [50,-21,8,16], [-46,13,8,16], [-39,33,7,9], [23,38,9,15], [22,-41,9,18],
    [-6,15,1.85,5],[6,15,1.85,5],[-6,-28,1.8,5],[6,-29,1.8,5],
  ]
  const timber=new T.CylinderGeometry(.62,1,1,7)
  const bark=new T.MeshStandardMaterial({color:'#59413c',roughness:.98})
  const leaf=new T.BufferGeometry()
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.38,.36,.04,-.53,.68,0,-.23,.66,.12,0,1,0,.23,.66,.12,.53,.68,0,.38,.36,.04,0,.46,.19],3))
  leaf.setIndex([0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8])
  leaf.computeVertexNormals()
  const buds=new T.IcosahedronGeometry(1,1)
  const points=buds.attributes.position
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
    const edge=1+.12*Math.cos(x*9+z*6)*Math.sin(y*8+z*4)
    points.setXYZ(i,x*edge,y*edge*.76,z*edge)
  }
  const distantBuds=new T.IcosahedronGeometry(1,0)
  distantBuds.scale(1,.78,1)
  // Smooth each lobe as an ellipsoid while retaining the uneven canopy silhouette.
  const normal=new T.Vector3()
  for(const [geometry,verticalScale] of [[buds,.76],[distantBuds,.78]] as const){
    const positions=geometry.attributes.position
    const normals=geometry.attributes.normal
    for(let index=0;index<positions.count;index++){
      normal.set(positions.getX(index),positions.getY(index)/(verticalScale*verticalScale),positions.getZ(index)).normalize()
      normals.setXYZ(index,normal.x,normal.y,normal.z)
    }
  }
  const foliage=new T.MeshStandardMaterial({roughness:.94})
  const wind={value:0}
  foliage.onBeforeCompile=shader=>{
    shader.uniforms.springWind=wind
    shader.vertexShader='uniform float springWind;\n'+shader.vertexShader
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.x += sin(springWind*.75 + instanceMatrix[3].x*.28 + instanceMatrix[3].z*.36)*.065*position.y;`)
  }
  const twig=new T.Object3D()
  const axis=new T.Vector3(0,1,0), direction=new T.Vector3()
  const colors=[
    ['#f1c5d4','#e6a9bf','#f9d9e3','#e0a1b7'],
    ['#d18caa','#e2a7bb','#f0c2d1','#c67b9d'],
    ['#f2eee2','#fff8ed','#e0e4cc','#f0d9db'],
    ['#aecd80','#bed995','#8caf6b','#cee3a4'],
  ].map(group=>group.map(color=>new T.Color(color)))
  const batches:{detail:T.InstancedMesh;simple:T.InstancedMesh;stems:T.InstancedMesh;treeCount:number}[]=[]
  const trunks:T.Box3[]=[]
  const clusterCount=6
  groves.forEach(([cx,cz,radius,count],group)=>{
    const stems=new T.InstancedMesh(timber,bark,count*13)
    const crown=new T.InstancedMesh(buds,foliage,count*6*clusterCount)
    const simple=new T.InstancedMesh(distantBuds,foliage,count*6*clusterCount)
    const clusters:{matrix:T.Matrix4;color:T.Color}[][]=[]
    let trees=0
    for(let i=0;i<count;i++){
      const angle=rand()*Math.PI*2, offset=Math.sqrt(rand())*radius
      let x=cx+Math.cos(angle)*offset
      const z=cz+Math.sin(angle)*offset
      const onDeckApproach=Math.abs(x+31)<3.2&&z>=24&&z<34
      const inLakeSightline=z>-.5&&z<22&&Math.abs(x-(-19-z*.55))<3.3
      if(onDeckApproach||inLakeSightline||(Math.abs(x+19)<3.5&&Math.abs(z+7.9)<3.0)||insideNewBuilding(x,z,1.2)||(z>5&&z<17&&Math.abs(x)<5.4)||Math.hypot(x,z)<8.7||Math.abs(x)<3||Math.abs(z)<3||
         (Math.abs(x)<6.5&&z<-13&&z>-25)||(x>11&&x<26&&Math.abs(z)<5)||
         ((x+19)/9)**2+(z/5.8)**2<1)continue
      if(z>=5&&z<11.2&&Math.abs(x-24)<4.5)x+=x<24?-4.2:4.2
      if(z>8.2&&z<12.8&&x>2.6&&x<7.8)x=8.35+(x-2.6)*.7
      if(onSpringRoute(x,z,.42)||(x<-1&&x>-13&&z>6&&z<16))continue
      const y=height(x,z), h=3.3+rand()*3.8
      const trunkRadius=.18+h*.017
      trunks.push(new T.Box3(new T.Vector3(x-trunkRadius,y,z-trunkRadius),new T.Vector3(x+trunkRadius,y+h*.45,z+trunkRadius)))
      const palette=colors[group===15?2:group>=18?0:(i+group)%7===0?3:(i+group)%6===0?2:group%3===1?1:0]
      const treeClusters:{matrix:T.Matrix4;color:T.Color}[]=[]
      const segment=(ax:number,ay:number,az:number,bx:number,by:number,bz:number,r:number,index:number)=>{
        direction.set(bx-ax,by-ay,bz-az)
        twig.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2)
        twig.scale.set(r,direction.length(),r)
        twig.quaternion.setFromUnitVectors(axis,direction.normalize())
        twig.updateMatrix()
        stems.setMatrixAt(index,twig.matrix)
      }
      const lean=(rand()-.5)*1.2
      segment(x,y,z,x+lean*.34,y+h*.53,z-.12,.18+h*.017,trees*13)
      for(let b=0;b<6;b++){
        const a=b*2.4+angle,r=(.75+rand()*.65)*h*.31
        const tx=x+Math.cos(a)*r+lean,tz=z+Math.sin(a)*r, ty=y+h*(.67+b*.058)
        const sx=x+lean*.33,sy=y+h*(.39+b*.027),sz=z-.12
        const kx=T.MathUtils.lerp(sx,tx,.54),ky=T.MathUtils.lerp(sy,ty,.61),kz=T.MathUtils.lerp(sz,tz,.54)
        segment(sx,sy,sz,kx,ky,kz,.075+h*.01,trees*13+b*2+1)
        segment(kx,ky,kz,tx,ty,tz,.043+h*.006,trees*13+b*2+2)
        for(let l=0;l<clusterCount;l++){
          const a2=l*2.399+a, u=l===0?0:(.25+rand()*.8)*h*.19
          twig.position.set(tx+Math.cos(a2)*u,ty+(rand()-.44)*h*.2,tz+Math.sin(a2)*u)
          twig.rotation.set(rand()*.4,rand()*6.28,rand()*.45)
          const scale=h*(l===0?.175:.105+rand()*.06)
          twig.scale.set(scale*(.85+rand()*.44),scale*(.67+rand()*.42),scale)
          twig.updateMatrix()
          treeClusters[l*6+b]={matrix:twig.matrix.clone(),color:palette[Math.floor(rand()*palette.length)]}
        }
      }
      trees++
      clusters.push(treeClusters)
    }
    for(let layer=0;layer<6*clusterCount;layer++)for(let tree=0;tree<trees;tree++){
      const cluster=clusters[tree][layer]
      const index=layer*trees+tree
      for(const batch of [crown,simple]){
        batch.setMatrixAt(index,cluster.matrix)
        batch.setColorAt(index,cluster.color)
      }
    }
    stems.count=trees*13
    crown.count=simple.count=trees*6*clusterCount
    stems.castShadow=true
    stems.receiveShadow=true
    crown.receiveShadow=simple.receiveShadow=true
    crown.computeBoundingSphere()
    simple.boundingSphere=crown.boundingSphere?.clone()??null
    if(trees)batches.push({detail:crown,simple,stems,treeCount:trees})
    scene.add(stems,crown,simple)
  })
  const blade=new T.BufferGeometry()
  blade.setAttribute('position',new T.Float32BufferAttribute([-.08,0,0,.08,0,0,.03,.36,.05,0,0,-.09,0,0,.09,.051,.43,.01],3))
  blade.computeVertexNormals()
  const cover=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.95})
  const ground=new T.InstancedMesh(blade,cover,2500)
  const litter=new T.InstancedMesh(leaf,cover,1350)
  const stone=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:'#887967',roughness:.98}),70)
  const greens=['#72954f','#9fbd65','#649052'].map(c=>new T.Color(c))
  for(const [batch,isLeaf] of [[ground,false],[litter,true],[stone,false]] as const){
    for(let i=0;i<batch.count;i++){
      const distance=8.75+rand()*24
      const side=(rand()>.5?1:-1)
      const bank=trailOffset(distance)+side*(isLeaf?.52+rand()*2.1:1.9+Math.pow(rand(),1.8)*4.6)
      const heading=Math.floor(rand()*4)
      const x=heading%2?bank:distance*(heading===0?1:-1)
      const z=heading%2?distance*(heading===1?1:-1):bank
      const lake=((x+19)/8.2)**2+(z/4.95)**2<1
      const house=Math.abs(x)<5.3&&z<-14.6&&z>-23.3
      const gallery=x>12.8&&x<25.1&&z>-4&&z<2.9
      twig.position.set(x,lake||house||gallery||insideNewBuilding(x,z,.8)||onSpringRoute(x,z,.17)?-10:height(x,z)+(isLeaf?.038:.01),z)
      twig.rotation.set(isLeaf?-Math.PI/2:0,rand()*6,rand()*.3)
      const size=batch===stone?.12+rand()*.52:.27+rand()*.74
      twig.scale.set(size,batch===stone?size*.64:size,size)
      twig.updateMatrix()
      batch.setMatrixAt(i,twig.matrix)
      if(batch!==stone)batch.setColorAt(i,isLeaf?colors[0][i%4]:greens[i%3])
    }
    batch.receiveShadow=true
    scene.add(batch)
  }
  return {trunks,update(time:number,quality:string,camera:T.Camera){
    wind.value=time
    ground.count=quality==='Low'?900:quality==='Medium'?1650:2500
    litter.count=quality==='Low'?450:1350
    batches.forEach(({detail,simple,stems,treeCount})=>{
      const distance=camera.position.distanceToSquared(detail.boundingSphere!.center)
      const useDetail=quality!=='Low'&&distance<(quality==='High'?1550:770)
      detail.visible=useDetail
      simple.visible=!useDetail
      detail.castShadow=useDetail&&distance<(quality==='High'?1200:410)
      stems.castShadow=quality!=='Low'&&distance<(quality==='High'?1450:520)
      detail.count=treeCount*(quality==='High'?36:19)
      simple.count=treeCount*(distance>1350?6:12)
    })
  }}
}
