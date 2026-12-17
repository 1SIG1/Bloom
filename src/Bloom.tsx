import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ProjectFilters } from './ProjectCatalog'
import { projectHref, searchProjects } from './projectSearch'
import { imageLabels, type Project } from './projectTypes'

const navigation=[['Home','home'],['Works','works'],['Lab','lab'],['World','world'],['About','about']]
const petals=[
  [7,9,2,13,-4],[19,14,-4,19,-9],[33,7,8,15,-2],[51,12,12,23,-12],
  [63,15,-6,17,-5],[72,8,9,20,-11],[82,11,-11,14,-7],[92,17,-13,24,-4],
  [2,7,7,18,-13],[27,8,4,22,-5],[57,10,-8,16,-10],[97,12,-10,20,-16],
]

function ProjectCover({project}:{project:Project}){
  const [failed,setFailed]=useState(false)
  const image=project.image&&!failed?project.image:undefined
  return <>
    <div className="bloom-project-line"><span>No. {String(project.order).padStart(2,'0')}</span><span>{image?.kind?imageLabels[image.kind]:image?'프로젝트 이미지':'타이포그래피 표지'}</span></div>
    <div className="bloom-cover" style={{'--cover-color':project.color} as CSSProperties}>
    {image
      ? <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>
      : <div className="bloom-cover-type" aria-hidden="true"><span>{project.category??project.categories[0]}</span><b>{project.title}</b><small>{project.techStack.join(' / ')}</small></div>}
    </div>
  </>
}

function WorkCard({project,featured=false}:{project:Project;featured?:boolean}){
  return <article className={featured?'bloom-work bloom-feature':'bloom-work'}>
    <a href={projectHref(project)} className="bloom-work-link">
      <ProjectCover project={project}/>
      <div className="bloom-work-title"><h3>{project.title}</h3><span aria-hidden="true">↗</span></div>
    </a>
    <div className="bloom-work-meta"><span>{project.categories.join(' / ')}</span><span>{project.developmentStatus??'상태 미기록'}</span></div>
    <p>{project.description}</p>
    {project.techStack.length>0&&<small>{project.techStack.join(' · ')}</small>}
  </article>
}

export function Bloom({projects,onWorld,night,onTheme}:{projects:readonly Project[];onWorld:()=>void;night:boolean;onTheme:()=>void}){
  const [menu,setMenu]=useState(false)
  const [index,setIndex]=useState(false)
  const hero=useRef<HTMLElement>(null)
  const [visible,setVisible]=useState(true)
  const constrained=(navigator as Navigator & {deviceMemory?:number}).deviceMemory
  useLayoutEffect(()=>{
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
  },[])
  useEffect(()=>{
    if(!hero.current||!('IntersectionObserver' in window))return
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    observer.observe(hero.current)
    return ()=>observer.disconnect()
  },[])
  const sorted=searchProjects(projects,{sort:'featured'})
  const selected=sorted.filter(project=>project.featured)
  const featured=(selected.length>=3?selected:sorted).slice(0,4)
  const lab=projects.filter(project=>project.categories.some(category=>['Research','Mathematics','Artificial Intelligence','Experiments','Robotics','Cyber Security'].includes(category)))
  const sources=[...new Set(projects.flatMap(project=>project.github?[project.github]:[]))]

  function openSearch(){
    setMenu(false)
    document.getElementById('archive')?.scrollIntoView()
    document.getElementById('bloom-search')?.focus({preventScroll:true})
  }

  return <div className="bloom" id="home">
    <a className="bloom-skip" href="#bloom-content">본문으로 건너뛰기</a>
    <header className="bloom-header" onKeyDown={event=>{
      if(event.key==='Escape'&&menu){
        setMenu(false)
        event.currentTarget.querySelector<HTMLButtonElement>('.bloom-menu')?.focus()
      }
    }}>
      <div className="bloom-shell bloom-nav">
        <a className="bloom-logo" href="#home" aria-label="JW Home">JW<span>.</span></a>
        <nav id="bloom-navigation" className={menu?'bloom-links is-open':'bloom-links'} aria-label="주요 메뉴">
          {navigation.map(([name,id])=><a key={id} href={'#'+id} onClick={()=>setMenu(false)}>{name}</a>)}
        </nav>
        <div className="bloom-tools">
          <button type="button" aria-label="프로젝트 검색으로 이동" onClick={openSearch}><span aria-hidden="true" className="bloom-search-icon"/></button>
          <button type="button" className="bloom-theme" aria-pressed={night} aria-label="Spring Night 테마" onClick={onTheme}><span aria-hidden="true">{night?'☾':'☀'}</span><span>{night?'Spring Night':'Spring Day'}</span></button>
          <button type="button" className="bloom-menu" aria-expanded={menu} aria-controls="bloom-navigation" onClick={()=>setMenu(value=>!value)}>{menu?'닫기':'메뉴'}</button>
        </div>
      </div>
    </header>
    <main id="bloom-content" className="bloom-shell" tabIndex={-1}>
      <section ref={hero} className="bloom-hero" aria-labelledby="bloom-title">
        <div className="bloom-hero-copy">
          <p className="bloom-kicker"><span/> BLOOM <i>/</i> BLOOM</p>
          <h1 id="bloom-title">Ideas into <em>experiences.</em></h1>
          <p className="bloom-seed">Every idea begins with a seed.</p>
          <p className="bloom-intro">작은 질문에서 출발해, 직접 써 보고 움직여 볼 수 있는 경험을 만듭니다.</p>
          <div className="bloom-actions">
            <a href="#works" className="bloom-button is-primary">Explore My Work <span aria-hidden="true">↘</span></a>
            <button type="button" className="bloom-button" onClick={onWorld}>Enter My World <span aria-hidden="true">↗</span></button>
          </div>
        </div>
        <figure className="bloom-hero-figure">
          <div className="bloom-hero-art" onPointerMove={event=>{
            if(event.pointerType!=='mouse'||!matchMedia('(prefers-reduced-motion: no-preference)').matches)return
            const rect=event.currentTarget.getBoundingClientRect()
            event.currentTarget.style.setProperty('--px',((event.clientX-rect.left)/rect.width-.5)*12+'px')
            event.currentTarget.style.setProperty('--py',((event.clientY-rect.top)/rect.height-.5)*10+'px')
          }} onPointerLeave={event=>{
            event.currentTarget.style.removeProperty('--px')
            event.currentTarget.style.removeProperty('--py')
          }}>
            <img src={night?'/bloom/spring-night.webp':'/bloom/spring-day.webp'}
              srcSet={night?'/bloom/spring-night-small.webp 810w, /bloom/spring-night.webp 1560w':'/bloom/spring-day-small.webp 810w, /bloom/spring-day.webp 1560w'}
              sizes="(max-width: 780px) 95vw, 55vw" width="1560" height="878" fetchPriority="high" alt="" />
            <div className={visible?'bloom-petals':'bloom-petals is-paused'} aria-hidden="true">
              {petals.slice(0,constrained&&constrained<=4?5:petals.length).map(([x,size,drift,duration,delay],index)=><i key={x} style={{'--x':x+'%','--size':size+'px','--drift':drift+'vw','--duration':duration+'s','--delay':delay+'s','--petal-opacity':.42+(index%4)*.13} as CSSProperties}/>)}
            </div>
          </div>
          <figcaption><span>{night?'Spring Night':'Spring Day'} <i>/</i> BLOOM</span><a href="#works">Scroll to explore ↓</a></figcaption>
        </figure>
      </section>

      <section className="bloom-section" id="works">
        <div className="bloom-section-heading"><div><p className="bloom-kicker">[01] 포트폴리오</p><h2>Selected Works<span>.</span></h2></div><a href="#archive">전체 프로젝트 ↓</a></div>
        <div className="bloom-featured" data-count={featured.length}>
          {featured.map(project=><WorkCard key={project.id} project={project} featured/>)}
        </div>
      </section>

      <section className="bloom-section" id="archive">
        <div className="bloom-section-heading">
          <div><p className="bloom-kicker">[02] 전체 목록</p><h2>Project Archive<span>.</span></h2></div>
          <div className="bloom-view" aria-label="프로젝트 보기">
            <button type="button" aria-pressed={!index} onClick={()=>setIndex(false)}>Grid View</button>
            <button type="button" aria-pressed={index} onClick={()=>setIndex(true)}>Index View</button>
          </div>
        </div>
        <ProjectFilters projects={projects} searchId="bloom-search">{results=>index
          ? <ul className="bloom-index">{results.map(project=><li key={project.id}><a href={projectHref(project)}>
            <span className="bloom-index-number">{String(project.order).padStart(2,'0')}</span><strong>{project.title}</strong><span>{project.categories.join(' / ')}</span><span>{project.developmentStatus??'상태 미기록'}</span><span aria-hidden="true">↗</span>
          </a></li>)}</ul>
          : <div className="bloom-grid">{results.map(project=><WorkCard key={project.id} project={project}/>)}</div>
        }</ProjectFilters>
      </section>

      <section className="bloom-section bloom-world" id="world">
        <div className="bloom-world-copy">
          <p className="bloom-kicker">BLOOM / 가을 월드</p>
          <h2>Beyond<br/>the screen<span>.</span></h2>
          <p>가을 광장에서 출발해 프로젝트 전시를 둘러보고, NPC와 대화해 보세요. 스토리 모험에서 퍼즐과 미니게임을 만나거나 자유 탐험으로 월드를 걸을 수 있습니다.</p>
          <button type="button" className="bloom-button is-primary" onClick={onWorld}>3D 월드 탐험하기 <span aria-hidden="true">↗</span></button>
        </div>
        <figure><img src="/bloom/autumn-world.webp" width="1440" height="810" alt="가을빛 나무와 BLOOM 조형물이 있는 3D 중앙 광장" loading="lazy" decoding="async"/><figcaption>BLOOM 실제 화면 · 중앙 광장</figcaption></figure>
      </section>

      <section className="bloom-section bloom-editorial" id="lab">
        <div><p className="bloom-kicker">질문과 실험</p><h2>Lab<span>.</span></h2><p>데이터와 수학, 새로운 입력 방식으로 시도해 본 작업들입니다.</p></div>
        <ul className="bloom-lab-list">{lab.map(project=><li key={project.id}><a href={projectHref(project)}><span>{project.title}</span><span aria-hidden="true">↗</span></a></li>)}</ul>
      </section>
      <section className="bloom-section bloom-editorial" id="about">
        <div><p className="bloom-kicker">개발자 포트폴리오</p><h2>About<span>.</span></h2></div>
        <div><h3>만들어 온 것들을,<br/>하나의 공간에.</h3><p>JW의 프로젝트 아카이브입니다. 학습 도구, 데이터 탐구, 수학 보고서, 몸짓과 목소리로 조작하는 게임을 한곳에 모았습니다.</p><a href="/archive/index.html">원본 JW — Selected Works ↗</a></div>
      </section>
    </main>
    <footer className="bloom-footer">
      <div className="bloom-shell"><a className="bloom-logo" href="#home">JW<span>.</span></a><p>Stay curious.<br/><em>Keep creating.</em></p>
        <nav aria-label="하단 메뉴">{navigation.slice(1).map(([name,id])=><a href={'#'+id} key={id}>{name}</a>)}{sources.map(href=><a href={href} key={href}>GitHub ↗</a>)}<a href="/">기존 포트폴리오 ↗</a><a href="#home">Back to Top ↑</a></nav>
        <small>BLOOM</small>
      </div>
    </footer>
  </div>
}
