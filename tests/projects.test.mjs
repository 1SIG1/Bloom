import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { projects, projectDiscoveryKey } from '../src/projects.ts'
import { projectHref, resolveProjectPath, searchProjects } from '../src/projectSearch.ts'
import { buildGalleryCourts, galleryEntries, projectPortal } from '../src/gallery.ts'
import { validateProjects } from '../src/projectValidation.ts'

const archive=readFileSync(new URL('../public/archive/index.html',import.meta.url),'utf8')
const assetExists=path=>statSync(new URL('../public'+path,import.meta.url),{throwIfNoEntry:false})?.isFile()??false
const fixture=(index,overrides={})=>({
  id:'fixture-'+index,slug:'fixture-'+index,order:100+index,title:'테스트 '+index,
  description:'실험 검색 데이터',categories:['Experiments','Robotics'],developmentStatus:'In Development',
  techStack:['TypeScript'],links:[],color:'#808080',...overrides,
})

test('original titles, order, production notes, URLs, images and discovery keys are preserved',()=>{
  const titles=['Helpet','AI 개발자의 작업 조건 분석','패치 앱','To:morrow','OmniControl','삼각형의 합동조건','리듬게임 · NEON PULSE','Voice Runner','Daily Signal']
  const originals=searchProjects(projects).slice(0,titles.length)
  assert.deepEqual(originals.map(project=>project.title),titles)
  assert.deepEqual(validateProjects(projects,assetExists),[])
  const routes=[null,'/projects/ai-developer/index.html','https://1sig1.github.io/patch-hub/','https://to-morrow.tomorrow-joowon.workers.dev/',null,'/projects/triangle/index.html#laboratory','/projects/neon-pulse/index.html','/projects/voice-runner/index.html',null]
  originals.forEach((project,index)=>{
    assert.equal(project.legacy.index,index)
    assert.equal(projectDiscoveryKey(project),'project:'+titles[index])
    assert.equal(resolveProjectPath(projectHref(project),projects),project)
    assert.equal(resolveProjectPath(projectHref(project)+'/',projects),project)
    assert.ok(project.motivation&&archive.includes(project.motivation))
    for(const note of Object.values(project.process))assert.ok(archive.includes(note),note)
    if(routes[index])assert.ok(project.links[0].href.endsWith(routes[index]))
    else assert.equal(project.links.length,0)
    if(project.image)assert.ok(archive.includes(project.image.alt))
  })
  assert.equal(resolveProjectPath('/projects/unknown',projects),null)
  assert.equal(resolveProjectPath('/projects/%ZZ',projects),null)
  assert.equal(resolveProjectPath('/',projects),undefined)
})

test('queries combine bilingual text, category and status and support all sorts',()=>{
  const a=fixture(1,{title:'Bravo',startedAt:'2024-01-01'})
  const b=fixture(2,{title:'Alpha',completedAt:'2025-01-01',featured:true})
  const c=fixture(3,{developmentStatus:'Prototype'})
  const source=[c,b,a]
  assert.deepEqual(searchProjects(source,{text:'검색 TYPESCRIPT',category:'Robotics',status:'In Development'}),[a,b])
  assert.deepEqual(searchProjects(source,{category:'Cyber Security'}),[])
  assert.deepEqual(searchProjects(source,{sort:'oldest'}),[a,b,c])
  assert.deepEqual(searchProjects(source,{sort:'newest'}),[b,a,c])
  assert.deepEqual(searchProjects(source,{sort:'name'}).slice(0,3).map(p=>p.title),['테스트 3','Alpha','Bravo'])
  assert.deepEqual(searchProjects(source,{sort:'featured'}),[b,a,c])
  assert.deepEqual(source,[c,b,a])
})

test('a catalog of over 40 projects keeps original exhibits and portal approaches',()=>{
  const physical=galleryEntries.filter(entry=>entry.exhibit)
  assert.deepEqual(physical.map(({project,exhibit})=>[project.id,exhibit.x,exhibit.z]),[
    ['helpet',19.5,-2.1],['ai-developer',24,-2.1],['patch-hub',28.5,-2.1],
    ['to-morrow',38.5,-10.1],['omnicontrol',43,-10.1],['triangle',47.5,-10.1],
    ['neon-pulse',38.5,5.9],['voice-runner',43,5.9],['daily-signal',47.5,5.9],
  ])
  const extras=Array.from({length:31},(_,index)=>fixture(index,{galleryId:'learning'}))
  for(const count of [1,31]){
    const catalog=[...extras.slice(0,count),...projects].reverse()
    assert.equal(searchProjects(catalog).length,projects.length+count)
    assert.deepEqual(validateProjects(catalog,assetExists),[])
    const galleries=buildGalleryCourts(catalog)
    assert.equal(galleries[0].entries.length,3+count)
    assert.deepEqual(galleries.flatMap(gallery=>gallery.entries).filter(entry=>entry.exhibit),physical)
    assert.equal(searchProjects(catalog,{category:'Robotics',status:'In Development'}).length,count)
  }
  assert.deepEqual(projectPortal('helpet'),{x:19.5,z:2.25})
  assert.equal(projectPortal('missing'),undefined)
  for(const {exhibit,approach} of physical){
    assert.ok(approach.x>=-49&&approach.x<=53&&approach.z>=-49&&approach.z<=53)
    assert.ok(approach.z-exhibit.z>1)
  }
})

test('confirmed expansion projects appear in published surfaces and drafts have no route',()=>{
  const ids=['nexus','aegis','christmas-tree','yjw-world']
  assert.deepEqual(searchProjects(projects).slice(9).map(p=>p.id),ids)
  for(const id of ids){
    const project=resolveProjectPath('/projects/'+id,projects)
    assert.equal(project.id,id)
    assert.ok(galleryEntries.some(entry=>entry.project===project&&!entry.exhibit))
    assert.equal(projectPortal(id),undefined)
  }
  assert.deepEqual(searchProjects(projects,{sort:'featured'}).filter(p=>p.featured).slice(0,4).map(p=>p.id),['nexus','yjw-world','neon-pulse','voice-runner'])
  assert.deepEqual(searchProjects(projects,{text:'sHa-256',category:'Cyber Security'}).map(p=>p.id),['nexus','aegis'])
  for(const id of ['ball-and-plate','trace','morphmap','erasure'])assert.equal(resolveProjectPath('/projects/'+id,projects),null)
})

test('invalid IDs, slots, resource paths, links and dates are rejected',()=>{
  const broken=fixture(1,{
    slug:projects[0].slug,startedAt:'2025-02-30',relatedIds:['missing'],
    image:{src:'/media/missing.webp',alt:''},additionalImages:[{src:'/../bad',alt:'Broken path'}],
    links:[{label:'bad',href:'javascript:void(0)'}],galleryId:'learning',exhibitSlot:0,
  })
  const errors=validateProjects([...projects,broken,fixture(1,{exhibitSlot:-1})],assetExists).join('\n')
  for(const expected of ['duplicate id','duplicate slug','duplicate exhibit slot','invalid exhibit slot','invalid date','invalid related project','missing public asset','invalid public asset path','invalid project link','missing image alt text'])assert.ok(errors.includes(expected),errors)
})

test('legacy archive progress resumes without changing event indexes or side records', async ()=>{
  const {advanceArchive,newArchive,story}=await import('../src/archive.ts')
  assert.deepEqual(story.map(({event})=>event),[
    'explorer','archive','clue','power','python','gallery','library','lake',
    'project','lab','lane','relay','slide','beam','deck','archive',
  ])
  const prior={...newArchive(),step:15,found:['archive','deck','photo-lake']}
  const withCafe=advanceArchive(prior,'cafe-order')
  assert.equal(withCafe.step,15)
  assert.equal(advanceArchive(withCafe,'cafe-order'),withCafe)
  assert.deepEqual(advanceArchive(withCafe,'archive'),{
    ...withCafe,step:16,found:['archive','deck','photo-lake','cafe-order'],
  })
})
