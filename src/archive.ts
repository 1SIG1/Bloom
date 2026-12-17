import { projects } from './projects.ts'

export const stops = {
  explorer: {x:1.85,z:3.65,label:'Explorer · 안내 로봇',text:`BLOOM에 오신 걸 환영해요! 프로젝트 ${projects.length}개의 기록이 흩어졌어요. 광장의 기록 장치부터 확인해 주세요.`},
  archive: {x:0,z:2.1,label:'중앙 기록 장치',text:'기록 장치가 복구된 신호를 기다리고 있습니다.'},
  power: {x:1.6,z:-20,label:'작업실 전원 장치',text:'작업 노트에 표시된 전원 스위치입니다.'},
  gallery: {x:21.8,z:.6,label:'전시 기록 중계기',text:'전시 화면에 남은 기록을 중앙 장치로 보냅니다.'},
  library: {x:10,z:26,label:'Archivist · 도서관 기록',text:'책장에 보관한 프로젝트 기록을 가져가세요.'},
  lake: {x:-24,z:-4.3,label:'호수 기록',text:'갈대 옆 방수 케이스에 프로젝트 기록이 남아 있습니다.'},
  lab: {x:4.9,z:10,label:'Engineer · 에너지 실험장',text:'Shift + N으로 변신한 뒤, 현재 목표에 표시된 능력을 시험하세요. 표적은 푸른 조명을 따라 찾으세요.'},
  deck: {x:-31,z:23.8,label:'전망대의 마지막 기록',text:'전망대에서 찾은 마지막 기록입니다. 광장의 기록 장치로 돌아가세요.'},
  notebook: {x:3,z:-13.1,label:'잃어버린 노트',text:'작업실 앞에서 발견한 노트입니다. Explorer에게 돌려줄 수 있습니다.'},
  forest: {x:-22,z:18,label:'숲속 터미널',text:'잠금 해제 단서가 음각으로 새겨져 있습니다.'},
} as const
export const story = [
  {chapter:1,event:'explorer',stop:'explorer',goal:'광장에서 Explorer에게 인사하기'},
  {chapter:1,event:'archive',completion:'plaza-signal',stop:'archive',goal:'중앙 기록 장치의 신호 연결하기'},
  {chapter:2,event:'clue',stop:'power',goal:'작업실에 들어가 작업 노트 읽기'},
  {chapter:2,event:'power',stop:'power',goal:'작업실 전원 켜기'},
  {chapter:2,event:'python',stop:'power',goal:'작업실 컴퓨터의 Python 퍼즐 풀기'},
  {chapter:3,event:'gallery',stop:'gallery',goal:'전시 구역의 기록 중계기 복구하기'},
  {chapter:3,event:'library',stop:'library',goal:'도서관의 Archivist에게 기록 받기'},
  {chapter:3,event:'lake',stop:'lake',goal:'호숫가에서 방수 기록 찾기'},
  {chapter:3,event:'project',stop:'gallery',goal:'프로젝트 상세 하나 읽기'},
  {chapter:4,event:'lab',stop:'lab',goal:'에너지 실험장의 Engineer 만나기'},
  {chapter:4,event:'lane',stop:'lab',goal:'Engineer의 로봇 경로 실험 또는 C 전기 장벽으로 통로 신호 수집'},
  {chapter:4,event:'relay',stop:'lab',goal:'로봇 경로 실험 또는 Q 표적 명중으로 중계 신호 수집'},
  {chapter:4,event:'slide',stop:'lab',goal:'로봇 경로 실험 또는 E 질주 중 슬라이딩으로 우회 신호 수집'},
  {chapter:4,event:'beam',stop:'lab',goal:'로봇 경로 실험 또는 X 궁극기로 수신 신호 수집'},
  {chapter:5,event:'deck',stop:'deck',goal:'전망대에서 마지막 기록 발견하기'},
  {chapter:5,event:'archive',completion:'archive-finale',stop:'archive',goal:'모든 기록을 중앙 장치에 연결하기'},
] as const
export const sideQuests = [
  {events:['notebook','returned'],title:'잃어버린 노트'},
  {events:['photo-plaza','photo-lake','photo-deck'],title:'봄 사진가'},
  {events:['cafe-order'],title:'카페 주문'},
  {events:['photo-avenue'],title:'벚꽃 산책로 사진'},
  {events:['forestCode'],title:'숲속 터미널'},
  {events:['gallery'],title:'전시 관리인'},
  {events:['leaf'],title:'마지막 꽃잎'},
]
const key='yjw-archive-v1'
export type ArchiveSave={version:1;step:number;found:string[];region:string}
export type QuestStatus='locked'|'available'|'active'|'completed'
const sharedEvents=new Set(['project','gallery','library','lake','deck','lane','relay','slide','beam'])
export const newArchive=():ArchiveSave=>({version:1,step:0,found:[],region:'중앙 광장'})
export function readArchive(activate=true):ArchiveSave{
  try{
    const raw=JSON.parse(localStorage.getItem(key)??'null')
    if(raw?.version===1&&Number.isInteger(raw.step)&&raw.step>=0&&raw.step<=story.length&&Array.isArray(raw.found)){
      const found=[...new Set<string>(raw.found.filter((entry:unknown)=>typeof entry==='string'))]
      for(const quest of storyQuests.slice(0,raw.step)){
        if(!found.includes(quest.id))found.push(quest.id)
      }
      const save={version:1 as const,step:raw.step,found,region:typeof raw.region==='string'?raw.region:'중앙 광장'}
      return activate?activateStory(save):save
    }
  }catch{/* Start a fresh archive if storage is unavailable. */}
  return newArchive()
}
export function persistArchive(save:ArchiveSave){
  try{localStorage.setItem(key,JSON.stringify(save))}catch{/* The current session can still progress. */}
}
export function activateStory(save:ArchiveSave):ArchiveSave{
  const step=resolvedStep(save.step,save.found)
  return step===save.step?save:{...save,step}
}

export function advanceArchive(save:ArchiveSave,event:string,tracking=true):ArchiveSave{
  if(!tracking){
    const quest=storyQuests.find(quest=>quest.id===event||quest.event===event)
    if((quest&&!quest.shared)||save.found.includes(event))return save
    return {...save,found:[...save.found,event]}
  }
  if(event==='archive-finale'&&save.step!==story.length-1)return save
  const found=save.found.includes(event)?save.found:[...save.found,event]
  const legacyAdvance=event==='archive'&&story[save.step]?.event==='archive'?1:0
  const step=resolvedStep(save.step+legacyAdvance,found)
  return step===save.step&&found===save.found?save:{...save,step,found}
}

export const storyQuests=story.map((quest,index)=>({
  ...quest,
  id:completionEvent(quest),
  shared:sharedEvents.has(completionEvent(quest)),
  prerequisite:index>0?completionEvent(story[index-1]):null,
  followUp:index+1<story.length?completionEvent(story[index+1]):null,
  location:stops[quest.stop],
  actor:quest.stop==='explorer'?'explorer':quest.stop==='library'?'archivist':quest.stop==='lab'?'engineer':null,
}))

function resolvedStep(start:number,found:string[]){
  let step=start
  while(storyQuests[step]&&found.includes(storyQuests[step].id))step++
  return step
}

function completionEvent(objective:(typeof story)[number]){
  return 'completion' in objective?objective.completion:objective.event
}

export function chapterStatus(save:ArchiveSave,chapter:number,tracking:boolean):QuestStatus{
  const current=story[save.step]?.chapter
  if(!current||chapter<current)return 'completed'
  if(chapter>current)return 'locked'
  return tracking?'active':'available'
}

export function sideQuestStatus(save:ArchiveSave,events:string[]):QuestStatus{
  if(events.every(event=>save.found.includes(event)))return 'completed'
  return events.some(event=>save.found.includes(event))?'active':'available'
}
