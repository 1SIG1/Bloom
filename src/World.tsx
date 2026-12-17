import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { createAvatar, explorerModel } from './avatar'
import { createExplorerController } from './explorerController'
import { bodyHitsBox, findSafeGround, indexCollisionBoxes } from './worldPhysics'
import { readPlayerPosition, savePlayerPosition } from './playerSave'
import { selectInteraction } from './worldInteraction'
import type { ExperimentMode } from './ResearchLab'
import { CafeCounter, LibraryIndex, TrainingRobot, type CafeOrder } from './worldActivities'
import { createCameraClearance } from './cameraClearance'
import { createExplorerCamera } from './explorerCamera'
import { inCherryAvenue } from './cherryAvenue'
import { drawMinimap, worldMenu, type WorldPanel } from './worldHud'
import './worldHud.css'
import { createNeonEffects } from './neonEffects'
import { abilities,createAbilities,type Ability } from './neonAbilities'
import { landmarks, plaza, terrainHeight } from './plaza'
import { activities, buildDistricts, walls, zones } from './districts'
import { springStructures, springStructureWalls } from './springStructures'
import { springPlace } from './springLabels'
import type { SpringTime } from './springAtmosphere'
import { createAudio } from './audio'
import { Computer, ArchiveProjectDetails } from './Details'
import { ProjectFilters } from './ProjectCatalog'
import { projects, projectDiscoveryKey, type Project } from './projects'
import { searchProjects } from './projectSearch'
import { galleryCourts, galleryEntries } from './gallery'
import { addTrailStops, trailObstacles, trailStops } from './trailStops'
import { WorldMap } from './WorldMap'
import { buildNeighborhood, neighborhoodActivities, neighborhoodFloor, neighborhoodWalls, scopeAccessible, scopeView } from './neighborhood'
import { creek, neighborhood } from './neighborhoodLayout'
import { activateStory,advanceArchive,chapterStatus,newArchive,persistArchive,readArchive,sideQuests,sideQuestStatus,stops,story,storyQuests } from './archive'
import { ArchiveDialogue, ArchiveSequence, chapterTitles } from './ArchiveStory'
import { Arcade, Signal } from './WorldGames'
import { actors, createResidents } from './residents'
import { DiscoveryJournal, useDiscoveries } from './Journal'

const ResearchLab=lazy(()=>import('./ResearchLab').then(module=>({default:module.ResearchLab})))
const PhotoGallery=lazy(()=>import('./PhotoGallery').then(module=>({default:module.PhotoGallery})))
const Knowledge=lazy(()=>import('./ExplorerPanels').then(module=>({default:module.Knowledge})))
const DevelopmentArchive=lazy(()=>import('./ExplorerPanels').then(module=>({default:module.DevelopmentArchive})))

const travelStops=[
  {name:'중앙 광장',x:0,z:4.6},
  {name:'개발자 작업실',x:0,z:-12.9},
  {name:'프로젝트 전시 구역',x:23,z:4.4},
  {name:'가을 카페',x:-12,z:15.5},
  {name:'유리 온실',x:13,z:-8.1},
  {name:'도서관',x:12,z:32},
  {name:'가을 호수',x:-12,z:0},
  {name:'언덕 전망대',x:-31,z:31},
]

type WorldObject={x:number;z:number;label:string;kind:string;index?:number;project?:Project;exhibit?:{x:number;z:number};text?:string;seatY?:number;seatZ?:number;archive?:keyof typeof stops;mode?:ExperimentMode}
const objectData:WorldObject[] = [
  ...landmarks.map((item,index)=>({...item,kind:index===1?'bench':'book',index})),
  ...activities.map(item=>item.label==='호숫가 메모 읽기'?{...item,archive:'lake' as const}:item),
  ...galleryEntries.map(({project,exhibit})=>({
    x:exhibit?.x??0,z:exhibit?exhibit.z+.55:0,label:project.title,kind:'project',project,exhibit,
  })),
  ...trailStops,
  {x:-3,z:-19,label:'보안 연구실 터미널',kind:'research'},
  {x:12,z:28.9,label:'도서관 지식 지도',kind:'knowledge'},
  {x:-3.6,z:6.2,label:'광장 아케이드 · 신호 잡기',kind:'arcade'},
  {x:-23.5,z:6.6,label:'사진가와 대화',kind:'book',text:'호숫가에선 물결을, 전망대에선 마을 지붕을 담아 보세요.'},
  ...neighborhoodActivities.map(item=>item.label==='숨은 숲길의 표식 살펴보기'?{...item,archive:'forest' as const}:item),
  ...(Object.keys(stops) as (keyof typeof stops)[]).filter(key=>key!=='lake'&&key!=='forest').map(key=>({...stops[key],kind:'book',archive:key})),
]
const objects=objectData.map(item=>({
  ...item,
  id:item.project?'project:'+item.project.id:item.archive?'archive:'+item.archive:`${item.kind}:${item.x}:${item.z}`,
  range:item.kind==='bench'?2.1:2.35,
  completion:item.kind==='project'?'project':item.kind==='leaf'?'leaf':item.label==='작업 노트 읽기'?'clue':
    item.archive&&!['gallery','archive','library','lake','deck','forest'].includes(item.archive)?item.archive:undefined,
}))
const districts = walls()
const stageProjects = searchProjects(projects).filter(project=>project.spotlight)
const questStatusText={locked:'잠김',available:'시작 가능',active:'진행 중',completed:'완료'}

const blockers = [
  ...[[-4.5,3,1.62],[4.5,3,1.62],[0,-.65,1.42]].map(([x,z,r])=>new T.Box3(new T.Vector3(x-r,0,z-r),new T.Vector3(x+r,.85,z+r))),
  new T.Box3(new T.Vector3(-3.15,0,-4.16),new T.Vector3(3.15,.34,-2.90)),
  ...[-2.5,0,2.5].map(x=>new T.Box3(new T.Vector3(x-.14,.28,-3.77),new T.Vector3(x+.14,1.25,-3.29))),
  new T.Box3(new T.Vector3(-1.66,.39,-3.57),new T.Vector3(1.66,1.0,-3.38)),
  ...[-6,6].map(x=>new T.Box3(new T.Vector3(x-1.25,0,-2.59),new T.Vector3(x+1.25,1.1,-1.55))),
]
const solid = [...blockers,...districts.fixed,...districts.furniture,...trailObstacles(),...neighborhoodWalls(),...springStructureWalls(terrainHeight)]
const exhibitBlocks=galleryEntries.flatMap(({exhibit})=>{
  if(!exhibit)return []
  const {x,z}=exhibit
  return [new T.Box3(new T.Vector3(x-1.5,0,z-.49),new T.Vector3(x+1.5,2.3,z+.49))]
})
function walkingSurface(x:number,z:number){
  if(Math.abs(x+19)<2.45&&Math.abs(z+7.9)<1.59)return .305
  if(Math.abs(x+19)<2.7&&Math.abs(z+7.9)<1.825)return .18
  if(x<-11.55&&x>-26.2&&Math.abs(z)<.63)return .125
  if(Math.abs(x)<4.95&&z<-14.99&&z>-22.95)return .08
  if(Math.abs(x)<2.16&&z<-13.48&&z>=-14.99)return .127
  if(galleryCourts.some(({x:cx,z:cz})=>Math.abs(x-cx)<7.5&&Math.abs(z-cz)<3.3))return .095
  return neighborhoodFloor(x,z)??terrainHeight(x,z)
}
const movementKeys = ['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight']

export default function World({active,reveal,onIntro,onPortfolio,projectTarget}: {active:boolean;reveal:boolean;onIntro:()=>void;onPortfolio:()=>void;projectTarget?:{name:string;x:number;z:number}}) {
  const surface = useRef<HTMLCanvasElement>(null)
  const minimap=useRef<HTMLCanvasElement>(null)
  const debugInfo=useRef<HTMLPreElement>(null)
  const [loaded,setLoaded]=useState(false)
  const enabled = useRef(false)
  const showing = useRef(false)
  showing.current=active||reveal
  const castNeon=useRef<(key:Ability)=>void>(()=>{})
  const [neonHud,setNeonHud]=useState<{remaining:number[];high:boolean;ult:boolean;sliding:boolean}|null>(null)
  const [dazed,setDazed]=useState(false)
  const [reducedEffects,setReducedEffects]=useState(()=>{
    try{
      const setting=localStorage.getItem('bloom-reduced-effects-v1')
      if(setting==='true'||setting==='false')return setting==='true'
    }catch{/* Use the system preference when storage is unavailable. */}
    return matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  useEffect(()=>{
    try{localStorage.setItem('bloom-reduced-effects-v1',String(reducedEffects))}catch{/* The setting still applies this session. */}
  },[reducedEffects])
  const reduceRef=useRef(reducedEffects)
  reduceRef.current=reducedEffects
  const toggleNeon=useRef(()=>{})
  const playInteraction=useRef(()=>{})
  const selectNearby=useRef<()=>number|null>(()=>null)
  const doorOccupied=useRef<()=>boolean>(()=>false)
  const {discoveries,record}=useDiscoveries()
  const [archive,setArchive]=useState(()=>readArchive(false))
  const archiveRef=useRef(archive)
  archiveRef.current=archive
  const objective=storyQuests[archive.step]
  const [mode,setMode]=useState<'free'|'story'|null>(()=>{
    try{const value=localStorage.getItem('yjw-mode');return value==='free'||value==='story'?value:null}catch{return null}
  })
  const currentMode=useRef(mode)
  currentMode.current=mode
  useEffect(()=>{
    if(mode!=='story')return
    const next=activateStory(archiveRef.current)
    if(next===archiveRef.current)return
    archiveRef.current=next
    setArchive(next)
    persistArchive(next)
  },[mode])
  function chooseMode(value:'free'|'story'){
    setMode(value)
    try{localStorage.setItem('yjw-mode',value)}catch{/* Session choice remains available. */}
    requestAnimationFrame(()=>surface.current?.focus())
  }
  const travelRequest=useRef<{x:number;z:number}|null>(null)
  const pendingPhoto=useRef<string|null>(null)
  const [answer,setAnswer]=useState('')
  const [researchMode,setResearchMode]=useState<ExperimentMode>('hash')
  const [cafeOrder,setCafeOrder]=useState<CafeOrder|null>(null)
  const [,refreshCafe]=useState(0)
  useEffect(()=>{
    if(!cafeOrder)return
    const timer=window.setInterval(()=>{
      refreshCafe(value=>value+1)
      if(Date.now()>=cafeOrder.readyAt)clearInterval(timer)
    },250)
    return ()=>clearInterval(timer)
  },[cafeOrder])
  function archiveEvent(event:string){
    const prior=archiveRef.current
    const next=advanceArchive(prior,event,currentMode.current==='story')
    if(next===prior)return
    archiveRef.current=next
    setArchive(next)
    persistArchive(next)
    if(next.step!==prior.step){
      setNotice(next.step===story.length?'기록 복원 완료 · The Lost Archive':'목표 완료 · '+(story[next.step]?.goal??''))
      audio.cue(580)
    }
  }
  const [destination,setDestination]=useState<{name:string;x:number;z:number}|null>(null)
  useEffect(()=>{if(active&&projectTarget)setDestination(projectTarget)},[active,projectTarget])
  const destinationRef=useRef(destination)
  destinationRef.current=destination
  const guideLabel=useRef<HTMLSpanElement>(null)
  const playerLocation=useRef({x:0,z:4.6})
  const [seat,setSeat]=useState<number|null>(null)
  const [seatHint,setSeatHint]=useState(false)
  const seated=useRef<number|null>(null)
  seated.current=seat
  const [zone,setZone] = useState('중앙 광장')
  const [quality,setQuality] = useState<'Low'|'Medium'|'High'>(()=>{
    try{
      const saved=localStorage.getItem('yjw-quality')
      if(saved==='Low'||saved==='High')return saved
    }catch{/* Use the default graphics preset. */}
    return 'Medium'
  })
  useEffect(()=>{try{localStorage.setItem('yjw-quality',quality)}catch{/* Settings still apply in this session. */}},[quality])
  const [springTime,setSpringTime]=useState<SpringTime>(()=>{
    try{return localStorage.getItem('bloom-world-time-v1')==='night'?'night':'day'}catch{return 'day'}
  })
  useEffect(()=>{try{localStorage.setItem('bloom-world-time-v1',springTime)}catch{/* Keep the current session setting. */}},[springTime])
  const [notice,setNotice] = useState('')
  const [sound,setSound] = useState(false)
  const [music,setMusic] = useState(false)
  const [soundVolume,setSoundVolume]=useState(.65)
  const [musicVolume,setMusicVolume]=useState(.45)
  const [audio] = useState(createAudio)
  useEffect(()=>audio.volume(soundVolume,musicVolume),[audio,soundVolume,musicVolume])
  const recoveredLeaf=archive.found.includes('leaf')
  const world = useRef({door:false,robot:false,sculpture:false,progress:recoveredLeaf?3:0,collected:recoveredLeaf,quality,springTime,focus:null as number|null})
  world.current.quality=quality
  world.current.springTime=springTime
  useEffect(()=>()=>audio.dispose(),[audio])
  useEffect(()=>{
    if(!notice)return
    const timer=setTimeout(()=>setNotice(''),3600)
    return ()=>clearTimeout(timer)
  },[notice])
  function audioToggle(name:'sound'|'music'){
    const next={sound,music,[name]:name==='sound'?!sound:!music}
    setSound(next.sound);setMusic(next.music)
    void audio.configure(next).catch(()=>{setSound(false);setMusic(false);setNotice('이 브라우저에서 소리를 재생할 수 없습니다.')})
  }
  function interact(index:number){
    const item=objects[index], state=world.current
    if(!item)return
    if(objects[index].label==='호숫가 메모 읽기')record('secret:note')
    playInteraction.current()
    if(item.project)record(projectDiscoveryKey(item.project))
    setAnswer('')
    if(item.kind==='research'){setResearchMode(item.mode??'hash');setPanel('research');return}
    if(item.kind==='knowledge'){setPanel('knowledge');return}
    if(item.kind==='view')record('trail:'+item.label)
    if(item.archive==='forest')record('secret:terminal')
    const actor=actors.find(actor=>actor.label===item.label)
    if(actor)record('npc:'+actor.id)
    if(item.completion)archiveEvent(item.completion)
    if(item.archive==='explorer'&&archiveRef.current.found.includes('notebook'))archiveEvent('returned')
    audio.cue(item.kind==='door'?96:420)
    if(item.kind==='art'){
      state.sculpture=!state.sculpture
      setNotice(state.sculpture?'단풍 조형물 조명을 켰습니다.':'단풍 조형물 조명을 껐습니다.')
      return
    }
    if(item.kind==='robot'){
      state.robot=!state.robot
      record('secret:robot')
      setNotice(state.robot?'자동인형이 깨어났습니다.':'자동인형이 잠들었습니다.')
      return
    }
    if(item.kind==='door'){
      if(state.door&&doorOccupied.current()){
        setNotice('문에서 한 걸음 물러나 닫아 주세요.')
        return
      }
      state.door=!state.door
      setNotice(state.door?'문을 열었습니다.':'문을 닫았습니다.')
      return
    }
    if(item.kind==='puzzle'){
      if(state.progress===3){setNotice('정원의 비밀 길이 열렸습니다.');return}
      state.progress=state.progress===item.index?state.progress+1:item.index===0?1:0
      setNotice(state.progress===3?'돌담 뒤에 황금잎이 나타났습니다.':state.progress===0?'순서가 초기화됐습니다. 정원 안내판을 읽어 보세요.':state.progress+' / 3 버튼')
      return
    }
    if(item.kind==='leaf'){
      state.collected=true
      record('secret:leaf')
      setNear(null)
      setNotice('황금잎 발견 · 1 / 1')
      return
    }
    if(item.kind==='bench'){
      setSeat(index)
      setSeatHint(true)
      return
    }
    state.focus=item.project&&!item.exhibit?null:index
    setPanel(index)
  }
  const handleInteraction=useRef(interact)
  handleInteraction.current=interact
  function activateNearby(){
    if(!enabled.current)return
    const index=selectNearby.current()
    if(index!==null)handleInteraction.current(index)
  }
  const [failure,setFailure] = useState(false)
  const [near,setNear] = useState<number|null>(null)
  const [panel,setPanel] = useState<WorldPanel|null>(null)
  const [cinematic,setCinematic]=useState<'arrival'|'finale'|null>(null)
  const cinematicRef=useRef(cinematic)
  cinematicRef.current=cinematic
  function showEnding(){
    world.current.focus=null
    if(reducedEffects)setPanel('ending')
    else {setPanel(null);setCinematic('finale')}
  }
  useEffect(()=>{
    if(!active||mode!==null||reducedEffects)return
    try{
      if(localStorage.getItem('bloom-arrival-v1'))return
      localStorage.setItem('bloom-arrival-v1','seen')
    }catch{/* Play the arrival for this session. */}
    setCinematic('arrival')
  },[active,mode,reducedEffects])
  useEffect(()=>{
    if(!cinematic)return
    const finish=()=>{
      setCinematic(null)
      if(cinematic==='finale')setPanel('ending')
    }
    const timeout=window.setTimeout(finish,cinematic==='finale'?6500:4500)
    const skip=(event:KeyboardEvent)=>{
      if(event.code==='Escape'){event.preventDefault();event.stopImmediatePropagation();finish()}
    }
    window.addEventListener('keydown',skip,true)
    return ()=>{clearTimeout(timeout);window.removeEventListener('keydown',skip,true)}
  },[cinematic])
  const viewingScope=typeof panel==='number'&&objects[panel].kind==='scope'
  const dialogue=typeof panel==='number'&&['book','view'].includes(objects[panel].kind)&&!['archive','gallery','forest'].includes(objects[panel].archive??'')
  const gameState=failure?'unavailable':!active||!loaded?'loading':cinematic?'cutscene':viewingScope?'telescope':panel==='camera'?'photo-mode':
    panel==='map'?'map':panel==='research'?'experiment':dialogue?'dialogue':typeof panel==='number'?'interaction':
    panel!==null?'menu':mode===null?'pause':seat!==null?'sitting':'exploration'
  const stateRef=useRef(gameState)
  stateRef.current=gameState
  enabled.current=gameState==='exploration'
  useEffect(()=>record('place:'+zone),[zone])

  useEffect(()=>{
    if(!active) return
    function command(e:KeyboardEvent){
      if(!mode)return
      if(e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      if(viewingScope&&(e.code==='Escape'||e.code==='KeyX')){e.preventDefault();close();return}
      if(e.code==='Escape'&&panel!==null){e.preventDefault();close();return}
      if(e.target instanceof HTMLElement&&e.target.matches('input,textarea,select,[contenteditable]'))return
      if(e.code==='Tab'&&enabled.current&&e.target===surface.current&&!e.shiftKey){e.preventDefault();setPanel('map');return}
      if(e.code==='KeyX' && (panel!==null||seat!==null||!neonHud)){
        if(panel!==null)close()
        else if(seat!==null && seatHint)dismissSeatHint()
        else setDestination(null)
        return
      }
      if(seat!==null && panel===null && (e.code==='KeyE'||e.code==='Escape')){stand();return}
      if(neonHud && enabled.current && seat===null){
        const ability=abilities.find(entry=>e.code==='Key'+entry.key)
        if(ability){e.preventDefault();castNeon.current(ability.key);return}
        if(e.code==='KeyF'){activateNearby();return}
      }
      if(e.code==='KeyN'&&e.shiftKey&&enabled.current&&seat===null){
        e.preventDefault()
        toggleNeon.current()
        return
      }
      if(!enabled.current)return
      if(e.code==='KeyM' && panel===null) setPanel('map')
      if(e.code==='Escape' && panel===null) setPanel('map')
      if(e.code==='KeyP')setPanel('camera')
      if(e.code==='KeyE' && !neonHud)activateNearby()
    }
    window.addEventListener('keydown',command)
    return ()=>window.removeEventListener('keydown',command)
  },[active,near,panel,seat,seatHint,!!neonHud,viewingScope,mode])

  useEffect(()=>{
    const canvas=surface.current!
    let renderer:T.WebGLRenderer
    try {
      renderer=new T.WebGLRenderer({canvas,antialias:true})
    } catch {
      setFailure(true)
      return
    }
    renderer.shadowMap.enabled=true
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.type=T.PCFShadowMap
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.06
    const scene=new T.Scene()
    const {sun,trunks,animate:animateSpring}=plaza(scene)
    const districtsScene=buildDistricts(scene)
    const structures=springStructures(scene,terrainHeight)
    addTrailStops(scene)
    const village=buildNeighborhood(scene)
    const player=createAvatar()
    const stormrunner=createAvatar(true)
    const sparks=createNeonEffects(scene)
    const powers=createAbilities(scene)
    const archiveFixtures=new Map<string,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>>()
    for(const [key,stop] of Object.entries(stops)){
      if(key==='forest'||key==='lake'||key==='explorer')continue
      const base=walkingSurface(stop.x,stop.z)
      const plinth=new T.Mesh(new T.CylinderGeometry(.28,.36,.6,8),new T.MeshStandardMaterial({color:'#554d39',roughness:.73}))
      const core=new T.Mesh(new T.OctahedronGeometry(.22),new T.MeshStandardMaterial({color:'#e7b46c',metalness:.25,roughness:.35,emissive:'#cf892e',emissiveIntensity:.22}))
      plinth.position.set(stop.x,base+.29,stop.z)
      core.position.set(stop.x,base+.8,stop.z)
      scene.add(plinth,core)
      archiveFixtures.set(key,core)
    }
    const residents=createResidents(scene,walkingSurface)
    const archiveLight=new T.PointLight('#ffd388',0,10,1.7)
    archiveLight.position.set(0,2.5,-2.7)
    scene.add(archiveLight)
    const cooldowns:Record<Ability,number>={C:0,Q:0,E:0,X:0}
    let gearUntil=0,slideUntil=0,castUntil=0,ultimateUntil=0,activateUntil=0,stunnedUntil=0,nextShot=0,hudAt=0
    const forward=new T.Vector3(),slideDirection=new T.Vector3(),hand=new T.Vector3(),aim=new T.Vector3()
    let cameraDrop=0,slideRequest=-Infinity
    let visuallyDazed=false
    stormrunner.avatar.visible=false
    scene.add(stormrunner.avatar)
    let neon=false
    let shiftStarted=-1
    const {avatar,pose}=player
    playInteraction.current=()=> (neon?stormrunner:player).interact()
    scene.add(avatar)
    const camera=new T.PerspectiveCamera(52,1,.1,125)
    const controller=createExplorerController(walkingSurface,0,4.6)
    const {position,velocity}=controller
    const input=new T.Vector3()
    const focusTarget=new T.Vector3()
    const collisionBoxes=[...solid,...exhibitBlocks,...trunks]
    const collideStatic=indexCollisionBoxes(collisionBoxes)
    const cameraClearance=createCameraClearance(collisionBoxes,walkingSurface)
    const orbitCamera=createExplorerCamera(cameraClearance)
    const target=orbitCamera.pivot
    const hit=new T.Vector3()
    const probe=new T.Vector3()
    const sightRay=new T.Ray()
    const sightTarget=new T.Vector3()
    const aimForward=new T.Vector3()
    function obstructed(box:T.Box3,range:number){
      return range>0&&!box.containsPoint(sightRay.origin)&&!!sightRay.intersectBox(box,hit)&&hit.distanceToSquared(sightRay.origin)<range*range
    }
    const debug=new URLSearchParams(location.search)
    const playtest=debug.get('playtest')==='1'
    const debugPanel=import.meta.env.DEV&&debug.get('debug')==='1'
    let doorHelper:T.Box3Helper|undefined
    const collisionHelpers:T.Box3Helper[]=[]
    if(import.meta.env.DEV&&debug.get('collisions')==='1'){
      for(const box of [...collisionBoxes,districts.door]){
        const helper=new T.Box3Helper(box,box===districts.door?0xffae70:0x7eeac7)
        if(box===districts.door)doorHelper=helper
        collisionHelpers.push(helper)
        scene.add(helper)
      }
    }
    const keys=new Set<string>()
    let yaw=0, walk=0, elapsed=0, drag:number|null=null
    let nextMapFrame=0
    let nextShadowFrame=0
    let nextInteractionFrame=0
    let nextDebugFrame=0
    let modelStatus=''
    let selected:number|null=null
    toggleNeon.current=()=>{
      if(shiftStarted>=0)return
      if(!neon&&!stormrunner.ready){
        setNotice('NEON 모델을 불러오는 중입니다. 잠시 후 Shift + N을 눌러 주세요.')
        return
      }
      shiftStarted=elapsed
    }
    let region='중앙 광장', settings='', step=0, nextBird=5
    castNeon.current=(key)=>{
      if(!neon||shiftStarted>=0||cooldowns[key]>elapsed||slideUntil>elapsed)return
      cooldowns[key]=elapsed+abilities.find(entry=>entry.key===key)!.cooldown
      forward.set(0,0,-1).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
      if(key==='E'){
        gearUntil=elapsed+6
        audio.cue(540)
      }else if(key==='X'){
        activateUntil=elapsed+.54
        ultimateUntil=elapsed+9
        audio.cue(620)
      }else{
        castUntil=elapsed+.36
        if(key==='C')powers.lane(elapsed,avatar.position,forward)
        else powers.bolt(elapsed,avatar.position,forward)
        if(key==='C'&&Math.hypot(position.x-stops.lab.x,position.z-stops.lab.z)<7)archiveEvent('lane')
        audio.cue(key==='Q'?390:330)
      }
      hudAt=0
    }
    function specialPointer(event:PointerEvent){
      if(!enabled.current||!neon||shiftStarted>=0||seated.current!==null)return
      if(event.button===2&&gearUntil>elapsed&&slideUntil<=elapsed){
        event.preventDefault()
        slideRequest=elapsed+.2
      }
      if(event.button===0&&ultimateUntil>elapsed&&activateUntil<=elapsed&&elapsed>=nextShot){
        nextShot=elapsed+.27
        camera.getWorldDirection(aim)
        stormrunner.hand(hand)
        if(powers.fire(elapsed,hand,aim,camera.position)){setNotice('연습 표적 명중');archiveEvent('beam')}
        audio.cue(740)
      }
    }
    function contextMenu(event:MouseEvent){
      if(neon&&enabled.current)event.preventDefault()
    }
    function resize(){
      camera.aspect=innerWidth/innerHeight
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(devicePixelRatio,world.current.quality==='High'?2:world.current.quality==='Low'?1:1.4))
      renderer.setSize(innerWidth,innerHeight,false)
    }
    function down(e:KeyboardEvent){
      if(!enabled.current || e.repeat || !movementKeys.includes(e.code) || e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLButtonElement) return
      e.preventDefault()
      keys.add(e.code)
      if(e.code==='Space' && !e.repeat)controller.jump()
    }
    function up(e:KeyboardEvent){keys.delete(e.code)}
    function clear(){
      keys.clear()
      controller.stop()
      if(drag!==null&&canvas.hasPointerCapture(drag))canvas.releasePointerCapture(drag)
      drag=null
      slideRequest=-Infinity
    }
    let scopeYaw=0,scopePitch=0,scopeZoom=32,wasScope=false
    const scopeDirection=new T.Vector3()
    const scopeLook=new T.Vector3()
    const inScope=()=>showing.current&&world.current.focus!==null&&objects[world.current.focus].kind==='scope'
    const canOrbit=()=>enabled.current||stateRef.current==='sitting'||inScope()
    function scopeKey(e:KeyboardEvent){
      if(!inScope()||e.altKey||e.ctrlKey||e.metaKey)return
      switch(e.key){
        case 'ArrowLeft': scopeYaw+=.045;break
        case 'ArrowRight': scopeYaw-=.045;break
        case 'ArrowUp': scopePitch=Math.min(1.08,scopePitch+.035);break
        case 'ArrowDown': scopePitch=Math.max(-1.28,scopePitch-.035);break
        case '+': case '=': scopeZoom=Math.max(12,scopeZoom-3);break
        case '-': scopeZoom=Math.min(58,scopeZoom+3);break
        default:return
      }
      e.preventDefault()
    }
    function grab(e:PointerEvent){
      if(!canOrbit()||e.button!==0)return
      drag=e.pointerId
      canvas.setPointerCapture(drag)
    }
    function rotate(e:PointerEvent){
      if(e.pointerId!==drag||!canOrbit())return
      if(inScope()){
        scopeYaw-=e.movementX*.004
        scopePitch=T.MathUtils.clamp(scopePitch-e.movementY*.004,-1.28,1.08)
        return
      }
      orbitCamera.rotate(e.movementX,e.movementY)
    }
    function zoomView(e:WheelEvent){
      if(!canOrbit())return
      e.preventDefault()
      const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1
      if(inScope()){scopeZoom=T.MathUtils.clamp(scopeZoom+e.deltaY*unit*.032,12,58);return}
      orbitCamera.zoomBy(e.deltaY*unit)
    }
    function release(e:PointerEvent){if(e.pointerId===drag) drag=null}

    function blocked(x:number,z:number,foot:number){
      const lake=((x+19)/7.5)**2+(z/4.25)**2<1
      if(lake && Math.abs(z)>.62)return true
      if(Math.abs(x-creek.x)<creek.halfLength && Math.abs(z-creek.z)<creek.halfWidth && Math.abs(x-creek.bridgeX)>.78)return true
      return collideStatic(x,z,foot)||(!world.current.door&&bodyHitsBox(districts.door,x,z,foot))
    }
    doorOccupied.current=()=>bodyHitsBox(districts.door,position.x,position.z,walkingSurface(position.x,position.z)+position.y,.28)

    const saved=readPlayerPosition()
    const restored=saved&&findSafeGround(saved,walkingSurface,blocked)
    if(restored)controller.reset(restored.x,restored.z)
    orbitCamera.reset(focusTarget.set(position.x,walkingSurface(position.x,position.z)+1.05,position.z))
    let lastSafe={x:position.x,z:position.z}
    let savedX=saved?.x,savedZ=saved?.z
    const flushPosition=()=>{
      if(lastSafe.x===savedX&&lastSafe.z===savedZ)return
      if(savePlayerPosition(lastSafe)){
        savedX=lastSafe.x
        savedZ=lastSafe.z
      }
    }
    window.addEventListener('pagehide',flushPosition)
    document.addEventListener('visibilitychange',flushPosition)
    let nextSave=0
    let lastState=stateRef.current

    function findNearby(){
      if(!enabled.current)return null
      aimForward.set(0,0,-1).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
      sightRay.origin.copy(position).y+=walkingSurface(position.x,position.z)+1.15
      return selectInteraction(objects,position,aimForward,item=>{
        if(item.project&&!item.exhibit)return null
        if(item.archive==='notebook'&&archiveRef.current.found.includes('notebook'))return null
        if((item.archive==='deck'||item.kind==='scope')&&!scopeAccessible(position.x,position.z))return null
        if(item.kind==='leaf'&&(world.current.progress!==3||world.current.collected))return null
        return residents.interactionPosition(item.label)??item
      },(item,point)=>{
        sightTarget.set(point.x,walkingSurface(point.x,point.z)+1.15,point.z)
        sightRay.direction.subVectors(sightTarget,sightRay.origin).normalize()
        const range=sightTarget.distanceTo(sightRay.origin)
        return !collisionBoxes.some(box=>!box.containsPoint(sightTarget)&&obstructed(box,range-.06))&&
          (world.current.door||item.kind==='door'||!obstructed(districts.door,range-.04))
      })
    }
    selectNearby.current=findNearby

    resize()
    window.addEventListener('resize',resize)
    window.addEventListener('keydown',down)
    window.addEventListener('keydown',scopeKey)
    window.addEventListener('keyup',up)
    window.addEventListener('blur',clear)
    document.addEventListener('visibilitychange',clear)
    canvas.addEventListener('wheel',zoomView,{passive:false})
    canvas.addEventListener('pointerdown',grab)
    canvas.addEventListener('pointerdown',specialPointer)
    canvas.addEventListener('contextmenu',contextMenu)
    canvas.addEventListener('pointermove',rotate)
    canvas.addEventListener('lostpointercapture',release)
    const filmCamera=camera.clone()
    let lastScene:typeof cinematicRef.current=null, sceneStart=0
    let previous=performance.now()
    renderer.setAnimationLoop(now=>{
      const frameTime=(now-previous)/1000
      const dt=Math.min(Math.max(frameTime,0),.125)
      previous=now
      if(!showing.current){clear();return}
      if(lastState!==stateRef.current){
        lastState=stateRef.current
        if(lastState!=='exploration')clear()
      }
      if(doorHelper)doorHelper.visible=!world.current.door
      const nextStatus=player.ready?'model':player.failed?'fallback':'loading'
      if(nextStatus!==modelStatus){
        modelStatus=nextStatus
        canvas.dataset.avatar=nextStatus
        if(nextStatus!=='loading')setLoaded(true)
      }
      if(!enabled.current||seated.current!==null){
        keys.clear()
        if(drag!==null&&!canOrbit())clear()
        velocity.set(0,0,0)
      }
      const arrival=travelRequest.current
      if(arrival){
        travelRequest.current=null
        const safe=findSafeGround(arrival,walkingSurface,blocked)
        if(!safe){
          setNotice('도착 지점이 막혀 있습니다. 지도에서 길 안내를 이용해 주세요.')
        }else{
          clear()
          controller.reset(safe.x,safe.z)
          orbitCamera.reset(focusTarget.set(safe.x,walkingSurface(safe.x,safe.z)+1.05,safe.z))
        }
      }
      orbitCamera.updateOrbit(dt)
      yaw=orbitCamera.yaw
      elapsed+=Math.min(Math.max(frameTime,0),.25)
      const state=world.current
      if(settings!==state.quality){
        settings=state.quality
        renderer.shadowMap.enabled=settings!=='Low'
        nextShadowFrame=0
        const shadowSize=settings==='High'?2048:1024
        if(sun.shadow.mapSize.x!==shadowSize){
          sun.shadow.map?.dispose()
          sun.shadow.map=null
          sun.shadow.mapSize.set(shadowSize,shadowSize)
        }
        resize()
      }
      if(renderer.shadowMap.enabled&&elapsed>=nextShadowFrame){
        renderer.shadowMap.needsUpdate=true
        nextShadowFrame=elapsed+(settings==='High'?1/30:1/15)
      }
      input.set(Number(keys.has('KeyD'))-Number(keys.has('KeyA')),0,Number(keys.has('KeyS'))-Number(keys.has('KeyW')))
      let phase=-1
      if(shiftStarted>=0){
        phase=(elapsed-shiftStarted)/.61
        if(phase>=1){
          neon=!neon
          shiftStarted=-1
          hudAt=0
          if(!neon){
            powers.clear()
            slideRequest=-Infinity
            gearUntil=slideUntil=castUntil=ultimateUntil=activateUntil=stunnedUntil=nextShot=0
            for(const ability of abilities)cooldowns[ability.key]=0
            setNeonHud(null)
          }
          setNotice(neon?'NEON MODE ACTIVATED':'NEON MODE DEACTIVATED')
        }
      }
      const sprinting=keys.has('ShiftLeft')||keys.has('ShiftRight')
      if(neon&&enabled.current&&gearUntil>elapsed&&slideRequest>=elapsed&&velocity.length()>5.4&&position.y===0){
        slideRequest=-Infinity
        slideDirection.copy(velocity).normalize()
        slideUntil=elapsed+.64
        if(Math.hypot(position.x-stops.lab.x,position.z-stops.lab.z)<7)archiveEvent('slide')
        audio.cue(230)
      }
      const sliding=neon&&slideUntil>elapsed
      const high=neon&&gearUntil>elapsed
      const ult=neon&&ultimateUntil>elapsed
      const daze=neon&&stunnedUntil>elapsed
      const speed=(high?11.8:sprinting?6.8:3.45)*(daze?.52:1)
      input.normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).multiplyScalar(speed)
      if(sliding&&enabled.current)input.copy(slideDirection).multiplyScalar(7.5+Math.max(0,slideUntil-elapsed)*7)
      controller.update(input,dt,enabled.current,blocked)
      if(controller.grounded&&enabled.current&&!blocked(position.x,position.z,walkingSurface(position.x,position.z))){
        lastSafe.x=position.x
        lastSafe.z=position.z
      }
      if(elapsed>=nextSave){
        flushPosition()
        nextSave=elapsed+2
      }
      const vertical=controller.vertical
      const waypoint=destinationRef.current
      if(waypoint && guideLabel.current){
        const dx=waypoint.x-position.x
        const dz=waypoint.z-position.z
        const direction=['북','북동','동','남동','남','남서','서','북서'][(Math.round(Math.atan2(dx,-dz)*4/Math.PI)+8)%8]
        const meters=Math.round(Math.hypot(dx,dz))
        const label=meters<=5?'목적지 근처':direction+'쪽 · '+meters+' m'
        if(guideLabel.current.textContent!==label)guideLabel.current.textContent=label
      }
      playerLocation.current.x=position.x
      playerLocation.current.z=position.z
      if(minimap.current&&elapsed>=nextMapFrame){
        drawMinimap(minimap.current,position.x,position.z,yaw)
        nextMapFrame=elapsed+.075
      }
      avatar.position.copy(position)
      const elevation=walkingSurface(position.x,position.z)
      avatar.position.y+=elevation
      const pace=velocity.length()
      avatar.rotation.y=controller.heading
      walk+=pace*dt*3.05
      if(pace>.6 && position.y===0 && elapsed>step){
        audio.cue(Math.hypot(position.x,position.z)<8.5?102:66,.024)
        step=elapsed+Math.max(.29,.63-pace*.048)
      }
      let nextRegion='중앙 광장'
      if(inCherryAvenue(position.x,position.z))nextRegion='벚꽃 산책로'
      for(const entry of zones){
        if(Math.hypot(position.x-entry.x,position.z-entry.z)<9)nextRegion=entry.name
      }
      if(galleryCourts.some(({x,z})=>Math.hypot(position.x-x,position.z-z)<11))nextRegion='프로젝트 전시 구역'
      const nearbyBuilding=neighborhood.find(site=>Math.hypot(position.x-site.x,position.z-site.z)<5)
      if(nearbyBuilding)nextRegion=nearbyBuilding.name
      if(nextRegion!==region){
        region=nextRegion
        setZone(region)
        const next={...archiveRef.current,region}
        archiveRef.current=next
        setArchive(next)
        persistArchive(next)
      }
      const seatIndex=seated.current
      const sitting=seatIndex!==null
      if(!neon)pose(walk,pace,position.y,dt,sitting,vertical)
      if(player.motion&&canvas.dataset.motion!==player.motion)canvas.dataset.motion=player.motion
      if(sitting){
        const bench=objects[seatIndex]
        avatar.position.set(bench.x,bench.seatY??.04,bench.seatZ??(bench.z+(bench.x<0?.49:.06)))
        avatar.rotation.y=Math.PI
      }
      if(elapsed>=nextBird){
        audio.bird()
        nextBird=elapsed+8+Math.random()*8
      }
      const save=archiveRef.current
      const goal=currentMode.current==='story'?storyQuests[save.step]:undefined
      for(const [key,fixture] of archiveFixtures){
        fixture.rotation.y=elapsed*.65
        fixture.visible=key!=='notebook'||!save.found.includes('notebook')
        fixture.material.emissiveIntensity=key===goal?.stop? .85+Math.sin(elapsed*2)*.3 : save.found.includes(key)? .55:.16
      }
      residents.update(elapsed,dt,position,state.focus===null?undefined:objects[state.focus].label,
        point=>blocked(point.x,point.z,point.y),state.springTime==='night')
      archiveLight.intensity=save.step===story.length?13+Math.sin(elapsed*1.5)*1.5:0
      const night=animateSpring(elapsed,settings,camera,save.found.includes('plaza-signal')||save.step>1,state.springTime,dt)
      village.update(elapsed,state.sculpture,night)
      districtsScene.update(elapsed,state.door,state.progress===3,state.collected,state.robot,dt,night,settings,camera)
      structures(night)
      focusTarget.copy(position)
      focusTarget.y+=1.05+elevation
      cameraDrop=T.MathUtils.damp(cameraDrop,sliding?.48:0,11,dt)
      focusTarget.y-=cameraDrop
      if(sitting)focusTarget.copy(avatar.position).addScaledVector(T.Object3D.DEFAULT_UP,.95)
      if(state.focus!==null && objects[state.focus].kind==='computer')focusTarget.set(-3,1.35,-20.85)
      const exhibit=state.focus===null?undefined:objects[state.focus].exhibit
      if(exhibit)focusTarget.set(exhibit.x,1.6,exhibit.z)
      const inside=(Math.abs(position.x)<4.85&&position.z<-15.17&&position.z>-22.7)||
        neighborhood.some(site=>Math.abs(position.x-site.x)<site.w/2&&Math.abs(position.z-site.z)<site.d/2)||
        galleryCourts.some(court=>Math.abs(position.x-court.x)<7&&Math.abs(position.z-court.z)<4.6)
      camera.position.copy(orbitCamera.follow(focusTarget,dt,inside,state.focus!==null,state.door?null:districts.door,
        inCherryAvenue(position.x,position.z)?5.2:11))
      if(playtest){
        canvas.dataset.position=position.toArray().map(value=>value.toFixed(3)).join(',')
        canvas.dataset.cameraDistance=orbitCamera.distance.toFixed(3)
      }
      const scope=state.focus!==null&&objects[state.focus].kind==='scope'
      avatar.visible=!scope&&!neon
      stormrunner.avatar.visible=!scope&&neon
      if(neon){
        stormrunner.avatar.position.copy(avatar.position)
        stormrunner.avatar.quaternion.copy(avatar.quaternion)
        const action=sliding?'slide':activateUntil>elapsed?'activate':castUntil>elapsed?'cast':ult&&pace<.35?'ultimate':undefined
        stormrunner.pose(walk,pace,position.y,dt,sitting,vertical,action)
      }
      sparks.update(avatar.position,neon,activateUntil>elapsed?1-(activateUntil-elapsed)/.54:phase,elapsed,pace,!scope)
      if(powers.update(elapsed,dt,neon,avatar.position,point=>{
        probe.copy(point).y-=.22
        return solid.some(box=>box.containsPoint(probe))||(!state.door&&districts.door.containsPoint(probe))
      },()=>archiveEvent('relay'))){
        stunnedUntil=elapsed+1.25
        setNotice('진탕 · 이동 반응 감소')
        audio.cue(170)
      }
      if(daze!==visuallyDazed){visuallyDazed=daze;setDazed(daze)}
      if(neon&&elapsed>=hudAt){
        hudAt=elapsed+.12
        setNeonHud({remaining:abilities.map(entry=>Math.max(0,cooldowns[entry.key]-elapsed)),high,ult,sliding})
      }
      if(scope){
        const eye=scopeView()
        camera.position.set(eye.x,eye.y,eye.z)
        if(!wasScope){
          scopeDirection.set(-19-eye.x,1.4-eye.y,-eye.z).normalize()
          scopeYaw=Math.atan2(scopeDirection.x,scopeDirection.z)
          scopePitch=Math.asin(scopeDirection.y)
          scopeZoom=32
        }
        scopeDirection.set(Math.sin(scopeYaw)*Math.cos(scopePitch),Math.sin(scopePitch),Math.cos(scopeYaw)*Math.cos(scopePitch))
        camera.lookAt(scopeLook.copy(camera.position).add(scopeDirection))
      }else{
        if(daze&&!reduceRef.current)camera.position.x+=Math.sin(elapsed*32)*.035
        camera.lookAt(focusTarget.copy(target).addScaledVector(forward.set(Math.cos(yaw),0,-Math.sin(yaw)),ult?.95:0))
      }
      wasScope=scope
      const targetFov=scope?scopeZoom:52+(neon?10*T.MathUtils.smoothstep(pace,4.5,11.8):0)
      const fov=T.MathUtils.damp(camera.fov,targetFov,12,dt)
      if(Math.abs(camera.fov-fov)>.008){camera.fov=fov;camera.updateProjectionMatrix()}
      if(elapsed>=nextInteractionFrame||(!enabled.current&&selected!==null)){
        const nearest=findNearby()
        if(nearest!==selected){selected=nearest;setNear(nearest)}
        nextInteractionFrame=elapsed+.05
      }
      if(debugPanel&&debugInfo.current&&elapsed>=nextDebugFrame){
        debugInfo.current.textContent=[
          `${Math.round(1/Math.max(frameTime,.001))} FPS · ${(frameTime*1000).toFixed(1)} ms`,
          `위치 ${avatar.position.toArray().map(value=>value.toFixed(2)).join(', ')} · 속도 ${pace.toFixed(2)} m/s`,
          `${controller.grounded?'지면':'공중'} · ${stateRef.current} · ${(neon?stormrunner:player).motion??'loading'}`,
          `대상 ${selected===null?'—':objects[selected].id}`,
          `퀘스트 ${currentMode.current==='story'?(storyQuests[save.step]?.id??'완료'):'—'} · 문 ${state.door?'열림':'닫힘'}`,
        ].join('\n')
        nextDebugFrame=elapsed+.25
      }
      const film=cinematicRef.current
      if(film!==lastScene){lastScene=film;sceneStart=elapsed}
      if(film){
        const t=T.MathUtils.smoothstep(elapsed-sceneStart,0,film==='finale'?6.5:4.5)
        filmCamera.aspect=camera.aspect
        filmCamera.updateProjectionMatrix()
        filmCamera.position.set(film==='finale'?10*t:-13*(1-t),film==='finale'?4+16*t:11-7*t,film==='finale'?10+8*t:15-7*t)
        filmCamera.lookAt(film==='finale'?-12*t:0,1.8,0)
        renderer.render(scene,filmCamera)
      }else renderer.render(scene,camera)
      const photo=pendingPhoto.current
      if(photo){
        pendingPhoto.current=null
        canvas.toBlob(blob=>{
          if(!blob){setNotice('사진을 저장할 수 없습니다.');return}
          const url=URL.createObjectURL(blob)
          const download=document.createElement('a')
          download.href=url
          download.download='yjw-'+photo+'.png'
          download.click()
          setTimeout(()=>URL.revokeObjectURL(url),1000)
          archiveEvent('photo-'+photo)
          const photoNames:Record<string,string>={plaza:'중앙 광장',lake:'거울 호수',deck:'하늘 전망대',avenue:'벚꽃 산책로'}
          void import('./PhotoGallery').then(({savePhoto})=>savePhoto(blob,photoNames[photo]??photo,state.springTime==='night')).then(
            ()=>setNotice('사진 갤러리에 저장했습니다.'),
            ()=>setNotice('PNG를 내려받았습니다. 갤러리에 저장하지 못했습니다.'),
          )
        })
      }
    })
    return ()=>{
      flushPosition()
      window.removeEventListener('pagehide',flushPosition)
      document.removeEventListener('visibilitychange',flushPosition)
      selectNearby.current=()=>null
      doorOccupied.current=()=>false
      for(const helper of collisionHelpers)helper.dispose()
      renderer.setAnimationLoop(null)
      residents.dispose()
      districtsScene.dispose()
      sparks.dispose()
      powers.dispose()
      castNeon.current=()=>{}
      stormrunner.dispose()
      player.dispose()
      toggleNeon.current=()=>{}
      playInteraction.current=()=>{}
      renderer.dispose()
      scene.traverse(object=>{
        if(!(object instanceof T.Mesh || object instanceof T.Points || object instanceof T.Line)) return
        object.geometry.dispose()
        for(const material of Array.isArray(object.material)?object.material:[object.material]){
          if(material instanceof T.MeshStandardMaterial || material instanceof T.MeshBasicMaterial) material.map?.dispose()
          if(material instanceof T.MeshStandardMaterial)material.bumpMap?.dispose()
          material.dispose()
        }
        if(object instanceof T.InstancedMesh) object.dispose()
      })
      window.removeEventListener('resize',resize)
      window.removeEventListener('keydown',down)
      window.removeEventListener('keydown',scopeKey)
      window.removeEventListener('keyup',up)
      window.removeEventListener('blur',clear)
      document.removeEventListener('visibilitychange',clear)
      clear()
      canvas.removeEventListener('wheel',zoomView)
      canvas.removeEventListener('pointerdown',grab)
      canvas.removeEventListener('pointerdown',specialPointer)
      canvas.removeEventListener('contextmenu',contextMenu)
      canvas.removeEventListener('pointermove',rotate)
      canvas.removeEventListener('lostpointercapture',release)
    }
  },[])

  function dismissSeatHint(){
    setSeatHint(false)
    requestAnimationFrame(()=>surface.current?.focus())
  }
  function stand(){
    setSeat(null)
    dismissSeatHint()
  }
  function guideTo(name:string,x:number,z:number){
    setDestination({name,x,z})
    close()
  }
  function close(){
    world.current.focus=null
    setPanel(null)
    requestAnimationFrame(()=>surface.current?.focus())
  }

  function takePhoto(){
    const {x,z}=playerLocation.current
    const site=Math.hypot(x,z)<8?'plaza':scopeAccessible(x,z)?'deck':Math.hypot(x+19,z)<9?'lake':Math.hypot(x+7,z-12)<5?'avenue':null
    if(site)pendingPhoto.current=site
    else setNotice('촬영 지점은 중앙 광장, 벚꽃 산책로, 호숫가, 전망대입니다.')
  }
  const dialog = useRef<HTMLDialogElement>(null)
  const menuPage=worldMenu.find(([id])=>id===panel)
  useEffect(()=>{
    if(active&&loaded&&mode!==null&&panel===null&&!cinematic)surface.current?.focus({preventScroll:true})
  },[active,loaded,mode,panel,cinematic])
  useEffect(()=>{
    const element=dialog.current
    if(viewingScope){surface.current?.focus();return}
    if(panel!==null && element && !element.open) element.showModal()
  },[panel,viewingScope])

  return <section className={reveal?'world revealing':'world'} aria-hidden={!active} aria-label="BLOOM 월드" data-spring-time={springTime} data-world-state={gameState}>
    {import.meta.env.DEV&&active&&new URLSearchParams(location.search).get('debug')==='1'&&
      <pre className="world-debug" ref={debugInfo} aria-label="월드 개발자 정보"/>}
    <canvas className={viewingScope?'scope-canvas':undefined} ref={surface} tabIndex={active?0:-1} data-avatar-model={explorerModel} aria-label="BLOOM 봄 광장. WASD로 이동하고 드래그해서 둘러보세요." />
    {failure ? <div className="loading" role="alert"><h2>WebGL 2를 사용할 수 없습니다</h2><p>하드웨어 가속이 켜진 PC 브라우저에서 BLOOM를 열어 주세요.</p><button onClick={()=>location.reload()}>새로고침</button></div> : active && (cinematic ? <aside className="mode-overlay">
      <section aria-label="BLOOM 컷신"><h2>BLOOM</h2>
        <button autoFocus onClick={()=>{setCinematic(null);if(cinematic==='finale')setPanel('ending')}}>연출 건너뛰기 <kbd>Esc</kbd></button>
      </section>
    </aside> : viewingScope ? <aside className="scope-tools" aria-label="망원경 조작"><span>드래그 / 방향키 · 둘러보기<br/>휠 / + − · 확대 및 축소</span><button onClick={takePhoto}>사진</button><button onClick={close} aria-label="망원경 닫기">닫기 <kbd>Esc</kbd></button></aside> : <>
      {loaded&&mode!==null&&panel===null&&<>
        <aside className="explorer-goal" aria-label="현재 목표">
          <span>{springPlace(zone)}</span>
          <strong>{mode==='story'?(objective?.goal??'기록 복원 완료'):'자유 탐험'}</strong>
        </aside>
        <button className="explorer-minimap" aria-label="월드 지도 열기" onClick={()=>setPanel('map')}>
          <canvas width={192} height={192} ref={minimap} aria-hidden="true"/><span aria-hidden="true">N</span>
        </button>
        <button className="explorer-menu-key" aria-label="메뉴" onClick={()=>setPanel('map')}><kbd>Tab</kbd> 메뉴</button>
      </>}
      {!loaded&&!cinematic&&<p className="world-model-loading" role="status">봄 마을에 들어가는 중…</p>}
      {loaded&&mode===null&&<div className="mode-overlay">
        <section aria-label="탐험 방식 선택"><h2>어떻게 둘러볼까요?</h2>
          <button onClick={()=>chooseMode('free')}>자유 탐험</button>
          <button onClick={()=>chooseMode('story')}>스토리 모험</button>
        </section>
      </div>}
      {dazed&&<div className={reducedEffects?'neon-daze reduced':'neon-daze'} aria-hidden="true"/>}
      {neonHud&&panel===null&&<aside className="neon-hud" aria-label="네온 능력">
        {abilities.map((entry,index)=>{
          const running=entry.key==='E'&&neonHud.high||entry.key==='X'&&neonHud.ult
          const wait=neonHud.remaining[index]
          return <div key={entry.key} className={running?'neon-skill active':'neon-skill'} style={{'--skill-progress':Math.min(100,100*wait/entry.cooldown)+'%'} as React.CSSProperties}>
            <kbd>{entry.key}</kbd><strong>{entry.name}</strong><small>{running?'사용 중':wait>0?Math.ceil(wait)+'초':'준비'}</small>
          </div>
        })}
        <p>{neonHud.ult?'왼쪽 클릭 · 광선':neonHud.high?'오른쪽 클릭 · 슬라이딩':'F · 상호작용'}{neonHud.sliding?' · 슬라이딩 중':''}</p>
      </aside>}
      {neonHud?.ult&&panel===null&&<span className="neon-reticle" aria-hidden="true"/>}
      {destination && panel===null && <aside className="waypoint-hint">
        <div><strong>{destination.name}</strong><span ref={guideLabel}/></div>
        <button onClick={()=>setDestination(null)} aria-label="길찾기 닫기" title="길찾기 닫기 (X)">×</button>
      </aside>}
      {notice && <div className="notice" role="status">{notice}</div>}
      {seat!==null && panel===null && (seatHint ? <aside className="seat-hint" aria-label="벤치 안내">
        <span>{objects[seat].text}</span><button onClick={stand}>일어서기 <kbd>E</kbd></button>
        <button onClick={dismissSeatHint} aria-label="벤치 안내 닫기" title="벤치 안내 닫기 (X)">×</button>
      </aside> : <button className="seat-stand" onClick={stand}>일어서기 <kbd>E</kbd></button>)}
      {gameState==='exploration' && near!==null && <button className="explorer-prompt" onClick={activateNearby}><kbd>{neonHud?'F':'E'}</kbd> {objects[near].label}</button>}
      {panel!==null && <dialog ref={dialog} className={`dialog world-panel explorer-panel ${menuPage?'explorer-menu':dialogue?'explorer-dialogue':typeof panel==='number'&&objects[panel].kind==='project'?'project-panel':''}`} aria-labelledby="panel-title" onCancel={e=>{e.preventDefault();close()}}>
        <button className="dialog-close" onClick={close} aria-label="창 닫기" title="창 닫기 (X)">×</button>
        {menuPage&&<nav className="explorer-menu-nav" aria-label="BLOOM 탐험 메뉴">
          {worldMenu.map(([id,tab])=><button key={id} aria-current={id===panel?'page':undefined} onClick={()=>setPanel(id)}>{tab}</button>)}
        </nav>}
        <div className="explorer-panel-content" key={panel}>
        <h2 id="panel-title">{menuPage?.[2]??(typeof panel==='number'?objects[panel].label:({controls:'조작 안내',ending:'The Lost Archive',knowledge:'Knowledge Universe',timeline:'Time Machine',failures:'Failure Archive',camera:'사진 모드'} as Partial<Record<WorldPanel,string>>)[panel])}</h2>
        {panel==='settings' && <>
          <label>월드 시간대 <select value={springTime} onChange={event=>setSpringTime(event.target.value==='night'?'night':'day')}>
            <option value="day">Spring Day</option><option value="night">Spring Night</option>
          </select></label>
          <label><input type="checkbox" checked={reducedEffects} onChange={event=>setReducedEffects(event.target.checked)}/> 카메라 연출 및 화면 흔들림 줄이기</label>
          <label>그래픽 품질 <select value={quality} onChange={event=>setQuality(event.target.value as typeof quality)}>
            <option value="Low">낮음</option><option value="Medium">보통</option><option value="High">높음</option>
          </select></label>
          <button aria-pressed={sound} onClick={()=>audioToggle('sound')}>효과음 {sound?'켜짐':'꺼짐'}</button>
          <label>효과음 볼륨 <input type="range" min="0" max="1" step=".05" value={soundVolume} onChange={event=>setSoundVolume(event.target.valueAsNumber)}/></label>
          <label>음악 볼륨 <input type="range" min="0" max="1" step=".05" value={musicVolume} onChange={event=>setMusicVolume(event.target.valueAsNumber)}/></label>
          <button aria-pressed={music} onClick={()=>audioToggle('music')}>음악 {music?'켜짐':'꺼짐'}</button>
          <div className="explorer-settings-links">
            <button onClick={()=>setPanel('controls')}>조작 안내</button><button onClick={()=>{setMode(null);close()}}>탐험 방식 변경</button>
            <button onClick={onIntro}>인트로 다시 보기</button><button onClick={onPortfolio}>포트폴리오로 돌아가기</button>
          </div>
        </>}
        {panel==='camera'&&<><p>광장, 벚꽃 산책로, 호수, 전망대에서 현재 시점으로 사진을 남길 수 있습니다.</p>
          <button onClick={()=>{takePhoto();close()}}>사진 찍기</button></>}
        {panel==='ending' && <section>
          <h3>BLOOM</h3><p>Every idea begins with a seed.<br/>Stay curious. Keep creating.</p>
          <button onClick={()=>setPanel('journal')}>복구한 기록 보기</button>
          <button onClick={()=>setPanel('projects')}>프로젝트 둘러보기</button>
          <button onClick={()=>{chooseMode('free');close()}}>자유 탐험으로 돌아가기</button>
        </section>}
        {(panel==='research'||panel==='photos')&&<Suspense fallback={<p>불러오는 중입니다.</p>}>
          {panel==='research'?<ResearchLab key={researchMode} initialMode={researchMode} onComplete={id=>record('lab:'+id)}/>:<><button onClick={()=>setPanel('camera')}>사진 모드 <kbd>P</kbd></button><PhotoGallery/></>}
        </Suspense>}
        {panel==='passport'&&<DiscoveryJournal discoveries={discoveries} archive={archive}/>}
        {(panel==='knowledge'||panel==='timeline'||panel==='failures')&&<Suspense fallback={<p>기록을 불러오는 중입니다.</p>}>
          {panel==='knowledge'?<><Knowledge/><button onClick={()=>setPanel('timeline')}>Time Machine</button><button onClick={()=>setPanel('failures')}>Failure Archive</button></>:<DevelopmentArchive failures={panel==='failures'}/>}
        </Suspense>}
        {panel==='map' && <>
          <WorldMap location={playerLocation.current} onGuide={guideTo}/>
          <h3>방문한 장소로 빠른 이동</h3>
          {travelStops.filter(stop=>discoveries.includes('place:'+stop.name)).map(stop=><button key={stop.name} onClick={()=>{
            travelRequest.current=stop
            setDestination(null)
            setSeat(null)
            close()
          }}>{springPlace(stop.name)} 이동</button>)}
        </>}
        {panel==='journal' && <>
          <h3>The Lost Archive</h3>
          <p>{archive.step} / {story.length} 목표 완료 · 마지막 방문 {springPlace(archive.region)}</p>
          <progress max={story.length} value={archive.step} aria-label="스토리 진행도"/>
          {mode==='story'&&objective&&<div className="quest-current"><strong>{objective.goal}</strong><button onClick={()=>{const stop=objective.location;guideTo(stop.label,stop.x,stop.z)}}>길 안내</button></div>}
          {mode==='free'&&objective&&<button onClick={()=>{chooseMode('story');close()}}>스토리 이어가기</button>}
          <ol>{chapterTitles.map((title,index)=>{
            const status=chapterStatus(archive,index+1,mode==='story')
            return <li key={title} data-quest-state={status}>{title} · {questStatusText[status]}</li>
          })}</ol>
          {!objective&&<button onClick={showEnding}>엔딩 다시 보기</button>}
          <h3>사이드 미션</h3>
          <ul>{sideQuests.map(quest=>{
            const status=sideQuestStatus(archive,quest.events)
            return <li key={quest.title} data-quest-state={status}>{quest.title} · {questStatusText[status]}</li>
          })}</ul>
          <button onClick={()=>setPanel('passport')}>탐험 여권 열기</button>
          <button onClick={()=>{if(confirm('보관소 스토리와 사이드 미션을 처음부터 시작할까요?')){const next=newArchive();archiveRef.current=next;persistArchive(next);location.reload()}}}>스토리 새 게임</button>
        </>}
        {panel==='controls' && <p>WASD 이동 · Shift 달리기 · Space 점프 · 마우스 드래그 시점 회전 · 휠 거리 조절 · E 상호작용 · Tab 메뉴 · M 지도 · P 사진 · Esc 닫기</p>}
        {panel==='projects' && <ProjectFilters projects={projects}>{results=><>
          <div className="gallery-directory">
            {galleryCourts.map(({id,name,x,z})=><section key={id}>
              <button className="gallery-visit" onClick={()=>guideTo(name,x,z+4.4)}>{name} 길찾기 →</button>
            </section>)}
          </div>
          <ul className="world-project-results">{results.map(project=><li key={project.id}>
            <button onClick={()=>{
              record(projectDiscoveryKey(project))
              archiveEvent('project')
              setPanel(objects.findIndex(item=>item.project?.id===project.id))
            }}>{project.title}</button>
            {project.exhibitionArea&&<small>{project.exhibitionArea}</small>}
          </li>)}</ul>
        </>}</ProjectFilters>}
        {typeof panel==='number'&&objects[panel].archive==='forest'&&<>
          <pre>{'print("autumn"[0])'}</pre>
          {['a','u','n'].map(value=><button key={value} onClick={()=>{if(value==='a'){archiveEvent('forestCode');setAnswer('접근 허용 · 숲속 기록을 저장했습니다.')}else setAnswer('인덱스 0은 첫 글자입니다.')}}>{value}</button>)}
          <p role="status">{answer}</p>
        </>}
        {typeof panel==='number'&&objects[panel].kind==='arcade'&&<Arcade/>}
        {typeof panel==='number'&&objects[panel].archive==='gallery'&&<Signal key="gallery" gallery restored={archive.found.includes('gallery')} onSolved={()=>archiveEvent('gallery')}/>}
        {typeof panel==='number'&&objects[panel].archive==='archive'&&mode==='free'&&
          <p>광장 기록 장치는 스토리 모험에서 복원할 수 있습니다.</p>}
        {typeof panel==='number'&&objects[panel].archive==='archive'&&mode==='story'&&archive.step<story.length-1&&<Signal key="plaza" restored={archive.found.includes('plaza-signal')} onSolved={()=>archiveEvent('plaza-signal')}/>}
        {typeof panel==='number'&&objects[panel].archive==='archive'&&mode==='story'&&archive.step===story.length-1&&
          <ArchiveSequence onSolved={()=>{archiveEvent('archive-finale');showEnding()}}/>}
        {typeof panel==='number'&&objects[panel].archive==='archive'&&mode==='story'&&!objective&&
          <button onClick={showEnding}>엔딩 다시 보기</button>}
        {typeof panel==='number'&&objects[panel].label==='카페 주인과 대화'&&
          <CafeCounter order={cafeOrder} onOrder={drink=>setCafeOrder({drink,readyAt:Date.now()+3500})}
            onCollect={()=>{
              if(!cafeOrder||Date.now()<cafeOrder.readyAt)return
              setNotice(cafeOrder.drink+'를 받았습니다. 테라스 의자에서 쉬어 가세요.')
              archiveEvent('cafe-order')
              setCafeOrder(null)
              close()
            }}/>}
        {typeof panel==='number'&&objects[panel].archive==='library'&&
          <LibraryIndex complete={archive.found.includes('library')} onComplete={()=>archiveEvent('library')}/>}
        {typeof panel==='number'&&objects[panel].archive==='lab'&&
          <TrainingRobot completed={archive.found.includes('beam')} onComplete={event=>{
            record('lab:robot-route')
            archiveEvent(event)
          }}/>}
        {typeof panel==='number'&&(objects[panel].archive==='lake'||objects[panel].archive==='deck')&&
          <button disabled={archive.found.includes(objects[panel].archive!)} onClick={()=>{
            archiveEvent(objects[panel].archive!)
            setNotice('발견한 기록을 여권에 저장했습니다.')
          }}>{archive.found.includes(objects[panel].archive!)?'기록 저장됨':'기록 보관하기'}</button>}
        {typeof panel==='number' && (objects[panel].kind==='computer' ? (mode==='story'&&!archive.found.includes('python')?<>
          <p>다음 Python 코드의 출력은 무엇일까요?</p><pre>{'records = ["Helpet", "Daily Signal"]\nprint(len(records))'}</pre>
          {['1','2','3'].map(value=><button key={value} onClick={()=>{if(value==='2'){archiveEvent('python');setAnswer('정답입니다. 기록 두 개를 확인했습니다.')}else setAnswer('목록에 들어 있는 항목 수를 세어 보세요.')}}>{value}</button>)}
          <p role="status">{answer}</p>
        </>:answer?<p role="status">{answer}</p>:<Computer close={close}/>) :
          objects[panel].project ? <ArchiveProjectDetails key={objects[panel].project.id} project={objects[panel].project} close={close}/> :
          objects[panel].kind==='screen' ? <div className="stage-program">
            {stageProjects.map(project=><button key={project.id} onClick={()=>handleInteraction.current(objects.findIndex(item=>item.project?.id===project.id))}>{project.title} 감상하기</button>)}
          </div> : objects[panel].archive==='archive'?null:<ArchiveDialogue key={panel} id={objects[panel].archive??objects[panel].label}
            text={objects[panel].text} night={springTime==='night'} complete={!objective}
            onClose={close}/>)}
        {!dialogue&&<button className="explorer-resume" onClick={close}>탐험 계속하기 <kbd>Esc</kbd></button>}
        </div>
      </dialog>}
    </>)}
  </section>
}


