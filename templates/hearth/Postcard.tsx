import { useEffect, useRef, useState } from 'react'
import { photoUrl, stamp, type Entry } from './family'

function lines(ctx:CanvasRenderingContext2D,text:string,width:number){
  const result:string[]=[]
  for(const paragraph of text.split('\n')){
    let current=''
    for(const word of paragraph.split(/\s+/)){
      if(current && ctx.measureText(current+' '+word).width>width){
        result.push(current)
        current=''
      }
      for(const char of word){
        if(ctx.measureText(current+char).width>width){result.push(current);current=''}
        current+=char
      }
      current+=' '
    }
    result.push(current.trim())
  }
  return result
}

export function Postcard({item}:{item:Entry}){
  const [message,write]=useState(item.text.slice(0,140))
  const [signature,sign]=useState('')
  const [error,fail]=useState('')
  const [ready,setReady]=useState(false)
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    let current=true
    const ctx=canvas.current?.getContext('2d')
    if(!ctx)return
    async function paint(pen:CanvasRenderingContext2D){
      const photo=new Image()
      photo.src=photoUrl(item.photo)
      await Promise.all([photo.decode(),document.fonts.ready])
      if(!current)return
      pen.fillStyle='#fff5df'
      pen.fillRect(0,0,1600,1000)
      pen.strokeStyle='#964528'
      pen.lineWidth=4
      pen.setLineDash([25,15])
      pen.strokeRect(18,18,1564,964)
      pen.setLineDash([])
      const scale=Math.min(745/photo.width,872/photo.height)
      pen.fillStyle='#173c38'
      pen.fillRect(58,64,745,872)
      pen.drawImage(photo,430.5-photo.width*scale/2,500-photo.height*scale/2,photo.width*scale,photo.height*scale)
      pen.font='italic 86px Book'
      pen.fillText('Thinking of you',860,165,470)
      pen.font='26px Georgia'
      pen.fillText(stamp(item.date),865,226)
      pen.save()
      pen.translate(1445,160)
      pen.rotate(.22)
      pen.strokeStyle='#964528'
      pen.beginPath()
      pen.arc(0,0,86,0,2*Math.PI)
      pen.stroke()
      pen.beginPath()
      pen.arc(0,0,75,0,2*Math.PI)
      pen.stroke()
      pen.fillStyle='#964528'
      pen.font='48px Book'
      pen.textAlign='center'
      pen.fillText('Hearth',0,14)
      pen.restore()
      pen.font='38px Georgia'
      const rows=lines(pen,message,644)
      if(rows.length>8)throw Error('Shorten the message to fit the card.')
      rows.forEach((line,i)=>pen.fillText(line,865,350+60*i))
      pen.font='italic 62px Book'
      pen.fillText(signature,865,888,640)
      setReady(true)
    }
    setReady(false)
    fail('')
    paint(ctx).catch(reason=>{if(current)fail(reason instanceof Error?reason.message:'Could not draw this card.')})
    return ()=>{current=false}
  },[item,message,signature])
  return <div className="postcard">
    <label>Your note<textarea maxLength={140} rows={3} value={message} onChange={e=>write(e.target.value)}/></label>
    <label>Sign it<input maxLength={45} value={signature} onChange={e=>sign(e.target.value)}/></label>
    <canvas ref={canvas} width="1600" height="1000" aria-label="Your postcard preview"/>
    {error&&<p role="alert">{error}</p>}
    <button className="solid" disabled={!ready||!message.trim()} onClick={()=>{
      const surface=canvas.current
      if(!surface)return
      const a=document.createElement('a')
      a.href=surface.toDataURL('image/jpeg',.94)
      a.download='hearth-'+item.date+'.jpg'
      a.click()
    }}>Download postcard ↓</button>
  </div>
}
