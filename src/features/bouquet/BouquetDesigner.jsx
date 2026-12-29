import {useEffect,useId,useRef,useState} from 'react'
import Icon from '../../components/Icon.jsx'
import {businessWhatsApp} from '../../config/site.js'
import {whatsappLink} from '../../utils/content.js'
import {wrapperColors,ribbonColors,createDesign,designErrors,designSummary,designMessage} from './designerModel.js'
import {Colors,Photo,PhotoChoices,BudgetFields,FlowerFields,DedicationFields,ReferenceFields,useReferenceImage} from './QuoteFields.jsx'
import {designerReferences as photos} from './designerReferences.js'
import './designer.css'

const steps=['Flores','Estilo y colores','Complementos','Tu idea','Dedicatoria']
const stepErrors=[['flowers','budget'],['wrapping'],[],[],['dedication']]

export default function BouquetDesigner({preferences}) {
  const id=useId(), dialog=useRef(null), trigger=useRef(null), heading=useRef(null)
  const [draft,setDraft]=useState(()=>createDesign(preferences))
  const [open,setOpen]=useState(false),[step,setStep]=useState(0),[review,setReview]=useState(false)
  const [furthest,setFurthest]=useState(0),[editingReview,setEditingReview]=useState(false)
  const reference=useReferenceImage(),{image,preview,fileError}=reference
  const errors=designErrors(draft),currentErrors=stepErrors[step].filter(key=>errors[key])
  useEffect(()=>{
    if(!open) return
    const overflow=document.body.style.overflow
    document.body.style.overflow='hidden';dialog.current.showModal()
    return ()=>{document.body.style.overflow=overflow}
  },[open])
  useEffect(()=>{
    if(open) {dialog.current.scrollTo(0,0);heading.current?.focus()}
  },[open,step,review])
  function update(key,value) {setDraft(current=>({...current,[key]:value}))}
  function updateFlower(id,values) {setDraft(current=>({...current,flowers:current.flowers.map(f=>f.id===id?{...f,...values}:f)}))}
  function toggleFlower(id) {
    setDraft(current=>({...current,flowers:current.flowers.some(f=>f.id===id)?current.flowers.filter(f=>f.id!==id):[...current.flowers,{id,color:'anthalis',quantity:'',other:''}]}))
  }
  function updateExtra(group,key,values) {setDraft(current=>({...current,[group]:{...current[group],[key]:{...current[group][key],...values}}}))}
  function close() {dialog.current?.close();setOpen(false);trigger.current?.focus()}
  function edit(target) {if(review)setEditingReview(true);setReview(false);setStep(target)}
  function submit(event) {
    event.preventDefault()
    if(currentErrors.length || (step===3 && fileError)) return
    if((editingReview || step===steps.length-1) && fileError) {setStep(3);return}
    if(!editingReview && step<steps.length-1) {setFurthest(value=>Math.max(value,step+1));setStep(step+1)}
    else if(!Object.keys(errors).length && !fileError) setReview(true)
    else setStep(stepErrors.findIndex(keys=>keys.some(key=>errors[key])))
  }
  return <>
    <aside className="custom-bouquet-callout" aria-labelledby={id+'-callout'}>
      <h2 id={id+'-callout'}>¿Tienes un ramo en mente?</h2>
      <p>Elige las flores y los detalles que te gustan. Anthalis te ayudará con la composición y la cotización.</p>
      <button ref={trigger} type="button" className="btn custom-bouquet-start" onClick={()=>setOpen(true)}><Icon name="flower" size={20}/>Diseña tu ramo<Icon name="arrow" size={18}/></button>
    </aside>
    {open && <dialog ref={dialog} className="custom-bouquet-dialog designer" aria-labelledby={id+'-title'} onCancel={event=>{event.preventDefault();close()}} onClose={()=>setOpen(false)}>
      <header><div><p className="designer-eyebrow">Una idea, un ramo único</p><h2 id={id+'-title'}>Diseña tu ramo</h2></div><button type="button" className="icon-button" aria-label="Cerrar diseño de ramo" onClick={close}><Icon name="close"/></button></header>
      <p className="designer-intro">Cuéntanos tus preferencias. La composición definitiva, la disponibilidad y el precio se coordinan por WhatsApp.</p>
      {!review && <nav className="designer-steps" aria-label="Pasos del diseño">
        {steps.map((name,index)=><button key={name} type="button" aria-current={step===index?'step':undefined} disabled={index>furthest} onClick={()=>edit(index)}><span>{index+1}</span>{name}</button>)}
      </nav>}
      <h3 ref={heading} tabIndex={-1} className="designer-step-title">{review?'Revisa tu solicitud':`${step+1}. ${steps[step]}`}</h3>
      {review ? <section className="designer-summary" aria-label="Resumen de preferencias">
        {designSummary(draft,image?.name).map(section=><div key={section.title}><div className="designer-summary-heading"><h4>{section.title}</h4><button type="button" className="text-link" onClick={()=>edit(section.step)} aria-label={'Modificar '+section.title.toLowerCase()}>Modificar</button></div><p>{section.text}</p></div>)}
        {preview && <img className="designer-image-preview" src={preview} alt="Tu imagen de referencia"/>}
        {image && <p className="designer-notice">La imagen permanece en tu dispositivo. Adjunta el archivo directamente en la conversación de WhatsApp; el enlace solo prepara el mensaje.</p>}
        <p>Los modelos, cantidades, precios e integración de los regalos se confirman durante la cotización. Esta solicitud no confirma un pedido.</p>
        <a className="btn custom-bouquet-start" href={whatsappLink(businessWhatsApp,designMessage(draft,image?.name))} target="_blank" rel="noreferrer">Continuar en WhatsApp<Icon name="arrow" size={18}/></a>
        <button type="button" className="btn designer-back" onClick={()=>edit(4)}>Volver al formulario</button>
      </section> : <form onSubmit={submit}>
        {step===0 && <>
          <fieldset><legend>Composición floral</legend><div className="designer-radio-list">
            <label><input type="radio" name={id+'-composition'} checked={draft.composition==='choose'} onChange={()=>update('composition','choose')}/>Quiero elegir las flores</label>
            <label><input type="radio" name={id+'-composition'} checked={draft.composition==='anthalis'} onChange={()=>update('composition','anthalis')}/>Dejar la composición a elección de Anthalis</label>
          </div></fieldset>
          {draft.composition==='anthalis' && <Colors title="Color de flores preferido · Opcional" options={['blanco','rosado','rojo','amarillo','naranja','fucsia','morado','azul','verde','lila','anthalis']} value={draft.floralColor} onChange={value=>update('floralColor',value)}/>}
          {draft.composition==='choose' && <FlowerFields selected={draft.flowers} updateFlower={updateFlower} toggleFlower={toggleFlower}/>}
          <BudgetFields draft={draft} update={update} error={errors.budget}/>
        </>}
        {step===1 && <>
          <PhotoChoices title="Estilo del ramo" value={draft.style} onChange={value=>update('style',value)} options={[
            {value:'redondo',label:'Redondo',photo:photos.round,help:'Una composición de forma circular.'},
            {value:'frontal',label:'Frontal',photo:photos.front,help:'Flores orientadas hacia una cara principal.'},
            {value:'anthalis',label:'A elección de Anthalis'},
          ]}/>
          <Colors title="Color del envoltorio" options={wrapperColors} value={draft.wrapping} onChange={value=>update('wrapping',value)}/>
          {draft.wrapping==='otro' && <label>Otro color del envoltorio<input maxLength={80} value={draft.wrappingOther} onChange={e=>update('wrappingOther',e.target.value)} required/></label>}
          <Colors title="Color del lazo" options={ribbonColors} value={draft.ribbon} onChange={value=>update('ribbon',value)}/>
        </>}
        {step===2 && <>
          <p>Todo es opcional. Marca solo los detalles que te gustaría consultar.</p>
          <fieldset className="designer-extras"><legend>Complementos decorativos</legend>
            {[
              ['phrase','Cinta con frase personalizada',photos.phrase,['rosado','blanco','negro','morado']],
              ['crown','Corona decorativa',photos.crown,['dorado','plateado']],
              ['butterflies','Mariposas decorativas',photos.butterflies,['dorado','plateado','anthalis']],
            ].map(([key,label,photo,colors])=><section className="designer-extra" key={key}>
              <div className="designer-extra-main"><Photo photo={photo}/><label><input type="checkbox" checked={draft.decorations[key].enabled} onChange={e=>updateExtra('decorations',key,{enabled:e.target.checked})}/>{label}</label></div>
              {draft.decorations[key].enabled && <><Colors title={'Color de '+label.toLowerCase()} options={colors} value={draft.decorations[key].color} onChange={color=>updateExtra('decorations',key,{color})}/>{key==='phrase' && <p>La frase y su extensión se coordinan posteriormente por WhatsApp.</p>}</>}
            </section>)}
          </fieldset>
          <fieldset className="designer-extras"><legend>Regalos y acompañamientos</legend>
            {[['chocolates','Chocolates',photos.chocolateIntegrated,photos.chocolateSeparate],['teddy','Peluche',photos.teddyIntegrated,photos.teddySeparate]].map(([key,label,integrated,separate])=><section key={key} className="designer-extra">
              <label className="designer-extra-toggle"><input type="checkbox" checked={draft.gifts[key].enabled} onChange={e=>updateExtra('gifts',key,{enabled:e.target.checked})}/>{label}</label>
              {draft.gifts[key].enabled && <PhotoChoices title={'Presentación de '+label.toLowerCase()} value={draft.gifts[key].presentation} onChange={presentation=>updateExtra('gifts',key,{presentation})} options={[
                {value:'integrated',label:key==='chocolates'?'Integrados en el ramo':'Integrado en el ramo',photo:integrated},
                {value:'separate',label:'Por separado',photo:separate},
              ]}/>}
            </section>)}
            <p>Fotos referenciales. Modelos, precios, cantidades y posibilidades de integración sujetos a confirmación durante la cotización.</p>
          </fieldset>
        </>}
        {step===3 && <>
          <label>Indicaciones adicionales · Opcional<textarea rows="4" maxLength={1200} value={draft.notes} onChange={e=>update('notes',e.target.value)} placeholder="Cuéntanos qué más te gustaría: una ocasión, un estilo o un detalle especial…"/></label>
          <ReferenceFields reference={reference}/>
        </>}
        {step===4 && <DedicationFields dedication={draft.dedication} onChange={value=>update('dedication',value)} error={errors.dedication}/>}
        {currentErrors.map(key=><p className="designer-error" role="status" key={key}>{errors[key]}</p>)}
        <div className="designer-actions">
          {step>0 && <button type="button" className="btn designer-back" onClick={()=>setStep(step-1)}>← Volver</button>}
          <button type="submit" className="btn custom-bouquet-start" disabled={currentErrors.length>0||(step===3&&Boolean(fileError))}>{editingReview?'Actualizar resumen':step===4?'Solicitar cotización':'Continuar'}<Icon name="arrow" size={18}/></button>
        </div>
      </form>}
      {[1,2].includes(step) && !review && <details className="designer-credits"><summary>Créditos de las fotografías referenciales</summary><ul>{Object.values(photos).map((photo,index)=><li key={index}><a href={photo.source} target="_blank" rel="noreferrer">{photo.credit}</a></li>)}</ul></details>}
      <p className="designer-draft-note">Tus preferencias se conservan al volver entre pasos o cerrar este formulario mientras sigas en esta página.</p>
    </dialog>}
  </>
}
