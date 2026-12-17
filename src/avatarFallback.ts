import * as T from 'three'

export function createPlaceholder() {
  const avatar = new T.Group()
  function part(geometry: T.BufferGeometry, color: string, x: number, y: number, z=0, parent=avatar) {
    const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.82}))
    mesh.position.set(x,y,z)
    mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }
  part(new T.CapsuleGeometry(.255,.4,5,10),'#343d37',0,1.04)
  part(new T.SphereGeometry(.168,16,12),'#c9906a',0,1.57)
  const hair = part(new T.SphereGeometry(.172,16,8,0,Math.PI*2,0,Math.PI*.52),'#342d25',0,1.61)
  hair.rotation.x=.21
  part(new T.BoxGeometry(.32,.37,.16),'#a65f37',0,1.1,.22)
  const legs = [-1,1].map(side=>{
    const joint = new T.Group()
    joint.position.set(.13*side,.66,0)
    avatar.add(joint)
    part(new T.CapsuleGeometry(.085,.34,4,8),'#454840',0,-.25,0,joint)
    part(new T.BoxGeometry(.175,.12,.25),'#40332b',0,-.59,-.04,joint)
    return joint
  })
  const arms = [-1,1].map(side=>{
    const joint = new T.Group()
    joint.position.set(.28*side,1.24,0)
    avatar.add(joint)
    part(new T.CapsuleGeometry(.075,.32,4,8),'#343d37',0,-.17,0,joint)
    part(new T.SphereGeometry(.067,8,8),'#c9906a',0,-.39,0,joint)
    return joint
  })
  return { avatar, pose(time:number,speed:number,height:number,dt:number,sitting=false) {
    const amplitude = Math.min(speed*.21,.81)
    legs.forEach((leg,i)=>{
      const swing = sitting ? -1.45 : height>.04 ? -.38+i*.55 : Math.sin(time)*(i ? amplitude : -amplitude)
      leg.rotation.x=T.MathUtils.damp(leg.rotation.x,swing,14,dt)
      arms[i].rotation.x=-leg.rotation.x*.7
    })
    avatar.scale.y=T.MathUtils.damp(avatar.scale.y,1,12,dt)
  }}
}

