import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

const waterVertex=`
  varying vec2 local;
  varying vec3 worldPoint;
  void main(){local=position.xy;worldPoint=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`
const surface=`
  uniform float time;
  uniform float night;
  uniform float quality;
  varying vec2 local;
  varying vec3 worldPoint;
  vec3 lakeColor(){
    float shore=smoothstep(.58,1.,length(local));
    float wave=sin(local.y*53.+sin(local.x*11.+time*.48)*1.8+time*1.3);
    float fine=sin(local.y*91.+local.x*10.-time*1.9)*quality;
    float sparkle=pow(max(0.,wave*.78+fine*.16),5.);
    float ray=exp(-abs(local.x-.20-.10*sin(local.y*14.+wave*.49))*8.);
    vec3 shallow=mix(vec3(.15,.34,.26),vec3(.05,.11,.13),night);
    vec3 deep=mix(vec3(.051,.24,.28),vec3(.013,.038,.087),night);
    vec3 reflection=mix(vec3(.19,.26,.27),vec3(.43,.24,.09),night)*sparkle*ray;
    float bank=pow(max(0.,sin(local.x*29.+wave*.6)),2.)*smoothstep(-.28,.95,local.y);
    float horizon=pow(1.-abs(normalize(cameraPosition-worldPoint).y),2.6);
    vec3 sky=mix(vec3(.30,.50,.61),vec3(.027,.064,.127),night);
    float glint=exp(-abs(local.x+.33+.08*sin(local.y*18.+time*.3))*9.)*pow(max(0.,wave),9.);
    float edge=smoothstep(.86,.99,length(local)+wave*.013);
    vec3 color=mix(mix(deep,shallow,shore),sky,horizon*.51);
    return mix(color,shallow,edge*.49)+reflection+vec3(.12,.068,.094)*bank*(.25+.45*quality)
      +mix(vec3(.21,.26,.27),vec3(.56,.26,.095),night)*glint*.43;
  }
`
const waterFragment=`${surface}
  void main(){
    gl_FragColor=vec4(lakeColor(),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function springLake(scene:T.Scene){
  const uniforms={time:{value:0},night:{value:0},quality:{value:1}}
  const water=new T.Mesh(new T.CircleGeometry(1,80),new T.ShaderMaterial({
    uniforms,vertexShader:waterVertex,fragmentShader:waterFragment,
  }))
  const mirror=new Reflector(new T.CircleGeometry(1,80),{
    textureWidth:384,textureHeight:256,multisample:0,clipBias:.004,
    shader:{
      uniforms:{...uniforms,color:{value:new T.Color()},tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()}},
      vertexShader:`
        varying vec2 local;
        varying vec3 worldPoint;
        varying vec4 projected;
        uniform mat4 textureMatrix;
        void main(){
          local=position.xy;
          worldPoint=(modelMatrix*vec4(position,1.)).xyz;
          projected=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader:`${surface}
        uniform sampler2D tDiffuse;
        varying vec4 projected;
        void main(){
          vec4 uv=projected;
          uv.x+=sin(local.y*49.+time*1.4)*.0028*uv.w;
          uv.y+=cos(local.x*16.+time)*.002*uv.w;
          vec3 reflection=texture2DProj(tDiffuse,uv).rgb;
          gl_FragColor=vec4(mix(lakeColor(),reflection,.31),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    },
  })
  for(const surfaceMesh of [water,mirror]){
    surfaceMesh.rotation.x=-Math.PI/2
    surfaceMesh.position.set(-19,.031,0)
    surfaceMesh.scale.set(7.8,4.5,1)
    scene.add(surfaceMesh)
  }
  mirror.visible=false
  const reflectionUniforms=(mirror.material as T.ShaderMaterial).uniforms
  return {
    update(time:number,night:number,quality:string,camera:T.Camera){
      uniforms.time.value=time
      uniforms.night.value=night
      uniforms.quality.value=quality==='Low'?0:1
      mirror.visible=quality==='High'&&camera.position.distanceToSquared(water.position)<29**2
      water.visible=!mirror.visible
      reflectionUniforms.time.value=time
      reflectionUniforms.night.value=night
    },
    dispose(){mirror.dispose()},
  }
}
