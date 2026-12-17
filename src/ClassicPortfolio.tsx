import { lazy, Suspense, useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'
import { ProjectFilters } from './ProjectCatalog'
import { projectHref } from './projectSearch'
import { projects, type Project } from './projects'
import portfolioSections from './portfolioSections.css?inline'
import { connectProjectArchive, openArchiveProject } from './Details'
import { Contact } from './Contact'

type ArchiveIndex = {controls:HTMLElement;list:HTMLElement;rows:Map<string,HTMLElement>;bloom:HTMLElement;contact:HTMLElement}

function ArchiveResults({index,results}:{index:ArchiveIndex;results:Project[]}){
  useLayoutEffect(()=>{
    index.list.replaceChildren(...results.flatMap(project=>{
      const row=index.rows.get(project.id)
      return row?[row]:[]
    }))
  },[index,results])
  return null
}

export function ClassicPortfolio({onWorld,bloomOffset}:{onWorld:(offset:number)=>void;bloomOffset:number|null}){
  const [index,setIndex]=useState<ArchiveIndex|null>(null)
  useLayoutEffect(()=>{
    if(!index||bloomOffset===null)return
    const {bloom}=index
    const frame=bloom.ownerDocument.defaultView
    if(!frame)return
    frame.scrollTo({top:frame.scrollY+bloom.getBoundingClientRect().top-bloomOffset,behavior:'instant'})
  },[index,bloomOffset])
  function connect(event:SyntheticEvent<HTMLIFrameElement>){
    const doc=event.currentTarget.contentDocument
    const archive=doc?.getElementById('archive')
    if(!doc||!archive)return
    connectProjectArchive(doc)
    const setText=(selector:string,text:string)=>{
      const element=doc.querySelector(selector)
      if(element)element.textContent=text
    }
    setText('.hero-meta > span:first-child','BLOOM — JW PORTFOLIO')
    setText('.hero-index b',String(projects.length).padStart(2,'0'))
    setText('.hero-index span','TOTAL PROJECTS')
    setText('.hero-copy','인공지능, 정보보안, 로봇 공학을 탐구하며 호기심을 실제 프로젝트로 구현하는 학생 개발자입니다.')
    setText('.about-tags span:first-child',`${projects.length} PROJECTS`)
    doc.querySelector('.hero-actions .btn')?.setAttribute('href','#archive')
    const heading=archive.querySelector('h2')
    if(heading)heading.textContent='전체 프로젝트.'
    const rows=new Map<string,HTMLElement>()
    for(const project of projects){
      const existing=archive.querySelector<HTMLElement>(`.archive-row[data-open="${project.legacy?.index}"]`)
      const row=existing??doc.createElement('a')
      if(!existing){
        row.className='archive-row'
        row.setAttribute('href',projectHref(project))
        row.setAttribute('target','_top')
        row.dataset.bloomDetail=project.id
        for(const [tag,style,value] of [
          ['span','mono muted',String(project.order).padStart(2,'0')],
          ['strong','',project.title],
          ['span','type mono',project.categories.join(' / ')],
          ['span','row-arrow','↗'],
        ]){
          const child=doc.createElement(tag)
          child.className=style
          child.textContent=value
          row.append(child)
        }
      }
      if(project.image){
        const picture=doc.createElement('img')
        picture.className='bloom-index-image'
        const base=import.meta.env.BASE_URL
        picture.src=project.image.src.startsWith(base)?project.image.src:base+project.image.src.slice(1)
        picture.alt=project.image.alt
        picture.loading='lazy'
        if(project.image.width)picture.width=project.image.width
        if(project.image.height)picture.height=project.image.height
        picture.onerror=()=>picture.remove()
        row.prepend(picture)
      }
      if(project.developmentStatus){
        const status=doc.createElement('small')
        status.className='bloom-project-status mono'
        status.textContent=project.developmentStatus
        row.append(status)
      }
      rows.set(project.id,row)
    }
    const controls=doc.createElement('div'),list=doc.createElement('div')
    controls.className='bloom-index-controls header-tools'
    list.className='bloom-index-list'
    archive.append(controls,list)
    const bloom=doc.createElement('section')
    bloom.id='bloom'
    bloom.className='bloom-entry-section'
    bloom.setAttribute('data-native-actions','')
    bloom.setAttribute('aria-labelledby','bloom-entry-title')
    archive.before(bloom)
    const introLink=doc.createElement('a')
    introLink.href='#bloom'
    introLink.className='bloom-intro-link'
    introLink.textContent='BLOOM 소개 ↓'
    doc.querySelector('.hero-foot span:last-child')?.replaceWith(introLink)
    const contact=doc.createElement('section')
    contact.id='contact'
    contact.className='bloom-contact'
    contact.setAttribute('data-native-actions','')
    contact.setAttribute('aria-labelledby','bloom-contact-title')
    doc.getElementById('about')?.after(contact)
    const style=doc.createElement('style')
    style.textContent=`
      .bloom-index-controls{display:block;padding:16px 0;border-top:1px solid var(--line);font-size:13px}
      .bloom-index-controls .project-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
      .bloom-index-controls label{display:grid;gap:5px;min-width:0}
      .bloom-index-controls :is(input,select,button){min-width:0;min-height:40px;color:var(--fg);background:var(--bg);border:1px solid var(--line);padding:6px;font:inherit}
      .bloom-index-controls .project-filter-summary{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
      .bloom-view-toggle{display:flex;gap:6px;margin-bottom:10px}
      .bloom-view-toggle button[aria-pressed="true"]{background:var(--fg);color:var(--bg)}
      .bloom-index-image{display:block;width:clamp(56px,10vw,130px);height:auto;aspect-ratio:16/9;object-fit:contain;background:#202322}
      .bloom-index-list .archive-row:has(.bloom-index-image){grid-template-columns:auto auto minmax(0,1fr) auto auto}
      @media(max-width:520px){.bloom-index-list .archive-row:has(.bloom-index-image){grid-template-columns:auto auto minmax(0,1fr) auto}}
      .bloom-project-status{font-size:10px;opacity:.8}
      @media(max-width:520px){.bloom-index-list .archive-row{grid-template-columns:auto minmax(0,1fr) auto;gap:8px}.bloom-index-list .archive-row .type{display:none}}
      .bloom-index-list[data-view="grid"]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px}
      .bloom-index-list[data-view="grid"] .archive-row{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px;border:1px solid var(--line)}
      .bloom-index-list[data-view="grid"] .bloom-index-image{width:100%}
      .bloom-index-controls :focus-visible{outline:2px solid var(--blue);outline-offset:3px}
      @media(max-width:800px){.bloom-index-controls .project-filters{grid-template-columns:repeat(2,minmax(0,1fr))}}
    `
    doc.head.append(style)
    const sectionStyle=doc.createElement('style')
    sectionStyle.textContent=portfolioSections
    doc.head.append(sectionStyle)
    const archiveWindow=doc.defaultView as (Window & {
      transition?:(action:()=>void,label:string)=>void
      syncAppearance?:()=>void
    })|null
    archiveWindow?.addEventListener('storage',event=>{
      if(event.key!=='jw-appearance'||!event.newValue)return
      try{
        const saved=JSON.parse(event.newValue)
        if(saved?.theme==='light'||saved?.theme==='dark')doc.documentElement.dataset.theme=saved.theme
        archiveWindow.syncAppearance?.()
      }catch{/* Retain the existing appearance if the preference cannot be read. */}
    })
    doc.defaultView?.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
      const target=event.target as Element|null
      const trigger=target?.closest<HTMLElement>('[data-bloom-detail],[data-open]')
      if(!trigger)return
      const project=projects.find(entry=>entry.id===trigger.dataset.bloomDetail||
        (trigger.dataset.open!==undefined&&String(entry.legacy?.index)===trigger.dataset.open))
      if(!project)return
      event.preventDefault()
      event.stopPropagation()
      const show=()=>openArchiveProject(doc,project)
      if(archiveWindow?.transition)archiveWindow.transition(show,project.title)
      else show()
    },true)
    setIndex({controls,list,rows,bloom,contact})
    if(bloomOffset===null&&location.hash){
      const destination=doc.getElementById(location.hash.slice(1))
      if(destination)requestAnimationFrame(()=>destination.scrollIntoView({behavior:'instant'}))
    }else if(bloomOffset===null&&new URLSearchParams(location.search).get('view')==='bloom'){
      requestAnimationFrame(()=>archive.scrollIntoView({behavior:'instant'}))
    }
  }
  const enter=()=>onWorld(index?.bloom.getBoundingClientRect().top??0)
  return <main className="portfolio-entry">
    <iframe src={import.meta.env.BASE_URL+'archive/index.html'} title="JW 포트폴리오" onLoad={connect}/>
    {index&&createPortal(<ArchiveControls index={index}/>,index.controls)}
    {index&&createPortal(<BloomEntry onWorld={enter}/>,index.bloom)}
    {index&&createPortal(<Contact/>,index.contact)}
  </main>
}

function BloomEntry({onWorld}:{onWorld:()=>void}){
  return <>
    <div className="bloom-entry-grid">
      <figure className="bloom-entry-photo">
        <img src="/bloom/world-preview.webp" width={1280} height={720} loading="lazy" decoding="async"
          alt="벚꽃이 핀 BLOOM 중앙 광장에서 탐험가가 안내 NPC와 마주 선 실제 플레이 화면"/>
        <figcaption className="mono muted"><span>실제 플레이 화면</span><span>중앙 광장</span></figcaption>
      </figure>
      <div className="bloom-entry-copy">
        <h2 id="bloom-entry-title">BLOOM<span>.</span></h2>
        <p className="bloom-entry-lede">프로젝트를 걸어서 만나는<br/>3D 인터랙티브 포트폴리오.</p>
        <p>봄 마을을 자유롭게 둘러보며 전시작을 만나고, 연구실에서 직접 실험해 보세요. 흩어진 기록을 복구하는 스토리도 이어갈 수 있어요.</p>
        <ul className="bloom-entry-topics mono" aria-label="BLOOM에서 할 수 있는 일">
          <li>3D World</li><li>Projects</li><li>Labs</li><li>Story</li>
        </ul>
        <button className="bloom-entry-primary" type="button" onClick={onWorld}>BLOOM 탐험하기 →</button>
      </div>
    </div>
    <nav className="bloom-explore" aria-label="BLOOM 더 둘러보기">
      <h3 className="mono muted">Explore</h3>
      <PortfolioKnowledge/>
      <GuidedTour onWorld={onWorld}/>
    </nav>
  </>
}

const Knowledge=lazy(()=>import('./ExplorerPanels').then(module=>({default:module.Knowledge})))
function PortfolioKnowledge(){
  const [open,setOpen]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  return <><button className="bloom-explore-link" onClick={()=>{setOpen(true);dialog.current?.showModal()}}>Knowledge Universe <span aria-hidden="true">↗</span></button>
    <dialog ref={dialog} className="bloom-entry-dialog" aria-labelledby="knowledge-title" onClose={()=>setOpen(false)}>
      <h2 id="knowledge-title">Knowledge Universe</h2>
      <button onClick={()=>dialog.current?.close()}>닫기</button>
      {open&&<Suspense fallback={<p>지도를 불러오는 중입니다.</p>}><Knowledge projectTarget="_top"/></Suspense>}
    </dialog></>
}

const tourSteps=[
  {title:'JW 포트폴리오',text:'Ideas into experiences. 메인 화면에서 Work, Index, About의 구성을 소개합니다.'},
  {title:'대표 시연 · 삼각형의 합동조건',text:'조건을 바꿔 삼각형을 구성하고, 삼각형의 모양이 하나로 정해지는지 비교합니다.',href:'/projects/triangle'},
  {title:'BLOOM 입장과 중앙 광장',text:'인트로에서 Python Run을 실행하고 봄 광장으로 입장합니다.',world:true},
  {title:'프로젝트 전시관',text:'월드 메뉴에서 프로젝트를 열거나, 전시관 길찾기를 선택합니다.',href:'/?exhibit=helpet'},
  {title:'기술 체험',text:'삼각형의 합동조건을 소개하는 실제 프로젝트의 실험 화면을 엽니다.',href:'https://jw-selected-works.lovejoowon2013.chatgpt.site/projects/triangle/index.html#laboratory'},
  {title:'거울 호수에서 마무리',text:'월드 지도에서 거울 호수를 선택해 길 안내를 시작합니다. 이전에 방문했다면 빠른 이동을 사용할 수 있습니다.'},
] as const

function GuidedTour({onWorld}:{onWorld:()=>void}){
  const [step,setStep]=useState(0)
  const dialog=useRef<HTMLDialogElement>(null)
  const current=tourSteps[step]
  return <><button className="bloom-explore-link" onClick={()=>{setStep(0);dialog.current?.showModal()}}>발표 안내 <span aria-hidden="true">↗</span></button>
    <dialog ref={dialog} className="bloom-entry-dialog" aria-labelledby="tour-title">
      <h2 id="tour-title">BLOOM Guided Tour</h2>
      <p>{step+1} / {tourSteps.length} · {current.title}</p>
      <p>{current.text}</p>
      {'href' in current&&<a href={current.href} target="_blank" rel="noopener noreferrer">시연 화면 열기 ↗</a>}
      {'world' in current&&<button onClick={()=>{dialog.current?.close();onWorld()}}>월드 입장</button>}
      <div>
        <button disabled={step===0} onClick={()=>setStep(step-1)}>이전</button>
        <button disabled={step===tourSteps.length-1} onClick={()=>setStep(step+1)}>다음</button>
        <button disabled={step===tourSteps.length-1} onClick={()=>setStep(tourSteps.length-1)}>마무리로 건너뛰기</button>
        <button onClick={()=>dialog.current?.close()}>안내 종료</button>
      </div>
    </dialog></>
}

function ArchiveControls({index}:{index:ArchiveIndex}){
  const [view,setView]=useState<'index'|'grid'>('index')
  useLayoutEffect(()=>{index.list.dataset.view=view},[index,view])
  return <>
    <div className="bloom-view-toggle" aria-label="프로젝트 보기">
      <button type="button" aria-pressed={view==='index'} onClick={()=>setView('index')}>Index View</button>
      <button type="button" aria-pressed={view==='grid'} onClick={()=>setView('grid')}>Grid View</button>
    </div>
    <ProjectFilters projects={projects}>{results=><ArchiveResults index={index} results={results}/>}</ProjectFilters>
  </>
}
