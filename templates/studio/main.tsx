import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { agency, projects, services } from './content'
import { renderForm } from './form'
import './studio.css'

function Exhibition({open}:{open:(index:number)=>void}) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [variant,setVariant]=useState(0)
  useEffect(()=>{
    const el=stage.current
    const surface=canvas.current
    const pin=el?.querySelector('.pin')
    const ctx=surface?.getContext('2d')
    if(!el || !surface || !pin || !ctx) return
    const reduce=matchMedia('(prefers-reduced-motion: reduce), (max-height: 540px)')
    let x=0, y=0, frame=0, last=-1
    function request(){ if(!frame) frame=requestAnimationFrame(draw) }
    const draw=()=>{
      frame=0
      const bounds=el.getBoundingClientRect()
      const progress=reduce.matches?0:Math.max(0,Math.min(1,-bounds.top/(bounds.height-pin.clientHeight)))
      const width=Math.min(1500,Math.round(surface.clientWidth*Math.min(devicePixelRatio,2)))
      if(width!==surface.width) surface.width=surface.height=width
      if(progress===last && (progress===1 || reduce.matches)) return
      last=progress
      el.style.setProperty('--phase',String(progress))
      el.style.setProperty('--in',String(Math.max(0,(progress-.45)/.55)))
      el.style.setProperty('--out',String(Math.max(0,1-progress*2.25)))
      el.classList.toggle('arrived',progress>.55)
      renderForm(ctx,progress,reduce.matches?0:x,reduce.matches?0:y,variant,innerWidth<760)
    }
    const pointer=(e:PointerEvent)=>{
      if(reduce.matches || e.pointerType==='touch' || last===1) return
      x=e.clientX/innerWidth-.5
      y=e.clientY/innerHeight-.5
      request()
    }
    const resize=()=>{last=-1;request()}
    draw()
    window.addEventListener('scroll',request)
    window.addEventListener('resize',resize)
    el.addEventListener('pointermove',pointer)
    reduce.addEventListener('change',resize)
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',request)
      window.removeEventListener('resize',resize)
      el.removeEventListener('pointermove',pointer)
      reduce.removeEventListener('change',resize)
    }
  },[variant])
  return <div className="exhibition" ref={stage}>
    <div id="work" tabIndex={-1} aria-label="Work"/>
    <div className="pin">
      <canvas ref={canvas} aria-hidden="true"/>
      <div className="intro">
        <small>01 / Independent digital studio</small>
        <h1>Built by<br/><em>curiosity.</em></h1>
        <p>I'm {agency.director}. I design websites and software for people with a particular problem to solve.</p>
        <a className="action" href="#work">Explore work <span>↓</span></a>
      </div>
      <button className="change" onClick={()=>setVariant((variant+1)%3)}>Form 0{variant+1} / Change form ↻</button>
      <section className="work" aria-label="Selected work">
        <div><small>02 / Portfolio</small><h2>Selected <br/><em>work.</em></h2><p>Three products. Three problems I wanted to solve.</p></div>
        <div className="shelves">{projects.map((project,i)=>
          <button key={project.title} onClick={()=>open(i)}>
            <img src={project.image} alt=""/>
            <span><small>0{i+1} / {project.field}</small>{project.title}</span><b>↗</b>
          </button>)}</div>
      </section>
    </div>
  </div>
}

function Case({index,close,next}:{index:number,close:()=>void,next:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const item=projects[index]
  useEffect(()=>{
    const el=dialog.current
    if(!el) return
    el.showModal()
    return ()=>el.close()
  },[])
  useEffect(()=>{dialog.current?.scrollTo(0,0);dialog.current?.querySelector('button')?.focus()},[index])
  return <dialog ref={dialog} aria-labelledby="title" onCancel={close}>
    <div className="bar"><small>Case 0{index+1} / {item.title}</small><button onClick={close}>Close ×</button></div>
    <article key={index}>
      <h2 id="title">{item.headline}</h2>
      <video aria-label={item.title+' silent interface recording'} controls muted playsInline preload="none" poster={item.image} src={item.film}/>
      <div className="pair"><div><small>The problem</small><p>{item.problem}</p></div>
      <div><small>The design</small><p>{item.decision}</p></div></div>
      <ol style={{color:item.color}}>{item.flow.map(s=><li key={s}>{s}</li>)}</ol>
      <div className="bar"><a href={item.url}>Visit product ↗</a><button onClick={next}>Next case →</button></div>
    </article>
  </dialog>
}

function Practice({add}:{add:(name:string)=>void}) {
  const [index,choose]=useState(0)
  const service=services[index]
  return <section id="practice">
    <small>03 / Capabilities</small><h2>How I <em>work.</em></h2>
    <div className="pair">
      <div>{services.map((s,i)=><button key={s.name} aria-pressed={i===index} onClick={()=>choose(i)}><small>0{i+1}</small>{s.name}<span>↗</span></button>)}</div>
      <div className="steps" key={index}>
        <svg className="diagram" viewBox="0 0 360 105" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          {index===0 ? <>
            <rect x="20" y="10" width="172" height="84" rx="5"/><path d="M20 28H192M31 19h4m6 0h4M33 44h65M33 54h40M33 75h38M215 52h35m-8-8 8 8-8 8"/>
            <rect x="272" y="5" width="56" height="94" rx="7"/><path d="M281 68h36m-36 10h21"/>
            <path fill="#ff6633" stroke="none" d="M111 37h70v47h-70zM281 16h38v41h-38z"/>
          </> : index===1 ? <>
            <path d="M46 52H96Q109 52 109 39V24H160M109 39V79H160M200 24H247V78H200M247 52H310"/>
            {[32,180,180,324].map((cx,i)=><rect key={i} x={cx-17} y={[35,7,62,35][i]} width="34" height="34" rx="6" fill={i===3?'#ff6633':'none'}/>)}
            <path d="m315 52 6 6 12-13"/>
          </> : <>
            {Array.from({length:49},(_,i)=>{
              const h=8+Math.abs(Math.sin(i*.43)*Math.cos(i*.12))*75
              return <path key={i} stroke={h>50?'#c2350c':'currentColor'} d={'M'+(12+i*7)+' '+(52-h/2)+'v'+h}/>
            })}
            <path strokeDasharray="3 4" d="M5 26H355M5 78H355"/>
          </>}
        </svg>
        <ol>{service.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <p>{service.copy}</p><a href="#brief" onClick={()=>add(service.name)}>Add to project brief ↓</a></div>
    </div>
  </section>
}

function Studio() {
  const [active,show]=useState<number|null>(null)
  const [scope,setScope]=useState<string[]>([])
  const [timing,schedule]=useState('Flexible')
  const [message,write]=useState('')
  const [review,setReview]=useState(false)
  const briefPanel=useRef<HTMLDivElement>(null)
  useEffect(()=>{ if(review) briefPanel.current?.focus() },[review])
  const brief=[scope.join(' + '),'Timing: '+timing,message.trim()].join('\n\n')
  return <>
    <header><a className="brand" href="#top"><i/>{agency.name}</a>
      <nav><a href="#work">Work</a><a href="#practice">Studio</a></nav>
      <a href="#brief">Start a project ↗</a>
    </header>
    <main id="top">
      <Exhibition open={show}/>
      <Practice add={name=>{setScope([...new Set([...scope,name])]);setReview(false)}}/>
      <section id="brief"><small>04 / Project builder</small><h2>Let's <em>talk.</em></h2>
        {review ? <div className="review" ref={briefPanel} tabIndex={-1}><small>Your brief</small><p>{brief}</p>
          <button onClick={()=>setReview(false)}>Edit brief</button>
          <a className="action" href={'mailto:'+agency.email+'?subject=Project%20inquiry&body='+encodeURIComponent(brief)}>Open email draft ↗</a>
          <p>Review and send in your email app, or copy this brief to {agency.email}.</p></div> :
        <form onSubmit={e=>{e.preventDefault();setReview(true)}}>
          <fieldset><legend>What do you need?</legend>
          {services.map(({name})=><button type="button" key={name} aria-pressed={scope.includes(name)}
            onClick={()=>setScope(scope.includes(name)?scope.filter(s=>s!==name):[...scope,name])}>{scope.includes(name)?'✓ ':'+ '}{name}</button>)}</fieldset>
          <label>When would you like to start?<select value={timing} onChange={e=>schedule(e.target.value)}>
            <option>Flexible</option><option>This month</option><option>Next quarter</option></select></label>
          <label>What should change for your users?<textarea rows={3} maxLength={600} value={message} onChange={e=>write(e.target.value)} required/></label>
          <button className="action" disabled={!scope.length || !message.trim()}>Review brief →</button>
        </form>}
      </section>
    </main>
    <footer><a href={'mailto:'+agency.email}>{agency.email}</a><a href="#top">Back to top ↑</a></footer>
    {active!==null && <Case index={active} close={()=>show(null)} next={()=>show((active+1)%projects.length)}/>}
  </>
}
const root=document.getElementById('root')
if(root) createRoot(root).render(<Studio/>)
