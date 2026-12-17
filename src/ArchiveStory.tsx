import { useState } from 'react'

export const chapterTitles = ['A New Beginning', 'Fragments of Memory', 'Curiosity', 'Beyond the Limits', 'BLOOM']

const conversations: Record<string, {role:string; question:string; reply:string}> = {
  explorer:{role:'광장 안내',question:'기록 장치가 왜 멈췄나요?',reply:'중계기 신호가 끊겼어요. 광장의 기록 장치에서 연결 상태를 확인해 보세요.'},
  library:{role:'개발 기록 보관',question:'무엇을 기록으로 남기나요?',reply:'완성 화면 옆에 원래 질문과 중간에 바꾼 방법을 함께 남깁니다. 전시관의 프로젝트 상세에서 그 과정을 읽어 보세요.'},
  lab:{role:'에너지 장치 관리',question:'훈련 장치는 어떻게 쓰나요?',reply:'목표에 표시된 능력을 하나씩 시험하세요. 푸른 표적에 맞은 신호만 기록 장치로 보내집니다.'},
  '카페 주인과 대화':{role:'봄 정원 카페',question:'어디에서 쉬면 좋을까요?',reply:'테라스 의자에서는 정원과 산책로를 함께 볼 수 있어요.'},
  '사진가와 대화':{role:'호수와 전망대 기록',question:'촬영할 장소를 추천해 주세요.',reply:'중앙 광장, 산책로, 호수, 전망대에서 사진을 남겨 보세요.'},
}

export function ArchiveDialogue({id, text, night, complete, onClose}:{
  id:string; text?:string; night:boolean; complete:boolean; onClose:()=>void
}){
  const [reply,setReply]=useState('')
  const entry=conversations[id]
  if(!entry)return <p>{text}</p>
  const greeting=id==='explorer'&&complete?'기록을 모두 연결했네요. 시간이 되면 전시관을 다시 둘러보세요.':
    id==='사진가와 대화'&&night?'밤에는 호수에 비친 정자 불빛을 담아 보세요.':text
  return <section>
    <small>{entry.role}</small>
    <p>{greeting}</p>
    {!reply&&<button onClick={()=>setReply(entry.reply)}>{entry.question}</button>}
    {reply&&<p role="status">{reply}</p>}
    <button onClick={onClose}>대화 끝내기 <kbd>Esc</kbd></button>
  </section>
}

const records=[{id:'signal',label:'광장 중계 기록'},{id:'code',label:'작업실 코드 기록'},{id:'exhibit',label:'전시 탐구 기록'},{id:'energy',label:'에너지 실험 기록'},{id:'view',label:'전망대 기록'}]

export function ArchiveSequence({onSolved}:{onSolved:()=>void}){
  const [order,setOrder]=useState<string[]>([])
  const [message,setMessage]=useState('')
  return <section>
    <p>중앙 기록 장치를 조사한 때부터 전망대에 오른 때까지, 일지의 챕터 순서로 기록을 연결하세요.</p>
    <ol aria-label="연결한 기록">{order.map(id=><li key={id}>{records.find(record=>record.id===id)?.label}</li>)}</ol>
    {[2,4,1,3,0].map(index=>{
      const {id,label}=records[index]
      return <button key={id} disabled={order.includes(id)} onClick={()=>{setOrder([...order,id]);setMessage('')}}>{label}</button>
    })}
    <button onClick={()=>{setOrder([]);setMessage('')}}>연결 초기화</button>
    <button disabled={order.length!==records.length} onClick={()=>{
      if(order.every((id,index)=>id===records[index].id))onSolved()
      else setMessage('기록 순서가 다릅니다. 일지에서 광장 → 작업실 → 전시관 → 실험장 → 전망대 순서를 확인하세요.')
    }}>연결 확인</button>
    <p role="status">{message}</p>
  </section>
}
