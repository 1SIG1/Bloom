import { useRef,useState } from 'react'
import { TrainingRobot } from './worldActivities'

export type ExperimentMode='hash'|'integrity'|'ai'|'robot'|'algorithm'
const experiments=[
  ['hash','SHA-256'],['integrity','파일 무결성'],['ai','꽃 군집 분류'],['robot','로봇 경로'],['algorithm','검색 비교'],
] as const

export async function sha256(text:string){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('')
}

export function ResearchLab({onComplete,initialMode='hash'}:{onComplete?:(id:string)=>void;initialMode?:ExperimentMode}){
  const [mode,setMode]=useState<ExperimentMode>(initialMode)
  return <section className="lab-experiment">
    <div>{experiments.map(([id,name])=><button key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>{name}</button>)}</div>
    {mode==='robot'?<TrainingRobot completed={false} onComplete={()=>onComplete?.('robot-route')}/>:
      mode==='ai'||mode==='algorithm'?<PatternExperiment key={mode} classifier={mode==='ai'} onComplete={onComplete}/>:
      <HashExperiment key={mode} integrity={mode==='integrity'} onComplete={onComplete}/>}
  </section>
}

const samples=[
  [1,2,'흰 꽃'],[2,3,'흰 꽃'],[2,5,'흰 꽃'],[4,4,'분홍 꽃'],[6,5,'분홍 꽃'],[8,7,'분홍 꽃'],
] as const
const sortedMeasurements=[4,8,11,15,19,23,27,31,34,38,42,49,57,62,68,74]

function PatternExperiment({classifier,onComplete}:{classifier:boolean;onComplete?:(id:string)=>void}){
  const [first,setFirst]=useState(3)
  const [second,setSecond]=useState(4)
  const [result,setResult]=useState('')
  function run(){
    if(classifier){
      const neighbors=[...samples].sort((a,b)=>
        ((a[0]-first)**2+(a[1]-second)**2)-((b[0]-first)**2+(b[1]-second)**2)).slice(0,3)
      const pink=neighbors.filter(sample=>sample[2]==='분홍 꽃').length
      setResult(`${pink>=2?'분홍 꽃':'흰 꽃'} · 최근접 3개 중 분홍 꽃 ${pink}개, 흰 꽃 ${3-pink}개`)
    }else{
      const index=sortedMeasurements.indexOf(first)
      let left=0,right=sortedMeasurements.length-1,count=0
      while(left<=right){
        count++
        const mid=(left+right)>>1
        const value=sortedMeasurements[mid]
        if(value===first)break
        if(value<first)left=mid+1
        else right=mid-1
      }
      setResult(`${index<0?'데이터 없음':(index+1)+'번째에서 발견'} · 선형 ${index<0?sortedMeasurements.length:index+1}회 / 이진 ${count}회 비교`)
    }
    onComplete?.(classifier?'classification':'search')
  }
  return <>
    <p>{classifier?'꽃잎의 두 특징을 조절하고, 가장 가까운 표본 세 개의 분류를 비교하세요.':`오름차순 측정값에서 두 가지 검색 방법을 비교하세요. ${sortedMeasurements.join(', ')}`}</p>
    <label>{classifier?'색상 지수':'찾을 값'} <input type="range" min="1" max={classifier?9:75} value={first} onChange={event=>{setFirst(event.target.valueAsNumber);setResult('')}}/> {first}</label>
    {classifier&&<label>꽃잎 크기 <input type="range" min="1" max="9" value={second} onChange={event=>{setSecond(event.target.valueAsNumber);setResult('')}}/> {second}</label>}
    <button onClick={run}>{classifier?'꽃 분류하기':'검색 비교하기'}</button>
    <output className="lab-result" aria-live="polite">{result||'실험 후 결과가 여기에 표시됩니다.'}</output>
  </>
}
function HashExperiment({integrity,onComplete}:{integrity:boolean;onComplete?:(id:string)=>void}){
  const [input,setInput]=useState('')
  const [baseline,setBaseline]=useState<{text:string;hash:string}>()
  const [result,setResult]=useState('')
  const [message,setMessage]=useState('')
  const generation=useRef(0)
  async function calculate(save:boolean){
    const request=++generation.current
    try{
      const hash=await sha256(input)
      if(request!==generation.current)return
      if(save){setBaseline({text:input,hash});setResult('');setMessage('기준을 저장했습니다. 내용을 수정하고 비교하세요.');return}
      setResult(hash)
      const changed=baseline?.hash!==hash
      setMessage(integrity?(changed?'변경됨':'기준과 일치'):'SHA-256 계산 완료')
      if(!integrity||changed)onComplete?.(integrity?'integrity':'sha256')
    }catch{if(request===generation.current)setMessage('계산할 수 없습니다. HTTPS 또는 localhost에서 열어 주세요.')}
  }
  function update(value:string){generation.current++;setInput(value);setResult('');setMessage('')}
  return <>
    <div className="lab-result">
      <strong>{integrity?'무결성 검사 결과':'SHA-256 결과'}</strong>
      {result&&<output>{result}</output>}
      <p role="status">{message||'텍스트를 입력해 계산을 시작하세요.'}</p>
    </div>
    <p>{integrity?'sample.txt의 기준을 저장한 뒤 내용을 수정하고 현재 해시와 비교하세요.':'입력한 텍스트를 256비트 해시로 계산합니다.'}</p>
    <label>실험용 텍스트 <textarea value={input} onChange={e=>update(e.target.value)}/></label>
    {integrity&&<button onClick={()=>void calculate(true)}>기준 저장</button>}
    {integrity&&baseline&&<><p>기준 <code>{baseline.hash}</code></p><button onClick={()=>update(baseline.text)}>원본 복원</button></>}
    <button disabled={integrity&&!baseline} onClick={()=>void calculate(false)}>{integrity?'현재 해시 비교':'해시 계산'}</button>
    <button onClick={()=>{update('');setBaseline(undefined)}}>초기화</button>
    {result&&<button onClick={()=>void navigator.clipboard.writeText(result).then(()=>setMessage('복사했습니다.'),()=>setMessage('복사 권한을 확인해 주세요.'))}>결과 복사</button>}
  </>
}
