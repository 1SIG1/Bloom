import { useEffect, useRef, useState, type FormEvent } from 'react'

const formId=import.meta.env.VITE_FORMSPREE_FORM_ID?.trim()
const endpoint=formId&&/^[a-z0-9]+$/i.test(formId)?`https://formspree.io/f/${formId}`:null
const cooldown=12_000
const limits={name:80,email:254,subject:120,message:3000}
type Status='ready'|'sending'|'success'|'error'|'rate-limited'

function retryDelay(header:string|null){
  if(!header)return 60_000
  const delay=/^\d+$/.test(header)?Number(header)*1000:Date.parse(header)-Date.now()
  return Number.isFinite(delay)&&delay>0?delay:60_000
}

export function Contact(){
  const [status,setStatus]=useState<Status>('ready')
  const [feedback,setFeedback]=useState('')
  const [blockedUntil,setBlockedUntil]=useState(0)
  const request=useRef<AbortController|null>(null)
  const availableAt=useRef(0)
  useEffect(()=>{
    if(!blockedUntil)return
    const timer=window.setTimeout(()=>{
      setBlockedUntil(0)
      setStatus(current=>current==='rate-limited'?'ready':current)
    },Math.max(0,blockedUntil-Date.now()))
    return ()=>window.clearTimeout(timer)
  },[blockedUntil])
  useEffect(()=>()=>request.current?.abort(),[])

  async function send(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(request.current||!endpoint)return
    const form=event.currentTarget
    const data=new FormData(form)
    const value=(name:string)=>String(data.get(name)??'').trim()
    const name=value('name'),email=value('email'),subject=value('subject'),message=value('message')
    if(!name||!subject||!message||!form.checkValidity()||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
      name.length>limits.name||email.length>limits.email||subject.length>limits.subject||message.length>limits.message){
      setFeedback('필수 항목과 이메일 형식, 글자 수를 확인해 주세요.')
      setStatus('error')
      return
    }
    if(Date.now()<availableAt.current){
      setBlockedUntil(availableAt.current)
      setStatus('rate-limited')
      return
    }
    if(value('_gotcha')){
      setFeedback('전송할 수 없습니다. 페이지를 새로 열어 다시 시도해 주세요.')
      setStatus('error')
      return
    }
    const controller=new AbortController()
    request.current=controller
    availableAt.current=Date.now()+cooldown
    const timeout=window.setTimeout(()=>controller.abort(),15_000)
    const payload=new FormData()
    for(const [key,text] of Object.entries({name,email,subject,message,submitted_at:new Date().toISOString(),source:'BLOOM Contact Form',_gotcha:''})){
      payload.set(key,text)
    }
    setStatus('sending')
    try{
      const response=await fetch(endpoint,{method:'POST',body:payload,headers:{Accept:'application/json'},
        referrerPolicy:'strict-origin-when-cross-origin',signal:controller.signal})
      if(response.status===429){
        availableAt.current=Date.now()+retryDelay(response.headers.get('Retry-After'))
        setBlockedUntil(availableAt.current)
        setStatus('rate-limited')
        return
      }
      const result=await response.json().catch(()=>null)
      if(!response.ok||result?.error||result?.errors||
        (result?.ok!==true&&typeof result?.next!=='string'))throw new Error('Submission not accepted')
      form.reset()
      setStatus('success')
    }catch{
      setFeedback('전송 결과를 확인할 수 없습니다. 작성한 내용은 그대로 있으니 잠시 후 다시 시도해 주세요.')
      setStatus('error')
    }finally{
      window.clearTimeout(timeout)
      request.current=null
    }
  }

  const notice=!endpoint?'이메일 연결을 준비 중입니다. GitHub에서 프로젝트를 확인할 수 있어요.':
    status==='sending'?'메시지를 보내는 중입니다.':
    status==='success'?'메시지 전송 요청이 접수됐습니다.':
    status==='rate-limited'?'전송 횟수가 제한됐습니다. 잠시 후 다시 시도해 주세요.':
    status==='error'?feedback:''
  return <div className="bloom-contact-grid">
    <div>
      <p className="bloom-contact-label mono">Contact</p>
      <h2 id="bloom-contact-title">Let's get in touch<span>.</span></h2>
      <p>프로젝트나 BLOOM에 관해 궁금한 점이 있다면 메시지를 남겨 주세요.</p>
      <nav aria-label="연결 링크"><a href="https://github.com/1SIG1" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a></nav>
    </div>
    <form className="bloom-contact-form" onSubmit={send} aria-describedby="contact-privacy" data-status={status}
      onInput={()=>{if(status==='success'||status==='error')setStatus('ready')}}>
      <fieldset disabled={status==='sending'}>
        <label>Name<input name="name" required maxLength={limits.name} autoComplete="name"/></label>
        <label>Email<input name="email" type="email" required maxLength={limits.email} autoComplete="email"/></label>
        <label>Subject<input name="subject" required maxLength={limits.subject}/></label>
        <label>Message<textarea name="message" required maxLength={limits.message} rows={5} aria-describedby="contact-limit"/></label>
        <small id="contact-limit">최대 3,000자</small>
        <div hidden><input name="_gotcha" tabIndex={-1} autoComplete="off"/></div>
      </fieldset>
      <button className="bloom-entry-primary" type="submit" disabled={!endpoint||status==='sending'||blockedUntil>0}>Send message</button>
      <p className="bloom-contact-status" role="status">{notice}</p>
      <p id="contact-privacy">입력한 정보는 메시지 전달과 답변을 위해 Formspree로 전송됩니다.</p>
    </form>
  </div>
}
