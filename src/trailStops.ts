import * as T from 'three'
import { terrainHeight } from './plaza'

export const trailStops = [
  {x:-30,z:13,label:'호수 전망대',text:'호수와 목교를 한눈에 볼 수 있는 자리입니다.'},
  {x:-16,z:-16,label:'단풍 숲 쉼터',text:'호수에서 작업실로 이어지는 숲길의 쉼터입니다.'},
  {x:16,z:15,label:'야외 작업 마당',text:'발견의 정원에서 전시관으로 이어지는 야외 작업 공간입니다.'},
  {x:33,z:-15,label:'전시관 야외 정원',text:'도구와 실험 전시관 뒤쪽의 작은 정원입니다.'},
].map(stop=>({...stop,kind:'view'}))

export function trailObstacles(){
  return trailStops.map(({x,z})=>new T.Box3(
    new T.Vector3(x-1.4,0,z-1.1),
    new T.Vector3(x+1.4,terrainHeight(x,z)+.68,z+.12),
  ))
}

export function addTrailStops(scene:T.Scene){
  const timber=new T.MeshStandardMaterial({color:'#79583f',roughness:.9})
  const iron=new T.MeshStandardMaterial({color:'#3e4743',roughness:.6,metalness:.28})
  const stone=new T.MeshStandardMaterial({color:'#a3927a',roughness:.93})
  const plants=['#847f4d','#a78e57','#ae7349'].map(color=>new T.MeshStandardMaterial({color,roughness:1,flatShading:true}))
  const foliage=new T.IcosahedronGeometry(.35,1)
  const rock=new T.DodecahedronGeometry(.3)
  const lampGlass=new T.MeshStandardMaterial({color:'#ecd3a3',emissive:'#b17d43',emissiveIntensity:.35})
  function mesh(geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number,parent:T.Object3D){
    const object=new T.Mesh(geometry,material)
    object.position.set(x,y,z)
    object.castShadow=true
    object.receiveShadow=true
    parent.add(object)
    return object
  }
  function board(width:number,height:number,depth:number,material:T.Material,x:number,y:number,z:number,parent:T.Object3D){
    return mesh(new T.BoxGeometry(width,height,depth),material,x,y,z,parent)
  }

  trailStops.forEach(({x,z,label},index)=>{
    const base=terrainHeight(x,z)
    const shelter=new T.Group()
    shelter.position.set(x,base,z-.72)
    scene.add(shelter)
    for(const side of [-1,1]){
      board(.13,.55,.43,iron,side*1.02,.26,0,shelter)
      if(index!==3)board(.12,2.55,.12,timber,side*1.42,1.27,-.46,shelter)
    }
    for(let slat=0;slat<4;slat++){
      board(2.67,.08,.14,timber,0,.57,-.31+slat*.14,shelter)
      board(2.67,.13,.075,timber,0,.72+slat*.13,-.35,shelter)
    }
    if(index!==3){
      board(3.2,.11,.21,iron,0,2.48,-.45,shelter)
      for(let slat=0;slat<9;slat++)board(.18,.095,1.55,timber,-1.42+slat*.355,2.56,-.13,shelter)
    }
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=96
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle='#393f34';ctx.fillRect(0,0,512,96)
    ctx.fillStyle='#f9e9c6';ctx.font='bold 49px "Malgun Gothic",sans-serif';ctx.textAlign='center'
    ctx.fillText(label,256,65,458)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(2.5,.469),new T.MeshBasicMaterial({map:texture}))
    sign.position.set(0,index===3?1.42:2.19,-.35)
    shelter.add(sign)
    if(index===3)board(.12,1.69,.14,timber,0,.85,-.44,shelter)
    for(let i=0;i<31;i++){
      const angle=i*2.4
      const radius=2+(i%8)*.23
      const px=x+Math.cos(angle)*radius
      const pz=z+Math.sin(angle)*radius
      const ground=terrainHeight(px,pz)
      if(i%5===0){
        const step=mesh(rock,stone,px,ground+.03,pz,scene)
        step.scale.set(1.8,.32,1.3)
        step.rotation.y=angle
      }else{
        const plant=mesh(foliage,plants[i%3],px,ground+.21,pz,scene)
        plant.scale.set(1+(i%4)*.25,.75+(i%6)*.17,1.15)
        plant.rotation.y=angle
      }
    }
  })

  const lampSites=[[11,2],[17,-2],[31,2],[36,-4],[36,5],[47,13],[-11,4],[-27,5],[-3,12],[3,26],[-4,-10],[4,-26]]
  const pole=new T.CylinderGeometry(.039,.072,2.25,8)
  const lantern=new T.BoxGeometry(.23,.29,.23)
  const cap=new T.ConeGeometry(.21,.15,4)
  for(const [x,z] of lampSites){
    const y=terrainHeight(x,z)
    mesh(pole,iron,x,y+1.125,z,scene)
    mesh(lantern,lampGlass,x,y+2.23,z,scene)
    mesh(cap,iron,x,y+2.46,z,scene).rotation.y=Math.PI/4
  }
}
