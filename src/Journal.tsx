import { sideQuests, story, type ArchiveSave } from './archive'
import { actors } from './residents'
import { trailStops } from './trailStops'
import { useEffect, useState } from 'react'
import { neighborhood } from './neighborhoodLayout'
import { zones } from './districts'
import { projects, projectDiscoveryKey } from './projects'
import { searchProjects } from './projectSearch'
import { springPlace } from './springLabels'

const key='yjw-world-discoveries-v1'
const previousPlaces:Record<string,string>={'Central Plaza':'중앙 광장','Developer House':'개발자 작업실','Project Gallery':'프로젝트 전시 구역','Autumn Lake':'가을 호수','Discovery Garden':'발견의 정원'}
const places=['중앙 광장','벚꽃 산책로',...zones.map(zone=>zone.name),...neighborhood.map(site=>site.name)]
const entries=[
  ...places.map(name=>({id:'place:'+name,name:springPlace(name),group:'장소'})),
  ...searchProjects(projects).map(project=>({id:projectDiscoveryKey(project),name:project.title,group:'프로젝트'})),
  ...actors.filter(actor=>actor.label).map(actor=>({id:'npc:'+actor.id,name:actor.name,group:'NPC'})),
  ...trailStops.map(stop=>({id:'trail:'+stop.label,name:stop.label,group:'산책로'})),
  {id:'lab:sha256',name:'SHA-256',group:'연구실'},
  {id:'lab:integrity',name:'파일 무결성',group:'연구실'},
  {id:'lab:robot-route',name:'로봇 경로 실험',group:'연구실'},
  {id:'lab:classification',name:'꽃 군집 분류',group:'연구실'},
  {id:'lab:search',name:'검색 비교',group:'연구실'},
  {id:'secret:terminal',name:'숲속 터미널',group:'비밀'},
  {id:'secret:leaf',name:'황금잎',group:'비밀'},
  {id:'secret:robot',name:'작업실 자동인형',group:'비밀'},
  {id:'secret:note',name:'호숫가 메모',group:'비밀'},
]

export function useDiscoveries(){
  const [discoveries,setDiscoveries]=useState<string[]>(()=>{
    try{
      const saved:unknown=JSON.parse(localStorage.getItem(key)??'[]')
      return [...new Set(['place:중앙 광장',...(Array.isArray(saved)?saved.filter((id):id is string=>typeof id==='string').map(id=>id.startsWith('place:')&&previousPlaces[id.slice(6)]?'place:'+previousPlaces[id.slice(6)]:id):[])])]
    }catch{return ['place:중앙 광장']}
  })
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(discoveries))}catch{/* Storage may be disabled. */}},[discoveries])
  function record(id:string){
    setDiscoveries(current=>current.includes(id)?current:[...current,id])
  }
  return {discoveries,record}
}

export function DiscoveryJournal({discoveries,archive}:{discoveries:string[];archive:ArchiveSave}){
  const total=entries.filter(entry=>discoveries.includes(entry.id)).length
  const achievements=[
    {name:'First Step',done:discoveries.includes('place:중앙 광장')},
    {name:'Beyond the Code',done:projects.every(project=>discoveries.includes(projectDiscoveryKey(project)))},
    {name:'Archivist',done:archive.step===story.length},
    {name:'Photographer',done:['plaza','avenue','lake','deck'].every(id=>archive.found.includes('photo-'+id))},
    {name:'Hidden Bloom',done:discoveries.includes('secret:leaf')||archive.found.includes('leaf')},
  ]
  return <>
    <p>{total} / {entries.length} 발견</p>
    <progress aria-label="탐험 진행도" value={total} max={entries.length}/>
    {['장소','NPC','프로젝트','산책로','연구실','비밀'].map(group=><section className="journal-group" key={group}>
      <h3>{group}</h3>
      <ul>{entries.filter(entry=>entry.group===group).map(entry=>{
        const found=discoveries.includes(entry.id)
        return <li key={entry.id}>{found?'✓':'○'} {found||group!=='비밀'?entry.name:'미발견'}</li>
      })}</ul>
    </section>)}
    <h3>업적</h3><ul>{achievements.map(item=><li key={item.name}>{item.done?'✓':'○'} {item.name}</li>)}</ul>
    <h3>복구 기록</h3><p>{archive.step} / {story.length} 목표 완료</p>
    <h3>사이드 미션</h3><ul>{sideQuests.filter(quest=>quest.events.every(id=>archive.found.includes(id))).map(quest=><li key={quest.title}>{quest.title}</li>)}</ul>
  </>
}
