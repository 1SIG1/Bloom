import {useEffect,useState} from 'react'

const directions=['북','동','남','서']
const relays=[
  {ports:[0,2],connection:[3,1],row:2,column:2},
  {ports:[2,3],connection:[3,0],row:2,column:3},
  {ports:[0,1],connection:[2,1],row:1,column:3},
]

export function Signal({onSolved,restored=false,gallery=false}:{onSolved:()=>void;restored?:boolean;gallery?:boolean}){
  const [angles,setAngles]=useState(()=>restored?[1,1,1]:gallery?[2,0,2]:[3,2,0])
  const [feedback,setFeedback]=useState('')
  const [done,setDone]=useState(restored)
  const ports=relays.map((relay,i)=>relay.ports.map(direction=>(direction+angles[i])%4))
  const interrupted=relays.findIndex((relay,i)=>relay.connection.some(direction=>!ports[i].includes(direction)))
  return <div className="signal-game">
    <p>중계기를 눌러 선을 돌리고 송신기에서 수신기까지 연결하세요.</p>
    <div className="signal-circuit" aria-label="중계 회로">
      <span className="signal-sender">송신기 →</span><span className="signal-receiver">→ 수신기</span>
      {relays.map((relay,i)=><button key={i} disabled={done} className="signal-relay" style={{gridRow:relay.row,gridColumn:relay.column}}
        data-powered={interrupted===-1||i<interrupted} aria-label={`중계기 ${i+1} · ${ports[i].map(direction=>directions[direction]).join('·')}`}
        onClick={()=>setAngles(previous=>previous.map((value,index)=>index===i?(value+1)%4:value))}>
        {ports[i].map(direction=><span key={direction} className="signal-port" data-direction={direction} aria-hidden="true"/>)}
        <span className="signal-contact" aria-hidden="true"/>
      </button>)}
    </div>
    <button disabled={done} onClick={()=>{
      if(interrupted===-1){setDone(true);setFeedback('신호 연결 완료');onSolved()}
      else setFeedback(`${interrupted+1}번 중계기에서 신호가 끊겼습니다.`)
    }}>신호 보내기</button>
    <p role="status">{feedback|| (done?'이미 연결된 신호입니다.':'')}</p>
  </div>
}

export function Arcade(){
  const [seconds,setSeconds]=useState(0)
  const [score,setScore]=useState(0)
  const [best,setBest]=useState(()=>{
    try{return Number(localStorage.getItem('yjw-arcade-best'))||0}catch{return 0}
  })
  const [cell,setCell]=useState(4)
  useEffect(()=>{
    if(seconds<=0)return
    const finish=window.setTimeout(()=>setSeconds(seconds-1),1000)
    return ()=>clearTimeout(finish)
  },[seconds])
  function hit(){
    const next=score+1
    setScore(next)
    setCell(previous=>(previous+1+Math.floor(Math.random()*8))%9)
    if(next<=best)return
    setBest(next)
    try{localStorage.setItem('yjw-arcade-best',String(next))}catch{/* Play still works without storage. */}
  }
  return <div className="signal-game">
    <p>20초 동안 불이 들어온 칸을 눌러 신호를 모으세요.</p>
    <p>{seconds}초 · {score}점 · 최고 {best}점</p>
    <div className="arcade-grid">{Array.from({length:9},(_,i)=><button aria-label={`신호 칸 ${i+1}`} key={i} disabled={!seconds} className={seconds&&i===cell?'signal-on':''} onClick={()=>{if(i===cell)hit()}}>{seconds&&i===cell?'●':'·'}</button>)}</div>
    <button disabled={seconds>0} onClick={()=>{setScore(0);setCell(4);setSeconds(20)}}>{score?'다시 시작':'시작'}</button>
  </div>
}
