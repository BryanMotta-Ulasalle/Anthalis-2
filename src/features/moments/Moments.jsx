import {useEffect,useRef,useState} from 'react'
import {imageFor,imageSize} from '../../config/data.js'
import Icon from '../../components/Icon.jsx'
import './moments.css'

export default function Moments({rows,hero}) {
  const moments=rows.map(row=>({id:row.id,src:imageFor(row.imagen),alt:row.descripcion,...imageSize(row.imagen)}))
  const [expanded,setExpanded]=useState(false),[current,setCurrent]=useState(0),[viewing,setViewing]=useState(null)
  const track=useRef(null),dialog=useRef(null),opener=useRef(null)
  const visible=moments.slice(0,expanded?moments.length:8)
  function move(delta) {
    const next=Math.max(0,Math.min(visible.length-1,current+delta))
    track.current.children[next]?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest',inline:'center'})
  }
  function open(index,event) {opener.current=event.currentTarget;setViewing(index);dialog.current.showModal()}
  function close() {dialog.current.close();setViewing(null);opener.current?.focus({preventScroll:true})}
  useEffect(()=>{
    if(viewing===null) return
    const before=document.body.style.overflow;document.body.style.overflow='hidden'
    return ()=>{document.body.style.overflow=before}
  },[viewing!==null])
  useEffect(()=>{
    if(viewing!==null && viewing>=moments.length){dialog.current?.close();setViewing(null)}
  },[viewing,moments.length])
  function keys(event) {
    if(event.key==='ArrowRight'){event.preventDefault();setViewing(i=>(i+1)%moments.length)}
    if(event.key==='ArrowLeft'){event.preventDefault();setViewing(i=>(i-1+moments.length)%moments.length)}
    if(event.key==='Tab') {
      const controls=[...dialog.current.querySelectorAll('button')],first=controls[0],last=controls.at(-1)
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    }
  }
  if (!moments.length) return null
  return <section className="moments" id="momentos" aria-labelledby="moments-title">
    <div className="wrap">
      <div className="moments-heading"><div><p className="moments-eyebrow">DE NUESTRAS MANOS A LAS TUYAS</p><h2 id="moments-title">{hero.momentos_titulo} <span className="script">{hero.momentos_acento}</span></h2></div><p>{hero.momentos_descripcion}</p></div>
      <div className="moments-mobile-nav"><p aria-live="polite">{String(current+1).padStart(2,'0')} <span>/ {String(visible.length).padStart(2,'0')}</span></p><div><button type="button" onClick={()=>move(-1)} disabled={current===0} aria-label="Ver foto anterior"><Icon name="arrow" className="moments-back" size={20}/></button><button type="button" onClick={()=>move(1)} disabled={current===visible.length-1} aria-label="Ver siguiente foto"><Icon name="arrow" size={20}/></button></div></div>
      <div className="moments-grid" ref={track} role="group" aria-label="Fotografías de entregas Anthalis" onScroll={()=>{
        const root=track.current,items=[...root.children]
        const left=root.getBoundingClientRect().left
        const closest=items.reduce((best,item,i)=>Math.abs(item.getBoundingClientRect().left-left)<Math.abs(items[best].getBoundingClientRect().left-left)?i:best,0)
        setCurrent(closest)
      }}>
        {visible.map((photo,index)=><figure className={'moment-photo'+(index===0?' moment-lead':'')} key={photo.id}><button type="button" onClick={event=>open(index,event)} aria-label={'Ampliar fotografía '+(index+1)+': '+photo.alt}><img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async"/><span className="moment-open" aria-hidden="true"><Icon name="plus" size={19}/></span></button><figcaption><span>ENTREGAS ANTHALIS</span><span>{String(index+1).padStart(2,'0')}</span></figcaption></figure>)}
      </div>
      <div className="moments-footer"><div><p>Cada ramo encuentra <em>su momento.</em></p><a href="/colecciones" className="text-link">Encuentra tu próximo detalle <Icon name="arrow" size={18}/></a></div><button type="button" className="btn btn-gold" aria-expanded={expanded} onClick={()=>{setExpanded(value=>!value);setCurrent(0);if(track.current)track.current.scrollLeft=0}}>{expanded?'Ver menos momentos':'Ver más momentos'}<Icon name={expanded?'minus':'plus'} size={18}/></button></div>
    </div>
    <dialog className="moment-lightbox" ref={dialog} aria-label="Fotografías de entregas Anthalis" onKeyDown={keys} onClose={()=>{setViewing(null);opener.current?.focus({preventScroll:true})}}>
      <div className="moment-lightbox-head"><p>Momentos Anthalis <span>{viewing!==null?String(viewing+1).padStart(2,'0'):''} / {moments.length}</span></p><button type="button" className="icon-button" onClick={close} aria-label="Cerrar fotografía" autoFocus><Icon name="close"/></button></div>
      {viewing!==null&&moments[viewing]&&<figure><img src={moments[viewing].src} alt={moments[viewing].alt} width={moments[viewing].width} height={moments[viewing].height}/><figcaption>{moments[viewing].alt}</figcaption></figure>}
      <div className="moment-lightbox-controls"><button type="button" onClick={()=>setViewing(i=>(i-1+moments.length)%moments.length)}><Icon name="arrow" size={19} className="moments-back"/>Anterior</button><button type="button" onClick={()=>setViewing(i=>(i+1)%moments.length)}>Siguiente<Icon name="arrow" size={19}/></button></div>
    </dialog>
  </section>
}
