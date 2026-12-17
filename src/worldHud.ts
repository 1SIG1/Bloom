import { zones } from './districts'
import { neighborhood } from './neighborhoodLayout'
import { springRoutes } from './springRoutes'

export const worldMenu=[
  ['map','Map','월드 지도'],
  ['journal','Quests','탐험 일지'],
  ['projects','Projects','프로젝트'],
  ['research','Research','Interactive Lab'],
  ['passport','Passport','탐험 여권'],
  ['photos','Gallery','사진 갤러리'],
  ['settings','Settings','설정'],
] as const

export type WorldPanel=(typeof worldMenu)[number][0]|'controls'|'ending'|'knowledge'|'timeline'|'failures'|'camera'|number
const mapSites=[{x:0,z:0},...zones,...neighborhood]

export function drawMinimap(canvas:HTMLCanvasElement,x:number,z:number,yaw:number){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const {width,height}=canvas
  ctx.clearRect(0,0,width,height)
  ctx.save()
  ctx.translate(width/2,height/2)
  const scale=width/42
  ctx.scale(scale,scale)
  ctx.fillStyle='#40554a'
  ctx.fillRect(-22,-22,44,44)
  ctx.translate(-x,-z)
  ctx.fillStyle='#6c9291'
  ctx.beginPath()
  ctx.ellipse(-19,0,7.5,4.25,0,0,Math.PI*2)
  ctx.fill()
  ctx.lineWidth=.85
  ctx.strokeStyle='#a5b299'
  ctx.lineJoin='round'
  for(const {points} of springRoutes){
    ctx.beginPath()
    for(const [i,[routeX,routeZ]] of points.entries()){
      if(i===0)ctx.moveTo(routeX,routeZ)
      else ctx.lineTo(routeX,routeZ)
    }
    ctx.stroke()
  }
  ctx.fillStyle='#e5d1a4'
  for(const site of mapSites){
    ctx.beginPath()
    ctx.arc(site.x,site.z,1.02,0,Math.PI*2)
    ctx.fill()
  }
  ctx.translate(x,z)
  ctx.rotate(-yaw)
  ctx.beginPath()
  ctx.moveTo(0,-2.3)
  ctx.lineTo(1.38,1.4)
  ctx.lineTo(0,.86)
  ctx.lineTo(-1.38,1.4)
  ctx.closePath()
  ctx.fillStyle='#fff8e6'
  ctx.fill()
  ctx.restore()
}
