import { useState } from 'react'
import { robotHeight,robotWidth,routeBarriers,routeCheckpoints,simulateRoute,type RobotCommand } from './robotRoute'

const documents=[
  {id:'question',label:'탐구 질문',hint:'실험 계획이 답해야 할 질문을 먼저 기록합니다.'},
  {id:'plan',label:'실험 계획',hint:'질문을 바탕으로 데이터를 모으는 절차를 정합니다.'},
  {id:'data',label:'관찰 자료',hint:'계획대로 실험한 뒤 관찰 자료를 모읍니다.'},
  {id:'review',label:'검토 기록',hint:'수집한 자료를 비교해 처음 질문에 답합니다.'},
]

export function LibraryIndex({complete,onComplete}:{complete:boolean;onComplete:()=>void}){
  const [order,setOrder]=useState<string[]>([])
  const [message,setMessage]=useState('')
  return <section aria-label="도서관 기록 배열">
    <p>진행 메모를 읽고 개발 기록을 작성 순서대로 정리하세요.</p>
    <ul>
      {[2,0,3,1].map(index=>{
        const {id,label,hint}=documents[index]
        return <li key={id}><button disabled={complete||order.includes(id)} onClick={()=>{setOrder([...order,id]);setMessage('')}}>{label}</button> {hint}</li>
      })}
    </ul>
    {order.length>0&&<ol aria-label="선택한 기록">{order.map(id=><li key={id}>{documents.find(item=>item.id===id)?.label}</li>)}</ol>}
    <button disabled={complete||order.length===0} onClick={()=>{setOrder([]);setMessage('')}}>순서 지우기</button>
    <button disabled={complete||order.length!==documents.length} onClick={()=>{
      if(order.every((id,index)=>id===documents[index].id))onComplete()
      else setMessage('기록이 서로를 인용한 순서를 다시 확인해 보세요.')
    }}>보관 순서 확인</button>
    <p role="status">{complete?'도서관 개발 기록을 복구했습니다.':message}</p>
  </section>
}

export const drinks=['벚꽃차','레몬 에이드'] as const
export type CafeOrder={drink:(typeof drinks)[number];readyAt:number}

export function CafeCounter({order,onOrder,onCollect}:{order:CafeOrder|null;onOrder:(drink:CafeOrder['drink'])=>void;onCollect:()=>void}){
  const [selected,setSelected]=useState<CafeOrder['drink']>('벚꽃차')
  const remaining=order?Math.max(0,Math.ceil((order.readyAt-Date.now())/1000)):0
  return <section aria-label="카페 주문">
    {order?<><p role="status">{remaining>0?`${order.drink} 준비 중 · ${remaining}초`:`${order.drink} 준비 완료`}</p>
      <button disabled={remaining>0} onClick={onCollect}>음료 받기</button></>:
      <><label>음료 <select value={selected} onChange={event=>setSelected(event.target.value as CafeOrder['drink'])}>
        {drinks.map(drink=><option key={drink}>{drink}</option>)}
      </select></label>
      <button onClick={()=>onOrder(selected)}>주문하기</button></>}
  </section>
}

const robotCommands=[['forward','전진'],['left','좌회전'],['right','우회전']] as const

export function TrainingRobot({completed,onComplete}:{completed:boolean;onComplete:(event:string)=>void}){
  const [commands,setCommands]=useState<RobotCommand[]>([])
  const [result,setResult]=useState<ReturnType<typeof simulateRoute>|null>(null)
  return <section aria-label="로봇 경로 실험">
    <h3>로봇 경로 실험</h3>
    <p>로봇은 동쪽을 향해 출발합니다. 장애물을 피해 통로, 중계, 우회, 수신 지점을 차례대로 지나가세요.</p>
    <table className="robot-board" aria-label="로봇과 실험 지점"><tbody>
      {Array.from({length:robotHeight},(_,z)=><tr key={z}>
        {Array.from({length:robotWidth},(_,x)=>{
          const site=routeCheckpoints.find(point=>point.x===x&&point.z===z)
          const barrier=routeBarriers.includes(x+','+z)
          const visited=result?.path.some(point=>point.x===x&&point.z===z)
          return <td key={x} data-visited={visited||undefined}>{barrier?'벽':site?.label??(x===0&&z===3?'출발 →':'·')}</td>
        })}
      </tr>)}
    </tbody></table>
    {robotCommands.map(([command,label])=><button key={command} disabled={commands.length>=20} onClick={()=>{setResult(null);setCommands([...commands,command])}}>{label}</button>)}
    <p aria-label="명령 목록">{commands.map(command=>robotCommands.find(([id])=>id===command)?.[1]).join(' → ')||'입력한 명령이 여기에 표시됩니다.'}</p>
    <button disabled={!commands.length} onClick={()=>{setCommands(commands.slice(0,-1));setResult(null)}}>마지막 명령 취소</button>
    <button disabled={!commands.length} onClick={()=>{setCommands([]);setResult(null)}}>초기화</button>
    <button disabled={!commands.length} onClick={()=>{
      const run=simulateRoute(commands)
      setResult(run)
      if(!run.blocked&&run.visited.length===routeCheckpoints.length){
        for(const point of run.visited)onComplete(point.event)
      }
    }}>경로 실행</button>
    <p role="status">{result?(result.blocked?`장애물에 멈췄습니다. ${result.visited.length}/4 지점 통과.`:
      result.visited.length===4?'네 지점의 신호를 모두 수집했습니다.':`${result.visited.length}/4 지점 통과. 다음 지점을 확인하세요.`):
      completed?'에너지 실험 기록을 복구했습니다.':''}</p>
  </section>
}
