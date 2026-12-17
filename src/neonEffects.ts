import * as T from 'three'

const count=112

export function createNeonEffects(scene:T.Scene){
  const coordinates=new Float32Array(count*3)
  const particleGeometry=new T.BufferGeometry()
  const positions=new T.BufferAttribute(coordinates,3).setUsage(T.DynamicDrawUsage)
  particleGeometry.setAttribute('position',positions)
  const particleMaterial=new T.PointsMaterial({
    color:'#72dcff',size:.085,transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending,
  })
  const particles=new T.Points(particleGeometry,particleMaterial)
  particles.frustumCulled=false
  particles.visible=false
  scene.add(particles)
  const wave=new T.Mesh(
    new T.RingGeometry(.94,1,44),
    new T.MeshBasicMaterial({color:'#6cdfff',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),
  )
  wave.rotation.x=-Math.PI/2
  wave.visible=false
  scene.add(wave)
  const trailOrigin=new T.Vector3()
  return {
    update(origin:T.Vector3,enabled:boolean,phase:number,time:number,pace:number,visible:boolean){
      const transitioning=phase>=0&&phase<1
      particles.visible=visible&&(enabled||transitioning)
      wave.visible=visible&&transitioning&&phase>.32
      if(!particles.visible){trailOrigin.copy(origin);return}
      const trailLength=enabled?T.MathUtils.smoothstep(pace,2,11):0
      trailOrigin.lerp(origin,.13)
      for(let i=0;i<count;i++){
        const fraction=i/count
        const angle=i*2.39996+time*(i%2?3.8:-3.1)
        const isTrail=i>=32&&!transitioning
        const age=(time*(1.8+i%5*.13)+fraction*7)%1
        const radius=transitioning?(1.82*(1-phase)+.18)*(.34+fraction*.66):.32+(i%4)*.07
        const offset=i*3
        const follow=isTrail?trailLength*age:0
        coordinates[offset]=T.MathUtils.lerp(origin.x,trailOrigin.x,follow)+Math.cos(angle)*radius
        coordinates[offset+1]=origin.y+(isTrail?.08+age*.31:.14+((fraction*7+time*.85)%1)*1.6)
        coordinates[offset+2]=T.MathUtils.lerp(origin.z,trailOrigin.z,follow)+Math.sin(angle)*radius
      }
      positions.needsUpdate=true
      particleGeometry.setDrawRange(0,transitioning||trailLength>.08?count:32)
      particleMaterial.opacity=transitioning?.58+Math.sin(phase*Math.PI)*.25:.66
      if(wave.visible){
        const spread=(phase-.32)/.68
        wave.position.copy(origin)
        wave.position.y+=.15
        wave.scale.setScalar(.3+spread*2.3)
        wave.material.opacity=(1-spread)*.58
      }
    },
    dispose(){
      scene.remove(particles,wave)
      particleGeometry.dispose()
      particleMaterial.dispose()
      wave.geometry.dispose()
      wave.material.dispose()
    },
  }
}
