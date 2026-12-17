import * as T from 'three'

export function springWildlife(scene:T.Scene){
  const wing=new T.BufferGeometry()
  wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,.46,.43,0,-.73,0,0,0,.43,0,-.73,.08,0,-.51],3))
  const birds=new T.InstancedMesh(wing,new T.MeshBasicMaterial({color:'#5a6270',side:T.DoubleSide}),12)
  const butterflies=new T.InstancedMesh(wing,new T.MeshBasicMaterial({color:'#eccb87',side:T.DoubleSide}),12)
  const dummy=new T.Object3D()
  birds.frustumCulled=butterflies.frustumCulled=false
  scene.add(birds,butterflies)
  return (time:number,quality:string,night:number)=>{
    const agents=quality==='High'?6:quality==='Medium'?4:0
    birds.count=night>.8?0:agents*2
    butterflies.count=night>.55?0:agents*2
    for(let i=0;i<agents;i++){
      const phase=time*.18-i*.155
      const ix=-19+Math.cos(phase)*11
      const iz=1+Math.sin(phase)*6+i*.43
      for(let side=0;side<2;side++){
        const sign=side?1:-1
        dummy.position.set(ix,6.7+Math.sin(phase*2)*.8+i*.18,iz)
        dummy.rotation.set(0,.9-phase+(side?0:Math.PI),sign*(.24+Math.sin(time*6+i*.7)*.48),'YXZ')
        dummy.scale.set(.31,.31,.28)
        dummy.updateMatrix()
        birds.setMatrixAt(i*2+side,dummy.matrix)
        const orbit=time*(.64+i*.04)+i*1.47
        dummy.position.set(-6.6+i*.68+Math.sin(orbit)*.38,.82+Math.sin(orbit*2)*.3,9.4+i*.28+Math.cos(orbit)*.43)
        dummy.rotation.set(0,orbit+(side?0:Math.PI),sign*Math.sin(time*15+i)*.86,'YXZ')
        dummy.scale.set(.078,.078,.075)
        dummy.updateMatrix()
        butterflies.setMatrixAt(i*2+side,dummy.matrix)
      }
    }
    birds.instanceMatrix.needsUpdate=butterflies.instanceMatrix.needsUpdate=agents>0
  }
}
