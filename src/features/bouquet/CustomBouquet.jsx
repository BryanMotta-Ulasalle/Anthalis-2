import {useEffect,useId,useRef,useState} from 'react'
import Icon from '../../components/Icon.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import {businessWhatsApp} from '../../config/site.js'
import {whatsappLink} from '../../utils/content.js'
import {bouquetFilterSummary} from '../bouquet-search/flowerFilters.js'
import {customBouquetMessage,validCustomBudget} from './customBouquet.js'
import './custom-bouquet.css'

export default function CustomBouquet({preferences, product = null}) {
  const dialog=useRef(null), trigger=useRef(null), messageField=useRef(null)
  const titleId=useId(), calloutId=useId()
  const title=product ? 'Personalizar este ramo' : 'Diseña tu ramo'
  const [open,setOpen]=useState(false), [reviewed,setReviewed]=useState(false)
  const [details,setDetails]=useState({preferences:'',budget:'',date:'',notes:''})
  useEffect(()=>{
    if(!open) return
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    dialog.current.showModal()
    return ()=>{document.body.style.overflow=previous}
  },[open])
  useEffect(()=>{if(reviewed) messageField.current?.focus()},[reviewed])
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima'}).format(new Date())
  const valid=validCustomBudget(details.budget) && (!details.date || details.date>=today) && Boolean(product ? details.notes.trim() : details.preferences.trim() || details.notes.trim())
  const message=valid ? customBouquetMessage(details,product) : ''
  function update(key,value) {setReviewed(false);setDetails(current=>({...current,[key]:value}))}
  function close() {dialog.current.close();setOpen(false);trigger.current?.focus()}
  function start() {
    setDetails({preferences:preferences ? bouquetFilterSummary(preferences) : '',budget:'',date:'',notes:''})
    setReviewed(false);setOpen(true)
  }
  return <>
    {product ? <button ref={trigger} type="button" className="piece-customize" onClick={start} aria-label={'Personalizar '+product.nombre}>
      <Icon name="flower" size={18}/>Personalizar este ramo
    </button> : <aside className="custom-bouquet-callout" aria-labelledby={calloutId}>
      <h2 id={calloutId}>¿Tienes un ramo en mente?</h2>
      <p>Cuéntanos tu idea, personaliza los detalles y solicita una cotización.</p>
      <button ref={trigger} type="button" className="btn custom-bouquet-start" onClick={start}><Icon name="flower" size={20}/>Diseña tu ramo<Icon name="arrow" size={18}/></button>
    </aside>}
    {open && <dialog ref={dialog} className="custom-bouquet-dialog" aria-labelledby={titleId} onCancel={event=>{event.preventDefault();close()}} onClose={()=>setOpen(false)}>
      <header><h2 id={titleId}>{title}</h2><button type="button" className="icon-button" aria-label="Cerrar personalización de ramo" onClick={close}><Icon name="close"/></button></header>
      {product && <div className="custom-bouquet-reference">
        <ProductImage image={product.imagen} alt={product.nombre} maxWidth={180} width="90" height="110"/>
        <div><strong>{product.nombre}</strong><p>{product.descripcion}</p></div>
      </div>}
      <p>Prepara tu idea para consultarla con Anthalis. Flores, colores, precio y entrega quedan sujetos a confirmación.</p>
      <form onSubmit={event=>{event.preventDefault();if(valid)setReviewed(true)}}>
        <label>Flores y colores preferidos<textarea autoFocus rows="3" maxLength={700} value={details.preferences} onChange={event=>update('preferences',event.target.value)}/></label>
        <label>{product ? '¿Qué quieres cambiar de este ramo?' : '¿Cómo imaginas tu ramo?'}<textarea required={Boolean(product)} rows="3" maxLength={600} value={details.notes} onChange={event=>update('notes',event.target.value)} placeholder={product ? 'Indica qué flores, colores, envoltorio, tamaño o detalles te gustaría modificar' : 'Cuéntanos el estilo, tamaño y otros detalles que tienes en mente'}/></label>
        <label>Tu presupuesto en soles · Opcional<input type="number" min="0.01" max="99999.99" step="0.01" value={details.budget} onChange={event=>update('budget',event.target.value)} aria-invalid={!validCustomBudget(details.budget)}/></label>
        {!validCustomBudget(details.budget) && <p role="status">Escribe un monto mayor a cero, con un máximo de dos decimales.</p>}
        <label>Fecha deseada · Opcional<input type="date" min={today} value={details.date} onChange={event=>update('date',event.target.value)}/></label>
        <p>Puedes adjuntar una foto de inspiración al continuar en WhatsApp.</p>
        <button className="btn custom-bouquet-start" disabled={!valid}>Revisar mi solicitud<Icon name="arrow" size={18}/></button>
      </form>
      {reviewed && valid && <div className="custom-bouquet-review">
        <label>Tu mensaje para Anthalis<textarea ref={messageField} readOnly rows="9" value={message}/></label>
        <a className="btn custom-bouquet-start" href={whatsappLink(businessWhatsApp,message)} target="_blank" rel="noreferrer">Continuar en WhatsApp<Icon name="arrow" size={18}/></a>
        <p>Revisa el mensaje y envíalo desde WhatsApp.</p>
      </div>}
    </dialog>}
  </>
}
