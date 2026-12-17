import { useEffect,useRef } from 'react'
import { zones } from './districts'
import { galleryCourts } from './gallery'
import { neighborhood } from './neighborhoodLayout'
import { trailStops } from './trailStops'
import { springPlace } from './springLabels'
import { springRoutes } from './springRoutes'

const stops=[
  {name:'중앙 광장',x:0,z:0},
  ...zones.filter(zone=>zone.x!==34),
  ...galleryCourts,
  ...neighborhood.filter(site=>['cafe','library','deck','glass'].includes(site.id)),
]
const left=(x:number)=>((x+42)/99)*100
const top=(z:number)=>((z+30)/68)*100

export function WorldMap({location,onGuide}:{location:{x:number;z:number};onGuide:(name:string,x:number,z:number)=>void}){
  const routes=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const surface=routes.current
    const ctx=surface?.getContext('2d')
    if(!surface||!ctx)return
    const {width,height}=surface
    const xAt=(x:number)=>left(x)*width/100
    const yAt=(z:number)=>top(z)*height/100
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle='#b8d0c7'
    ctx.beginPath()
    ctx.ellipse(xAt(-19),yAt(0),7.5/99*width,4.25/68*height,0,0,Math.PI*2)
    ctx.fill()
    ctx.strokeStyle='#a49875'
    ctx.lineJoin=ctx.lineCap='round'
    for(const route of springRoutes){
      ctx.lineWidth=route.width*2
      ctx.beginPath()
      route.points.forEach(([x,z],index)=>index?ctx.lineTo(xAt(x),yAt(z)):ctx.moveTo(xAt(x),yAt(z)))
      ctx.stroke()
    }
  },[])
  return <div className="world-map">
    <div className="map-board" aria-label="탐험 지도. 북쪽이 위입니다.">
      <canvas ref={routes} className="district-map-routes" width={990} height={460} aria-hidden="true"/>
      <span className="map-north" aria-hidden="true">↑ 북</span>
      {stops.map(stop=><button key={stop.name} className="map-stop"
        style={{left:left(stop.x)+'%',top:top(stop.z)+'%'}}
        onClick={()=>onGuide(springPlace(stop.name),stop.x,'d' in stop?stop.z+Number(stop.d)/2+1.5:stop.z)}>{springPlace(stop.name)}</button>)}
      <span className="map-player" aria-label="내 위치"
        style={{left:Math.max(2,Math.min(98,left(location.x)))+'%',top:Math.max(3,Math.min(97,top(location.z)))+'%'}}/>
    </div>
    {trailStops.map(stop=><button key={stop.label} onClick={()=>onGuide(stop.label,stop.x,stop.z)}>{stop.label}</button>)}
    {neighborhood.filter(site=>!stops.includes(site)).map(site=><button key={site.id} onClick={()=>onGuide(springPlace(site.name),site.x,site.z+site.d/2+1.5)}>{springPlace(site.name)}</button>)}
    <p className="map-hint"><span aria-hidden="true">●</span> 내 위치 · 장소를 선택하면 걸어갈 방향을 표시합니다.</p>
  </div>
}
