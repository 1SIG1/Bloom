import * as T from 'three'
import { seeded } from './landscape'

const trees=[
  [-6.25,7.3,5.3,1],[2.65,8.9,6.1,-1],[-7.6,8.8,6.3,1],[-3.6,12.3,5.7,-1],
  [-8.15,15.85,6.7,1],[-6.2,14.7,6.0,-1],[-15.85,14.4,5.5,1],[-9.2,16,5.7,-1],
] as const

export function inCherryAvenue(x:number,z:number){
  return x<-1.6&&x>-12.35&&z>7&&z<15.6
}

export function cherryAvenue(scene:T.Scene,height:(x:number,z:number)=>number){
  const stem=new T.CylinderGeometry(.5,1,1,8)
  const branches=new T.InstancedMesh(stem,new T.MeshStandardMaterial({roughness:.93}),trees.length*40)
  const blossomShape=new T.IcosahedronGeometry(1,0)
  const material=new T.MeshStandardMaterial({roughness:.86})
  const breeze={value:0}
  material.onBeforeCompile=shader=>{
    shader.uniforms.breeze=breeze
    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.x+=sin(breeze*.92+instanceMatrix[3].x*.64+instanceMatrix[3].z*.33)*.14*position.y;
    `)
  }
  const flowers=new T.InstancedMesh(blossomShape,material,trees.length*6*5*20)
  const dummy=new T.Object3D()
  const groveCenter=new T.Vector3(-6,3,11)
  const up=new T.Vector3(0,1,0)
  const vector=new T.Vector3()
  const color=new T.Color()
  const palette=['#efabcc','#f8c7da','#e48db8','#ffe5e6','#f5b5d2']
  const rand=seeded(320)
  const trunks:T.Box3[]=[]
  const batches:{matrix:T.Matrix4;color:T.Color}[][]=[[],[],[]]
  let branchIndex=0
  function limb(a:T.Vector3,b:T.Vector3,radius:number){
    vector.subVectors(b,a)
    dummy.position.copy(a).lerp(b,.5)
    dummy.scale.set(radius,vector.length(),radius)
    dummy.quaternion.setFromUnitVectors(up,vector.normalize())
    dummy.updateMatrix()
    branches.setMatrixAt(branchIndex,dummy.matrix)
    branches.setColorAt(branchIndex++,color.set(rand()>.5?'#83563f':'#9a6b4d'))
  }
  for(const [x,z,h,lean] of trees){
    const y=height(x,z)
    const root=new T.Vector3(x,y-.03,z)
    const mid=new T.Vector3(x+lean*.22,y+h*.34,z+.18)
    const fork=new T.Vector3(x+lean*.68,y+h*.58,z-.05)
    limb(root,mid,.31)
    limb(mid,fork,.24)
    trunks.push(new T.Box3(new T.Vector3(x-.34,y,z-.35),new T.Vector3(x+.34,y+h*.4,z+.35)))
    for(let branch=0;branch<5;branch++){
      const angle=branch*2.399+rand()*.55
      const start=branch%2?mid:fork
      const reach=h*(.27+rand()*.15)
      const elbow=new T.Vector3(fork.x+Math.cos(angle)*reach*.47+lean*.25,y+h*(.66+rand()*.08),z+Math.sin(angle)*reach*.55)
      const tip=new T.Vector3(fork.x+Math.cos(angle)*reach+lean*.73,y+h*(.76+rand()*.18),z+Math.sin(angle)*reach)
      limb(start,elbow,.135-branch*.012)
      limb(elbow,tip,.077-branch*.005)
      for(let twig=0;twig<5;twig++){
        const phase=twig*.76+angle
        const bud=new T.Vector3(tip.x+Math.cos(phase)*(.3+rand()*.78),tip.y+.12+rand()*.57,tip.z+Math.sin(phase)*(.3+rand()*.76))
        limb(tip,bud,.028)
        for(let i=0;i<20;i++){
          const angle=rand()*Math.PI*2,u=Math.sqrt(rand())*.72
          dummy.position.set(bud.x+Math.cos(angle)*u,bud.y+(rand()-.55)*.69,bud.z+Math.sin(angle)*u)
          dummy.rotation.set(rand(),rand()*6,rand())
          const size=.13+rand()*.24
          dummy.scale.set(size*1.24,size*.72,size)
          dummy.updateMatrix()
          batches[i<5?0:i<10?1:2].push({matrix:dummy.matrix.clone(),color:new T.Color(palette[Math.floor(rand()*palette.length)])})
        }
      }
    }
  }
  branches.count=branchIndex
  branches.castShadow=branches.receiveShadow=true
  let index=0
  const counts=batches.map(batch=>{
    for(const entry of batch){
      flowers.setMatrixAt(index,entry.matrix)
      flowers.setColorAt(index++,entry.color)
    }
    return index
  })
  flowers.count=index
  flowers.computeBoundingSphere()
  flowers.receiveShadow=true
  scene.add(branches,flowers)
  return {trunks,update(time:number,quality:string,camera:T.Camera){
    breeze.value=time
    const nearby=camera.position.distanceToSquared(groveCenter)<24**2
    flowers.count=counts[quality==='Low'||!nearby?0:quality==='Medium'?1:2]
  }}
}
