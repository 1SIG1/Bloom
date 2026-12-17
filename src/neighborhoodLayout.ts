export const neighborhood = [
  {id:'cafe',name:'가을 카페',x:-12,z:10,w:8,d:6},
  {id:'glass',name:'유리 온실',x:13,z:-13,w:8,d:7},
  {id:'library',name:'도서관',x:12,z:27,w:9,d:7},
  {id:'stage',name:'야외 무대',x:34,z:19,w:8,d:5},
  {id:'deck',name:'언덕 전망대',x:-31,z:23,w:7,d:5},
] as const

export function insideNewBuilding(x:number,z:number,padding=0){
  return neighborhood.some(site=>Math.abs(x-site.x)<site.w/2+padding&&Math.abs(z-site.z)<site.d/2+padding)
}

export const creek={x:15,z:20,halfLength:5.7,halfWidth:1,bridgeX:13.2}

export const researchStations=[
  {x:10.1,z:-14.62,label:'AI Lab · 꽃 군집 분류',mode:'ai'},
  {x:12.05,z:-14.62,label:'Robotics Lab · 이동 경로',mode:'robot'},
  {x:13.95,z:-14.62,label:'Cyber Security Lab · 무결성',mode:'integrity'},
  {x:15.9,z:-14.62,label:'Algorithm Lab · 검색 비교',mode:'algorithm'},
] as const
