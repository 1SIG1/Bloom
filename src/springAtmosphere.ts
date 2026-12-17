import * as T from 'three'
import { seeded } from './landscape'

export type SpringTime = 'day' | 'night'

export function springSky(scene:T.Scene,sky:T.HemisphereLight,sun:T.DirectionalLight){
  const random=seeded(281)
  const night={value:0}
  const drift={value:0}
  const daylight=new T.Color('#c4ddec'), evening=new T.Color('#203754')
  const dayLight=new T.Color('#fff2df'),moonLight=new T.Color('#a1b5ff')
  const daySky=new T.Color('#e3f3ff'),nightSky=new T.Color('#adc6fa')
  const dayGround=new T.Color('#879c75'),nightGround=new T.Color('#4a4565')
  const fog=new T.FogExp2(daylight,.012)
  scene.fog=fog
  const skyDome=new T.Mesh(new T.SphereGeometry(106,24,12),new T.ShaderMaterial({
    uniforms:{night,drift},side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      uniform float night;
      uniform float drift;
      varying vec3 direction;
      float hash(vec2 cell){return fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 uv){
        vec2 cell=floor(uv), f=fract(uv);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
                   mix(hash(cell+vec2(0.,1.)),hash(cell+vec2(1.)),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(direction);
        float tilt=smoothstep(-.10,.84,d.y);
        vec3 day=mix(vec3(.65,.79,.89),vec3(.16,.47,.79),tilt);
        vec3 dusk=mix(vec3(.032,.065,.133),vec3(.007,.018,.068),tilt);
        float halo=pow(max(dot(d,normalize(vec3(-.56,.60,-.49))),0.),16.);
        day+=vec3(.29,.22,.12)*halo;
        vec2 sky=d.xz/(max(d.y,0.)+.24)*1.6+vec2(drift,0.);
        float clouds=smoothstep(.48,.74,noise(sky)*.72+noise(sky*2.8)*.28);
        day=mix(day,vec3(.91,.93,.94),clouds*smoothstep(.075,.31,d.y)*.72);
        dusk+=vec3(.045,.06,.1)*pow(halo,.6);
        gl_FragColor=vec4(mix(day,dusk,night),1.);
        #include <colorspace_fragment>
      }`,
  }))
  skyDome.renderOrder=-100
  skyDome.frustumCulled=false
  const heavens=new T.Group()
  heavens.add(skyDome)
  const coordinates=[]
  for(let i=0;i<420;i++){
    const y=.07+random()*.93,theta=random()*Math.PI*2,r=Math.sqrt(1-y*y)*101
    coordinates.push(Math.cos(theta)*r,y*101,Math.sin(theta)*r)
  }
  const stars=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:'#dce7ff',size:.17,transparent:true,depthWrite:false,fog:false}))
  stars.geometry.setAttribute('position',new T.Float32BufferAttribute(coordinates,3))
  stars.renderOrder=-99
  heavens.add(stars)
  const moon=new T.Mesh(new T.SphereGeometry(1.6,20,12),new T.MeshBasicMaterial({color:'#fff0c8',transparent:true,depthWrite:false,fog:false}))
  moon.position.set(-35,32,-81)
  moon.renderOrder=-99
  heavens.add(moon)
  scene.add(heavens)
  let started=false
  return (camera:T.Camera,mode:SpringTime,dt:number)=>{
    heavens.position.copy(camera.position)
    drift.value=(drift.value+dt*.012)%100
    const target=mode==='night'?1:0
    night.value=started?T.MathUtils.damp(night.value,target,3.1,dt):target
    started=true
    const value=night.value
    stars.material.opacity=moon.material.opacity=value
    stars.visible=moon.visible=value>.015
    fog.color.copy(daylight).lerp(evening,value)
    fog.density=T.MathUtils.lerp(.013,.017,value)
    sky.color.copy(daySky).lerp(nightSky,value)
    sky.groundColor.copy(dayGround).lerp(nightGround,value)
    sky.intensity=T.MathUtils.lerp(1.66,1.18,value)
    sun.color.copy(dayLight).lerp(moonLight,value)
    sun.intensity=T.MathUtils.lerp(2.64,.76,value)
    return value
  }
}

export function springPetals(scene:T.Scene,height:(x:number,z:number)=>number){
  const random=seeded(440)
  const outline=new T.Shape()
  outline.moveTo(0,-.6)
  outline.bezierCurveTo(-.6,-.35,-.67,.38,-.25,.52)
  outline.quadraticCurveTo(-.07,.63,.02,.39)
  outline.quadraticCurveTo(.2,.62,.36,.49)
  outline.bezierCurveTo(.63,.21,.5,-.38,0,-.6)
  const geometry=new T.ShapeGeometry(outline,3)
  const dust=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.92,emissive:'#874760',emissiveIntensity:.12}),270)
  const palette=['#f9dfee','#eaaec9','#f5c6d8','#fff1ec'].map(color=>new T.Color(color))
  const origin=[[-7,-7],[7,-7],[-7,7],[7,7],[-23,5],[-21,-6],[-5,19],[6,16],[-33,24],[15,-17],[31,8]]
  const drops=Array.from({length:270},(_,index)=>{
    const [x,z]=origin[index%origin.length]
    return {x:x+(random()-.5)*8,z:z+(random()-.5)*8,
      phase:random()*8,speed:.43+random()*.56,size:.045+random()*.09,turn:random()*6.28}
  })
  dust.frustumCulled=false
  dust.instanceMatrix.setUsage(T.DynamicDrawUsage)
  dust.count=0
  scene.add(dust)
  const petal=new T.Object3D()
  return (time:number,camera:T.Camera,quality:string)=>{
    const budget=quality==='Low'?24:quality==='Medium'?80:160
    const range=quality==='Low'?14:quality==='Medium'?25:36
    let count=0
    for(let i=0;i<drops.length&&count<budget;i++){
      const piece=drops[i],fall=(time*piece.speed+piece.phase)%8
      const x=piece.x+fall*.85+Math.sin(time*.81+piece.turn)*1.15
      const z=piece.z+fall*.32+Math.cos(time*.57+piece.turn)*.58
      if((camera.position.x-x)**2+(camera.position.z-z)**2>range**2)continue
      petal.position.set(x,height(x,z)+8.15-fall,z)
      petal.rotation.set(time*.95+piece.turn,time*.59+piece.turn,Math.sin(time*1.4+piece.turn)*1.2)
      petal.scale.setScalar(piece.size)
      petal.updateMatrix()
      dust.setMatrixAt(count,petal.matrix)
      dust.setColorAt(count,palette[i%palette.length])
      count++
    }
    dust.count=count
    dust.instanceMatrix.needsUpdate=true
    if(dust.instanceColor)dust.instanceColor.needsUpdate=true
  }
}
